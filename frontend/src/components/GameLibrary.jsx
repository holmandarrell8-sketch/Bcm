import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from './ui/button';
import { Gamepad2, Play, Trash2, Settings as SettingsIcon, Clock, Trophy } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const GameLibrary = () => {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const defaultGames = [
    {
      name: 'Snake Classic',
      type: 'snake',
      description: 'Control the snake, eat food, and grow longer without hitting walls or yourself!',
      thumbnail: '🐍'
    },
    {
      name: 'Tetris',
      type: 'tetris',
      description: 'Stack falling blocks and clear lines to score points in this timeless puzzle game.',
      thumbnail: '🟦'
    },
    {
      name: 'Pong',
      type: 'pong',
      description: 'Classic paddle game - bounce the ball and score against the AI opponent.',
      thumbnail: '🏓'
    },
    {
      name: 'Breakout',
      type: 'breakout',
      description: 'Break all the bricks with your ball while keeping it from falling off the screen!',
      thumbnail: '🧱'
    }
  ];

  useEffect(() => {
    fetchGames();
  }, []);

  const fetchGames = async () => {
    try {
      const response = await axios.get(`${API}/games`);
      if (response.data.length === 0) {
        // Initialize with default games
        await initializeDefaultGames();
      } else {
        setGames(response.data);
      }
    } catch (error) {
      console.error('Error fetching games:', error);
      toast.error('Failed to load games');
    } finally {
      setLoading(false);
    }
  };

  const initializeDefaultGames = async () => {
    try {
      const createdGames = [];
      for (const game of defaultGames) {
        const response = await axios.post(`${API}/games`, game);
        createdGames.push(response.data);
      }
      setGames(createdGames);
      toast.success('Game library initialized!');
    } catch (error) {
      console.error('Error initializing games:', error);
      toast.error('Failed to initialize games');
    }
  };

  const handlePlayGame = (gameId) => {
    navigate(`/play/${gameId}`);
  };

  const handleDeleteGame = async (gameId, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this game?')) {
      try {
        await axios.delete(`${API}/games/${gameId}`);
        setGames(games.filter(g => g.id !== gameId));
        toast.success('Game deleted successfully');
      } catch (error) {
        console.error('Error deleting game:', error);
        toast.error('Failed to delete game');
      }
    }
  };

  const formatLastPlayed = (timestamp) => {
    if (!timestamp) return 'Never';
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Gamepad2 className="w-16 h-16 mx-auto mb-4 text-violet-500 animate-bounce" />
          <p className="text-xl text-gray-300">Loading games...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 md:p-12">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-12 fade-in-up">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-5xl md:text-6xl font-bold mb-3 gradient-text" data-testid="library-title">
              RetroVault
            </h1>
            <p className="text-lg text-gray-400">Your classic arcade collection</p>
          </div>
          <Button
            onClick={() => navigate('/settings')}
            className="bg-slate-800 hover:bg-slate-700 text-white border border-slate-600"
            data-testid="settings-button"
          >
            <SettingsIcon className="w-5 h-5 mr-2" />
            Settings
          </Button>
        </div>

        {/* Stats Bar */}
        <div className="glass rounded-lg p-6 flex gap-8 items-center">
          <div className="flex items-center gap-3">
            <Gamepad2 className="w-6 h-6 text-violet-400" />
            <div>
              <p className="text-2xl font-bold">{games.length}</p>
              <p className="text-sm text-gray-400">Games</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Trophy className="w-6 h-6 text-amber-400" />
            <div>
              <p className="text-2xl font-bold">
                {games.reduce((sum, g) => sum + (g.highScore || 0), 0)}
              </p>
              <p className="text-sm text-gray-400">Total Score</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Clock className="w-6 h-6 text-cyan-400" />
            <div>
              <p className="text-2xl font-bold">
                {games.reduce((sum, g) => sum + (g.timesPlayed || 0), 0)}
              </p>
              <p className="text-sm text-gray-400">Games Played</p>
            </div>
          </div>
        </div>
      </div>

      {/* Game Grid */}
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {games.map((game, index) => (
            <div
              key={game.id}
              className="game-card glass rounded-xl p-6 cursor-pointer"
              onClick={() => handlePlayGame(game.id)}
              data-testid={`game-card-${game.type}`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Game Icon */}
              <div className="text-6xl mb-4 text-center">{game.thumbnail}</div>

              {/* Game Info */}
              <h3 className="text-xl font-bold mb-2 text-center">{game.name}</h3>
              <p className="text-sm text-gray-400 mb-4 text-center line-clamp-2">
                {game.description}
              </p>

              {/* Stats */}
              <div className="space-y-2 mb-4 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">High Score:</span>
                  <span className="font-bold text-amber-400">{game.highScore || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Last Played:</span>
                  <span className="font-medium text-cyan-400">
                    {formatLastPlayed(game.lastPlayed)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Plays:</span>
                  <span className="font-medium text-violet-400">{game.timesPlayed || 0}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePlayGame(game.id);
                  }}
                  className="flex-1 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
                  data-testid={`play-button-${game.type}`}
                >
                  <Play className="w-4 h-4 mr-2" />
                  Play
                </Button>
                <Button
                  onClick={(e) => handleDeleteGame(game.id, e)}
                  variant="outline"
                  className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                  data-testid={`delete-button-${game.type}`}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {games.length === 0 && (
          <div className="text-center py-20">
            <Gamepad2 className="w-20 h-20 mx-auto mb-4 text-gray-600" />
            <h3 className="text-2xl font-bold mb-2">No games found</h3>
            <p className="text-gray-400">Initialize your game library to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GameLibrary;
