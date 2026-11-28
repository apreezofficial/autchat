import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { cn } from 'cn';

// Custom overlay scrollbar: the thumb is absolutely positioned above content,
// so it takes zero layout space and never shifts. Native bars stay hidden via
// no-scrollbar; thumb geometry comes from scroll events + ResizeObserver, and
// dragging the thumb drives scrollTop directly.
export default function OverlayScroll({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [geometry, setGeometry] = useState({ height: 0, top: 0, scrollable: false });
  const [active, setActive] = useState(false);
  const hideTimer = useRef<number | null>(null);
  const dragging = useRef(false);
  const geometryRef = useRef(geometry);
  geometryRef.current = geometry;

  const refresh = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const { scrollTop, scrollHeight, clientHeight } = container;
    if (scrollHeight <= clientHeight) {
      setGeometry((prev) => (prev.scrollable ? { ...prev, scrollable: false } : prev));
      return;
    }
    const height = Math.max(24, (clientHeight / scrollHeight) * clientHeight);
    const range = clientHeight - height;
    const top = range > 0 ? (scrollTop / (scrollHeight - clientHeight)) * range : 0;
    setGeometry({ height, top, scrollable: true });
  }, []);

  const poke = useCallback(() => {
    setActive(true);
    if (hideTimer.current !== null) window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      if (!dragging.current) setActive(false);
    }, 800);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    refresh();
    const observer = new ResizeObserver(refresh);
    observer.observe(container);
    const content = container.firstElementChild;
    if (content) observer.observe(content);
    const onScroll = () => {
      refresh();
      poke();
    };
    container.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      container.removeEventListener('scroll', onScroll);
      if (hideTimer.current !== null) window.clearTimeout(hideTimer.current);
    };
  }, [refresh, poke]);

  const onThumbPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const container = containerRef.current;
    if (!container || !geometryRef.current.scrollable) return;
    event.preventDefault();
    dragging.current = true;
    setActive(true);
    const startY = event.clientY;
    const startTop = container.scrollTop;
    const { scrollHeight, clientHeight } = container;
    const trackRange = clientHeight - geometryRef.current.height;
    const ratio = trackRange > 0 ? (scrollHeight - clientHeight) / trackRange : 0;
    const onMove = (moveEvent: PointerEvent) => {
      container.scrollTop = startTop + (moveEvent.clientY - startY) * ratio;
    };
    const onUp = () => {
      dragging.current = false;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      poke();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <div
      className={cn('relative', className)}
      onMouseEnter={poke}
      onMouseLeave={() => {
        if (!dragging.current) setActive(false);
      }}
    >
      <div ref={containerRef} className="no-scrollbar h-full overflow-y-auto overscroll-contain">
        {children}
      </div>
      {active && geometry.scrollable && (
        <div className="absolute top-0 right-0 bottom-0 w-2.5" aria-hidden>
          <div
            role="scrollbar"
            onPointerDown={onThumbPointerDown}
            className="absolute right-0.5 w-1.5 cursor-grab rounded-full bg-muted-foreground/60 active:cursor-grabbing"
            style={{ height: geometry.height, top: geometry.top }}
          />
        </div>
      )}
    </div>
  );
}
