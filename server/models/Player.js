export class Player {
    constructor(id, name) {
        this.id = id;
        this.name = name;
        this.board = Array.from({ length: 20 }, () => Array(10).fill(0));
        this.score = 0;
        this.isLeader = false;
        this.isGameOver = false;
        this.isSpectator = false;
    }

    reset() {
        this.board = Array.from({ length: 20 }, () => Array(10).fill(0));
        this.score = 0;
        this.isGameOver = false;
        this.isSpectator = false;
    }
}
