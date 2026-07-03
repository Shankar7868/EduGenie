import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { AuthProvider } from "./contexts/AuthProvider";

import Home from "./pages/Home";
import ChatPage from "./pages/ChatPage";
import VideoSplash from "./components/VideoSplash";

function App() {
  // Only show splash screen by default if the screen is wider than a typical mobile portrait (768px)
  const [showSplash, setShowSplash] = useState(window.innerWidth >= 768);

  return (
    <>
      <AnimatePresence>
        {showSplash && <VideoSplash onComplete={() => setShowSplash(false)} />}
      </AnimatePresence>
      
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route
              path="/"
              element={<Home />}
            />

            <Route
              path="/chat/:mode"
              element={<ChatPage />}
            />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </>
  );
}

export default App;