import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export default function Logo({ className = "", size = 24 }: LogoProps) {
  return (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <defs>
          <linearGradient id="logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        {/* Stylized AF Arrow */}
        <path 
          d="M20 10 L80 50 L20 90 L35 50 L20 10 Z" 
          stroke="url(#logo-gradient)" 
          strokeWidth="6" 
          strokeLinecap="round" 
          strokeLinejoin="round"
        />
        
        {/* Inner A line */}
        <path 
          d="M45 35 L65 35" 
          stroke="url(#logo-gradient)" 
          strokeWidth="6" 
          strokeLinecap="round"
        />
        
        {/* Inner F line */}
        <path 
          d="M40 65 L60 65" 
          stroke="url(#logo-gradient)" 
          strokeWidth="6" 
          strokeLinecap="round"
        />

        {/* Tip Glow */}
        <circle cx="80" cy="50" r="6" fill="#06b6d4" filter="url(#glow)" opacity="0.8" />
        <circle cx="80" cy="50" r="3" fill="white" />
      </svg>
    </div>
  );
}
