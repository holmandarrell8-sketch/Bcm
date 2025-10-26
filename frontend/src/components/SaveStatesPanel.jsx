import { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from './ui/button';
import { X, Trash2, Download } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SaveStatesPanel = ({ gameId, onLoadState, onClose }) => {
  const [saveStates, setSaveStates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSaveStates();
  }, [gameId]);

  const fetchSaveStates = async () => {
    try {
      const response = await axios.get(`${API}/game-states/game/${gameId}`);
      setSaveStates(response.data);
    } catch (error) {
      console.error('Error fetching save states:', error);
      toast.error('Failed to load save states');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (stateId, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this save state?')) {
      try {
        await axios.delete(`${API}/game-states/${stateId}`);
        setSaveStates(saveStates.filter(s => s.id !== stateId));
        toast.success('Save state deleted');
      } catch (error) {
        console.error('Error deleting save state:', error);
        toast.error('Failed to delete save state');
      }
    }
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  return (
    <div className="glass rounded-xl p-4 h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold">Save States</h3>
        <Button
          onClick={onClose}
          variant="ghost"
          size="sm"
          data-testid="close-save-states"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-400">Loading...</div>
      ) : saveStates.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <p>No save states yet</p>
          <p className="text-sm mt-2">Save your progress during gameplay</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[500px] overflow-y-auto">
          {saveStates.map((state) => (
            <div
              key={state.id}
              className="glass rounded-lg p-3 cursor-pointer hover:bg-white/10 transition-colors"
              onClick={() => onLoadState(state)}
              data-testid={`save-state-item`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h4 className="font-bold text-sm">{state.stateName}</h4>
                  <p className="text-xs text-gray-400">{formatDate(state.timestamp)}</p>
                </div>
                <Button
                  onClick={(e) => handleDelete(state.id, e)}
                  variant="ghost"
                  size="sm"
                  className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                  data-testid={`delete-save-state`}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-amber-400 font-bold">Score: {state.score}</span>
                <span className="text-cyan-400">
                  <Download className="w-3 h-3 inline mr-1" />
                  Load
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SaveStatesPanel;
