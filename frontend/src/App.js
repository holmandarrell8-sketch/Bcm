import { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import GameLibrary from "./components/GameLibrary";
import GamePlayer from "./components/GamePlayer";
import Settings from "./components/Settings";
import { Toaster } from "./components/ui/sonner";

function App() {
  return (
    <div className="App">
      <Toaster position="top-right" />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<GameLibrary />} />
          <Route path="/play/:gameId" element={<GamePlayer />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
