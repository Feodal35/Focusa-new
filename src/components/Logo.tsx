import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export default function Logo({ className = "", size = 24 }: LogoProps) {
  return (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <img 
        src="/logo.svg" 
        alt="FocusAI Logo" 
        className="w-full h-full"
        referrerPolicy="no-referrer"
      />
    </div>
  );
}
