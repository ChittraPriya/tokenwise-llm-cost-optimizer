import React from 'react';

interface TokenWiseLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export const TokenWiseLogo: React.FC<TokenWiseLogoProps> = ({
  size = 30,
  showWordmark = true,
  className = '',
}) => {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="twLogoGrad" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8057FF" />
            <stop offset="100%" stopColor="#21C8E8" />
          </linearGradient>
        </defs>
        <rect
          x="2"
          y="2"
          width="32"
          height="32"
          rx="10"
          fill="#111B35"
          stroke="url(#twLogoGrad)"
          strokeWidth="1.5"
        />
        <path
          d="M11 12.5H25M18 12.5V24.5"
          stroke="#F4F7FF"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M11.5 22.5L18 17L24.5 22.5"
          stroke="url(#twLogoGrad)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="12.5" r="2.1" fill="#21C8E8" />
        <circle cx="11.5" cy="22.5" r="1.8" fill="#8057FF" />
        <circle cx="24.5" cy="22.5" r="1.8" fill="#27D9A0" />
      </svg>
      {showWordmark && (
        <span className="font-display text-lg font-bold tracking-tight text-[#F4F7FF] whitespace-nowrap">
          TokenWise
        </span>
      )}
    </span>
  );
};
