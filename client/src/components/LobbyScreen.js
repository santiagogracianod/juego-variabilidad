import React, { useState } from 'react';
import { getSocket } from '../utils/socket';
import '../styles/LobbyScreen.css';

function LobbyScreen({ roomId, players, playerInfo, isHost }) {
  const [selectedRounds, setSelectedRounds] = useState('both');
  const socket = getSocket();

  const handleReady = () => {
    socket.emit('playerReady', { roomId });
  };

  const handleStartGame = () => {
    if (players.length < 6) {
      if (!window.confirm(`Solo hay ${players.length} jugadores. ¿Deseas comenzar de todas formas?`)) {
        return;
      }
    }

    const allReady = players.every(p => p.isReady || p.isHost);
    if (!allReady) {
      alert('Algunos jugadores no están listos');
      return;
    }

    // Obtener la versión del código de sala o configuración previa
    const version = 'A'; // Esto debería venir de la configuración inicial
    socket.emit('startGame', { roomId, version, selectedRounds });
  };

  const myPlayer = players.find(p => p.socketId === playerInfo.socketId);

  return (
    <div className="lobby-container">
      <h1 className="game-title">📋 Sala de Espera</h1>
      <p className="room-code">Código de Sala: <strong>{roomId}</strong></p>
      <p className="game-subtitle">Comparte este código con los demás jugadores</p>

      <div className="players-waiting">
        <h2>Jugadores ({players.length}/6)</h2>
        <div className="players-grid-lobby">
          {players.map((player) => (
            <div
              key={player.socketId}
              className={`player-card ${player.isReady ? 'ready' : ''} ${
                player.socketId === playerInfo.socketId ? 'current-player' : ''
              }`}
            >
              <div className="player-avatar-large">{player.avatar}</div>
              <div className="player-name">{player.name}</div>
              {player.isHost && <div className="host-badge">👑 Anfitrión</div>}
              {player.isReady && !player.isHost && <div className="ready-badge">✓ Listo</div>}
              {player.socketId === playerInfo.socketId && !player.isHost && (
                <div className="current-badge">Tú</div>
              )}
            </div>
          ))}

          {/* Espacios vacíos */}
          {Array.from({ length: 6 - players.length }).map((_, i) => (
            <div key={`empty-${i}`} className="player-card empty">
              <div className="player-avatar-large">❓</div>
              <div className="player-name">Esperando...</div>
            </div>
          ))}
        </div>
      </div>

      {isHost && (
        <div className="host-controls">
          <h3>Configuración del Juego</h3>
          <div className="rounds-selector">
            <label>¿Qué rondas deseas jugar?</label>
            <div className="btn-group-rounds">
              <button
                className={`btn-round ${selectedRounds === 'both' ? 'active' : ''}`}
                onClick={() => setSelectedRounds('both')}
              >
                Ambas Rondas
              </button>
              <button
                className={`btn-round ${selectedRounds === 'round1' ? 'active' : ''}`}
                onClick={() => setSelectedRounds('round1')}
              >
                Solo Ronda 1
              </button>
              <button
                className={`btn-round ${selectedRounds === 'round2' ? 'active' : ''}`}
                onClick={() => setSelectedRounds('round2')}
              >
                Solo Ronda 2
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="lobby-actions">
        {!isHost && (
          <button
            onClick={handleReady}
            className={`btn ${myPlayer?.isReady ? 'btn-secondary' : 'btn-primary'}`}
          >
            {myPlayer?.isReady ? '✓ Listo' : 'Marcar como Listo'}
          </button>
        )}

        {isHost && (
          <button onClick={handleStartGame} className="btn btn-primary btn-large">
            🚀 Iniciar Juego
          </button>
        )}
      </div>

      <div className="instructions-compact">
        <h4>⚡ Instrucciones Rápidas</h4>
        <ul>
          <li>6 jugadores trabajando en línea secuencial</li>
          <li>Cada jugador lanza un dado y decide cuántas fichas mover</li>
          <li>Ronda 1: Sistema acoplado (sin buffers)</li>
          <li>Ronda 2: Sistema desacoplado (con buffers DDMRP)</li>
        </ul>
      </div>
    </div>
  );
}

export default LobbyScreen;
