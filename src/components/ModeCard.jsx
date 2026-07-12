import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { QnaIcon, SummaryIcon, KeyPointsIcon, FlashcardIcon, CompareIcon } from "./Icons";

export default function ModeCard({ title, description, onClick, highlight }) {
  const ref = useRef(null);
  
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const isHovered = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 15 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 15 });
  const hoverSpring = useSpring(isHovered, { stiffness: 300, damping: 20 });

  // Increased 3D rotation intensity for more dramatic effect
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["22deg", "-22deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-22deg", "22deg"]);
  
  // Dynamic Glare effect calculations
  const glareX = useTransform(mouseXSpring, [-0.5, 0.5], ["-100%", "200%"]);
  const glareY = useTransform(mouseYSpring, [-0.5, 0.5], ["-100%", "200%"]);
  const glareOpacity = useTransform(hoverSpring, [0, 1], [0, 0.4]);

  const handleMouseMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    x.set(mouseX / width - 0.5);
    y.set(mouseY / height - 0.5);
  };

  const handleMouseEnter = () => isHovered.set(1);
  const handleMouseLeave = () => {
    isHovered.set(0);
    x.set(0);
    y.set(0);
  };

  const getIcon = () => {
    if (title.toLowerCase().includes("q&a")) return <QnaIcon size={36} className="text-blue-500 drop-shadow-md" />;
    if (title.toLowerCase().includes("summary")) return <SummaryIcon size={36} className="text-purple-500 drop-shadow-md" />;
    if (title.toLowerCase().includes("flashcard")) return <FlashcardIcon size={36} className="text-emerald-500 drop-shadow-md" />;
    if (title.toLowerCase().includes("compare")) return <CompareIcon size={36} className="text-rose-500 drop-shadow-md" />;
    return <KeyPointsIcon size={36} className="text-amber-500 drop-shadow-md" />;
  };

  const getGradient = () => {
    if (title.toLowerCase().includes("q&a")) return "from-blue-500/10 to-blue-900/5 shadow-blue-500/5";
    if (title.toLowerCase().includes("summary")) return "from-purple-500/10 to-purple-900/5 shadow-purple-500/5";
    if (title.toLowerCase().includes("flashcard")) return "from-emerald-500/10 to-emerald-900/5 shadow-emerald-500/5";
    if (title.toLowerCase().includes("compare")) return "from-rose-500/10 to-rose-900/5 shadow-rose-500/5";
    return "from-amber-500/10 to-amber-900/5 shadow-amber-500/5";
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      whileHover={{ scale: 1.05, zIndex: 50 }}
      whileTap={{ scale: 0.95 }}
      className={`group relative flex flex-col justify-between w-full max-w-[320px] h-[300px] p-7 cursor-pointer rounded-3xl border ${highlight ? 'border-rose-500/50 shadow-[0_0_20px_rgba(244,63,94,0.4)] hover:shadow-[0_0_40px_rgba(244,63,94,0.6)]' : 'border-border/40 hover:shadow-[0_0_30px_rgba(99,102,241,0.3)]'} bg-background/40 backdrop-blur-2xl transition-all duration-300 ease-out bg-gradient-to-br ${getGradient()}`}
    >
      {/* Dynamic 3D Glare Overlay Container */}
      <div className="absolute inset-0 z-0 pointer-events-none rounded-3xl overflow-hidden">
        <motion.div 
          className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.8)_0%,transparent_50%)] mix-blend-overlay"
          style={{
            left: glareX,
            top: glareY,
            opacity: glareOpacity,
            transform: "translate(-50%, -50%) scale(2)",
          }}
        />
      </div>

      {highlight && (
        <div style={{ transform: "translateZ(90px)" }} className="absolute -top-4 -right-4 z-20">
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 bg-rose-500 rounded-full blur-md animate-pulse opacity-70"></div>
            <span className="relative bg-gradient-to-r from-rose-500 to-pink-600 text-white text-[11px] font-black uppercase tracking-widest py-1.5 px-4 rounded-full shadow-2xl border border-white/30">
              New
            </span>
          </div>
        </div>
      )}
      
      <div 
        style={{ transform: "translateZ(80px)", transformStyle: "preserve-3d" }}
        className="flex flex-row items-center justify-between pointer-events-none z-10"
      >
        <div className="p-4 rounded-2xl bg-secondary/80 shadow-inner ring-1 ring-white/10 transition-transform duration-500 group-hover:scale-125 group-hover:rotate-6">
          {getIcon()}
        </div>
        <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center transition-all duration-500 group-hover:bg-indigo-500 group-hover:shadow-[0_0_15px_rgba(99,102,241,0.5)]">
          <ArrowRight className="w-5 h-5 text-muted-foreground transition-all duration-500 group-hover:text-white group-hover:translate-x-1" />
        </div>
      </div>
      
      <div style={{ transform: "translateZ(50px)" }} className="mt-6 flex-1 pointer-events-none z-10">
        <h3 className="text-2xl font-extrabold mb-2 text-foreground tracking-tight drop-shadow-sm">{title}</h3>
        <p className="text-sm text-muted-foreground/90 leading-relaxed font-medium">
          {description}
        </p>
      </div>

      <div style={{ transform: "translateZ(60px)" }} className="mt-4 pointer-events-none z-10">
        <span className="text-xs font-black uppercase tracking-widest text-muted-foreground group-hover:text-indigo-400 transition-colors duration-300 flex items-center gap-2">
          <span className="w-6 h-[2px] bg-indigo-500/0 group-hover:bg-indigo-500 transition-all duration-300 rounded-full"></span>
          Start Preparing
        </span>
      </div>
    </motion.div>
  );
}