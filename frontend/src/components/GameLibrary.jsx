import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Gamepad2, ArrowLeft, Plus, Upload, Trash2, Play } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const GameLibrary = ({ user }) => {
  const navigate = useNavigate();
  const [games, setGames] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  
  const [newGame, setNewGame] = useState({
    title: '',
    system: 'nes'
  });

  useEffect(() => {
    fetchGames();
  }, []);

  const fetchGames = async () => {
    try {
      const response = await axios.get(`${API}/games`, { withCredentials: true });
      setGames(response.data);
    } catch (error) {
      console.error('Error fetching games:', error);
      toast.error('Failed to fetch games');
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUploadGame = async () => {
    if (!newGame.title || !selectedFile) {
      toast.error('Title and ROM file are required');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('title', newGame.title);
      formData.append('system', newGame.system);

      await axios.post(`${API}/games`, formData, { 
        withCredentials: true,
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      toast.success('Game uploaded successfully');
      setDialogOpen(false);
      setNewGame({ title: '', system: 'nes' });
      setSelectedFile(null);
      fetchGames();
    } catch (error) {
      console.error('Error uploading game:', error);
      toast.error('Failed to upload game');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteGame = async (id) => {
    try {
      await axios.delete(`${API}/games/${id}`, { withCredentials: true });
      toast.success('Game deleted');
      fetchGames();
    } catch (error) {
      console.error('Error deleting game:', error);
      toast.error('Failed to delete game');
    }
  };

  const getSystemColor = (system) => {
    const colors = {
      nes: 'bg-red-500/20 text-red-400 border-red-500/30',
      snes: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      gb: 'bg-green-500/20 text-green-400 border-green-500/30',
      gba: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      n64: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      ps1: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
    };
    return colors[system] || 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30';
  };

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                onClick={() => navigate('/dashboard')}
                variant="ghost" 
                size="sm"
                className="text-zinc-400 hover:text-white"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-emerald-500 flex items-center justify-center">
                  <Gamepad2 className="w-6 h-6" />
                </div>
                <span className="text-2xl font-bold" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Game Library</span>
              </div>
            </div>
            
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  data-testid="upload-game-button"
                  className="bg-cyan-600 hover:bg-cyan-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Upload Game
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
                <DialogHeader>
                  <DialogTitle>Upload Game ROM</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <Input
                    placeholder="Game Title"
                    value={newGame.title}
                    onChange={(e) => setNewGame({...newGame, title: e.target.value})}
                    className="bg-zinc-800 border-zinc-700"
                  />
                  <Select value={newGame.system} onValueChange={(val) => setNewGame({...newGame, system: val})}>
                    <SelectTrigger className="bg-zinc-800 border-zinc-700">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-800 border-zinc-700">
                      <SelectItem value="nes">NES</SelectItem>
                      <SelectItem value="snes">SNES</SelectItem>
                      <SelectItem value="gb">Game Boy</SelectItem>
                      <SelectItem value="gba">Game Boy Advance</SelectItem>
                      <SelectItem value="n64">Nintendo 64</SelectItem>
                      <SelectItem value="ps1">PlayStation</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="border-2 border-dashed border-zinc-700 rounded-lg p-8 text-center">
                    <input 
                      type="file" 
                      onChange={handleFileSelect}
                      accept=".nes,.smc,.gb,.gba,.z64,.iso"
                      className="hidden"
                      id="rom-upload"
                    />
                    <label htmlFor="rom-upload" className="cursor-pointer">
                      <Upload className="w-12 h-12 mx-auto mb-2 text-zinc-600" />
                      <p className="text-zinc-500">
                        {selectedFile ? selectedFile.name : 'Click to select ROM file'}
                      </p>
                    </label>
                  </div>
                  <Button 
                    onClick={handleUploadGame} 
                    disabled={loading}
                    className="w-full bg-cyan-600 hover:bg-cyan-700"
                  >
                    {loading ? 'Uploading...' : 'Upload Game'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      {/* Game Grid */}
      <div className="container mx-auto px-6 py-8">
        {games.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-2xl bg-zinc-900 flex items-center justify-center mx-auto mb-4">
              <Gamepad2 className="w-10 h-10 text-zinc-600" />
            </div>
            <p className="text-zinc-500 text-lg">No games found. Upload your first ROM!</p>
            <p className="text-zinc-600 text-sm mt-2">Supports NES, SNES, Game Boy, GBA, N64, and PS1</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {games.map((game) => (
              <div key={game.id} className="glass rounded-xl overflow-hidden hover-lift group">
                <div className="aspect-square bg-gradient-to-br from-zinc-900 to-zinc-800 flex items-center justify-center relative">
                  <Gamepad2 className="w-20 h-20 text-zinc-700" />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button 
                      size="sm"
                      className="bg-cyan-600 hover:bg-cyan-700"
                      onClick={() => navigate(`/play/${game.id}`)}
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Play
                    </Button>
                    <Button 
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteGame(game.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold mb-2 truncate">{game.title}</h3>
                  <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium border ${getSystemColor(game.system)}`}>
                    {game.system.toUpperCase()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default GameLibrary;