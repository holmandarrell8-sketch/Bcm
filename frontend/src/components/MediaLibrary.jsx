import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Play, ArrowLeft, Plus, Film, Music, Image as ImageIcon, Trash2, Search } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const MediaLibrary = ({ user }) => {
  const navigate = useNavigate();
  const [media, setMedia] = useState([]);
  const [filteredMedia, setFilteredMedia] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [newMedia, setNewMedia] = useState({
    title: '',
    type: 'video',
    category: '',
    url: '',
    thumbnail: '',
    description: '',
    duration: ''
  });

  useEffect(() => {
    fetchMedia();
  }, []);

  useEffect(() => {
    let filtered = media;
    
    if (filter !== 'all') {
      filtered = filtered.filter(item => item.type === filter);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(item => 
        item.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setFilteredMedia(filtered);
  }, [media, filter, searchQuery]);

  const fetchMedia = async () => {
    try {
      const response = await axios.get(`${API}/media`, { withCredentials: true });
      setMedia(response.data);
    } catch (error) {
      console.error('Error fetching media:', error);
      toast.error('Failed to fetch media');
    }
  };

  const handleAddMedia = async () => {
    if (!newMedia.title || !newMedia.url) {
      toast.error('Title and URL are required');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API}/media`, newMedia, { withCredentials: true });
      toast.success('Media added successfully');
      setDialogOpen(false);
      setNewMedia({
        title: '',
        type: 'video',
        category: '',
        url: '',
        thumbnail: '',
        description: '',
        duration: ''
      });
      fetchMedia();
    } catch (error) {
      console.error('Error adding media:', error);
      toast.error('Failed to add media');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMedia = async (id) => {
    try {
      await axios.delete(`${API}/media/${id}`, { withCredentials: true });
      toast.success('Media deleted');
      fetchMedia();
    } catch (error) {
      console.error('Error deleting media:', error);
      toast.error('Failed to delete media');
    }
  };

  const getIcon = (type) => {
    switch(type) {
      case 'video': return <Film className="w-5 h-5" />;
      case 'music': return <Music className="w-5 h-5" />;
      case 'photo': return <ImageIcon className="w-5 h-5" />;
      default: return <Film className="w-5 h-5" />;
    }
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
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
                  <Film className="w-6 h-6" />
                </div>
                <span className="text-2xl font-bold" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Media Library</span>
              </div>
            </div>
            
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  data-testid="add-media-button"
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Media
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
                <DialogHeader>
                  <DialogTitle>Add New Media</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <Input
                    placeholder="Title"
                    value={newMedia.title}
                    onChange={(e) => setNewMedia({...newMedia, title: e.target.value})}
                    className="bg-zinc-800 border-zinc-700"
                  />
                  <Select value={newMedia.type} onValueChange={(val) => setNewMedia({...newMedia, type: val})}>
                    <SelectTrigger className="bg-zinc-800 border-zinc-700">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-800 border-zinc-700">
                      <SelectItem value="video">Video</SelectItem>
                      <SelectItem value="music">Music</SelectItem>
                      <SelectItem value="photo">Photo</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder="Category (e.g., Movies, TV Shows)"
                    value={newMedia.category}
                    onChange={(e) => setNewMedia({...newMedia, category: e.target.value})}
                    className="bg-zinc-800 border-zinc-700"
                  />
                  <Input
                    placeholder="Media URL (YouTube, Vimeo, etc.)"
                    value={newMedia.url}
                    onChange={(e) => setNewMedia({...newMedia, url: e.target.value})}
                    className="bg-zinc-800 border-zinc-700"
                  />
                  <Input
                    placeholder="Thumbnail URL (optional)"
                    value={newMedia.thumbnail}
                    onChange={(e) => setNewMedia({...newMedia, thumbnail: e.target.value})}
                    className="bg-zinc-800 border-zinc-700"
                  />
                  <Input
                    placeholder="Description (optional)"
                    value={newMedia.description}
                    onChange={(e) => setNewMedia({...newMedia, description: e.target.value})}
                    className="bg-zinc-800 border-zinc-700"
                  />
                  <Button 
                    onClick={handleAddMedia} 
                    disabled={loading}
                    className="w-full bg-emerald-600 hover:bg-emerald-700"
                  >
                    {loading ? 'Adding...' : 'Add Media'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      {/* Filters */}
      <div className="container mx-auto px-6 py-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-zinc-500" />
            <Input
              placeholder="Search media..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-zinc-900 border-zinc-800"
            />
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={() => setFilter('all')}
              variant={filter === 'all' ? 'default' : 'outline'}
              className={filter === 'all' ? 'bg-emerald-600' : 'border-zinc-700'}
            >
              All
            </Button>
            <Button 
              onClick={() => setFilter('video')}
              variant={filter === 'video' ? 'default' : 'outline'}
              className={filter === 'video' ? 'bg-emerald-600' : 'border-zinc-700'}
            >
              <Film className="w-4 h-4 mr-2" />
              Videos
            </Button>
            <Button 
              onClick={() => setFilter('music')}
              variant={filter === 'music' ? 'default' : 'outline'}
              className={filter === 'music' ? 'bg-emerald-600' : 'border-zinc-700'}
            >
              <Music className="w-4 h-4 mr-2" />
              Music
            </Button>
            <Button 
              onClick={() => setFilter('photo')}
              variant={filter === 'photo' ? 'default' : 'outline'}
              className={filter === 'photo' ? 'bg-emerald-600' : 'border-zinc-700'}
            >
              <ImageIcon className="w-4 h-4 mr-2" />
              Photos
            </Button>
          </div>
        </div>

        {/* Media Grid */}
        {filteredMedia.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-2xl bg-zinc-900 flex items-center justify-center mx-auto mb-4">
              <Film className="w-10 h-10 text-zinc-600" />
            </div>
            <p className="text-zinc-500 text-lg">No media found. Add your first media item!</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredMedia.map((item) => (
              <div key={item.id} className="glass rounded-xl overflow-hidden hover-lift group">
                <div className="aspect-video bg-zinc-900 flex items-center justify-center relative">
                  {item.thumbnail ? (
                    <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-zinc-600">
                      {getIcon(item.type)}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button 
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-700"
                      onClick={() => window.open(item.url, '_blank')}
                    >
                      <Play className="w-4 h-4" />
                    </Button>
                    <Button 
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteMedia(item.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold mb-1 truncate">{item.title}</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-500">{item.category || item.type}</span>
                    {item.duration && <span className="text-xs text-zinc-500">{item.duration}</span>}
                  </div>
                  {item.description && (
                    <p className="text-xs text-zinc-500 mt-2 line-clamp-2">{item.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MediaLibrary;