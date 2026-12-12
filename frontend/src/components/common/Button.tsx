import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  disabled,
  className = '',
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-55 disabled:cursor-not-allowed active:scale-[0.99]';

  const variants = {
    primary: 'bg-[#FF6B5E] text-white hover:bg-[#F25548] focus:ring-[#FF6B5E] shadow-sm',
    secondary: 'bg-[#20B2AA] text-white hover:bg-[#1A9891] focus:ring-[#20B2AA] shadow-sm',
    outline:
      'border border-[#E5E7EB] bg-white text-[#273444] hover:border-[#20B2AA] hover:text-[#20B2AA] focus:ring-[#20B2AA]',
    ghost: 'bg-transparent text-[#273444] hover:bg-[#F8FAFC] focus:ring-[#4DA8DA]',
    danger: 'bg-red-500 text-white hover:bg-red-600 focus:ring-red-500',
  };

  const sizes = {
    sm: 'px-3.5 py-2 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3.5 text-base',
  };

  return (
    <button
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
};
