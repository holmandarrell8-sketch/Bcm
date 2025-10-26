import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from './ui/button';
import { ArrowLeft, Volume2, VolumeX, Music, MusicOff } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Settings = () => {
  const navigate = useNavigate();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await axios.get(`${API}/settings`);
      setSettings(response.data);
    } catch (error) {
      console.error('Error fetching settings:', error);
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = async (key, value) => {
    try {
      const response = await axios.patch(`${API}/settings`, { [key]: value });
      setSettings(response.data);
      toast.success('Settings updated');
    } catch (error) {
      console.error('Error updating settings:', error);
      toast.error('Failed to update settings');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading settings...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            onClick={() => navigate('/')}
            variant="outline"
            className="border-slate-600 hover:bg-slate-800"
            data-testid="back-to-library"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </Button>
          <h1 className="text-4xl font-bold gradient-text" data-testid="settings-title">Settings</h1>
        </div>

        {/* Settings Content */}
        <div className="space-y-6">
          {/* Audio Settings */}
          <div className="glass rounded-xl p-6">
            <h2 className="text-2xl font-bold mb-4">Audio</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {settings?.soundEnabled ? (
                    <Volume2 className="w-6 h-6 text-violet-400" />
                  ) : (
                    <VolumeX className="w-6 h-6 text-gray-500" />
                  )}
                  <div>
                    <h3 className="font-bold">Sound Effects</h3>
                    <p className="text-sm text-gray-400">Game sound effects</p>
                  </div>
                </div>
                <Button
                  onClick={() => updateSetting('soundEnabled', !settings?.soundEnabled)}
                  className={settings?.soundEnabled ? 'bg-violet-600 hover:bg-violet-700' : 'bg-gray-600 hover:bg-gray-700'}
                  data-testid="toggle-sound"
                >
                  {settings?.soundEnabled ? 'ON' : 'OFF'}
                </Button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {settings?.musicEnabled ? (
                    <Music className="w-6 h-6 text-violet-400" />
                  ) : (
                    <MusicOff className="w-6 h-6 text-gray-500" />
                  )}
                  <div>
                    <h3 className="font-bold">Background Music</h3>
                    <p className="text-sm text-gray-400">Game background music</p>
                  </div>
                </div>
                <Button
                  onClick={() => updateSetting('musicEnabled', !settings?.musicEnabled)}
                  className={settings?.musicEnabled ? 'bg-violet-600 hover:bg-violet-700' : 'bg-gray-600 hover:bg-gray-700'}
                  data-testid="toggle-music"
                >
                  {settings?.musicEnabled ? 'ON' : 'OFF'}
                </Button>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="glass rounded-xl p-6">
            <h2 className="text-2xl font-bold mb-4">Controls</h2>
            <div className="grid grid-cols-2 gap-4">
              {settings?.keyBindings && Object.entries(settings.keyBindings).map(([action, key]) => (
                <div key={action} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                  <span className="capitalize font-medium">{action}:</span>
                  <kbd className="px-3 py-1 bg-slate-700 rounded text-sm font-mono">{key}</kbd>
                </div>
              ))}
            </div>
            <p className="text-sm text-gray-400 mt-4">
              Keyboard controls are currently fixed. Custom key binding will be available in a future update.
            </p>
          </div>

          {/* About */}
          <div className="glass rounded-xl p-6">
            <h2 className="text-2xl font-bold mb-4">About</h2>
            <div className="space-y-2 text-gray-300">
              <p><span className="font-bold">RetroVault</span> - Classic Arcade Game Emulator</p>
              <p className="text-sm text-gray-400">Version 1.0.0</p>
              <p className="text-sm text-gray-400">
                Enjoy classic arcade games with modern features including save states and customizable controls.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
