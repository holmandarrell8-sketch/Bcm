import React from 'react';

export const CatLogo = ({ size = 300, variant = 'default', className = '' }) => {
  const variants = {
    default: {
      catFill: 'hsl(var(--logo-white))',
      chainFill: 'hsl(var(--logo-chain))',
      eyeFill: 'hsl(var(--primary))',
      shadowFill: 'hsl(var(--logo-shadow) / 0.1)',
    },
    dark: {
      catFill: 'hsl(var(--logo-white))',
      chainFill: 'hsl(var(--logo-chain))',
      eyeFill: 'hsl(var(--primary))',
      shadowFill: 'hsl(var(--logo-shadow) / 0.2)',
    },
    minimal: {
      catFill: 'hsl(var(--foreground))',
      chainFill: 'hsl(var(--muted-foreground))',
      eyeFill: 'hsl(var(--foreground))',
      shadowFill: 'none',
    },
  };

  const colors = variants[variant] || variants.default;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 300 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Shadow/Background Circle */}
      {colors.shadowFill !== 'none' && (
        <circle cx="150" cy="160" r="100" fill={colors.shadowFill} />
      )}

      {/* Cat Body */}
      <g id="cat-body">
        {/* Main body ellipse */}
        <ellipse cx="150" cy="180" rx="55" ry="65" fill={colors.catFill} />
        
        {/* Cat head */}
        <ellipse cx="150" cy="120" rx="50" ry="48" fill={colors.catFill} />
        
        {/* Left ear */}
        <path
          d="M 120 95 Q 110 70 120 85 L 128 100 Z"
          fill={colors.catFill}
        />
        
        {/* Right ear */}
        <path
          d="M 180 95 Q 190 70 180 85 L 172 100 Z"
          fill={colors.catFill}
        />
        
        {/* Tail curled */}
        <path
          d="M 195 190 Q 220 180 230 200 Q 235 220 220 225 Q 210 228 205 220"
          fill="none"
          stroke={colors.catFill}
          strokeWidth="12"
          strokeLinecap="round"
        />
        
        {/* Left front paw */}
        <rect x="125" y="235" width="15" height="25" rx="7" fill={colors.catFill} />
        
        {/* Right front paw */}
        <rect x="160" y="235" width="15" height="25" rx="7" fill={colors.catFill} />
      </g>

      {/* Facial features */}
      <g id="face">
        {/* Left eye */}
        <ellipse cx="135" cy="115" rx="5" ry="8" fill={colors.eyeFill} />
        
        {/* Right eye */}
        <ellipse cx="165" cy="115" rx="5" ry="8" fill={colors.eyeFill} />
        
        {/* Nose */}
        <path d="M 150 128 L 145 133 L 155 133 Z" fill={colors.eyeFill} />
        
        {/* Mouth - subtle curve */}
        <path
          d="M 150 133 Q 145 138 140 135 M 150 133 Q 155 138 160 135"
          stroke={colors.eyeFill}
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
        />
      </g>

      {/* Chains - symbolic representation */}
      <g id="chains" opacity="0.9">
        {/* Chain around neck - broken on one side */}
        {/* Left side chain links */}
        <g>
          <ellipse
            cx="100" cy="140" rx="8" ry="12"
            fill="none"
            stroke={colors.chainFill}
            strokeWidth="3"
          />
          <ellipse
            cx="115" cy="145" rx="8" ry="12"
            fill="none"
            stroke={colors.chainFill}
            strokeWidth="3"
          />
        </g>
        
        {/* Right side chain links - connected */}
        <g>
          <ellipse
            cx="185" cy="145" rx="8" ry="12"
            fill="none"
            stroke={colors.chainFill}
            strokeWidth="3"
          />
          <ellipse
            cx="200" cy="140" rx="8" ry="12"
            fill="none"
            stroke={colors.chainFill}
            strokeWidth="3"
          />
        </g>
        
        {/* Center chain collar */}
        <path
          d="M 125 140 Q 150 135 175 140"
          stroke={colors.chainFill}
          strokeWidth="3"
          fill="none"
        />
        
        {/* Broken link indication - separated pieces */}
        <g opacity="0.7">
          <path
            d="M 90 140 L 95 135"
            stroke={colors.chainFill}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M 85 145 L 92 142"
            stroke={colors.chainFill}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
        
        {/* Small chain pieces falling/broken */}
        <g opacity="0.5">
          <ellipse
            cx="80" cy="155" rx="5" ry="8"
            fill="none"
            stroke={colors.chainFill}
            strokeWidth="2"
          />
          <ellipse
            cx="75" cy="170" rx="4" ry="7"
            fill="none"
            stroke={colors.chainFill}
            strokeWidth="2"
          />
        </g>
      </g>
    </svg>
  );
};

export default CatLogo;