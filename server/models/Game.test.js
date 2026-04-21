import { describe, it, expect } from 'vitest';
import { Game } from './Game.js';
import { Player } from './Player.js';

describe('Game', () => {
    it('creates a game with correct initial state', () => {
        const game = new Game('room1');
        expect(game.room).toBe('room1');
        expect(game.players).toEqual([]);
        expect(game.pieces).toEqual([]);
        expect(game.status).toBe('WAITING');
    });

    it('adds a player and promotes first to leader', () => {
        const game = new Game('room1');
        const p1 = new Player('id1', 'Alice');
        const p2 = new Player('id2', 'Bob');
        
        game.addPlayer(p1);
        expect(game.players.length).toBe(1);
        expect(p1.isLeader).toBe(true);
        
        game.addPlayer(p2);
        expect(game.players.length).toBe(2);
        expect(p2.isLeader).toBe(false);
    });

    it('removes player and reassigns leader', () => {
        const game = new Game('room1');
        const p1 = new Player('id1', 'P1');
        const p2 = new Player('id2', 'P2');
        game.addPlayer(p1);
        game.addPlayer(p2);
        
        game.removePlayer('id1');
        expect(game.players.length).toBe(1);
        expect(game.players[0].isLeader).toBe(true);
    });

    it('starts the game and generates pieces', () => {
        const game = new Game('room1');
        const p1 = new Player('id1', 'P1');
        game.addPlayer(p1);
        
        game.start();
        expect(game.status).toBe('IN_GAME');
        expect(game.pieces.length).toBe(5000);
    });
});
