export class Piece {
    static TYPES = {
        I: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
        J: [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
        L: [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
        O: [[1, 1], [1, 1]],
        S: [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
        T: [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
        Z: [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
    };

    constructor() {
        const keys = Object.keys(Piece.TYPES);
        this.type = keys[Math.floor(Math.random() * keys.length)];
        this.shape = Piece.TYPES[this.type];
        this.color = this.getColor();
    }

    getColor() {
        const colors = ['cyan', 'blue', 'orange', 'yellow', 'green', 'purple', 'red'];
        return colors[Object.keys(Piece.TYPES).indexOf(this.type)];
    }
}
