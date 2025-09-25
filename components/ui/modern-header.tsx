"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { User } from "lucide-react";

interface ModernHeaderProps {
  title: string;
  subtitle?: string;
  userDisplayName?: string;
  userStats?: string;
  className?: string;
  onLogout?: () => void;
}

export function ModernHeader({
  title,
  subtitle,
  userDisplayName,
  userStats,
  className,
  onLogout
}: ModernHeaderProps) {
  return (
    <motion.header 
      className={cn(
        "bg-gradient-to-r from-white/95 via-blue-50/80 to-purple-50/80 backdrop-blur-xl border-b border-gray-200/60 relative z-10 shadow-sm",
        className
      )}
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 via-purple-600/5 to-indigo-600/5" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="flex items-center justify-between py-4 min-h-[72px]">
          <motion.div 
            className="flex items-center space-x-6"
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <motion.div 
              className="w-12 h-12 bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg ring-2 ring-white/50"
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <span className="text-white font-bold text-xl">P</span>
            </motion.div>
            <div className="space-y-1">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 bg-clip-text text-transparent">
                {title}
              </h1>
              {subtitle && (
                <p className="text-sm text-gray-600 font-medium">{subtitle}</p>
              )}
            </div>
          </motion.div>
          
          <motion.div 
            className="flex items-center space-x-6"
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="text-right space-y-1">
              <p className="text-base font-semibold text-gray-900">
                Welcome, {userDisplayName || 'Student'}!
              </p>
              {userStats && (
                <p className="text-sm text-blue-600 font-medium bg-blue-50 px-3 py-1 rounded-full inline-block">
                  {userStats}
                </p>
              )}
            </div>
            <motion.div 
              className="w-12 h-12 bg-gradient-to-br from-gray-100 via-blue-50 to-purple-50 rounded-full flex items-center justify-center shadow-md ring-2 ring-white/80"
              whileHover={{ scale: 1.1 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <User className="w-6 h-6 text-gray-700" />
            </motion.div>
            {onLogout && (
              <motion.button
                onClick={onLogout}
                className="ml-2 p-3 rounded-xl bg-red-50 hover:bg-red-100 transition-all duration-200 relative group shadow-sm border border-red-100"
                aria-label="Log out"
                title="Log out"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H7a2 2 0 01-2-2V7a2 2 0 012-2h4a2 2 0 012 2v1" />
                </svg>
                <span className="absolute left-1/2 -translate-x-1/2 top-full mt-2 px-3 py-2 text-xs bg-gray-900 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 whitespace-nowrap shadow-lg">
                  Log out
                </span>
              </motion.button>
            )}
          </motion.div>
        </div>
      </div>
      
      {/* Bottom accent line */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-500 opacity-60" />
    </motion.header>
  );
}
