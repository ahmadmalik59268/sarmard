import React, { useEffect, useRef, useState } from 'react';

interface RevealOnScrollProps {
  children: React.ReactNode;
  className?: string;
  direction?: 'up' | 'down' | 'left' | 'right' | 'scale' | 'zoom';
  intensity?: 'subtle' | 'normal' | 'strong';
  delayMs?: number;
}

export const RevealOnScroll: React.FC<RevealOnScrollProps> = ({
  children,
  className = '',
  direction = 'up',
  intensity = 'normal',
  delayMs = 0,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(true);
      return;
    }

    if (!('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const getHiddenTransform = () => {
    if (intensity === 'subtle') {
      switch (direction) {
        case 'left':
          return '-translate-x-4';
        case 'right':
          return 'translate-x-4';
        case 'down':
          return '-translate-y-4';
        case 'scale':
        case 'zoom':
          return 'scale-[0.98]';
        default:
          return 'translate-y-4';
      }
    }

    if (intensity === 'strong') {
      switch (direction) {
        case 'left':
          return '-translate-x-10 scale-[0.97]';
        case 'right':
          return 'translate-x-10 scale-[0.97]';
        case 'down':
          return '-translate-y-10 scale-[0.97]';
        case 'scale':
        case 'zoom':
          return 'scale-90 translate-y-6';
        default:
          return 'translate-y-10 scale-[0.97]';
      }
    }

    switch (direction) {
      case 'left':
        return '-translate-x-7';
      case 'right':
        return 'translate-x-7';
      case 'down':
        return '-translate-y-6';
      case 'scale':
      case 'zoom':
        return 'scale-[0.95] translate-y-3';
      default:
        return 'translate-y-7';
    }
  };

  const durationClass =
    intensity === 'strong'
      ? 'duration-[800ms]'
      : intensity === 'subtle'
      ? 'duration-500'
      : 'duration-700';

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delayMs}ms`,
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`transition-all ${durationClass} will-change-transform ${
        visible
          ? 'opacity-100 translate-x-0 translate-y-0 scale-100'
          : `opacity-0 ${getHiddenTransform()}`
      } ${className}`}
    >
      {children}
    </div>
  );
};
