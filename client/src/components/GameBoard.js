import React, { useState, useEffect, useRef } from 'react';
import { getSocket } from '../utils/socket';
import PlayerNode from './PlayerNode';
import InventoryBox from './InventoryBox';
import BufferNode from './BufferNode';
import ThroughputBox from './ThroughputBox';
import '../styles/GameBoard.css';

function GameBoard({ gameState, playerInfo, roomId }) {
  const [userInput, setUserInput] = useState('');
  const [inputError, setInputError] = useState(false);
  const [shortageAlert, setShortageAlert] = useState(null);
  const inputRef = useRef(null);
  const socket = getSocket();

  const currentPlayer = gameState.players[gameState.currentPlayer - 1];
  const isMyTurn = currentPlayer.socketId === playerInfo.socketId;
  const waitingForMove = gameState.waitingForMove;

  useEffect(() => {
    if (waitingForMove && isMyTurn && inputRef.current) {
      inputRef.current.focus();
    }
  }, [waitingForMove, isMyTurn]);

  const handleRollDice = () => {
    if (!isMyTurn || waitingForMove) return;
    setShortageAlert(null);
    socket.emit('rollDice', { roomId });
  };

  const handleMoveSubmit = () => {
    if (!waitingForMove) return;

    const moveValue = parseInt(userInput);
    const correctMove = waitingForMove.maxMove;

    if (isNaN(moveValue) || moveValue < 0) {
      setInputError(true);
      setShortageAlert({
        error: '¡Debes ingresar un número válido!'
      });
      setTimeout(() => setInputError(false), 500);
      return;
    }

    if (moveValue !== correctMove) {
      setInputError(true);
      setShortageAlert({
        error: `¡Debes mover exactamente ${correctMove} ${correctMove === 1 ? 'ficha' : 'fichas'}!`
      });
      setTimeout(() => setInputError(false), 500);
      return;
    }

    setUserInput('');
    setInputError(false);
    socket.emit('movePieces', { roomId, moveValue });
  };

  const handleReplenishment = () => {
    socket.emit('replenishBuffer', { roomId });
  };

  const handleEndGame = () => {
    if (window.confirm('¿Estás seguro de terminar el juego?')) {
      socket.emit('endGame', { roomId });
    }
  };

  return (
    <div className="game-board">
      <div className="game-header">
        <h1 className="game-title-small">
          {gameState.mode === 'coupled' ? '🔗 Ronda 1 - Sistema Acoplado' : '🔓 Ronda 2 - Sistema Desacoplado'}
        </h1>
        <div className="game-stats">
          <span className="stat">Ronda: <strong>{gameState.currentRound}</strong></span>
          <span className="stat">Throughput: <strong>{gameState.throughput}</strong></span>
          <span className="stat">Turno: <strong>{currentPlayer.name}</strong></span>
        </div>
      </div>

      <div className="players-grid-game">
        {gameState.mode === 'coupled' ? (
          <>
            <PlayerNode player={gameState.players[0]} isActive={gameState.currentPlayer === 1} />
            <InventoryBox inventory={gameState.players[0].inventory} label={`→ ${gameState.players[1].name}`} />
            <PlayerNode player={gameState.players[1]} isActive={gameState.currentPlayer === 2} />
            <InventoryBox inventory={gameState.players[1].inventory} label={`→ ${gameState.players[2].name}`} />

            <PlayerNode player={gameState.players[2]} isActive={gameState.currentPlayer === 3} />
            <InventoryBox inventory={gameState.players[2].inventory} label={`→ ${gameState.players[3].name}`} />
            <PlayerNode player={gameState.players[3]} isActive={gameState.currentPlayer === 4} />
            <InventoryBox inventory={gameState.players[3].inventory} label={`→ ${gameState.players[4].name}`} />

            <PlayerNode player={gameState.players[4]} isActive={gameState.currentPlayer === 5} />
            <InventoryBox inventory={gameState.players[4].inventory} label={`→ ${gameState.players[5].name}`} />
            <PlayerNode player={gameState.players[5]} isActive={gameState.currentPlayer === 6} />
            <ThroughputBox value={gameState.throughput} />
          </>
        ) : (
          <>
            <PlayerNode player={gameState.players[0]} isActive={gameState.currentPlayer === 1} />
            <BufferNode buffer={gameState.buffers[0]} label="Buffer 1" />
            <PlayerNode player={gameState.players[1]} isActive={gameState.currentPlayer === 2} />
            <InventoryBox inventory={gameState.players[1].inventory} label={`→ ${gameState.players[2].name}`} />

            <PlayerNode player={gameState.players[2]} isActive={gameState.currentPlayer === 3} />
            <InventoryBox inventory={gameState.players[2].inventory} label={`→ ${gameState.players[3].name}`} />
            <PlayerNode player={gameState.players[3]} isActive={gameState.currentPlayer === 4} />
            <InventoryBox inventory={gameState.players[3].inventory} label={`→ ${gameState.players[4].name}`} />

            <PlayerNode player={gameState.players[4]} isActive={gameState.currentPlayer === 5} />
            <BufferNode buffer={gameState.buffers[1]} label="Buffer 2" />
            <PlayerNode player={gameState.players[5]} isActive={gameState.currentPlayer === 6} />
            <ThroughputBox value={gameState.throughput} />
          </>
        )}
      </div>

      {/* Panel de información lateral */}
      <div className="info-panel">
        <div className="info-section">
          <div className="info-section-title">Ronda</div>
          <div className="info-round-number">{gameState.currentRound}</div>
        </div>

        <div className="info-section">
          <div className="info-section-title">Turno</div>
          <div className="info-player-name">{currentPlayer.name}</div>
          {isMyTurn && <div className="your-turn-badge">¡Tu turno!</div>}
        </div>

        <div className="info-section">
          <div className="info-section-title">Throughput</div>
          <div className="info-throughput">{gameState.throughput}</div>
        </div>

        {waitingForMove && isMyTurn && (
          <div className="info-section move-input-section">
            <div className="info-title">{waitingForMove.playerName}</div>
            <div className="info-dice">🎲 {waitingForMove.diceValue}</div>
            <div className="info-row"><strong>Tiró:</strong> {waitingForMove.diceValue}</div>
            <div className="info-row"><strong>Disponible:</strong> {waitingForMove.available}</div>

            <div className="info-input-group">
              <label className="info-input-label">¿Cuántas mover?</label>
              <input
                ref={inputRef}
                type="number"
                className={`info-input ${inputError ? 'error' : ''}`}
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleMoveSubmit();
                  }
                }}
                min="0"
                max={waitingForMove.maxMove}
                placeholder="0"
              />
              <button className="info-button" onClick={handleMoveSubmit}>
                ✓ Mover
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Controles */}
      <div className="controls-container">
        <button
          className="dice-button"
          onClick={handleRollDice}
          disabled={!isMyTurn || waitingForMove}
        >
          {waitingForMove ? '⏳ Esperando decisión...' : isMyTurn ? '🎲 Lanzar Dado' : '⏸️ Esperando turno...'}
        </button>

        <button className="end-game-button" onClick={handleEndGame}>
          🏁 Terminar Juego
        </button>
      </div>

      {/* Modal de reposición */}
      {gameState.needsReplenishment && isMyTurn && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-title">⚠️ Reposición Requerida</div>
            <div className="modal-message">
              El <strong>Buffer {gameState.needsReplenishment.bufferId}</strong> bajó de 5 fichas.
              <br /><br />
              Se deben reponer <span className="highlight">{gameState.needsReplenishment.amount} {gameState.needsReplenishment.amount === 1 ? 'ficha' : 'fichas'}</span> para volver a 5 unidades.
            </div>
            <button className="btn btn-primary btn-large" onClick={handleReplenishment}>
              ✅ Reponer Buffer
            </button>
          </div>
        </div>
      )}

      {/* Alerta de escasez */}
      {shortageAlert && (
        <div className="shortage-alert">
          <div className="shortage-icon">{shortageAlert.error ? '❌' : '😅'}</div>
          <div className="shortage-message">
            {shortageAlert.error || `No pudiste mover todas las fichas que querías`}
          </div>
        </div>
      )}
    </div>
  );
}

export default GameBoard;
