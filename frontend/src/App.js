import { useState } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "@/pages/HomePage";
import CreateStory from "@/pages/CreateStory";
import Gallery from "@/pages/Gallery";
import StoryView from "@/pages/StoryView";
import { Toaster } from "@/components/ui/sonner";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/create" element={<CreateStory />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/story/:id" element={<StoryView />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-center" richColors />
    </div>
  );
}

export default App;