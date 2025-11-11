// public/Collectible.mjs

export class Collectible {
    constructor(id, value, x, y) {
        this.id = id;
        this.value = value;
        this.x = x;
        this.y = y;
        this.size = 10; // Tamaño del ítem
    }
}