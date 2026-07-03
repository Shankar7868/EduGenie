import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { AuthProvider } from "./contexts/AuthProvider";

import Home from "./pages/Home";
import ChatPage from "./pages/ChatPage";
import VideoSplash from "./components/VideoSplash";

function App() {
  // Detect if the user is on a mobile device (Android, iOS, etc.)
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  
  // Only show the heavy cinematic splash screen if it's a desktop/laptop
  const [showSplash, setShowSplash] = useState(!isMobile);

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