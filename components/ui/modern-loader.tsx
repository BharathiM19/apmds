"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ModernLoaderProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  text?: string;
}

export function ModernLoader({ 
  className, 
  size = "md", 
  text = "Loading..." 
}: ModernLoaderProps) {
  const sizeClasses = {
    sm: "w-6 h-6",
    md: "w-8 h-8", 
    lg: "w-12 h-12"
  };

  const textSizeClasses = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg"
  };

  return (
    <div className={cn("flex flex-col items-center justify-center space-y-4", className)}>
      <div className="relative">
        <motion.div
          className={cn(
            "rounded-full border-2 border-blue-200",
            sizeClasses[size]
          )}
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className={cn(
            "absolute inset-0 rounded-full border-2 border-transparent border-t-blue-600",
            sizeClasses[size]
          )}
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
        
        {/* Inner pulsing dot */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className={cn(
            "rounded-full bg-blue-600",
            size === "sm" ? "w-1 h-1" : size === "md" ? "w-2 h-2" : "w-3 h-3"
          )} />
        </motion.div>
      </div>
      
      <motion.p
        className={cn("text-gray-600 font-medium", textSizeClasses[size])}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
      >
        {text}
      </motion.p>
    </div>
  );
}
