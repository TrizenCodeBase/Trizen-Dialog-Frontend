import { useState } from 'react';
import { FileText } from 'lucide-react';
import { resolveTemplateMediaUrl } from '@/features/templates/utils/resolveTemplateMediaUrl';
import { cn } from '@/lib/utils';

type TemplatePreviewHeaderMediaProps = {
  headerType: 'image' | 'video' | 'document';
  /** MinIO URL (or local blob while drafting a new template). */
  mediaUrl?: string;
  variant?: 'mini' | 'full';
  className?: string;
};

const VARIANT_CLASS: Record<NonNullable<TemplatePreviewHeaderMediaProps['variant']>, string> = {
  mini: 'max-h-20 w-full object-cover',
  full: 'block h-auto w-full',
};

export function TemplatePreviewHeaderMedia({
  headerType,
  mediaUrl,
  variant = 'full',
  className,
}: TemplatePreviewHeaderMediaProps) {
  const [failedMediaUrl, setFailedMediaUrl] = useState<string | null>(null);
  const resolvedMediaUrl = resolveTemplateMediaUrl(mediaUrl);
  const imageClass = cn(VARIANT_CLASS[variant], className);

  if (headerType === 'document') {
    return (
      <div
        className={cn(
          'flex items-center gap-2 border-b bg-muted/40 px-3 text-muted-foreground',
          variant === 'mini' ? 'py-2 text-[10px]' : 'px-4 py-3 text-sm',
          className,
        )}
      >
        <FileText className={cn('shrink-0', variant === 'mini' ? 'h-3 w-3' : 'h-4 w-4')} />
        <span className="truncate">Document attachment</span>
      </div>
    );
  }

  if (!resolvedMediaUrl || failedMediaUrl === resolvedMediaUrl) {
    return (
      <div
        role="status"
        className={cn(
          'flex w-full items-center justify-center bg-muted text-xs text-muted-foreground',
          variant === 'mini' ? 'aspect-video max-h-20' : 'aspect-video',
          className,
        )}
      >
        {headerType === 'video' ? 'Video preview unavailable' : 'Image preview unavailable'}
      </div>
    );
  }

  if (headerType === 'video') {
    return (
      <video
        key={resolvedMediaUrl}
        src={resolvedMediaUrl}
        controls
        playsInline
        preload="metadata"
        aria-label="Video template header preview"
        className={imageClass}
        onError={() => setFailedMediaUrl(resolvedMediaUrl)}
      />
    );
  }

  return (
    <img
      key={resolvedMediaUrl}
      src={resolvedMediaUrl}
      alt=""
      className={imageClass}
      onError={() => setFailedMediaUrl(resolvedMediaUrl)}
    />
  );
}
