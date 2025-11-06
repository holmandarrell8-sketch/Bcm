import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Play } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Gallery = () => {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStories();
  }, []);

  const fetchStories = async () => {
    try {
      const response = await axios.get(`${API}/stories`);
      setStories(response.data);
    } catch (error) {
      console.error("Error fetching stories:", error);
      toast.error("Failed to load stories");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        <Link to="/">
          <Button variant="ghost" className="mb-6" data-testid="back-to-home-btn">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </Link>

        <div className="mb-8">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">Story Gallery</h1>
          <p className="text-lg text-gray-600">Browse all your created stories</p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-orange-400 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-600">Loading stories...</p>
          </div>
        ) : stories.length === 0 ? (
          <div className="text-center py-20 bg-white/60 backdrop-blur-sm rounded-3xl border border-orange-100" data-testid="empty-gallery">
            <p className="text-xl text-gray-600 mb-6">No stories yet. Create your first story!</p>
            <Link to="/create">
              <Button className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white px-6 py-3 rounded-xl" data-testid="create-first-story-btn">
                Create Story
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="stories-grid">
            {stories.map((story) => (
              <Link key={story.id} to={`/story/${story.id}`} data-testid={`story-card-${story.id}`}>
                <div className="bg-white/70 backdrop-blur-sm rounded-2xl overflow-hidden border border-orange-100 shadow-lg hover:shadow-2xl transition-all hover:scale-105 cursor-pointer">
                  {story.scenes && story.scenes[0]?.image_base64 && (
                    <div className="relative h-48 bg-gradient-to-br from-orange-200 to-pink-200">
                      <img 
                        src={`data:image/png;base64,${story.scenes[0].image_base64}`}
                        alt={story.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <Play className="w-12 h-12 text-white" />
                      </div>
                    </div>
                  )}
                  
                  <div className="p-5">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{story.title}</h3>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{story.prompt}</p>
                    <div className="flex gap-2 flex-wrap">
                      <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs">{story.style}</span>
                      <span className="px-2 py-1 bg-pink-100 text-pink-700 rounded-full text-xs">{story.mood}</span>
                      <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs">{story.genre}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Gallery;