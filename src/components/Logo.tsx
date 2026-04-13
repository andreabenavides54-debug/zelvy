import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface LogoProps {
  className?: string;
  size?: number;
}

export function Logo({ className = "", size = 32 }: LogoProps) {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <motion.div
        animate={{ 
          filter: [
            'drop-shadow(0 0 15px rgba(255, 79, 163, 0.4))',
            'drop-shadow(0 0 25px rgba(255, 79, 163, 0.7))',
            'drop-shadow(0 0 15px rgba(255, 79, 163, 0.4))'
          ]
        }}
        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        className="relative"
        style={{ width: size, height: size }}
      >
        {/* Background Rounded Square with Glow */}
        <div 
          className="absolute inset-0 bg-[#0B0B12] rounded-[25%] border border-brand-accent/30 shadow-[inset_0_0_20px_rgba(255,79,163,0.2)]"
          style={{ padding: size * 0.15 }}
        >
          <svg 
            viewBox="0 0 100 100" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full text-brand-accent"
          >
            <defs>
              <linearGradient id="z-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FF4FA3" />
                <stop offset="100%" stopColor="#FF7A85" />
              </linearGradient>
            </defs>
            {/* Bold Stylized Z */}
            <path 
              d="M20 25H80L30 75H85" 
              stroke="url(#z-gradient)" 
              strokeWidth="20" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              className="drop-shadow-[0_0_8px_rgba(255,79,163,0.8)]"
            />
          </svg>
        </div>
        
        {/* The Sparkle */}
        <motion.div
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.8, 1, 0.8],
            rotate: [0, 90, 0]
          }}
          transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
          className="absolute -top-[5%] -right-[5%] z-10"
        >
          <svg 
            width={size * 0.4} 
            height={size * 0.4} 
            viewBox="0 0 24 24" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <path 
              d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" 
              fill="white" 
              className="drop-shadow-[0_0_5px_rgba(255,255,255,0.9)]"
            />
          </svg>
        </motion.div>
      </motion.div>
    </div>
  );
}
