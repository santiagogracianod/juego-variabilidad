import React, { useState } from 'react';
import '../styles/WelcomeScreen.css';

function WelcomeScreen({ onJoinRoom, error }) {
  const [playerName, setPlayerName] = useState('');
  const [roomId, setRoomId] = useState('');
  const [selectedVersion, setSelectedVersion] = useState(null);
  const [showRoomInput, setShowRoomInput] = useState(false);

  const handleVersionSelect = (version) => {
    setSelectedVersion(version);
    setShowRoomInput(true);
  };

  const handleJoin = () => {
    if (!playerName.trim() || !roomId.trim()) {
      alert('Por favor ingresa tu nombre y el código de sala');
      return;
    }
    onJoinRoom(roomId.toUpperCase(), playerName.trim());
  };

  const generateRoomId = () => {
    const randomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    setRoomId(randomId);
  };

  if (!showRoomInput) {
    return (
      <div className="welcome-container">
        <h1 className="game-title">🎲 Juego de Variabilidad</h1>
        <p className="game-subtitle">Factory Physics • DDMRP • Ley de Variabilidad</p>

        <div className="version-selector">
          <div className="version-card" onClick={() => handleVersionSelect('A')}>
            <div className="version-icon">📊</div>
            <h2 className="version-title">Versión A</h2>
            <h3 className="version-subtitle">Rondas Fijas</h3>
            <p className="version-description">
              Juega exactamente 10 rondas y observa cuántas fichas logran completar el sistema.
            </p>
          </div>

          <div className="version-card" onClick={() => handleVersionSelect('B')}>
            <div className="version-icon">⏱️</div>
            <h2 className="version-title">Versión B</h2>
            <h3 className="version-subtitle">Throughput Fijo</h3>
            <p className="version-description">
              Completa exactamente 35 fichas y mide cuántas rondas necesitas.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="welcome-container">
      <h1 className="game-title">🎮 Unirse al Juego</h1>
      <p className="game-subtitle">Versión {selectedVersion} - Modo Multijugador</p>

      <div className="join-form">
        <div className="input-group">
          <label htmlFor="playerName">Tu Nombre</label>
          <input
            type="text"
            id="playerName"
            placeholder="Ingresa tu nombre"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            maxLength={15}
            className="input-field"
          />
        </div>

        <div className="input-group">
          <label htmlFor="roomId">Código de Sala</label>
          <div className="room-input-container">
            <input
              type="text"
              id="roomId"
              placeholder="Código de sala (ej: ABC123)"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value.toUpperCase())}
              maxLength={10}
              className="input-field"
            />
            <button onClick={generateRoomId} className="btn-generate">
              🎲 Generar
            </button>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="button-group">
          <button onClick={() => setShowRoomInput(false)} className="btn btn-secondary">
            ← Volver
          </button>
          <button onClick={handleJoin} className="btn btn-primary">
            Unirse a la Sala 🚀
          </button>
        </div>

        <div className="info-box">
          <h4>💡 ¿Cómo funciona?</h4>
          <ul>
            <li>El anfitrión genera un código de sala y lo comparte</li>
            <li>Los demás jugadores se unen con ese código</li>
            <li>Se necesitan hasta 6 jugadores para comenzar</li>
            <li>El anfitrión inicia el juego cuando todos estén listos</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default WelcomeScreen;
