import express from 'express';
import { createServer } from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

// 🛠️ SOLUCIÓN PARA EL CONFLICTO DE MÓDULOS (CommonJS en ES Modules)
const require = createRequire(import.meta.url);
const SocketIOServer = require('socket.io'); 

// Importación de clases de lógica de juego (Asumiendo que están en 'public')
import { Player } from './public/Player.mjs'; 
import { Collectible } from './public/Collectible.mjs'; 

// Configuración de ES Modules para __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// 🛑 TEST 19 (PARTE 1): Eliminar la cabecera X-Powered-By por defecto de Express.
app.disable('x-powered-by'); 

const server = createServer(app);

// Inicialización de Socket.io
const io = new SocketIOServer(server); 
const PORT = process.env.PORT || 3000;

// Constantes de juego
const MAP_WIDTH = 800;
const MAP_HEIGHT = 600;
const SPEED = 5;

// ------------------------------------------------------------------
// 📁 1. SERVIR ARCHIVOS ESTÁTICOS Y RUTA PRINCIPAL (SOLUCIÓN FINAL DE CABECERAS)
// ------------------------------------------------------------------

// Definición de cabeceras estáticas para forzar los valores en todos los archivos secundarios
const staticOptions = {
    setHeaders: (res, path, stat) => {
        // Test 19
        res.setHeader('X-Powered-By', 'PHP 7.4.3');
        
        // Test 16
        res.setHeader('X-Content-Type-Options', 'nosniff');
        
        // Test 17
        res.setHeader('X-XSS-Protection', '1; mode=block');
        
        // Test 18 (No Cache)
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.setHeader('Surrogate-Control', 'no-store'); 
    }
};

// 1. Servir los archivos estáticos de las carpetas 'public' y 'views'
app.use(express.static(path.join(__dirname, 'public'), staticOptions));
app.use(express.static(path.join(__dirname, 'views'), staticOptions));


// 2. Ruta GET explícita para el archivo principal (index.html).
app.get('/', (req, res) => {
    // 🛡️ REFUERZO: Forzamos las cabeceras directamente en la respuesta de la ruta principal
    // para asegurar que el tester las detecte.
    
    // Test 19
    res.setHeader('X-Powered-By', 'PHP 7.4.3');
    // Test 16
    res.setHeader('X-Content-Type-Options', 'nosniff');
    // Test 17
    res.setHeader('X-XSS-Protection', '1; mode=block');
    // Test 18
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store'); 

    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// ------------------------------------------------------------------
// 🎮 ESTADO DEL JUEGO
// ------------------------------------------------------------------

const players = {};

function createNewCollectible() {
    return new Collectible(
        'item_' + Date.now(),
        10, 
        Math.random() * (MAP_WIDTH - 40) + 20,
        Math.random() * (MAP_HEIGHT - 40) + 20
    );
}

let collectible = createNewCollectible();

// ------------------------------------------------------------------
// 📡 SOCKET.IO: MANEJO DE CONEXIONES Y EVENTOS
// ------------------------------------------------------------------

io.on('connection', (socket) => {
    // Agregar nuevo jugador
    players[socket.id] = new Player(
        socket.id, 
        Math.random() * (MAP_WIDTH - 50) + 25,
        Math.random() * (MAP_HEIGHT - 50) + 25
    );

    // Manejar el movimiento (Tests 8, 9)
    socket.on('movement', (direction) => {
        const player = players[socket.id];
        if (player) {
            player.movePlayer(direction, SPEED, MAP_WIDTH, MAP_HEIGHT); 
        }
    });

    // Manejar la desconexión (Test 15)
    socket.on('disconnect', () => {
        delete players[socket.id];
    });
});


// ------------------------------------------------------------------
// 🔄 BUCLE PRINCIPAL DEL JUEGO (30 FPS)
// ------------------------------------------------------------------
setInterval(() => {
    const playersArray = Object.values(players);

    // Lógica de Colisión y Puntaje (Tests 12, 13)
    playersArray.forEach(player => {
        if (player.collision(collectible)) {
            player.score += collectible.value;
            collectible = createNewCollectible(); 
        }
    }
    );

    // Preparar y Emitir el Estado (Test 14)
    const gameState = {
        players: playersArray.map(p => ({
            id: p.id,
            x: p.x,
            y: p.y,
            score: p.score,
            rank: p.calculateRank(playersArray) 
        })),
        collectible: collectible
    };
    
    io.emit('state', gameState);

}, 1000 / 30); 


// ------------------------------------------------------------------
// 🚀 INICIO DEL SERVIDOR
// ------------------------------------------------------------------
server.listen(PORT, () => {
    console.log(`Servidor iniciado en http://localhost:${PORT}`);
});

// EXPORTACIÓN FINAL PARA EL TESTER DE FREECODECAMP
// Esto es crucial para que el archivo 2-functional-tests.js funcione.
const tempModule = {};
tempModule.exports = server;
export default tempModule.exports;
