import { describe, it, expect, beforeEach } from 'vitest';
import reducer, { setRoom, setName, setScore, setPieces, addPenalty, setBoard } from './store';

describe('store reducers', () => {
    let initialState;
    beforeEach(() => {
        initialState = {
            room: '',
            name: '',
            board: Array.from({ length: 20 }, () => Array(10).fill(0)),
            pieces: [],
            currentPiece: null,
            nextPieces: [],
            score: 0,
            isGameOver: false,
            players: [],
            status: 'WAITING',
            winner: '',
        };
    });

    it('sets room and name', () => {
        let state = reducer(initialState, setRoom('room1'));
        expect(state.room).toBe('room1');
        state = reducer(state, setName('player1'));
        expect(state.name).toBe('player1');
    });

    it('sets score', () => {
        const state = reducer(initialState, setScore(100));
        expect(state.score).toBe(100);
    });

    it('sets pieces', () => {
        const state = reducer(initialState, setPieces(['p1', 'p2', 'p3']));
        expect(state.pieces).toEqual(['p1', 'p2', 'p3']);
        expect(state.currentPiece).toBe('p1');
        expect(state.nextPieces).toEqual(['p2', 'p3']);
    });

    it('adds penalty lines', () => {
        const state = reducer(initialState, addPenalty(2));
        expect(state.board[19]).toContain('indestructible');
        expect(state.board[18]).toContain('indestructible');
    });

    it('handles simple reducers', () => {
        let state = reducer(initialState, setBoard([[1]]));
        expect(state.board).toEqual([[1]]);
        
        state = reducer(state, { type: 'game/setStatus', payload: 'IN_GAME' });
        expect(state.status).toBe('IN_GAME');
        
        state = reducer(state, { type: 'game/setWinner', payload: 'p1' });
        expect(state.winner).toBe('p1');
        
        state = reducer(state, { type: 'game/setGameOver', payload: true });
        expect(state.isGameOver).toBe(true);

        state = reducer(state, { type: 'game/setPlayers', payload: [{ id: 1, name: 'ok' }] });
        expect(state.players[0].name).toBe('ok');
    });
});
