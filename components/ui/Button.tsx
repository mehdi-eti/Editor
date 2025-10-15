import React from 'react';
import { motion } from 'framer-motion';

// Fix: Changed props to be a type intersection with React.ComponentProps.
// This robustly inherits all props from the underlying motion.button,
// including event handlers like `onClick`, resolving the type errors.
type ButtonProps = {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
} & React.ComponentProps<typeof motion.button>;

const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  ...props
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-semibold rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed';

  const variantClasses = {
    primary: 'bg-brand-blue text-white hover:bg-blue-700 active:bg-blue-800 focus:ring-blue-500',
    secondary: 'bg-brand-light text-brand-dark border border-gray-300 hover:bg-gray-200 active:bg-gray-300 active:border-gray-400 focus:ring-gray-400',
    ghost: 'bg-transparent text-brand-gray hover:bg-gray-200 hover:text-brand-dark active:bg-gray-300 active:text-brand-dark focus:ring-gray-400',
  };

  const sizeClasses = {
    sm: 'px-2.5 py-1.5 text-xs',
    md: 'px-3 py-2 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]}`}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export default Button;
