import { Piece } from './Piece.js';

export class Game {
    constructor(room) {
        this.room = room;
        this.players = [];
        this.pieces = [];
        this.status = 'WAITING'; // WAITING, STARTING, IN_GAME, FINISHED
    }

    addPlayer(player) {
        if (this.players.length === 0) player.isLeader = true;
        this.players.push(player);
    }

    removePlayer(playerId) {
        this.players = this.players.filter(p => p.id !== playerId);
        if (this.players.length > 0 && !this.players.find(p => p.isLeader)) {
            this.players[0].isLeader = true;
        }
    }

    generatePieces(count = 10) {
        for (let i = 0; i < count; i++) {
            this.pieces.push(new Piece());
        }
        return this.pieces;
    }

    start() {
        this.status = 'IN_GAME';
        this.pieces = [];
        this.generatePieces(5000);
        this.players.forEach(p => p.reset());
    }
}
