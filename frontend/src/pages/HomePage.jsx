import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sparkles, Film, BookOpen } from "lucide-react";

const HomePage = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-orange-300 rounded-full opacity-20 blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-pink-300 rounded-full opacity-20 blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-1/2 left-1/3 w-36 h-36 bg-yellow-300 rounded-full opacity-20 blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
      </div>

      <div className="max-w-5xl w-full relative z-10">
        {/* Hero Section */}
        <div className="text-center mb-16 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/40 backdrop-blur-md rounded-full border border-orange-200 mb-4">
            <Sparkles className="w-4 h-4 text-orange-600" />
            <span className="text-sm font-medium text-orange-800">AI-Powered Storytelling</span>
          </div>
          
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 leading-tight">
            Create Magical
            <span className="block bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-transparent">
              Cartoon Stories
            </span>
          </h1>
          
          <p className="text-lg sm:text-xl text-gray-700 max-w-2xl mx-auto">
            Transform your ideas into beautiful animated stories with AI-generated scenes, 
            narration, and videos in seconds.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
            <Link to="/create">
              <Button 
                size="lg" 
                data-testid="create-story-btn"
                className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white px-8 py-6 text-lg rounded-full shadow-xl hover:shadow-2xl"
              >
                <Film className="mr-2 h-5 w-5" />
                Create Your Story
              </Button>
            </Link>
            
            <Link to="/gallery">
              <Button 
                size="lg" 
                variant="outline"
                data-testid="view-gallery-btn"
                className="border-2 border-orange-400 text-orange-700 hover:bg-orange-50 px-8 py-6 text-lg rounded-full shadow-lg"
              >
                <BookOpen className="mr-2 h-5 w-5" />
                View Gallery
              </Button>
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-20">
          <div className="bg-white/60 backdrop-blur-sm p-8 rounded-3xl border border-orange-100 shadow-lg hover:shadow-xl transition-all hover:scale-105" data-testid="feature-ai-stories">
            <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-pink-400 rounded-2xl flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">AI Story Generation</h3>
            <p className="text-gray-600">Powered by GPT-5 to create engaging narratives tailored to your prompt</p>
          </div>

          <div className="bg-white/60 backdrop-blur-sm p-8 rounded-3xl border border-orange-100 shadow-lg hover:shadow-xl transition-all hover:scale-105" data-testid="feature-cartoon-scenes">
            <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-2xl flex items-center justify-center mb-4">
              <Film className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Cartoon Scenes</h3>
            <p className="text-gray-600">Beautiful AI-generated illustrations that bring your story to life</p>
          </div>

          <div className="bg-white/60 backdrop-blur-sm p-8 rounded-3xl border border-orange-100 shadow-lg hover:shadow-xl transition-all hover:scale-105" data-testid="feature-video-export">
            <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-purple-400 rounded-2xl flex items-center justify-center mb-4">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Video Export</h3>
            <p className="text-gray-600">Download your complete story as an animated video with narration</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;