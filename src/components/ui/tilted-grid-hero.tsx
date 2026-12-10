import * as React from 'react';
import { cn } from '@/lib/utils';

const SLICES = 16;
const CAMERA = 1.6;
const MAX_WIDTH = 55;

function arc(bend: number) {
  return (CAMERA - 1 + Math.cos(bend)) / (2 * CAMERA * Math.sin(bend));
}

function measure(
  width: number,
  height: number,
  tile: number,
  aspect: number,
  gap: number,
  bend: number,
) {
  const h = Math.min(
    (tile / 100) * height,
    ((MAX_WIDTH / 100) * width) / aspect,
  );
  const radius = width * arc(bend);
  if (!(h > 0) || !(radius > 0)) {
    return { columns: 2, sweep: 0, unit: 0, limit: 0 };
  }

  const deg = (rad: number) => (rad * 180) / Math.PI;
  const unit = deg(h / radius);
  const pitch = (aspect + gap / 100) * unit;
  const limit = deg(bend) + (aspect * unit) / 2;
  const columns = Math.min(60, Math.max(2, Math.ceil((2 * limit) / pitch)));
  const round = (n: number) => +n.toFixed(4);
  const sweep = round((columns * pitch) / 2);

  return {
    columns,
    sweep,
    unit: round(unit),
    limit: round(Math.min(sweep, limit)),
  };
}

export type TiltedGridImage = {
  src: string;
  alt?: string;
  title?: string;
  description?: string;
};

type TiltedGridHeroProps = {
  images: TiltedGridImage[];
  speed?: number;
  tileHeight?: number;
  aspectRatio?: number;
  gap?: number;
  axis?: number;
  curve?: number;
  fade?: number;
  paused?: boolean;
  children?: React.ReactNode;
  className?: string;
};

export function TiltedGridHero({
  images,
  speed = 4,
  tileHeight = 26,
  aspectRatio = 16 / 9,
  gap = 6,
  axis = 56,
  curve = 80,
  fade = 12,
  paused = false,
  children,
  className,
  ...props
}: React.ComponentProps<'div'> & TiltedGridHeroProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const orbit = `tgh-o-${id}`;
  const tile = `tgh-t-${id}`;
  const bend = (Math.min(85, Math.max(5, curve)) * Math.PI) / 180;
  const [layout, setLayout] = React.useState<ReturnType<typeof measure> | null>(
    null,
  );
  const [shown, setShown] = React.useState<Record<number, number>>({});

  React.useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const { width, height } = entry.contentRect;
      const next = measure(width, height, tileHeight, aspectRatio, gap, bend);
      setLayout((previous) =>
        previous?.columns === next.columns &&
        previous.sweep === next.sweep &&
        previous.unit === next.unit
          ? previous
          : next,
      );
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, [tileHeight, aspectRatio, gap, bend]);

  React.useEffect(() => {
    for (const { src } of images) {
      const image = new Image();
      image.src = src;
    }
  }, [images]);

  const { columns, sweep, unit, limit } =
    layout ?? measure(1200, 560, tileHeight, aspectRatio, gap, bend);
  const unitSize = (value: number) =>
    `calc(${+value.toFixed(4)} * min(${tileHeight}cqh, ${+(
      MAX_WIDTH / aspectRatio
    ).toFixed(4)}cqw))`;
  const radius = `${+(100 * arc(bend)).toFixed(3)}cqw`;
  const turn = (degrees: number) =>
    `translateZ(${radius}) rotateY(${+degrees.toFixed(4)}deg) translateZ(-${radius})`;
  const hide = +(((sweep - limit) / (2 * sweep || 1)) * 100).toFixed(4);
  const duration = columns * speed;
  const edgeFade = Math.min(1, (100 - 2 * hide) / 2);
  const css =
    `@keyframes ${orbit}{` +
    `from{transform:${turn(-sweep)}}to{transform:${turn(sweep)}}` +
    `0%,${hide}%{opacity:0}` +
    `${hide + edgeFade}%,${100 - hide - edgeFade}%{opacity:1}` +
    `${100 - hide}%,100%{opacity:0}}` +
    `.${tile}{animation:${orbit} ${duration}s linear infinite}` +
    `.${tile}-paused{animation-play-state:paused}` +
    `@media(prefers-reduced-motion:reduce){.${tile}{animation-play-state:paused}}`;
  const share = aspectRatio / SLICES;
  const mask = `linear-gradient(90deg,transparent,#000 ${fade}%,#000 ${
    100 - fade
  }%,transparent)`;

  return (
    <div
      ref={ref}
      className={cn('relative overflow-hidden', className)}
      {...props}
      style={{ containerType: 'size', ...props.style }}
    >
      <style>{css}</style>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: layout ? 1 : 0,
          perspective: `${+(100 * arc(bend) * CAMERA).toFixed(3)}cqw`,
          perspectiveOrigin: `50% ${axis}%`,
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      >
        {Array.from({ length: columns }, (_, index) => {
          const first = columns - 1 - index;
          const image = images[(shown[index] ?? first) % Math.max(images.length, 1)];

          return (
            <div
              key={index}
              className={cn(tile, paused && `${tile}-paused`, 'absolute')}
              style={{
                left: `calc(50% - ${unitSize(aspectRatio / 2)})`,
                top: `calc(${axis}% - ${unitSize(0.5)})`,
                width: unitSize(aspectRatio),
                height: unitSize(1),
                transformStyle: 'preserve-3d',
                animationDelay: `${-index * speed}s`,
              }}
              onAnimationIteration={(event) => {
                const lap = Math.round(event.elapsedTime / duration);
                setShown((previous) => {
                  const next = lap * columns + first;
                  return previous[index] === next
                    ? previous
                    : { ...previous, [index]: next };
                });
              }}
            >
              {Array.from({ length: SLICES }, (_, slice) => (
                <div
                  key={slice}
                  className={cn(
                    'absolute top-0 overflow-hidden bg-muted',
                    slice === 0 && 'rounded-l-lg',
                    slice === SLICES - 1 && 'rounded-r-lg',
                  )}
                  style={{
                    left: unitSize((aspectRatio - share) / 2),
                    width: `calc(${unitSize(share)} + 1px)`,
                    height: unitSize(1),
                    transform: turn(
                      (aspectRatio / 2 - (slice + 0.5) * share) * unit,
                    ),
                    backfaceVisibility: 'hidden',
                  }}
                >
                  {image ? (
                    <img
                      src={image.src}
                      alt={slice === 0 ? (image.alt ?? '') : ''}
                      draggable={false}
                      className="absolute top-0 max-w-none object-cover"
                      style={{
                        left: unitSize(-slice * share),
                        width: unitSize(aspectRatio),
                        height: unitSize(1),
                      }}
                    />
                  ) : null}
                  {image?.title ? (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 max-w-none"
                      style={{
                        left: unitSize(-slice * share),
                        width: unitSize(aspectRatio),
                        height: unitSize(1),
                      }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/55 to-slate-950/10" />
                      <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                        <p className="text-sm font-semibold leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                          {image.title}
                        </p>
                        {image.description ? (
                          <p className="mt-1 text-[11px] leading-snug text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                            {image.description}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {children}
    </div>
  );
}
