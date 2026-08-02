'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

export default function SplashScreen() {
  const router = useRouter();
  const [isSkipping, setIsSkipping] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const holdTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleTransitionToAuth = () => {
    if (isSkipping) return;
    setIsSkipping(true);
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    // Smooth cross-fade transition
    setTimeout(() => {
      router.push('/auth');
    }, 250);
  };

  useEffect(() => {
    // Attempt autoplay if not already playing
    if (videoRef.current) {
      videoRef.current.play().catch((err) => {
        console.log('Autoplay prevented or video load issue:', err);
      });
    }

    // Fallback safety timer if video hangs
    const fallbackTimer = setTimeout(() => {
      handleTransitionToAuth();
    }, 7000);

    return () => {
      clearTimeout(fallbackTimer);
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    };
  }, []);

  // When video reaches the title frame, hold for 950ms + 250ms transition = exactly 1.2s total
  const handleVideoEnd = () => {
    holdTimerRef.current = setTimeout(() => {
      handleTransitionToAuth();
    }, 950);
  };

  return (
    <div 
      onClick={handleTransitionToAuth}
      className={`min-h-screen w-full bg-[#050608] text-white flex flex-col items-center justify-center relative overflow-hidden transition-all duration-300 select-none cursor-pointer ${
        isSkipping ? 'opacity-0 scale-98' : 'opacity-100 scale-100'
      }`}
    >
      {/* Universal Ambient glow effects */}
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] pointer-events-none z-0 opacity-40 rounded-full blur-[150px]"
        style={{
          background: 'radial-gradient(circle, rgba(233, 156, 5, 0.35) 0%, transparent 70%)'
        }}
      />

      {/* Video Splash Screen */}
      <div className="absolute inset-0 flex items-center justify-center z-10 bg-black">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          preload="auto"
          onEnded={handleVideoEnd}
          className="w-full h-full object-cover sm:object-contain max-w-5xl max-h-screen"
        >
          <source src="/splash-video.mp4" type="video/mp4" />
        </video>
      </div>
    </div>
  );
}
