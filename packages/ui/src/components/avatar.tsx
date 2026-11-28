import * as React from 'react';
import { cn } from 'cn';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
type AvatarStatus = 'online' | 'offline' | 'idle' | 'dnd';

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string | null;
  name?: string;
  size?: AvatarSize;
  status?: AvatarStatus | string | null;
  fallbackUrl?: string;
}

const sizeClasses: Record<AvatarSize, string> = {
  xs: 'size-4 text-[9px]',
  sm: 'size-6 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-12 text-base',
  xl: 'size-20 text-2xl',
};

const statusSizeClasses: Record<AvatarSize, string> = {
  xs: 'size-1.5 border-[1px] -bottom-0 -right-0',
  sm: 'size-2 border-[1.5px] -bottom-0.5 -right-0.5',
  md: 'size-3 border-2 -bottom-0.5 -right-0.5',
  lg: 'size-3.5 border-2 -bottom-0.5 -right-0.5',
  xl: 'size-5 border-2 bottom-0 right-0',
};

const statusColorClasses: Record<string, string> = {
  online: 'bg-emerald-500',
  idle: 'bg-amber-500',
  dnd: 'bg-rose-500',
  offline: 'bg-gray-500',
};

function getInitials(name?: string): string {
  if (!name || !name.trim()) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Avatar({
  src,
  name,
  size = 'md',
  status,
  fallbackUrl,
  className,
  ...props
}: AvatarProps) {
  const [imageError, setImageError] = React.useState(false);

  React.useEffect(() => {
    setImageError(false);
  }, [src]);

  const initials = React.useMemo(() => getInitials(name), [name]);

  const defaultFallbackUrl = React.useMemo(() => {
    if (fallbackUrl) return fallbackUrl;
    if (name) {
      return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=3b82f6&color=ffffff&size=128`;
    }
    return undefined;
  }, [name, fallbackUrl]);

  const activeSrc = !imageError && src ? src : defaultFallbackUrl;
  const statusColor = status ? statusColorClasses[status] || 'bg-gray-500' : null;

  return (
    <div
      data-slot="avatar"
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-visible rounded-full select-none',
        sizeClasses[size],
        className
      )}
      {...props}
    >
      <div className="relative h-full w-full overflow-hidden rounded-full bg-muted">
        {activeSrc && !imageError ? (
          <img
            src={activeSrc}
            alt={name || 'Avatar'}
            onError={() => setImageError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            data-slot="avatar-fallback"
            className="flex h-full w-full items-center justify-center bg-primary font-semibold text-primary-foreground"
            aria-label={name || 'Avatar'}
          >
            {initials}
          </div>
        )}
      </div>

      {statusColor && (
        <span
          data-slot="avatar-status"
          className={cn(
            'absolute rounded-full border-background ring-1 ring-background/20',
            statusSizeClasses[size],
            statusColor
          )}
          aria-label={status ? `Status: ${status}` : undefined}
        />
      )}
    </div>
  );
}

export default Avatar;
