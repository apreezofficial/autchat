import type { ReactNode } from 'react';
import { cn } from 'cn';

interface ExpandablePanelProps {
  minimized: boolean;
  onToggle: () => void;
  bar: ReactNode;
  children: ReactNode;
  className?: string;
}

export default function ExpandablePanel({
  minimized,
  bar,
  children,
  className,
}: ExpandablePanelProps) {
  if (minimized) {
    return <div className={cn('absolute inset-x-0 bottom-0 z-40', className)}>{bar}</div>;
  }
  // Expanded sheet docks at the base and grows from the pill: the header
  // sticks to the editor, and the editor content sets the sheet height.
  return (
    <div className={cn('absolute inset-x-0 bottom-0 z-40 flex flex-col', className)}>
      {children}
    </div>
  );
}
