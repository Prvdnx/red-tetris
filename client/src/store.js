import { createSlice } from '@reduxjs/toolkit';
import { addPenaltyLinesToBoard } from './logic/tetris';

const initialState = {
    room: '',
    name: '',
    board: Array.from({ length: 20 }, () => Array(10).fill(0)),
    pieces: [],
    currentPiece: null,
    nextPieces: [],
    score: 0,
    isGameOver: false,
    players: [],
    status: 'WAITING', // WAITING, IN_GAME, FINISHED
    winner: '',
};

const gameSlice = createSlice({
    name: 'game',
    initialState,
    reducers: {
        setRoom: (state, action) => { state.room = action.payload; },
        setName: (state, action) => { state.name = action.payload; },
        setBoard: (state, action) => { state.board = action.payload; },
        setPieces: (state, action) => {
            state.pieces = action.payload;
            state.currentPiece = action.payload[0];
            state.nextPieces = action.payload.slice(1);
            state.winner = ''; // Clear winner on game start
        },
        resetOpponentBoards: (state) => {
            state.players.forEach(p => {
                p.board = Array.from({ length: 20 }, () => Array(10).fill(0));
                p.score = 0;
            });
        },
        setScore: (state, action) => { state.score = action.payload; },
        setGameOver: (state, action) => { state.isGameOver = action.payload; },
        setPlayers: (state, action) => {
            const incoming = action.payload;
            state.players = incoming.map(p => {
                const existing = state.players.find(e => e.id === p.id);
                return existing ? { ...p, board: existing.board || p.board, score: existing.score || p.score } : p;
            });
        },
        setStatus: (state, action) => { state.status = action.payload; },
        setWinner: (state, action) => { state.winner = action.payload; },
        updateOpponent: (state, action) => {
            const player = state.players.find(p => p.id === action.payload.id);
            if (player) {
                player.board = action.payload.board;
                player.score = action.payload.score;
            }
        },
        addPenalty: (state, action) => {
            state.board = addPenaltyLinesToBoard(state.board, action.payload);
        }
    }
});

export const {
    setRoom, setName, setBoard, setPieces,
    setScore, setGameOver, setPlayers, setStatus, updateOpponent,
    addPenalty, resetOpponentBoards, setWinner
} = gameSlice.actions;

export default gameSlice.reducer;
