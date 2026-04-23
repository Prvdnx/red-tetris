export const COLS = 10;
export const ROWS = 20;

export const createEmptyBoard = () => Array.from({ length: ROWS }, () => Array(COLS).fill(0));

export const checkCollision = (board, piece, pos) => {
    for (let y = 0; y < piece.shape.length; y++) {
        for (let x = 0; x < piece.shape[y].length; x++) {
            if (piece.shape[y][x] !== 0) {
                if (
                    pos.x + x < 0 ||
                    pos.x + x >= COLS ||
                    pos.y + y >= ROWS ||
                    (board[pos.y + y] && board[pos.y + y][pos.x + x] !== 0)
                ) {
                    return true;
                }
            }
        }
    }
    return false;
};

export const rotatePiece = (piece) => {
    const rotated = piece.shape[0].map((_, index) =>
        piece.shape.map(col => col[index]).reverse()
    );
    return { ...piece, shape: rotated };
};

export const clearLines = (board) => {
    const newBoard = board.filter(row => row.some(cell => cell === 0) || row.includes('indestructible'));
    const clearedLines = ROWS - newBoard.length;
    const emptyRows = Array.from({ length: clearedLines }, () => Array(COLS).fill(0));
    return {
        board: [...emptyRows, ...newBoard],
        linesCleared: clearedLines
    };
};

export const mergePiece = (board, piece, pos) => {
    const newBoard = board.map(row => [...row]);
    piece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                newBoard[pos.y + y][pos.x + x] = piece.color;
            }
        });
    });
    return newBoard;
};

export const addPenaltyLinesToBoard = (board, lines) => {
    const newBoard = board.map(row => [...row]);
    newBoard.splice(0, lines); // Remove lines from the top
    for (let i = 0; i < lines; i++) {
        const penaltyRow = Array(COLS).fill('indestructible');
        penaltyRow[Math.floor(Math.random() * COLS)] = 0;
        newBoard.push(penaltyRow);
    }
    return newBoard;
};

export const getSpectrum = (board) => {
    return Array.from({ length: COLS }, (_, col) => {
        for (let row = 0; row < ROWS; row++) {
            if (board[row][col] !== 0) return ROWS - row;
        }
        return 0;
    });
};
