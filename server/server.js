const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Servir archivos estáticos del build de React en producción
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/build', 'index.html'));
  });
}

// Estado del juego
const games = new Map();
const PLAYER_AVATARS = ['👨‍🔧', '👩‍💼', '👨‍🏭', '👩‍🔬', '👨‍💻', '👩‍🎨'];

// Clase para manejar el estado del juego
class GameRoom {
  constructor(roomId) {
    this.roomId = roomId;
    this.players = [];
    this.maxPlayers = 6;
    this.gameStarted = false;
    this.gameState = null;
    this.host = null;
  }

  addPlayer(socketId, playerName) {
    if (this.players.length >= this.maxPlayers) {
      return { success: false, error: 'Sala llena' };
    }

    const playerIndex = this.players.length;
    const player = {
      socketId,
      name: playerName,
      avatar: PLAYER_AVATARS[playerIndex],
      playerNumber: playerIndex + 1,
      isReady: false
    };

    this.players.push(player);

    if (!this.host) {
      this.host = socketId;
      player.isHost = true;
    }

    return { success: true, player, playerNumber: playerIndex + 1 };
  }

  removePlayer(socketId) {
    const index = this.players.findIndex(p => p.socketId === socketId);
    if (index !== -1) {
      this.players.splice(index, 1);

      // Reasignar números de jugador y avatares
      this.players.forEach((player, idx) => {
        player.playerNumber = idx + 1;
        player.avatar = PLAYER_AVATARS[idx];
      });

      // Si el host se va, asignar nuevo host
      if (this.host === socketId && this.players.length > 0) {
        this.host = this.players[0].socketId;
        this.players[0].isHost = true;
      }
    }

    return this.players.length === 0;
  }

  initializeGame(version, selectedRounds, mode) {
    this.gameState = {
      version,
      mode,
      currentRound: 1,
      currentPlayer: 1,
      selectedRounds,
      players: this.players.map((p, i) => ({
        id: i + 1,
        name: p.name,
        avatar: p.avatar,
        socketId: p.socketId,
        inventory: 0,
        lastRoll: null,
        lastMoved: null
      })),
      buffers: mode === 'decoupled' ? [
        { id: 1, level: 5, capacity: 5, target: 5, replenishments: 0 },
        { id: 2, level: 5, capacity: 5, target: 5, replenishments: 0 }
      ] : null,
      throughput: 0,
      totalInventoryHistory: [0],
      message: '',
      isComplete: false,
      needsReplenishment: null,
      waitingForMove: null
    };

    this.gameStarted = true;
    return this.gameState;
  }

  updateGameState(newState) {
    this.gameState = newState;
  }
}

