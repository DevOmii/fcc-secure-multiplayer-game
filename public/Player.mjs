// public/Player.mjs

export class Player {
    constructor(id, x, y) {
        this.id = id;
        this.x = x;
        this.y = y;
        this.score = 0; 
        this.size = 20; 
    }

    // Implementación del movimiento (Tests 8 y 9)
    movePlayer(direction, distance, mapWidth, mapHeight) {
        const halfSize = this.size / 2;

        switch (direction) {
            case 'up':
                this.y = Math.max(halfSize, this.y - distance);
                break;
            case 'down':
                this.y = Math.min(mapHeight - halfSize, this.y + distance);
                break;
            case 'left':
                this.x = Math.max(halfSize, this.x - distance);
                break;
            case 'right':
                this.x = Math.min(mapWidth - halfSize, this.x + distance);
                break;
        }
    }

    // Implementación de la colisión (Tests 12 y 13)
    collision(collectible) {
        const playerRadius = this.size / 2;
        const itemRadius = collectible.size / 2;
        
        const dx = this.x - collectible.x;
        const dy = this.y - collectible.y;
        
        const distance = Math.sqrt(dx * dx + dy * dy);

        return distance < (playerRadius + itemRadius);
    }

    // Implementación del cálculo de ranking (Tests 10 y 11)
    calculateRank(allPlayers) {
        // Ordenar por score descendente
        const sortedPlayers = [...allPlayers].sort((a, b) => {
            if (b.score !== a.score) {
                return b.score - a.score;
            }
            // Desempate por ID si los scores son iguales (para un ranking estable)
            return a.id.localeCompare(b.id);
        });

        // Encontrar la posición del jugador actual (+1 por ser base 1)
        const playerRank = sortedPlayers.findIndex(p => p.id === this.id) + 1;
        
        const totalPlayers = allPlayers.length;

        return `Rank: ${playerRank}/${totalPlayers}`;
    }
}