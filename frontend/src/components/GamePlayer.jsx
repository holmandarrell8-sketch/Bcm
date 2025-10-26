import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from './ui/button';
import { ArrowLeft, Pause, Play, RotateCcw, Save, Trophy } from 'lucide-react';
import { toast } from 'sonner';
import SnakeGame from './games/SnakeGame';
import TetrisGame from './games/TetrisGame';
import PongGame from './games/PongGame';
import BreakoutGame from './games/BreakoutGame';
import SaveStatesPanel from './SaveStatesPanel';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const GamePlayer = () => {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [currentScore, setCurrentScore] = useState(0);
  const [showSaveStates, setShowSaveStates] = useState(false);
  const gameInstanceRef = useRef(null);

  useEffect(() => {
    fetchGame();
    return () => {
      // Cleanup game on unmount
      if (gameInstanceRef.current && gameInstanceRef.current.destroy) {
        gameInstanceRef.current.destroy();
      }
    };
  }, [gameId]);

  const fetchGame = async () => {
    try {
      const response = await axios.get(`${API}/games/${gameId}`);
      setGame(response.data);
      
      // Update game stats
      await axios.patch(`${API}/games/${gameId}`, {
        lastPlayed: new Date().toISOString(),
        timesPlayed: (response.data.timesPlayed || 0) + 1
      });
    } catch (error) {
      console.error('Error fetching game:', error);
      toast.error('Failed to load game');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleScoreUpdate = async (score) => {
    setCurrentScore(score);
    
    // Update high score if current score is higher
    if (game && score > game.highScore) {
      try {
        await axios.patch(`${API}/games/${gameId}`, {
          highScore: score
        });
        setGame(prev => ({ ...prev, highScore: score }));
      } catch (error) {
        console.error('Error updating high score:', error);
      }
    }
  };

  const handlePauseToggle = () => {
    setIsPaused(!isPaused);
    if (gameInstanceRef.current) {
      if (isPaused) {
        gameInstanceRef.current.resume?.();
      } else {
        gameInstanceRef.current.pause?.();
      }
    }
  };

  const handleRestart = () => {
    if (gameInstanceRef.current && gameInstanceRef.current.restart) {
      gameInstanceRef.current.restart();
      setCurrentScore(0);
      setIsPaused(false);
    }
  };

  const handleSaveState = async () => {
    if (!gameInstanceRef.current || !gameInstanceRef.current.getState) {
      toast.error('Cannot save state for this game');
      return;
    }

    const stateName = prompt('Enter a name for this save state:');
    if (!stateName) return;

    try {
      const stateData = gameInstanceRef.current.getState();
      await axios.post(`${API}/game-states`, {
        gameId: game.id,
        gameName: game.name,
        gameType: game.type,
        stateName,
        stateData,
        score: currentScore
      });
      toast.success('Game state saved!');
    } catch (error) {
      console.error('Error saving game state:', error);
      toast.error('Failed to save game state');
    }
  };

  const handleLoadState = (stateData) => {
    if (gameInstanceRef.current && gameInstanceRef.current.loadState) {
      gameInstanceRef.current.loadState(stateData.stateData);
      setCurrentScore(stateData.score);
      setShowSaveStates(false);
      toast.success('Game state loaded!');
    }
  };

  const renderGame = () => {
    if (!game) return null;

    const gameProps = {
      onScoreUpdate: handleScoreUpdate,
      gameInstanceRef
    };

    switch (game.type) {
      case 'snake':
        return <SnakeGame {...gameProps} />;
      case 'tetris':
        return <TetrisGame {...gameProps} />;
      case 'pong':
        return <PongGame {...gameProps} />;
      case 'breakout':
        return <BreakoutGame {...gameProps} />;
      default:
        return <div>Unknown game type</div>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading game...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button
              onClick={() => navigate('/')}
              variant="outline"
              className="border-slate-600 hover:bg-slate-800"
              data-testid="back-button"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold gradient-text" data-testid="game-title">{game?.name}</h1>
              <p className="text-gray-400 text-sm">{game?.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="glass px-4 py-2 rounded-lg">
              <div className="text-sm text-gray-400">Score</div>
              <div className="text-2xl font-bold text-amber-400" data-testid="current-score">{currentScore}</div>
            </div>
            <div className="glass px-4 py-2 rounded-lg">
              <div className="text-sm text-gray-400">High Score</div>
              <div className="text-2xl font-bold text-violet-400" data-testid="high-score">{game?.highScore || 0}</div>
            </div>
          </div>
        </div>

        {/* Game Controls */}
        <div className="flex gap-3 mb-6">
          <Button
            onClick={handlePauseToggle}
            className="bg-blue-600 hover:bg-blue-700"
            data-testid="pause-button"
          >
            {isPaused ? <Play className="w-4 h-4 mr-2" /> : <Pause className="w-4 h-4 mr-2" />}
            {isPaused ? 'Resume' : 'Pause'}
          </Button>
          <Button
            onClick={handleRestart}
            className="bg-orange-600 hover:bg-orange-700"
            data-testid="restart-button"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Restart
          </Button>
          <Button
            onClick={handleSaveState}
            className="bg-green-600 hover:bg-green-700"
            data-testid="save-state-button"
          >
            <Save className="w-4 h-4 mr-2" />
            Save State
          </Button>
          <Button
            onClick={() => setShowSaveStates(!showSaveStates)}
            variant="outline"
            className="border-violet-500/50 text-violet-400 hover:bg-violet-500/10"
            data-testid="load-state-button"
          >
            <Trophy className="w-4 h-4 mr-2" />
            Load State
          </Button>
        </div>

        {/* Game Area */}
        <div className="flex gap-6">
          <div className="flex-1">
            <div className="glass rounded-xl p-6 game-canvas-container">
              {renderGame()}
            </div>
            
            {/* Game Info */}
            <div className="mt-6 glass rounded-lg p-4">
              <h3 className="font-bold mb-2">Controls</h3>
              <div className="grid grid-cols-2 gap-2 text-sm text-gray-400">
                <div>Arrow Keys: Move</div>
                <div>Space: Action</div>
                <div>P: Pause</div>
                <div>R: Restart</div>
              </div>
            </div>
          </div>

          {/* Save States Panel */}
          {showSaveStates && (
            <div className="w-80">
              <SaveStatesPanel
                gameId={gameId}
                onLoadState={handleLoadState}
                onClose={() => setShowSaveStates(false)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GamePlayer;
