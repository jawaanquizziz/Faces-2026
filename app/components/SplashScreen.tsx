'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';

export default function SplashScreen() {
  const router = useRouter();
  const [isSkipping, setIsSkipping] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const holdTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleTransitionToAuth = useCallback(() => {
    if (isSkipping) return;
    setIsSkipping(true);
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    // Smooth cross-fade transition to login page
    setTimeout(() => {
      if (typeof window !== 'undefined') {
        window.location.replace('/auth');
      } else {
        router.replace('/auth');
      }
    }, 250);
  }, [isSkipping, router]);

  useEffect(() => {
    // Attempt autoplay if not already playing
    if (videoRef.current) {
      videoRef.current.play().catch((err) => {
        console.log('Autoplay prevented or video load issue:', err);
      });
    }

    // Safety fallback timer so splash screen auto-transitions to login page after video finishes
    const fallbackTimer = setTimeout(() => {
      handleTransitionToAuth();
    }, 3200);

    return () => {
      clearTimeout(fallbackTimer);
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    };
  }, [handleTransitionToAuth]);

  // When video reaches the end frame, hold briefly before auto-redirecting to login page
  const handleVideoEnd = () => {
    holdTimerRef.current = setTimeout(() => {
      handleTransitionToAuth();
    }, 300);
  };

  return (
    <div 
      onClick={handleTransitionToAuth}
      onTouchEnd={handleTransitionToAuth}
      className={`fixed inset-0 w-screen h-[100dvh] bg-[#050608] text-white flex flex-col items-center justify-center relative overflow-hidden transition-all duration-300 select-none cursor-pointer z-50 ${
        isSkipping ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Universal Ambient glow effects */}
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] max-w-[400px] h-[80vw] max-h-[400px] pointer-events-none z-0 opacity-30 rounded-full blur-[100px]"
        style={{
          background: 'radial-gradient(circle, rgba(233, 156, 5, 0.35) 0%, transparent 70%)'
        }}
      />

      {/* Video Splash Screen Container */}
      <div className="absolute inset-0 flex items-center justify-center z-10 bg-black">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          preload="auto"
          onEnded={handleVideoEnd}
          onError={handleTransitionToAuth}
          onClick={handleTransitionToAuth}
          className="w-full h-full object-contain"
        >
          <source src="/splash-video.mp4" type="video/mp4" />
        </video>
      </div>
    </div>
  );
}


