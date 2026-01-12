import React, { useState, useEffect } from 'react';
import { initSocket, getSocket } from './utils/socket';
import WelcomeScreen from './components/WelcomeScreen';
import LobbyScreen from './components/LobbyScreen';
import GameBoard from './components/GameBoard';
import ResultsScreen from './components/ResultsScreen';
import './styles/App.css';

function App() {
  const [screen, setScreen] = useState('welcome'); // welcome, lobby, game, results
  const [roomId, setRoomId] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [playerInfo, setPlayerInfo] = useState(null);
  const [players, setPlayers] = useState([]);
  const [gameState, setGameState] = useState(null);
  const [isHost, setIsHost] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const socket = initSocket();

    socket.on('playerJoined', ({ player, players, isHost }) => {
      setPlayerInfo(player);
      setPlayers(players);
      setIsHost(isHost);
      setScreen('lobby');
      setError('');
    });

    socket.on('playerListUpdate', ({ players }) => {
      setPlayers(players);
    });

    socket.on('gameStarted', ({ gameState }) => {
      setGameState(gameState);
      setScreen('game');
    });

    socket.on('diceRolled', ({ gameState }) => {
      setGameState(gameState);
    });

    socket.on('gameStateUpdate', ({ gameState }) => {
      setGameState(gameState);

      // Si el juego se completa, mostrar resultados
      if (gameState.isComplete) {
        setTimeout(() => setScreen('results'), 1500);
      }
    });

    socket.on('error', ({ message }) => {
      setError(message);
    });

    return () => {
      socket.off('playerJoined');
      socket.off('playerListUpdate');
      socket.off('gameStarted');
      socket.off('diceRolled');
      socket.off('gameStateUpdate');
      socket.off('error');
    };
  }, []);

  const handleJoinRoom = (room, name) => {
    const socket = getSocket();
    setRoomId(room);
    setPlayerName(name);
    socket.emit('joinRoom', { roomId: room, playerName: name });
  };

  const resetGame = () => {
    setScreen('welcome');
    setRoomId('');
    setPlayerName('');
    setPlayerInfo(null);
    setPlayers([]);
    setGameState(null);
    setIsHost(false);
    setError('');

    const socket = getSocket();
    socket.disconnect();
    initSocket();
  };

  return (
    <div className="App">
      {screen === 'welcome' && (
        <WelcomeScreen
          onJoinRoom={handleJoinRoom}
          error={error}
        />
      )}

      {screen === 'lobby' && (
        <LobbyScreen
          roomId={roomId}
          players={players}
          playerInfo={playerInfo}
          isHost={isHost}
        />
      )}

      {screen === 'game' && gameState && (
        <GameBoard
          gameState={gameState}
          playerInfo={playerInfo}
          roomId={roomId}
        />
      )}

      {screen === 'results' && gameState && (
        <ResultsScreen
          gameState={gameState}
          onPlayAgain={resetGame}
        />
      )}
    </div>
  );
}

export default App;
