# Red-Tetris 42

![Red Tetris Game](red-tetris.png)

A multiplayer, real-time Tetris game built with Node.js, Socket.io, React, and Redux.

## Project Structure

- `server/`: Node.js backend using Socket.io and ES6 Classes for room/game management.
- `client/`: React frontend using Redux Toolkit for state management and Flexbox for rendering.

## Quick Start (run.sh)

A unified run script is provided to simplify management of the dual-process environment and testing.

### 1. Initial Setup
Install all dependencies for both the client and server:
```bash
./run.sh setup
```

### 2. Run the Game
To start both the server and client simultaneously in one terminal:
```bash
./run.sh start
```

Alternatively, you can start them separately:
- Server (Port 4000): `./run.sh server`
- Client (Vite): `./run.sh client`

### 3. Run Tests (Coverage)
To verify that the project meets the 70% coverage requirement:
```bash
./run.sh test
```

## Subject Requirements Met

- **Multiplayer Hub**: Room-based architecture using Socket.io.
- **RESTful Routing**: URL handling via `react-router-dom` using `/:room/:name` format.
- **Flexbox Rendering**: Board rendered entirely with Flexbox (no Canvas, SVG, or Tables).
- **Pure Functions**: Client-side logic uses pure functions with no `this` keyword.
- **OOP on Server**: Server-side logic follows object-oriented patterns with ES6 classes.
- **Fair Piece Sequence**: Identical randomized sequences for all players in a room.
- **Lock Delay**: Pieces remain mobile for one frame after touching the pile for last-second adjustments.
- **Indestructible Penalty**: Lines received from opponents cannot be cleared, even if gaps are filled.
- **Coverage**: Automated unit tests achieving >70% coverage on statements, branches, and functions.

