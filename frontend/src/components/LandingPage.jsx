import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Play, Gamepad2, Film, Music, Image as ImageIcon, Zap } from 'lucide-react';

const LandingPage = () => {
  const handleLogin = () => {
    const redirectUrl = `${window.location.origin}/dashboard`;
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white overflow-hidden">
      {/* Hero Section */}
      <div className="relative">
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-zinc-950 to-cyan-900/20" />
        
        {/* Grid Pattern Overlay */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-50" />
        
        <div className="relative z-10 container mx-auto px-6 py-20">
          <nav className="flex items-center justify-between mb-20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
                <Play className="w-6 h-6" fill="white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                PlayBox
              </span>
            </div>
            <Button 
              onClick={handleLogin}
              data-testid="login-button"
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg font-medium"
            >
              Sign in with Google
            </Button>
          </nav>

          {/* Hero Content */}
          <div className="text-center max-w-5xl mx-auto mt-20">
            <div className="inline-block mb-6">
              <span className="px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-medium">
                All-in-One Media & Gaming Hub
              </span>
            </div>
            
            <h1 className="text-6xl md:text-7xl font-bold mb-6 leading-tight" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              <span className="bg-gradient-to-r from-white via-emerald-200 to-cyan-200 bg-clip-text text-transparent">
                Your Ultimate
              </span>
              <br />
              <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                Entertainment Center
              </span>
            </h1>
            
            <p className="text-xl text-zinc-400 mb-12 max-w-3xl mx-auto leading-relaxed">
              Stream your favorite content and play classic games, all in one beautiful platform. 
              Your personal media library meets retro gaming paradise.
            </p>
            
            <Button 
              onClick={handleLogin}
              data-testid="hero-cta-button"
              size="lg"
              className="bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-700 hover:to-cyan-700 text-white px-8 py-6 rounded-xl text-lg font-semibold shadow-xl shadow-emerald-500/20"
            >
              Get Started Free
              <Zap className="ml-2 w-5 h-5" fill="white" />
            </Button>
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-32 mb-20">
            <div className="glass rounded-2xl p-6 hover-lift">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center mb-4">
                <Film className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Video Library</h3>
              <p className="text-zinc-400 text-sm">Stream and organize your favorite movies, TV shows, and videos in one place.</p>
            </div>

            <div className="glass rounded-2xl p-6 hover-lift">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center mb-4">
                <Music className="w-6 h-6 text-cyan-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Music Player</h3>
              <p className="text-zinc-400 text-sm">Create playlists and enjoy your music collection with a stunning interface.</p>
            </div>

            <div className="glass rounded-2xl p-6 hover-lift">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center mb-4">
                <Gamepad2 className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Game Emulator</h3>
              <p className="text-zinc-400 text-sm">Play classic games from NES, SNES, Game Boy, and more retro systems.</p>
            </div>

            <div className="glass rounded-2xl p-6 hover-lift">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center mb-4">
                <ImageIcon className="w-6 h-6 text-cyan-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Photo Gallery</h3>
              <p className="text-zinc-400 text-sm">Store and browse your photo memories with beautiful gallery views.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-zinc-800 py-8">
        <div className="container mx-auto px-6 text-center text-zinc-500 text-sm">
          <p>&copy; 2025 PlayBox. Your entertainment, your way.</p>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;