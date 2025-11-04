import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Play, Film, Gamepad2, Music, Image as ImageIcon, LogOut, Plus } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = ({ user, setUser }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await axios.post(`${API}/auth/logout`, {}, { withCredentials: true });
      setUser(null);
      toast.success('Logged out successfully');
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Failed to logout');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-xl">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
                <Play className="w-6 h-6" fill="white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                PlayBox
              </span>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <img src={user.picture} alt={user.name} className="w-8 h-8 rounded-full" />
                <span className="text-sm font-medium text-white">{user.name}</span>
              </div>
              <Button 
                onClick={handleLogout}
                data-testid="logout-button"
                variant="ghost" 
                size="sm"
                className="text-zinc-400 hover:text-white"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-12">
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Welcome back, {user.name.split(' ')[0]}
          </h1>
          <p className="text-zinc-400">Choose what you want to explore</p>
        </div>

        {/* Quick Access Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Media Library */}
          <div 
            onClick={() => navigate('/media')}
            data-testid="media-library-card"
            className="glass rounded-3xl p-8 hover-lift cursor-pointer group relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center mb-6">
                <Film className="w-8 h-8 text-emerald-400" />
              </div>
              <h2 className="text-3xl font-bold mb-3" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Media Library</h2>
              <p className="text-zinc-400 mb-6">Stream and manage your videos, music, and photos</p>
              <div className="flex gap-2">
                <div className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
                  <Music className="w-3 h-3 inline mr-1" />
                  Music
                </div>
                <div className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-medium">
                  <Film className="w-3 h-3 inline mr-1" />
                  Videos
                </div>
                <div className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
                  <ImageIcon className="w-3 h-3 inline mr-1" />
                  Photos
                </div>
              </div>
            </div>
          </div>

          {/* Game Library */}
          <div 
            onClick={() => navigate('/games')}
            data-testid="game-library-card"
            className="glass rounded-3xl p-8 hover-lift cursor-pointer group relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 flex items-center justify-center mb-6">
                <Gamepad2 className="w-8 h-8 text-cyan-400" />
              </div>
              <h2 className="text-3xl font-bold mb-3" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Game Library</h2>
              <p className="text-zinc-400 mb-6">Play classic games from multiple retro systems</p>
              <div className="flex gap-2">
                <div className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-medium">
                  NES
                </div>
                <div className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
                  SNES
                </div>
                <div className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-medium">
                  Game Boy
                </div>
                <div className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
                  GBA
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          <div className="glass rounded-xl p-4">
            <div className="text-2xl font-bold text-emerald-400">0</div>
            <div className="text-sm text-zinc-500">Videos</div>
          </div>
          <div className="glass rounded-xl p-4">
            <div className="text-2xl font-bold text-cyan-400">0</div>
            <div className="text-sm text-zinc-500">Games</div>
          </div>
          <div className="glass rounded-xl p-4">
            <div className="text-2xl font-bold text-emerald-400">0</div>
            <div className="text-sm text-zinc-500">Music Tracks</div>
          </div>
          <div className="glass rounded-xl p-4">
            <div className="text-2xl font-bold text-cyan-400">0</div>
            <div className="text-sm text-zinc-500">Playlists</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;