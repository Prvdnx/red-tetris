import React from 'react';
import { getSpectrum } from '../logic/tetris';

function Spectrum({ board }) {
    const heights = getSpectrum(board);
    const maxHeight = 20;

    return (
        <div className="spectrum-container">
            {heights.map((h, i) => {
                const ratio = h / maxHeight;
                const color = ratio < 0.35
                    ? '#33ff88'
                    : ratio < 0.65
                        ? '#ffaa00'
                        : '#ff3333';
                return (
                    <div
                        key={i}
                        className="spectrum-bar"
                        style={{
                            height: h > 0 ? `${ratio * 100}%` : '2px',
                            backgroundColor: h > 0 ? color : '#222'
                        }}
                    />
                );
            })}
        </div>
    );
}

export default Spectrum;
