"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import React from "react";

interface PulsatingButtonProps {
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  pulseColor?: string;
  pulseDuration?: number;
}

export function PulsatingButton({
  children,
  className,
  onClick,
  disabled = false,
  type = "button",
  pulseColor = "#3b82f6",
  pulseDuration = 2,
}: PulsatingButtonProps) {
  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "relative rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-3 text-white font-medium transition-all duration-200 hover:from-blue-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed",
        className
      )}
      animate={{
        boxShadow: [
          `0 0 0 0 ${pulseColor}40`,
          `0 0 0 10px ${pulseColor}00`,
          `0 0 0 0 ${pulseColor}00`,
        ],
      }}
      transition={{
        duration: pulseDuration,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      {children}
    </motion.button>
  );
}
