import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Maximize, Volume2, Settings } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const GamePlayer = ({ user }) => {
  const navigate = useNavigate();
  const { gameId } = useParams();
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGame();
  }, [gameId]);

  const fetchGame = async () => {
    try {
      const response = await axios.get(`${API}/games`, { withCredentials: true });
      const foundGame = response.data.find(g => g.id === gameId);
      if (foundGame) {
        setGame(foundGame);
      } else {
        toast.error('Game not found');
        navigate('/games');
      }
    } catch (error) {
      console.error('Error fetching game:', error);
      toast.error('Failed to load game');
      navigate('/games');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-white text-xl">Loading game...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                onClick={() => navigate('/games')}
                variant="ghost" 
                size="sm"
                className="text-zinc-400 hover:text-white"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h1 className="text-xl font-bold">{game?.title}</h1>
                <p className="text-xs text-zinc-500">{game?.system.toUpperCase()}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="text-zinc-400 hover:text-white">
                <Volume2 className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" className="text-zinc-400 hover:text-white">
                <Settings className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" className="text-zinc-400 hover:text-white">
                <Maximize className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Game Player */}
      <div className="container mx-auto px-6 py-8">
        <div className="max-w-5xl mx-auto">
          <div className="glass rounded-2xl p-8">
            <div className="aspect-video bg-zinc-900 rounded-xl flex items-center justify-center mb-6">
              <div className="text-center">
                <p className="text-zinc-400 mb-4">Game emulator will load here</p>
                <p className="text-zinc-600 text-sm">ROM: {game?.rom_path?.split('/').pop()}</p>
              </div>
            </div>
            
            {/* Controls Info */}
            <div className="glass rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">Controls</h3>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-zinc-400">D-Pad:</span>
                  <span className="text-white">Arrow Keys</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">A Button:</span>
                  <span className="text-white">Z Key</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">B Button:</span>
                  <span className="text-white">X Key</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Start:</span>
                  <span className="text-white">Enter</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Select:</span>
                  <span className="text-white">Shift</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Save State:</span>
                  <span className="text-white">F5</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GamePlayer;