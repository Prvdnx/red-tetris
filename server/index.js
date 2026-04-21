import { Server } from 'socket.io';
import { Game } from './models/Game.js';
import { Player } from './models/Player.js';

const io = new Server(4000, {
    cors: { origin: '*' }
});

const games = new Map();

const broadcastRooms = () => {
    io.emit('activeRooms', Array.from(games.keys()));
};

io.on('connection', (socket) => {
    console.log('Connected:', socket.id);
    socket.emit('activeRooms', Array.from(games.keys()));

    socket.on('getRooms', () => socket.emit('activeRooms', Array.from(games.keys())));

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
        if (player) { player.id = socket.id; socket.join(room); return io.to(room).emit('gameStatus', game); }
        player = new Player(socket.id, name);
        if (game.status === 'IN_GAME') {
            player.isGameOver = true;
            player.isSpectator = true;
        }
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
        if (p) {
            p.isGameOver = true;
            const alive = game.players.filter(p => !p.isGameOver);
            if (alive.length <= 1) {
                game.status = 'FINISHED';
                const competitors = game.players.filter(p => !p.isSpectator);
                game.winner = competitors.length > 1 
                    ? (alive.length === 1 ? alive[0].name : competitors.sort((a,b) => b.score - a.score)[0].name)
                    : null;
                broadcastRooms();
            }
            io.to(room).emit('gameStatus', game);
        }
    });

    socket.on('disconnect', () => {
        for (const [room, game] of games.entries()) {
            if (game.players.find(p => p.id === socket.id)) {
                game.removePlayer(socket.id);
                if (game.players.length === 0) {
                    games.delete(room);
                } else {
                    if (game.status === 'IN_GAME' && game.players.every(p => p.isGameOver)) {
                        game.status = 'FINISHED';
                    }
                    io.to(room).emit('gameStatus', game);
                }
                broadcastRooms();
                break;
            }
        }
    });
});

console.log('Server running on port 4000');
