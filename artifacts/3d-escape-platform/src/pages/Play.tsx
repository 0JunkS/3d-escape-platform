import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';
import { useSyncGameSession } from '@workspace/api-client-react';
import { X, Gamepad2, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Play() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const syncMutation = useSyncGameSession();
  const [isPlaying, setIsPlaying] = useState(true);
  
  // Start time to track duration
  const sessionStartRef = useRef(Date.now());

  const handleExit = () => {
    setIsPlaying(false);
    
    // Attempt to sync session
    // In a real implementation, the iframe might postMessage its state
    // Here we're simulating a sync on exit
    syncMutation.mutate({
      data: {
        coins: Math.floor(Math.random() * 50),
        completedLevels: []
      }
    }, {
      onSettled: () => {
        setLocation('/');
      }
    });
  };

  useEffect(() => {
    // Listen for messages from iframe if game engine posts results
    const handleMessage = (e: MessageEvent) => {
      if (e.data?.type === 'GAME_OVER') {
        // Handle game over from iframe
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  if (!isPlaying) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center font-mono animate-pulse text-primary flex flex-col items-center">
          <Shield className="w-12 h-12 mb-4" />
          <div className="text-xl tracking-widest">SYNCING DATA TO MAINFRAME...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      {/* Overlay Toolbar */}
      <motion.div 
        initial={{ y: -50 }}
        animate={{ y: 0 }}
        className="h-12 bg-background/90 backdrop-blur border-b border-border/50 flex items-center justify-between px-4 shrink-0"
      >
        <div className="flex items-center gap-3">
          <Gamepad2 className="w-5 h-5 text-primary" />
          <span className="font-mono font-bold tracking-widest text-sm">SESSION ACTIVE</span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 font-mono text-sm px-3 py-1 rounded bg-secondary/10 border border-secondary/20">
            <span className={user?.rankTier ? `tier-${user.rankTier.toLowerCase()}` : ''}>
              {user?.nickname}
            </span>
          </div>
          
          <button 
            onClick={handleExit}
            className="flex items-center gap-2 px-3 py-1 bg-destructive/20 text-destructive hover:bg-destructive hover:text-destructive-foreground border border-destructive/50 rounded font-mono text-sm transition-colors"
          >
            <X className="w-4 h-4" /> DISCONNECT
          </button>
        </div>
      </motion.div>

      {/* Game Iframe */}
      <div className="flex-1 w-full relative">
        <iframe 
          src="/game.html" 
          className="w-full h-full border-none bg-black"
          title="3D Escape Game Engine"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        />
      </div>
    </div>
  );
}
