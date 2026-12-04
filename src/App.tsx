import { useEffect, useState } from 'react';
import { CyberBackground } from './components/CyberBackground';
import { OrbitStage } from './components/OrbitStage';

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

function shouldSkipIntro(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const reducedMotion = usePrefersReducedMotion();
  const [introStage, setIntroStage] = useState<number>(() =>
    shouldSkipIntro() || reducedMotion ? 4 : 0
  );

  useEffect(() => {
    if (reducedMotion || shouldSkipIntro()) {
      setIntroStage(4);
      return;
    }

    // Choreographed cinematic opening:
    // 0: pure black -> 1: light bloom & binary -> 2: portrait fade in -> 3: icons stagger in -> 4: title reveal
    const t1 = window.setTimeout(() => setIntroStage(1), 160);
    const t2 = window.setTimeout(() => setIntroStage(2), 580);
    const t3 = window.setTimeout(() => setIntroStage(3), 1080);
    const t4 = window.setTimeout(() => setIntroStage(4), 1780);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [reducedMotion]);

  return (
    <main
      data-intro-stage={introStage}
      className="relative h-dvh w-screen overflow-hidden bg-black text-white"
    >
      <CyberBackground
        visible={introStage >= 1}
        reducedMotion={reducedMotion}
      />
      <OrbitStage introStage={introStage} reducedMotion={reducedMotion} />
    </main>
  );
}
