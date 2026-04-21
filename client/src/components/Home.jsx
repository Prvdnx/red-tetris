import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { socket } from '../socket';

export default function Home() {
    const [r, setR] = useState(''), [n, setN] = useState('');
    const [openRooms, setOpenRooms] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const handleRooms = (rooms) => setOpenRooms(rooms);
        socket.on('activeRooms', handleRooms);
        socket.emit('getRooms');
        return () => socket.off('activeRooms', handleRooms);
    }, []);

    const join = (e) => { e.preventDefault(); if (r.trim() && n.trim()) navigate(`/${r.trim()}/${n.trim()}`); };
    return (
        <div className="home-container">
            <h1 className="title">Red Tetris</h1>
            <form onSubmit={join} className="login-form">
                <input required placeholder="Room" value={r} onChange={e => setR(e.target.value)} className="clean-input" />
                <input required placeholder="Name" value={n} onChange={e => setN(e.target.value)} className="clean-input" />
                <button type="submit" className="clean-button">Join Game</button>
            </form>

            {openRooms.length > 0 && (
                <div className="open-rooms-container">
                    <h3 className="section-title" style={{ marginTop: '40px', fontSize: '1rem' }}>Open Rooms</h3>
                    <ul className="room-list">
                        {openRooms.map((roomName, i) => (
                            <li key={i} onClick={() => setR(roomName)} className="room-item">
                                {roomName}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
