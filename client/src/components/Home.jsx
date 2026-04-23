import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { socket } from '../socket';

export default function Home() {
    const [r, setR] = useState(''), [n, setN] = useState('');
    const [openRooms, setOpenRooms] = useState([]);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const handleRooms = (rooms) => setOpenRooms(rooms);
        socket.on('activeRooms', handleRooms);
        socket.emit('getRooms');
        return () => socket.off('activeRooms', handleRooms);
    }, []);

    const join = (e) => {
        e.preventDefault();
        const room = r.trim(), name = n.trim();
        if (!room || !name) return;
        socket.emit('checkRoom', { room, name }, (res) => {
            res.error
                ? (setError(res.error), setTimeout(() => setError(''), 4000))
                : navigate(`/${room}/${name}`);
        });
    };

    return (
        <div className="home-container">
            <h1 className="title">Red Tetris</h1>
            <form onSubmit={join} className="login-form">
                <input required placeholder="Room" value={r} onChange={e => setR(e.target.value)} maxLength={8} className="clean-input" />
                <input required placeholder="Name" value={n} onChange={e => setN(e.target.value)} maxLength={6} className="clean-input" />
                <button type="submit" className="clean-button">Join Game</button>
            </form>
            {error && <div className="error-banner">{error}</div>}

            {openRooms.length > 0 && (
                <div className="open-rooms-container">
                    <h3 className="section-title" style={{ marginTop: '40px', fontSize: '1rem' }}>Game Rooms</h3>
                    <ul className="room-list">
                        {openRooms.map((room, i) => (
                            <li key={i} onClick={() => setR(room.name)} className="room-item">
                                {room.name}
                                <span className={room.status === 'IN_GAME' ? 'room-status-active' : 'room-status-open'}>
                                    {room.status === 'IN_GAME' ? ' · In Game' : ' · Open'}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
