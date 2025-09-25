"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import React, { useCallback, useRef } from "react";

interface RippleButtonProps {
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
  rippleColor?: string;
  rippleDuration?: number;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}

export function RippleButton({
  children,
  className,
  onClick,
  rippleColor = "#ffffff",
  rippleDuration = 600,
  disabled = false,
  type = "button",
}: RippleButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (disabled) return;

      const button = buttonRef.current;
      if (!button) return;

      const rect = button.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;

      const ripple = document.createElement("div");
      ripple.style.position = "absolute";
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      ripple.style.borderRadius = "50%";
      ripple.style.background = rippleColor;
      ripple.style.transform = "scale(0)";
      ripple.style.animation = `ripple ${rippleDuration}ms linear`;
      ripple.style.pointerEvents = "none";

      button.appendChild(ripple);

      setTimeout(() => {
        ripple.remove();
      }, rippleDuration);

      onClick?.();
    },
    [disabled, onClick, rippleColor, rippleDuration]
  );

  return (
    <>
      <style jsx>{`
        @keyframes ripple {
          to {
            transform: scale(4);
            opacity: 0;
          }
        }
      `}</style>
      <button
        ref={buttonRef}
        type={type}
        disabled={disabled}
        onClick={handleClick}
        className={cn(
          "relative overflow-hidden rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-3 text-white font-medium transition-all duration-200 hover:from-blue-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed",
          className
        )}
      >
        {children}
      </button>
    </>
  );
}
