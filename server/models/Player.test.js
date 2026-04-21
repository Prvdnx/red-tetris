import { describe, it, expect } from 'vitest';
import { Player } from './Player.js';

describe('Player', () => {
    it('creates a player with correct initial state', () => {
        const player = new Player('socket_id', 'Alice');
        expect(player.id).toBe('socket_id');
        expect(player.name).toBe('Alice');
        expect(player.isLeader).toBe(false);
        expect(player.isGameOver).toBe(false);
        expect(player.score).toBe(0);
        expect(player.board.length).toBe(20);
        expect(player.board[0].length).toBe(10);
    });

    it('resets player state', () => {
        const player = new Player('id1', 'Bob');
        player.score = 500;
        player.isGameOver = true;
        player.board[0][0] = 'red';
        
        player.reset();
        expect(player.score).toBe(0);
        expect(player.isGameOver).toBe(false);
        expect(player.board[0][0]).toBe(0);
    });
});
