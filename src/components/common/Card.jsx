import React from 'react';
import { motion } from 'framer-motion';

export default function Card({ 
  children, 
  className = '', 
  hoverable = false,
  onClick,
  ...props 
}) {
  const baseStyles = 'bg-white rounded-xl shadow-md p-6 transition-all duration-300';
  const hoverStyles = hoverable ? 'hover:shadow-2xl cursor-pointer' : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={hoverable ? { scale: 1.02 } : {}}
      className={`${baseStyles} ${hoverStyles} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </motion.div>
  );
}
