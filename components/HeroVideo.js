'use client';
import { useEffect, useRef, useState } from 'react';

// Background only: hidden until it is really playing, so a browser never shows a play button.
export default function HeroVideo() {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const v = ref.current;
    v.muted = true; // React does not reliably set this attribute, and autoplay needs it
    const play = () => v.play().catch(() => {});
    play();
    const events = ['touchstart', 'click', 'scroll', 'visibilitychange'];
    events.forEach((e) => document.addEventListener(e, play, { passive: true }));
    return () => events.forEach((e) => document.removeEventListener(e, play));
  }, []);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url(/hero-poster.jpg)' }}>
      <video ref={ref} className={`hero-video h-full w-full object-cover ${playing ? 'opacity-100' : 'opacity-0'}`} src="/hero.mp4" autoPlay muted loop playsInline preload="auto" tabIndex={-1} disablePictureInPicture disableRemotePlayback onPlaying={() => setPlaying(true)} onPause={(e) => e.target.play().catch(() => setPlaying(false))} />
    </div>
  );
}
