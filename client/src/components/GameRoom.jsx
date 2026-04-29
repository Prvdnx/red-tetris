import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { io } from 'socket.io-client';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';
import { useParams, useNavigate } from 'react-router-dom';
import Board from './Board';
import Spectrum from './Spectrum';
import {
    setRoom, setName, setBoard, setPieces, setScore,
    setGameOver, setPlayers, setStatus, updateOpponent, addPenalty, resetOpponentBoards, setWinner
} from '../store';
import { checkCollision, rotatePiece, mergePiece, clearLines, createEmptyBoard } from '../logic/tetris';
import { socket } from '../socket';

function GameRoom() {
    const { room, name } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const game = useSelector(state => state);
    const [pos, setPos] = useState({ x: 3, y: 0 });
    const [lockDelay, setLockDelay] = useState(false);
    const { width, height } = useWindowSize();
    const dropRef = useRef(null);

    useEffect(() => {
        if (!room || !name) {
            navigate('/');
            return;
        }
        dispatch(setRoom(room)); dispatch(setName(name));
        dispatch(setBoard(createEmptyBoard())); dispatch(setScore(0));
        // dispatch(setPieces([])); dispatch(setGameOver(false));

        const join = () => socket.emit('joinRoom', { room, name });
        if (socket.connected) join();
        socket.on('connect', join);

        socket.on('joinError', msg => {
            navigate('/', { state: { error: msg } });
        });
        socket.on('gameStatus', d => {
            dispatch(setPlayers(d.players));
            dispatch(setStatus(d.status));
            dispatch(setWinner(d.winner || ''));
            const me = d.players.find(p => p.id === socket.id);
            if (me) dispatch(setGameOver(me.isGameOver));
        });
        socket.on('gameStarted', p => {
            dispatch(setPieces(p)); dispatch(resetOpponentBoards()); dispatch(setStatus('IN_GAME'));
            dispatch(setBoard(createEmptyBoard())); dispatch(setScore(0)); dispatch(setGameOver(false)); setPos({ x: 3, y: 0 }); setLockDelay(false);
        });
        socket.on('opponentUpdate', d => dispatch(updateOpponent(d)));
        socket.on('receivePenalty', l => dispatch(addPenalty(l)));
        return () => {
            socket.emit('leaveRoom', room);
            ['connect', 'joinError', 'gameStatus', 'gameStarted', 'opponentUpdate', 'receivePenalty'].forEach(e => socket.off(e));
        };
    }, [dispatch, room, name]);

    const move = useCallback((dir, isHardDrop = false) => {
        if (!game.currentPiece || game.isGameOver || game.status !== 'IN_GAME') return;
        const newPos = { x: pos.x + dir.x, y: pos.y + dir.y };
        if (!checkCollision(game.board, game.currentPiece, newPos)) {
            setPos(newPos);
            if (!checkCollision(game.board, game.currentPiece, { x: newPos.x, y: newPos.y + 1 })) {
                setLockDelay(false);
            }
        } else if (dir.y > 0) {
            // Landed
            if (!lockDelay && !isHardDrop) {
                setLockDelay(true);
                return;
            }
            const landPos = isHardDrop ? { x: newPos.x, y: newPos.y - 1 } : pos;
            const newBoard = mergePiece(game.board, game.currentPiece, landPos);
            const { board: clearedBoard, linesCleared } = clearLines(newBoard);

            dispatch(setBoard(clearedBoard));
            const newScore = game.score + (linesCleared * 100);
            dispatch(setScore(newScore));

            // Penalty Logic
            if (linesCleared > 1) {
                socket.emit('sendPenalty', { room: game.room, lines: linesCleared - 1 });
            }

            const nextPiece = game.pieces[1];
            if (!nextPiece || checkCollision(clearedBoard, nextPiece, { x: 3, y: 0 })) {
                dispatch(setGameOver(true));
                socket.emit('gameOver', game.room);
            } else {
                dispatch(setPieces(game.pieces.slice(1)));
                setPos({ x: 3, y: 0 });
                setLockDelay(false);
            }
            socket.emit('updateBoard', { room: game.room, board: clearedBoard, score: newScore });
        }
    }, [game, pos, dispatch, lockDelay]);

    useEffect(() => {
        const handleKey = (e) => {
            if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' '].includes(e.key)) {
                e.preventDefault();
            }
            if (!game.currentPiece || game.isGameOver || game.status !== 'IN_GAME') return;
            if (e.key === 'ArrowLeft') move({ x: -1, y: 0 });
            if (e.key === 'ArrowRight') move({ x: 1, y: 0 });
            if (e.key === 'ArrowDown') move({ x: 0, y: 1 });
            if (e.key === 'ArrowUp') {
                const rot = rotatePiece(game.currentPiece);
                const kicks = [0, -1, 1, -2, 2];
                for (const kick of kicks) {
                    const kickedPos = { x: pos.x + kick, y: pos.y };
                    if (!checkCollision(game.board, rot, kickedPos)) {
                        dispatch(setPieces([rot, ...game.pieces.slice(1)]));
                        setPos(kickedPos);
                        if (!checkCollision(game.board, rot, { x: kickedPos.x, y: kickedPos.y + 1 })) {
                            setLockDelay(false);
                        }
                        break;
                    }
                }
            }
            if (e.key === ' ') {
                let y = pos.y;
                while (!checkCollision(game.board, game.currentPiece, { x: pos.x, y: y + 1 })) y++;
                move({ x: 0, y: y - pos.y + 1 }, true);
            }
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [move, game, pos, dispatch]);

    // Keep a ref to the drop function so the gravity interval doesn't
    // get cleared/reset every time `move` changes (which happens on
    // every keypress due to pos/game state updates).
    useEffect(() => {
        dropRef.current = () => move({ x: 0, y: 1 });
    }, [move]);

    useEffect(() => {
        if (game.status === 'IN_GAME' && !game.isGameOver) {
            const interval = setInterval(() => dropRef.current(), 1000);
            return () => clearInterval(interval);
        }
    }, [game.status, game.isGameOver]);

    const currentBoard = game.currentPiece && !game.isGameOver ? mergePiece(game.board, game.currentPiece, pos) : game.board;
    const isLeader = game.players.find(p => p.id === socket.id)?.isLeader;

    return (
        <div className="game-container">
            {game.status === 'FINISHED' && game.winner === name && (
                <Confetti width={width} height={height} recycle={false} numberOfPieces={500} style={{ zIndex: 100 }} />
            )}
            <div className="main-board-container">
                <h2 className="room-title">Room: {game.room} <span className="player-name">({game.name})</span></h2>
                <div className="board-relative-wrapper">
                    <Board board={currentBoard} />
                    {(game.isGameOver || (game.status === 'FINISHED' && game.winner)) && (
                        <div className="board-overlay">
                            {game.isGameOver && !game.players.find(p => p.name === name)?.isSpectator && <div className="text-lose">GAME OVER</div>}
                            {game.isGameOver && game.players.find(p => p.name === name)?.isSpectator && <div className="text-lose" style={{color: 'gold'}}>SPECTATING</div>}
                            {game.status === 'FINISHED' && game.winner === name && (
                                <div className="text-win">YOU WIN</div>
                            )}
                            {game.status === 'FINISHED' && game.winner !== name && game.winner && (
                                <div className="text-lose">{game.winner} WINS</div>
                            )}
                        </div>
                    )}
                </div>
                <div className="score-display">Score: <span>{game.score}</span></div>

                <div className="button-group" style={{ display: 'flex', marginTop: '30px', alignItems: 'center' }}>
                    {isLeader && (
                        <button onClick={() => socket.emit('startGame', room)} className="clean-button start-button" style={{ marginTop: 0 }}>
                            {game.status === 'IN_GAME' ? 'Restart Game' : 'Start Game'}
                        </button>
                    )}
                    <button onClick={() => { socket.emit('leaveRoom', room); navigate('/'); }} className="clean-button exit-button" style={{ marginTop: 0 }}>Exit Room</button>
                </div>
            </div>

            {game.players.length > 1 && (
                <div className="opponents-section">
                    <h3 className="section-title">Other Players</h3>
                    <div className="opponents-grid">
                        {game.players.filter(p => p.id !== socket.id).map(p => (
                            <div key={p.id} className="opponent-card">
                                <div className="opponent-name">{p.name}</div>
                                <Spectrum board={p.board || Array.from({ length: 20 }, () => Array(10).fill(0))} />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default GameRoom;
