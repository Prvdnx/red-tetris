import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './components/Home';
import GameRoom from './components/GameRoom';

function App() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/:room/:name" element={<GameRoom />} />
        </Routes>
    );
}

export default App;
