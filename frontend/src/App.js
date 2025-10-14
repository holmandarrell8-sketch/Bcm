import { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import LandingPage from "@/components/LandingPage";
import Dashboard from "@/components/Dashboard";
import MediaLibrary from "@/components/MediaLibrary";
import GameLibrary from "@/components/GameLibrary";
import GamePlayer from "@/components/GamePlayer";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function AuthHandler() {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const processAuth = async () => {
      // Check for session_id in URL fragment
      const hash = window.location.hash.substring(1);
      const params = new URLSearchParams(hash);
      const sessionId = params.get('session_id');

      if (sessionId) {
        // Process session_id
        try {
          const response = await axios.post(`${API}/auth/session`, { session_id: sessionId });
          setUser(response.data.user);
          toast.success(`Welcome, ${response.data.user.name}!`);
          
          // Clean URL
          window.history.replaceState(null, '', window.location.pathname);
          navigate('/dashboard');
        } catch (error) {
          console.error('Auth error:', error);
          toast.error('Authentication failed');
          navigate('/');
        }
      } else {
        // Check existing session
        try {
          const response = await axios.get(`${API}/auth/me`, { withCredentials: true });
          setUser(response.data);
          if (location.pathname === '/') {
            navigate('/dashboard');
          }
        } catch (error) {
          // No existing session
          if (location.pathname !== '/') {
            navigate('/');
          }
        }
      }
      setLoading(false);
    };

    processAuth();
  }, [navigate, location]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/dashboard" /> : <LandingPage />} />
      <Route path="/dashboard" element={user ? <Dashboard user={user} setUser={setUser} /> : <Navigate to="/" />} />
      <Route path="/media" element={user ? <MediaLibrary user={user} /> : <Navigate to="/" />} />
      <Route path="/games" element={user ? <GameLibrary user={user} /> : <Navigate to="/" />} />
      <Route path="/play/:gameId" element={user ? <GamePlayer user={user} /> : <Navigate to="/" />} />
    </Routes>
  );
}

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <AuthHandler />
        <Toaster position="top-right" richColors />
      </BrowserRouter>
    </div>
  );
}

export default App;