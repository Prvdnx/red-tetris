import { describe, it, expect } from 'vitest';
import { createEmptyBoard, checkCollision, rotatePiece, clearLines, mergePiece, addPenaltyLinesToBoard } from './tetris';

describe('tetris logic', () => {
    it('creates empty board', () => {
        const board = createEmptyBoard();
        expect(board.length).toBe(20);
        expect(board[0].length).toBe(10);
        expect(board[0][0]).toBe(0);
    });

    it('checks collision', () => {
        const board = createEmptyBoard();
        const piece = { shape: [[1,1],[1,1]], color: 'red' };
        expect(checkCollision(board, piece, { x: 5, y: 15 })).toBe(false);
        expect(checkCollision(board, piece, { x: 9, y: 15 })).toBe(true); // Right wall
        expect(checkCollision(board, piece, { x: -1, y: 15 })).toBe(true); // Left wall
        expect(checkCollision(board, piece, { x: 0, y: 20 })).toBe(true); // Bottom
        
        board[15][5] = 'blue';
        expect(checkCollision(board, piece, { x: 5, y: 15 })).toBe(true); // Block collision
    });

    it('rotates piece', () => {
        const piece = { shape: [[1, 2], [3, 4]] };
        const rotated = rotatePiece(piece);
        expect(rotated.shape).toEqual([[3, 1], [4, 2]]);
    });

    it('clears lines and keeps indestructible', () => {
        const board = createEmptyBoard();
        board[19] = Array(10).fill('blue');
        board[18] = Array(10).fill('indestructible');
        const { board: newBoard, linesCleared } = clearLines(board);
        expect(linesCleared).toBe(1);
        expect(newBoard[19][0]).toBe('indestructible');
        expect(newBoard[18][0]).toBe(0);
    });

    it('merges piece', () => {
        const board = createEmptyBoard();
        const piece = { shape: [[1]], color: 'red' };
        const newBoard = mergePiece(board, piece, { x: 5, y: 15 });
        expect(newBoard[15][5]).toBe('red');
    });

    it('adds penalty lines to board', () => {
        const board = createEmptyBoard();
        const newBoard = addPenaltyLinesToBoard(board, 2);
        expect(newBoard[18]).toContain('indestructible');
        expect(newBoard[19]).toContain('indestructible');
        expect(newBoard[19]).toContain(0);
    });
});
