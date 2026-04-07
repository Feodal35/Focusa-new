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
          <linearGradient id="focus-logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
          <filter id="logo-glow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
        
        {/* Main Arrow Shape */}
        <path 
          d="M20 10 L85 50 L20 90 L35 50 L20 10 Z" 
          fill="url(#focus-logo-gradient)"
          stroke="#4f46e5" 
          strokeWidth="4" 
          strokeLinecap="round" 
          strokeLinejoin="round"
          filter="url(#logo-glow)"
        />
        
        {/* Inner Detail Lines */}
        <path 
          d="M40 40 L60 40" 
          stroke="white" 
          strokeWidth="4" 
          strokeLinecap="round"
          strokeOpacity="0.6"
        />
        <path 
          d="M40 60 L55 60" 
          stroke="white" 
          strokeWidth="4" 
          strokeLinecap="round"
          strokeOpacity="0.4"
        />

        {/* Tip Detail */}
        <circle cx="85" cy="50" r="6" fill="white" />
        <circle cx="85" cy="50" r="3" fill="#06b6d4" />
      </svg>
    </div>
  );
}
