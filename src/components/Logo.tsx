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
          <linearGradient id="logo-grad-main" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
          <filter id="logo-glow-main" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
        
        {/* Outer Ring - Focus Target */}
        <circle 
          cx="50" cy="50" r="42" 
          stroke="url(#logo-grad-main)" 
          strokeWidth="4" 
          strokeDasharray="8 4" 
          opacity="0.3" 
        />
        
        {/* Inner Ring - AI Core */}
        <circle 
          cx="50" cy="50" r="32" 
          stroke="url(#logo-grad-main)" 
          strokeWidth="6" 
          filter="url(#logo-glow-main)" 
        />
        
        {/* Stylized 'F' / Target Crosshair */}
        <path 
          d="M38 35 H62 V45 H48 V55 H60 V65 H48 V75 H38 V35 Z" 
          fill="white" 
          fillOpacity="0.9" 
        />
        
        {/* AI Connection Nodes */}
        <circle cx="62" cy="35" r="3" fill="#06b6d4" />
        <circle cx="60" cy="55" r="3" fill="#06b6d4" />
        <circle cx="60" cy="65" r="3" fill="#4f46e5" />
        
        {/* Center Target Dot */}
        <circle cx="50" cy="50" r="2" fill="#4f46e5" />
      </svg>
    </div>
  );
}
