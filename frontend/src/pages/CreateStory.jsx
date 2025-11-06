import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Wand2, Image as ImageIcon, Volume2, Video, Save } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CreateStory = () => {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState("");
  const [title, setTitle] = useState("");
  const [style, setStyle] = useState("cartoon");
  const [mood, setMood] = useState("happy");
  const [genre, setGenre] = useState("adventure");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [storyText, setStoryText] = useState("");
  const [scenes, setScenes] = useState([]);
  const [videoBase64, setVideoBase64] = useState("");
  const [currentStep, setCurrentStep] = useState("input");

  const generateStory = async () => {
    if (!prompt.trim() || !title.trim()) {
      toast.error("Please enter both title and story prompt");
      return;
    }

    setLoading(true);
    setProgress(10);
    setCurrentStep("generating");

    try {
      // Step 1: Generate story text
      toast.info("Generating your story...");
      const storyResponse = await axios.post(`${API}/story/generate-text`, {
        prompt,
        style,
        mood,
        genre
      });
      
      setStoryText(storyResponse.data.story_text);
      const sceneTexts = storyResponse.data.scenes;
      setProgress(25);
      toast.success("Story generated!");

      // Step 2: Generate images for each scene
      toast.info("Creating cartoon scenes...");
      const scenePromises = sceneTexts.map(async (sceneText, index) => {
        const imageResponse = await axios.post(`${API}/story/generate-image`, {
          text: sceneText,
          style,
          mood
        });
        
        setProgress(25 + (index + 1) * (30 / sceneTexts.length));
        
        return {
          text: sceneText,
          image_base64: imageResponse.data.image_base64
        };
      });
      
      const generatedScenes = await Promise.all(scenePromises);
      setProgress(55);
      toast.success("All scenes created!");

      // Step 3: Generate narration for each scene
      toast.info("Adding voice narration...");
      const narrationPromises = generatedScenes.map(async (scene, index) => {
        try {
          const narrationResponse = await axios.post(`${API}/story/generate-narration`, {
            text: scene.text
          });
          
          setProgress(55 + (index + 1) * (20 / generatedScenes.length));
          
          return {
            ...scene,
            narration_base64: narrationResponse.data.narration_base64
          };
        } catch (error) {
          console.warn(`Failed to generate narration for scene ${index}:`, error);
          setProgress(55 + (index + 1) * (20 / generatedScenes.length));
          return {
            ...scene,
            narration_base64: null
          };
        }
      });
      
      const scenesWithNarration = await Promise.all(narrationPromises);
      setScenes(scenesWithNarration);
      setProgress(75);
      
      const hasNarration = scenesWithNarration.some(s => s.narration_base64);
      if (hasNarration) {
        toast.success("Narration added!");
      } else {
        toast.warning("Narration unavailable, proceeding without audio");
      }

      // Step 4: Create video
      toast.info("Creating your video...");
      const videoResponse = await axios.post(`${API}/story/create-video`, {
        scenes: scenesWithNarration
      });
      
      setVideoBase64(videoResponse.data.video_base64);
      setProgress(100);
      setCurrentStep("complete");
      toast.success("Your story is ready!");
    } catch (error) {
      console.error("Error generating story:", error);
      toast.error(error.response?.data?.detail || "Failed to generate story. Please try again.");
      setCurrentStep("input");
    } finally {
      setLoading(false);
    }
  };

  const saveStory = async () => {
    try {
      toast.info("Saving your story...");
      const response = await axios.post(`${API}/story/save`, {
        title,
        prompt,
        story_text: storyText,
        scenes,
        style,
        mood,
        genre,
        video_base64: videoBase64
      });
      
      toast.success("Story saved successfully!");
      setTimeout(() => {
        navigate(`/story/${response.data.id}`);
      }, 1000);
    } catch (error) {
      console.error("Error saving story:", error);
      toast.error("Failed to save story");
    }
  };

  const downloadVideo = () => {
    if (!videoBase64) return;
    
    const link = document.createElement('a');
    link.href = `data:video/mp4;base64,${videoBase64}`;
    link.download = `${title.replace(/\s+/g, '_')}_story.mp4`;
    link.click();
    toast.success("Video downloaded!");
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-5xl mx-auto">
        <Link to="/">
          <Button variant="ghost" className="mb-6" data-testid="back-to-home-btn">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </Link>

        <div className="bg-white/70 backdrop-blur-lg rounded-3xl shadow-2xl p-8 border border-orange-100">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">Create Your Story</h1>

          {currentStep === "input" && (
            <div className="space-y-6">
              <div>
                <Label htmlFor="title" className="text-lg font-semibold text-gray-700">Story Title</Label>
                <Input
                  id="title"
                  data-testid="story-title-input"
                  placeholder="Give your story a title..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-2 text-lg p-6 border-2 border-orange-200 focus:border-orange-400 rounded-xl"
                />
              </div>

              <div>
                <Label htmlFor="prompt" className="text-lg font-semibold text-gray-700">Story Prompt</Label>
                <Textarea
                  id="prompt"
                  data-testid="story-prompt-input"
                  placeholder="Describe your story idea... e.g., 'A brave little mouse goes on an adventure to find a magical cheese'"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={5}
                  className="mt-2 text-lg p-4 border-2 border-orange-200 focus:border-orange-400 rounded-xl"
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="style" className="text-base font-semibold text-gray-700">Style</Label>
                  <Select value={style} onValueChange={setStyle}>
                    <SelectTrigger data-testid="style-select" className="mt-2 border-2 border-orange-200 rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cartoon">Cartoon</SelectItem>
                      <SelectItem value="anime">Anime</SelectItem>
                      <SelectItem value="watercolor">Watercolor</SelectItem>
                      <SelectItem value="3d-render">3D Render</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="mood" className="text-base font-semibold text-gray-700">Mood</Label>
                  <Select value={mood} onValueChange={setMood}>
                    <SelectTrigger data-testid="mood-select" className="mt-2 border-2 border-orange-200 rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="happy">Happy</SelectItem>
                      <SelectItem value="exciting">Exciting</SelectItem>
                      <SelectItem value="mysterious">Mysterious</SelectItem>
                      <SelectItem value="peaceful">Peaceful</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="genre" className="text-base font-semibold text-gray-700">Genre</Label>
                  <Select value={genre} onValueChange={setGenre}>
                    <SelectTrigger data-testid="genre-select" className="mt-2 border-2 border-orange-200 rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="adventure">Adventure</SelectItem>
                      <SelectItem value="fantasy">Fantasy</SelectItem>
                      <SelectItem value="comedy">Comedy</SelectItem>
                      <SelectItem value="educational">Educational</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                onClick={generateStory}
                disabled={loading}
                data-testid="generate-story-btn"
                className="w-full bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white py-6 text-lg rounded-xl shadow-lg"
              >
                <Wand2 className="mr-2 h-5 w-5" />
                Generate Story
              </Button>
            </div>
          )}

          {currentStep === "generating" && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-400 to-pink-400 rounded-full mb-4 animate-pulse">
                  <Wand2 className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Creating Your Story</h2>
                <p className="text-gray-600">This may take a minute...</p>
              </div>

              <Progress value={progress} className="h-3" data-testid="story-progress" />
              <p className="text-center text-sm text-gray-600">{progress}% complete</p>
            </div>
          )}

          {currentStep === "complete" && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">{title}</h2>
                <div className="flex gap-2 justify-center flex-wrap">
                  <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">{style}</span>
                  <span className="px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-sm">{mood}</span>
                  <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">{genre}</span>
                </div>
              </div>

              {videoBase64 && (
                <div className="bg-gray-900 rounded-2xl overflow-hidden shadow-xl" data-testid="video-player-container">
                  <video 
                    controls 
                    className="w-full"
                    data-testid="story-video-player"
                  >
                    <source src={`data:video/mp4;base64,${videoBase64}`} type="video/mp4" />
                  </video>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                <Button
                  onClick={downloadVideo}
                  data-testid="download-video-btn"
                  className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white py-6 text-lg rounded-xl"
                >
                  <Video className="mr-2 h-5 w-5" />
                  Download Video
                </Button>

                <Button
                  onClick={saveStory}
                  data-testid="save-story-btn"
                  className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white py-6 text-lg rounded-xl"
                >
                  <Save className="mr-2 h-5 w-5" />
                  Save to Gallery
                </Button>
              </div>

              <Button
                onClick={() => {
                  setCurrentStep("input");
                  setPrompt("");
                  setTitle("");
                  setStoryText("");
                  setScenes([]);
                  setVideoBase64("");
                  setProgress(0);
                }}
                variant="outline"
                data-testid="create-another-story-btn"
                className="w-full border-2 border-orange-400 text-orange-700 hover:bg-orange-50 py-6 text-lg rounded-xl"
              >
                Create Another Story
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateStory;