import React from 'react';

interface GradientButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: React.ReactNode;
}

const SIZE_CLASSES = {
  sm: 'px-3.5 py-2 text-xs rounded-[10px]',
  md: 'px-5 py-2.5 text-sm rounded-[12px]',
  lg: 'px-6 py-3.5 text-sm sm:text-base rounded-[14px]',
};

export const GradientButton: React.FC<GradientButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  ...props
}) => {
  const variantClass =
    variant === 'primary'
      ? 'bg-gradient-to-r from-[#8057FF] to-[#21C8E8] text-[#080D1B] font-semibold shadow-[0_8px_28px_-6px_rgba(128,87,255,0.55)] hover:shadow-[0_12px_34px_-6px_rgba(33,200,232,0.55)] hover:brightness-105'
      : variant === 'secondary'
        ? 'bg-[#172442]/90 text-[#F4F7FF] font-medium border border-white/12 hover:bg-[#1D2D52] hover:border-white/22'
        : variant === 'danger'
          ? 'bg-[#FF657A]/15 text-[#FF657A] font-medium border border-[#FF657A]/30 hover:bg-[#FF657A]/25'
          : 'bg-transparent text-[#A7B4CC] font-medium hover:text-[#F4F7FF] hover:bg-white/5';

  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.99] ${SIZE_CLASSES[size]} ${variantClass} ${className}`}
      {...props}
    >
      {loading && (
        <span
          className="h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent animate-spin"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
};
