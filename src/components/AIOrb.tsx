import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface AIOrbProps {
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  label?: string;
  className?: string;
}

const SIZE_PX = {
  sm: 112,
  md: 180,
  lg: 290,
};

export const AIOrb: React.FC<AIOrbProps> = ({
  size = 'lg',
  active = false,
  label,
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const px = SIZE_PX[size];

  return (
    <div
      className={`relative flex items-center justify-center select-none ${className}`}
      style={{ width: px, height: px }}
      aria-label={label || 'TokenWise AI intelligence core'}
    >
      {/* Ambient Violet & Cyan Halo */}
      <div
        className="absolute inset-0 rounded-full blur-3xl pointer-events-none"
        style={{
          background: active
            ? 'radial-gradient(circle, rgba(33,200,232,0.38) 0%, rgba(128,87,255,0.34) 50%, transparent 72%)'
            : 'radial-gradient(circle, rgba(128,87,255,0.32) 0%, rgba(33,200,232,0.22) 52%, transparent 74%)',
        }}
      />

      {/* Outer Orbital Ring */}
      <div
        className={`absolute inset-2 rounded-full border border-[#8057FF]/30 ${
          prefersReducedMotion ? '' : 'animate-tw-spin'
        }`}
      >
        <span className="absolute -top-1 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full bg-[#21C8E8] shadow-[0_0_12px_#21C8E8]" />
      </div>

      {/* Counter-rotating Inner Routing Ring */}
      <div
        className={`absolute inset-6 rounded-full border border-dashed border-[#21C8E8]/35 ${
          prefersReducedMotion ? '' : 'animate-tw-spin-reverse'
        }`}
      >
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full bg-[#8057FF] shadow-[0_0_12px_#8057FF]" />
      </div>

      {/* Core Volumetric Sphere */}
      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : {
                scale: active ? [1, 1.05, 1] : [1, 1.025, 1],
              }
        }
        transition={{
          duration: active ? 1.8 : 4.6,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="relative flex items-center justify-center rounded-full border border-white/20 overflow-hidden"
        style={{
          width: px * 0.56,
          height: px * 0.56,
          background:
            'radial-gradient(circle at 32% 28%, rgba(244,247,255,0.28) 0%, rgba(33,200,232,0.42) 28%, rgba(128,87,255,0.72) 64%, rgba(17,27,53,0.96) 100%)',
          boxShadow:
            'inset 0 0 28px rgba(33,200,232,0.45), 0 0 42px rgba(128,87,255,0.45)',
        }}
      >
        {/* Fine Geometric Neural Mesh */}
        <svg
          viewBox="0 0 120 120"
          className="w-4/5 h-4/5 opacity-80"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="60" cy="60" r="34" stroke="rgba(244,247,255,0.28)" strokeWidth="1" />
          <ellipse
            cx="60"
            cy="60"
            rx="42"
            ry="18"
            transform="rotate(-24 60 60)"
            stroke="rgba(33,200,232,0.6)"
            strokeWidth="1.2"
          />
          <ellipse
            cx="60"
            cy="60"
            rx="42"
            ry="18"
            transform="rotate(36 60 60)"
            stroke="rgba(196,176,255,0.55)"
            strokeWidth="1.2"
          />
          <circle cx="60" cy="60" r="6" fill="#F4F7FF" />
          <circle cx="30" cy="48" r="2.5" fill="#21C8E8" />
          <circle cx="88" cy="72" r="2.5" fill="#27D9A0" />
          <circle cx="76" cy="34" r="2.5" fill="#C4B0FF" />
        </svg>
      </motion.div>
    </div>
  );
};
