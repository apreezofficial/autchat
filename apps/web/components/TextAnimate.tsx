'use client';

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from 'react';

export type TextAnimation = 'fadeIn' | 'blurIn' | 'blurInUp' | 'slideUp' | 'slideDown' | 'scaleUp';
export type TextAnimateBy = 'word' | 'character' | 'line' | 'text';

type Props = {
  children: string;
  /** Animation preset. Default `slideUp`. */
  animation?: TextAnimation;
  /** What gets animated one after another. Default `word`. */
  by?: TextAnimateBy;
  /** Element to render, for example `h1` or `h2`. Default `p`. */
  as?: ElementType;
  className?: string;
  id?: string;
  style?: CSSProperties;
  /** Seconds before the first segment starts. */
  delay?: number;
  /** Seconds each segment takes. */
  duration?: number;
  /** Seconds between segments. Defaults depend on `by`. */
  stagger?: number;
  /** Animate only the first time it scrolls into view. Default true. */
  once?: boolean;
};

const STAGGER: Record<TextAnimateBy, number> = { word: 0.06, character: 0.02, line: 0.15, text: 0 };

// Animates text into view, segment by segment, when it scrolls on screen.
// Usage: <TextAnimate as="h2" animation="slideUp" by="word">Slide up by word</TextAnimate>
export default function TextAnimate({
  children,
  animation = 'slideUp',
  by = 'word',
  as = 'p',
  className = '',
  id,
  style,
  delay = 0,
  duration = 0.4,
  stagger,
  once = true,
}: Props) {
  const Comp = as as ElementType;
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          if (once) obs.disconnect();
        } else if (!once) setShown(false);
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [once]);

  const gap = stagger ?? STAGGER[by];
  let parts: string[];
  if (by === 'character') parts = Array.from(children);
  else if (by === 'line') parts = children.split('\n');
  else if (by === 'text') parts = [children];
  else parts = children.split(/\s+/).filter(Boolean);

  const nodes: ReactNode[] = [];
  parts.forEach((p, i) => {
    nodes.push(
      <span
        key={`s${i}`}
        className="ta-seg"
        aria-hidden="true"
        style={{ '--i': i } as CSSProperties}
      >
        {by === 'character' && p === ' ' ? '\u00A0' : p}
      </span>
    );
    if (by === 'word' && i < parts.length - 1) nodes.push(' ');
    if (by === 'line' && i < parts.length - 1) nodes.push(<br key={`b${i}`} />);
  });

  return (
    <Comp
      ref={ref}
      id={id}
      className={`ta ${className}`}
      data-anim={animation}
      data-in={shown}
      aria-label={children}
      style={
        {
          '--ta-dur': `${duration}s`,
          '--ta-delay': `${delay}s`,
          '--ta-stagger': `${gap}s`,
          ...style,
        } as CSSProperties
      }
    >
      {nodes}
    </Comp>
  );
}
