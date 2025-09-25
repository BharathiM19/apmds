"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import React from "react";

interface InteractiveHoverButtonProps {
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  variant?: "default" | "secondary" | "outline";
  active?: boolean;
}

export function InteractiveHoverButton({
  children,
  className,
  onClick,
  disabled = false,
  type = "button",
  variant = "default",
  active = false,
}: InteractiveHoverButtonProps) {
  const baseClasses = "relative rounded-lg px-6 py-3 font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden";

  const variantClasses = {
    default: "bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 focus:ring-blue-500",
    secondary: "bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 focus:ring-gray-500",
    outline: "border-2 border-blue-500 hover:bg-blue-500 focus:ring-blue-500",
  };

  // Remove text color classes from variant if active
  let appliedVariant = variantClasses[variant];
  if (active) {
    appliedVariant = appliedVariant
      .replace(/text-(white|black|blue-500|gray-600|gray-900|gray-700|gray-500|purple-600|purple-700|purple-800|purple-900)/g, '')
      .replace(/hover:text-white/g, '')
      .replace(/hover:text-blue-700/g, '');
  }

  const activeClasses = active
    ? "bg-blue-600 text-white shadow-lg"
    : "text-black";

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        baseClasses,
        appliedVariant,
        activeClasses,
        className
      )}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
    >
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent"
        initial={{ x: "-100%" }}
        whileHover={{ x: "100%" }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
      />
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
}
