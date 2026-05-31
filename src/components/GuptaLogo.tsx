import React from "react";

interface GuptaLogoProps {
  className?: string;
  roundedClass?: string;
  showShadow?: boolean;
}

export function GuptaLogo({ 
  className = "h-9 w-9", 
  roundedClass = "rounded-xl", 
  showShadow = true 
}: GuptaLogoProps) {
  return (
    <div className={`relative shrink-0 select-none transition-transform hover:scale-105 duration-200 ${className}`}>
      <svg 
        viewBox="0 0 200 200" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg" 
        className={`h-full w-full border border-white/10 ${roundedClass} ${showShadow ? 'shadow-[0_4px_12px_rgba(0,0,0,0.4)]' : ''}`}
        shapeRendering="geometricPrecision"
      >
        <defs>
          <linearGradient id="gupta-logo-grad-comp" x1="15%" y1="10%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#05163d" />
            <stop offset="50%" stopColor="#1a0429" />
            <stop offset="100%" stopColor="#430255" />
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#gupta-logo-grad-comp)" />
        
        {/* Crisp White Concentric 'G' Paths with pristine high-resolution math and flat butt endings */}
        {/* Outer Ring Segment: radius 68, center (100,100), starts 33deg above horizontal, curves counter-clockwise all the way to 3 o'clock */}
        <path 
          d="M 157.03 62.97 A 68 68 0 1 0 168 100" 
          stroke="white" 
          strokeWidth="9" 
          strokeLinecap="butt" 
          shapeRendering="geometricPrecision"
        />
        
        {/* Middle Ring Segment: radius 50 */}
        <path 
          d="M 141.93 72.77 A 50 50 0 1 0 150 100" 
          stroke="white" 
          strokeWidth="9" 
          strokeLinecap="butt" 
          shapeRendering="geometricPrecision"
        />
        
        {/* Inner Ring Segment: radius 32 */}
        <path 
          d="M 126.84 82.57 A 32 32 0 1 0 132 100" 
          stroke="white" 
          strokeWidth="9" 
          strokeLinecap="butt" 
          shapeRendering="geometricPrecision"
        />
        
        {/* Horizontal crossbar extending from center exactly to outer ring end at 3 o'clock */}
        <path 
          d="M 100 100 H 168" 
          stroke="white" 
          strokeWidth="9" 
          strokeLinecap="butt" 
          shapeRendering="geometricPrecision"
        />
      </svg>
    </div>
  );
}
