import React from 'react';

function PlayerNode({ player, isActive }) {
  return (
    <div className="player-container">
      <div className={`player-node ${isActive ? 'active' : ''}`}>
        <div className="player-avatar">{player.avatar}</div>
        {player.lastRoll && (
          <div className="player-dice">{player.lastRoll}</div>
        )}
      </div>
      <div className="player-label">{player.name}</div>
    </div>
  );
}

export default PlayerNode;
