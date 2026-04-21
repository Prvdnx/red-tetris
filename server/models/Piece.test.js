import { describe, it, expect } from 'vitest';
import { Piece } from './Piece.js';

describe('Piece', () => {
    it('creates a piece with a random shape and color', () => {
        const piece = new Piece();
        expect(piece.shape.length).toBeGreaterThan(0);
        expect(piece.shape[0].length).toBeGreaterThan(0);
        expect(typeof piece.color).toBe('string');
        expect(piece.color.length).toBeGreaterThan(0);
    });
});
