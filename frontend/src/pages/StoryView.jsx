import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const StoryView = () => {
  const { id } = useParams();
  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStory();
  }, [id]);

  const fetchStory = async () => {
    try {
      const response = await axios.get(`${API}/story/${id}`);
      setStory(response.data);
    } catch (error) {
      console.error("Error fetching story:", error);
      toast.error("Failed to load story");
    } finally {
      setLoading(false);
    }
  };

  const downloadVideo = () => {
    if (!story?.video_base64) return;
    
    const link = document.createElement('a');
    link.href = `data:video/mp4;base64,${story.video_base64}`;
    link.download = `${story.title.replace(/\s+/g, '_')}_story.mp4`;
    link.click();
    toast.success("Video downloaded!");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="inline-block w-12 h-12 border-4 border-orange-400 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!story) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-4">Story not found</p>
          <Link to="/gallery">
            <Button>Back to Gallery</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-5xl mx-auto">
        <Link to="/gallery">
          <Button variant="ghost" className="mb-6" data-testid="back-to-gallery-btn">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Gallery
          </Button>
        </Link>

        <div className="bg-white/70 backdrop-blur-lg rounded-3xl shadow-2xl p-8 border border-orange-100">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4" data-testid="story-title">{story.title}</h1>
            <div className="flex gap-2 justify-center flex-wrap">
              <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">{story.style}</span>
              <span className="px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-sm">{story.mood}</span>
              <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">{story.genre}</span>
            </div>
          </div>

          {story.video_base64 && (
            <div className="mb-8">
              <div className="bg-gray-900 rounded-2xl overflow-hidden shadow-xl" data-testid="video-container">
                <video 
                  controls 
                  className="w-full"
                  data-testid="story-video"
                >
                  <source src={`data:video/mp4;base64,${story.video_base64}`} type="video/mp4" />
                </video>
              </div>
              
              <Button
                onClick={downloadVideo}
                data-testid="download-video-btn"
                className="w-full mt-4 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white py-4 text-lg rounded-xl"
              >
                <Download className="mr-2 h-5 w-5" />
                Download Video
              </Button>
            </div>
          )}

          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-orange-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Story</h2>
            <p className="text-gray-700 whitespace-pre-wrap leading-relaxed" data-testid="story-text">{story.story_text}</p>
          </div>

          {story.scenes && story.scenes.length > 0 && (
            <div className="mt-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Scenes</h2>
              <div className="grid md:grid-cols-2 gap-6" data-testid="scenes-container">
                {story.scenes.map((scene, index) => (
                  <div key={index} className="bg-white/60 backdrop-blur-sm rounded-2xl overflow-hidden border border-orange-100" data-testid={`scene-${index}`}>
                    {scene.image_base64 && (
                      <img 
                        src={`data:image/png;base64,${scene.image_base64}`}
                        alt={`Scene ${index + 1}`}
                        className="w-full h-48 object-cover"
                      />
                    )}
                    <div className="p-4">
                      <p className="text-gray-700 text-sm">{scene.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StoryView;