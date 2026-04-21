import React from 'react';

const Board = ({ board }) => {
    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            width: '200px',
            height: '400px',
            border: '2px solid #333',
            backgroundColor: '#111'
        }}>
            {board.map((row, y) => (
                <div key={y} style={{ display: 'flex', flex: 1 }}>
                    {row.map((cell, x) => (
                        <div key={x} style={{
                            flex: 1,
                            border: '1px solid #1a1a1a',
                            backgroundColor: cell === 0 ? 'transparent' : (
                                cell === 'grey' ? '#444' : 
                                cell === 'indestructible' ? '#555' :
                                cell === 'cyan' ? '#00f0f0' :
                                cell === 'blue' ? '#0000f0' :
                                cell === 'orange' ? '#f0a000' :
                                cell === 'yellow' ? '#f0f000' :
                                cell === 'green' ? '#00f000' :
                                cell === 'purple' ? '#a000f0' :
                                cell === 'red' ? '#f00000' : '#888'
                            ),
                            boxShadow: cell === 0 ? 'none' : 'inset 0 0 8px rgba(0,0,0,0.3)'
                        }} />
                    ))}
                </div>
            ))}
        </div>
    );
};

export default Board;
