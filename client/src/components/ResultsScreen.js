import React from 'react';
import '../styles/ResultsScreen.css';

function ResultsScreen({ gameState, onPlayAgain }) {
  const totalInventory = gameState.players.reduce((sum, p) => sum + p.inventory, 0);
  const avgInventory = (
    gameState.totalInventoryHistory.reduce((a, b) => a + b, 0) /
    gameState.totalInventoryHistory.length
  ).toFixed(1);
  const maxInventory = Math.max(...gameState.totalInventoryHistory);

  const results = {
    version: gameState.version,
    mode: gameState.mode,
    rounds: gameState.currentRound - 1,
    throughput: gameState.throughput,
    finalInventory: totalInventory,
    avgInventory,
    maxInventory,
    bufferReplenishments: gameState.mode === 'decoupled' && gameState.buffers ? {
      buffer1: gameState.buffers[0].replenishments,
      buffer2: gameState.buffers[1].replenishments
    } : null
  };

  return (
    <div className="results-container">
      <h1 className="game-title">🏆 Resultados del Juego</h1>
      <p className="game-subtitle">
        {gameState.mode === 'coupled' ? 'Ronda 1 - Sistema Acoplado' : 'Ronda 2 - Sistema Desacoplado'}
      </p>

      <div className="results-grid">
        <div className="result-card">
          <div className="result-icon">🎯</div>
          <div className="result-label">
            {results.version === 'A' ? 'Throughput Total' : 'Rondas Completadas'}
          </div>
          <div className="result-value">
            {results.version === 'A' ? results.throughput : results.rounds}
          </div>
        </div>

        <div className="result-card">
          <div className="result-icon">📦</div>
          <div className="result-label">Inventario Promedio</div>
          <div className="result-value">{results.avgInventory}</div>
        </div>

        <div className="result-card">
          <div className="result-icon">📈</div>
          <div className="result-label">Inventario Máximo</div>
          <div className="result-value">{results.maxInventory}</div>
        </div>

        <div className="result-card">
          <div className="result-icon">💼</div>
          <div className="result-label">Inventario Final</div>
          <div className="result-value">{results.finalInventory}</div>
        </div>

        {results.bufferReplenishments && (
          <>
            <div className="result-card">
              <div className="result-icon">🔄</div>
              <div className="result-label">Reposiciones Buffer 1</div>
              <div className="result-value">{results.bufferReplenishments.buffer1}</div>
            </div>

            <div className="result-card">
              <div className="result-icon">🔄</div>
              <div className="result-label">Reposiciones Buffer 2</div>
              <div className="result-value">{results.bufferReplenishments.buffer2}</div>
            </div>
          </>
        )}
      </div>

      <div className="educational-section">
        <h3 className="educational-title">💡 Lección Clave</h3>
        <p className="educational-content">
          {gameState.mode === 'coupled'
            ? 'En sistemas acoplados, la variabilidad se propaga y amplifica, degradando el rendimiento por debajo de la capacidad promedio.'
            : 'El desacople estratégico mediante buffers DDMRP protege el flujo y maximiza el throughput, absorbiendo la variabilidad sin propagarla.'}
        </p>
      </div>

      <div className="player-stats">
        <h3>📊 Estadísticas por Jugador</h3>
        <div className="players-stats-grid">
          {gameState.players.map((player) => (
            <div key={player.id} className="player-stat-card">
              <div className="player-stat-avatar">{player.avatar}</div>
              <div className="player-stat-name">{player.name}</div>
              <div className="player-stat-info">
                Inventario Final: <strong>{player.inventory}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button className="btn btn-primary btn-large" onClick={onPlayAgain}>
        🔄 Jugar Otra Vez
      </button>
    </div>
  );
}

export default ResultsScreen;
