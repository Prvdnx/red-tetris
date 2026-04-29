import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { resolve, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Server } from 'socket.io';
import { Game } from './models/Game.js';
import { Player } from './models/Player.js';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const STATIC_DIR = resolve(__dirname, '../client/dist');

const MIME_TYPES = {
    '.html': 'text/html',
    '.js':   'application/javascript',
    '.css':  'text/css',
    '.json': 'application/json',
    '.png':  'image/png',
    '.jpg':  'image/jpeg',
    '.svg':  'image/svg+xml',
    '.ico':  'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
};

const httpServer = createServer((req, res) => {
    let urlPath = req.url.split('?')[0];
    let filePath = join(STATIC_DIR, urlPath);

    const tryServe = (path) => {
        try {
            const data = readFileSync(path);
            const mime = MIME_TYPES[extname(path)] || 'application/octet-stream';
            res.writeHead(200, { 'Content-Type': mime });
            res.end(data);
            return true;
        } catch {
            return false;
        }
    };

    if (!tryServe(filePath) && !tryServe(filePath + '/index.html')) {
        const data = readFileSync(join(STATIC_DIR, 'index.html'));
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(data);
    }
});

const io = new Server(httpServer, {
    cors: { origin: '*' }
});

const games = new Map();

const getRoomList = () => Array.from(games.entries()).map(([name, game]) => ({ name, status: game.status }));
const broadcastRooms = () => io.emit('activeRooms', getRoomList());

io.on('connection', (socket) => {
    console.log('Connected:', socket.id);
    socket.emit('activeRooms', getRoomList());

    socket.on('getRooms', () => socket.emit('activeRooms', getRoomList()));

    socket.on('checkRoom', ({ room, name }, cb) => {
        const game = games.get(room);
        if (!game) return cb({ ok: true });
        const existing = game.players.find(p => p.name === name);
        if (existing && io.sockets.sockets.has(existing.id)) {
            return cb({ error: `Name "${name}" is already taken in this room.` });
        }
        if (game.status === 'IN_GAME' && !existing) {
            return cb({ error: 'Game in progress. Wait for the next round.' });
        }
        cb({ ok: true });
    });

    socket.on('joinRoom', ({ room, name }) => {
        for (const [r, g] of games.entries()) {
            if (r !== room && g.players.find(p => p.id === socket.id)) {
                g.removePlayer(socket.id); socket.leave(r);
                if (g.players.length === 0) games.delete(r); else io.to(r).emit('gameStatus', g);
            }
        }
        if (!games.has(room)) games.set(room, new Game(room));
        const game = games.get(room);
        let player = game.players.find(p => p.name === name);
        if (player) {
            if (io.sockets.sockets.has(player.id)) {
                return socket.emit('joinError', 'You are already in this room from another tab.');
            }
            player.id = socket.id;
            socket.join(room);
            return io.to(room).emit('gameStatus', game);
        }
        if (game.status === 'IN_GAME') {
            return socket.emit('joinError', 'Game in progress. Wait for the next round.');
        }
        player = new Player(socket.id, name);
        game.addPlayer(player); socket.join(room); io.to(room).emit('gameStatus', game);
        broadcastRooms();
    });

    socket.on('leaveRoom', (room) => {
        const game = games.get(room);
        if (game) {
            game.removePlayer(socket.id); socket.leave(room);
            if (game.players.length === 0) games.delete(room); else io.to(room).emit('gameStatus', game);
            broadcastRooms();
        }
    });

    socket.on('startGame', (room) => {
        const game = games.get(room);
        if (game && game.players.find(p => p.id === socket.id)?.isLeader) {
            game.start();
            io.to(room).emit('gameStarted', game.pieces);
            io.to(room).emit('gameStatus', game);
            broadcastRooms();
        }
    });

    socket.on('updateBoard', ({ room, board, score }) => {
        const p = games.get(room)?.players.find(p => p.id === socket.id);
        if (p) { p.board = board; p.score = score; socket.to(room).emit('opponentUpdate', { id: socket.id, board, score }); }
    });

    socket.on('sendPenalty', ({ room, lines }) => {
        socket.to(room).emit('receivePenalty', lines);
    });

    socket.on('gameOver', (room) => {
        const game = games.get(room), p = game?.players.find(p => p.id === socket.id);
        if (!p || game.status === 'FINISHED') return;
        p.isGameOver = true;
        const alive = game.players.filter(p => !p.isGameOver && !p.isSpectator);
        if (alive.length <= 1) {
            game.status = 'FINISHED';
            const competitors = game.players.filter(p => !p.isSpectator);
            if (alive.length === 1) {
                game.winner = alive[0].name;
            } else if (competitors.length > 1) {
                game.winner = competitors.sort((a,b) => b.score - a.score)[0].name;
            } else {
                game.winner = competitors.length === 1 ? competitors[0].name : null;
            }
            broadcastRooms();
        }
        io.to(room).emit('gameStatus', game);
    });

    socket.on('disconnect', () => {
        for (const [room, game] of games.entries()) {
            if (game.players.find(p => p.id === socket.id)) {
                game.removePlayer(socket.id);
                if (game.players.length === 0) {
                    games.delete(room);
                } else {
                    if (game.status === 'IN_GAME') {
                        const alive = game.players.filter(p => !p.isGameOver && !p.isSpectator);
                        if (alive.length <= 1) {
                            game.status = 'FINISHED';
                            game.winner = alive.length === 1 ? alive[0].name : null;
                        }
                    }
                    io.to(room).emit('gameStatus', game);
                }
                broadcastRooms();
                break;
            }
        }
    });
});

const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () => console.log(`Server running on port ${PORT}`));