// Eventos de Socket.IO
io.on('connection', (socket) => {
  console.log('Nuevo cliente conectado:', socket.id);

  // Crear o unirse a una sala
  socket.on('joinRoom', ({ roomId, playerName }) => {
    console.log(`${playerName} intentando unirse a sala ${roomId}`);

    if (!games.has(roomId)) {
      games.set(roomId, new GameRoom(roomId));
    }

    const game = games.get(roomId);

    if (game.gameStarted) {
      socket.emit('error', { message: 'El juego ya comenzó' });
      return;
    }

    const result = game.addPlayer(socket.id, playerName);

    if (!result.success) {
      socket.emit('error', { message: result.error });
      return;
    }

    socket.join(roomId);
    socket.roomId = roomId;

    // Enviar información al jugador que se unió
    socket.emit('playerJoined', {
      player: result.player,
      players: game.players,
      isHost: socket.id === game.host
    });

    // Notificar a todos los demás jugadores
    socket.to(roomId).emit('playerListUpdate', {
      players: game.players
    });

    console.log(`Sala ${roomId}: ${game.players.length}/${game.maxPlayers} jugadores`);
  });

  // Jugador listo
  socket.on('playerReady', ({ roomId }) => {
    const game = games.get(roomId);
    if (!game) return;

    const player = game.players.find(p => p.socketId === socket.id);
    if (player) {
      player.isReady = !player.isReady;
      io.to(roomId).emit('playerListUpdate', { players: game.players });
    }
  });

  // Iniciar juego
  socket.on('startGame', ({ roomId, version, selectedRounds }) => {
    const game = games.get(roomId);
    if (!game || socket.id !== game.host) return;

    const mode = selectedRounds === 'round2' ? 'decoupled' : 'coupled';
    const gameState = game.initializeGame(version, selectedRounds, mode);

    io.to(roomId).emit('gameStarted', { gameState });
  });

  // Tirar dado
  socket.on('rollDice', ({ roomId }) => {
    const game = games.get(roomId);
    if (!game || !game.gameState) return;

    const diceValue = Math.floor(Math.random() * 6) + 1;
    const currentPlayer = game.gameState.currentPlayer;
    const player = game.gameState.players[currentPlayer - 1];

    player.lastRoll = diceValue;

    // Si es el jugador 1, mover automáticamente
    if (currentPlayer === 1) {
      if (game.gameState.mode === 'coupled') {
        player.inventory += diceValue;
        player.lastMoved = diceValue;
      } else {
        const buffer1 = game.gameState.buffers[0];
        buffer1.level += diceValue;
        player.lastMoved = diceValue;
      }

      // Avanzar al siguiente jugador
      game.gameState.currentPlayer = 2;

      const currentTotalInventory = game.gameState.players.reduce((sum, p) => sum + p.inventory, 0);
      game.gameState.totalInventoryHistory.push(currentTotalInventory);

      io.to(roomId).emit('gameStateUpdate', {
        gameState: game.gameState
      });
      return;
    }

    // Calcular movimiento disponible para jugadores 2-6
    let available = 0;
    let maxMove = 0;

    if (game.gameState.mode === 'coupled') {
      const previousPlayer = game.gameState.players[currentPlayer - 2];
      available = previousPlayer.inventory;
      maxMove = Math.min(previousPlayer.inventory, diceValue);
    } else {
      if (currentPlayer === 2) {
        available = game.gameState.buffers[0].level;
        maxMove = Math.min(diceValue, game.gameState.buffers[0].level);
      } else if (currentPlayer === 6) {
        available = game.gameState.buffers[1].level;
        maxMove = Math.min(diceValue, game.gameState.buffers[1].level);
      } else if (currentPlayer === 5) {
        const previousPlayer = game.gameState.players[3];
        available = previousPlayer.inventory;
        maxMove = Math.min(previousPlayer.inventory, diceValue);
      } else {
        const previousPlayer = game.gameState.players[currentPlayer - 2];
        available = previousPlayer.inventory;
        maxMove = Math.min(previousPlayer.inventory, diceValue);
      }
    }

    game.gameState.waitingForMove = {
      diceValue,
      available,
      maxMove,
      playerName: player.name
    };

    io.to(roomId).emit('diceRolled', {
      gameState: game.gameState,
      waitingForMove: game.gameState.waitingForMove
    });
  });

  // Mover fichas
  socket.on('movePieces', ({ roomId, moveValue }) => {
    const game = games.get(roomId);
    if (!game || !game.gameState) return;

    const currentPlayer = game.gameState.currentPlayer;
    const player = game.gameState.players[currentPlayer - 1];
    const moved = moveValue;

    game.gameState.waitingForMove = null;

    // Lógica de movimiento según el modo
    let needsReplenishment = null;

    if (game.gameState.mode === 'coupled') {
      if (currentPlayer === 1) {
        player.inventory += moved;
        player.lastMoved = moved;
      } else if (currentPlayer === 6) {
        const previousPlayer = game.gameState.players[4];
        previousPlayer.inventory -= moved;
        game.gameState.throughput += moved;
        player.lastMoved = moved;
      } else {
        const previousPlayer = game.gameState.players[currentPlayer - 2];
        previousPlayer.inventory -= moved;
        player.inventory += moved;
        player.lastMoved = moved;
      }
    } else {
      if (currentPlayer === 1) {
        const buffer1 = game.gameState.buffers[0];
        buffer1.level += moved;
        player.lastMoved = moved;
      } else if (currentPlayer === 2) {
        const buffer1 = game.gameState.buffers[0];
        buffer1.level -= moved;
        player.inventory += moved;
        player.lastMoved = moved;

        if (buffer1.level < buffer1.target) {
          needsReplenishment = {
            bufferId: 1,
            amount: buffer1.target - buffer1.level
          };
          game.gameState.needsReplenishment = needsReplenishment;
        }
      } else if (currentPlayer === 5) {
        const buffer2 = game.gameState.buffers[1];
        const previousPlayer = game.gameState.players[3];
        previousPlayer.inventory -= moved;
        buffer2.level += moved;
        player.lastMoved = moved;
      } else if (currentPlayer === 6) {
        const buffer2 = game.gameState.buffers[1];
        buffer2.level -= moved;
        game.gameState.throughput += moved;
        player.lastMoved = moved;

        if (buffer2.level < buffer2.target) {
          needsReplenishment = {
            bufferId: 2,
            amount: buffer2.target - buffer2.level
          };
          game.gameState.needsReplenishment = needsReplenishment;
        }
      } else {
        const previousPlayer = game.gameState.players[currentPlayer - 2];
        previousPlayer.inventory -= moved;
        player.inventory += moved;
        player.lastMoved = moved;
      }
    }

    // Avanzar jugador si no hay reposición
    if (!needsReplenishment) {
      if (currentPlayer < 6) {
        game.gameState.currentPlayer++;
      } else {
        game.gameState.currentPlayer = 1;
        game.gameState.currentRound++;
        game.gameState.players.forEach(p => {
          p.lastMoved = null;
          p.lastRoll = null;
        });

        // Verificar si el juego terminó
        if (checkGameComplete(game.gameState)) {
          game.gameState.isComplete = true;
        }
      }
    }

    const currentTotalInventory = game.gameState.players.reduce((sum, p) => sum + p.inventory, 0);
    game.gameState.totalInventoryHistory.push(currentTotalInventory);

    io.to(roomId).emit('gameStateUpdate', {
      gameState: game.gameState
    });
  });

  // Reponer buffer
  socket.on('replenishBuffer', ({ roomId }) => {
    const game = games.get(roomId);
    if (!game || !game.gameState || !game.gameState.needsReplenishment) return;

    const bufferId = game.gameState.needsReplenishment.bufferId;
    const buffer = game.gameState.buffers[bufferId - 1];

    buffer.level = buffer.target;
    buffer.replenishments++;
    game.gameState.needsReplenishment = null;

    const currentPlayer = game.gameState.currentPlayer;

    if (currentPlayer < 6) {
      game.gameState.currentPlayer++;
    } else {
      game.gameState.currentPlayer = 1;
      game.gameState.currentRound++;
      game.gameState.players.forEach(p => {
        p.lastMoved = null;
        p.lastRoll = null;
      });

      if (checkGameComplete(game.gameState)) {
        game.gameState.isComplete = true;
      }
    }

    const currentTotalInventory = game.gameState.players.reduce((sum, p) => sum + p.inventory, 0);
    game.gameState.totalInventoryHistory.push(currentTotalInventory);

    io.to(roomId).emit('gameStateUpdate', {
      gameState: game.gameState
    });
  });

  // Terminar juego
  socket.on('endGame', ({ roomId }) => {
    const game = games.get(roomId);
    if (!game || !game.gameState) return;

    game.gameState.isComplete = true;
    io.to(roomId).emit('gameStateUpdate', { gameState: game.gameState });
  });

  // Iniciar siguiente ronda (coupled -> decoupled)
  socket.on('startNextRound', ({ roomId }) => {
    const game = games.get(roomId);
    if (!game) return;

    const gameState = game.initializeGame(
      game.gameState.version,
      game.gameState.selectedRounds,
      'decoupled'
    );

    io.to(roomId).emit('gameStarted', { gameState });
  });

  // Desconexión
  socket.on('disconnect', () => {
    console.log('Cliente desconectado:', socket.id);

    if (socket.roomId) {
      const game = games.get(socket.roomId);
      if (game) {
        const isEmpty = game.removePlayer(socket.id);

        if (isEmpty) {
          games.delete(socket.roomId);
          console.log(`Sala ${socket.roomId} eliminada`);
        } else {
          io.to(socket.roomId).emit('playerListUpdate', {
            players: game.players
          });
        }
      }
    }
  });
});

function checkGameComplete(gameState) {
  if (gameState.version === 'A') {
    return gameState.currentRound > 10;
  } else {
    return gameState.throughput >= 35;
  }
}

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});
