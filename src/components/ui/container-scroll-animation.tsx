import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  LazyMotion,
  domAnimation,
  m,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';

type ContainerScrollProps = {
  titleComponent: ReactNode;
  children: ReactNode;
};

export function ContainerScroll({ titleComponent, children }: ContainerScrollProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: containerRef });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 768px)');
    const updateIsMobile = () => setIsMobile(mediaQuery.matches);

    updateIsMobile();
    mediaQuery.addEventListener('change', updateIsMobile);
    return () => mediaQuery.removeEventListener('change', updateIsMobile);
  }, []);

  const rotate = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [0, 0] : [18, 0]);
  const scale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : isMobile ? [0.94, 1] : [1.04, 1],
  );
  const translate = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, -48],
  );

  return (
    <LazyMotion features={domAnimation}>
      <div
        ref={containerRef}
        className="relative flex h-[52rem] items-center justify-center px-2 py-8 sm:h-[58rem] sm:px-6 sm:py-10 lg:h-[62rem] lg:px-10 lg:py-12"
      >
        <div className="relative w-full" style={{ perspective: '1000px' }}>
          <m.div style={{ translateY: translate }} className="mx-auto max-w-5xl text-center">
          {titleComponent}
          </m.div>
          <m.div
            style={{
              rotateX: rotate,
              scale,
              boxShadow:
                '0 0 #0000004d, 0 9px 20px #0000004a, 0 37px 37px #00000042, 0 84px 50px #00000026, 0 149px 60px #0000000a, 0 233px 65px #00000003',
            }}
            className="mt-12 mx-auto h-[31rem] w-full max-w-6xl rounded-[28px] border-[3px] border-[#6C6C6C] bg-[#222222] p-1.5 sm:h-[35rem] sm:p-2 md:rounded-[30px] md:p-3"
          >
            <div className="h-full w-full overflow-hidden rounded-[20px] bg-background md:rounded-2xl">
              {children}
            </div>
          </m.div>
        </div>
      </div>
    </LazyMotion>
  );
}
