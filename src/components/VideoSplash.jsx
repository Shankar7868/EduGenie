import { useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';

export default function VideoSplash({ onComplete }) {
  const [isMuted, setIsMuted] = useState(true);

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black"
    >
      <video
        src="/intro.mp4"
        autoPlay
        muted={isMuted}
        playsInline
        onEnded={onComplete}
        className="w-full h-full object-cover"
      />
      <div className="absolute top-6 right-6 flex items-center gap-3">
        <button 
          onClick={toggleMute}
          className="p-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white/70 hover:text-white rounded-full transition-all flex items-center justify-center"
          title="Toggle Sound"
        >
          {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
        <button 
          onClick={onComplete}
          className="px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white/70 hover:text-white rounded-full text-sm font-medium transition-all"
        >
          Skip Intro
        </button>
      </div>
    </motion.div>
  );
}
