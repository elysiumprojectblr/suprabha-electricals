"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  memo,
  type CSSProperties,
} from "react";
import "./LogoLoop.css";

/* ---------------- TYPES ---------------- */

export type LogoItem =
  | {
      src: string;
      alt?: string;
      title?: string;
      href?: string;
      srcSet?: string;
      sizes?: string;
      width?: number;
      height?: number;
    }
  | {
      node: React.ReactNode;
      title?: string;
      href?: string;
      ariaLabel?: string;
    };

export type LogoLoopProps = {
  logos: LogoItem[];
  speed?: number;
  direction?: "left" | "right" | "up" | "down";
  width?: number | string;
  logoHeight?: number;
  gap?: number;
  pauseOnHover?: boolean;
  hoverSpeed?: number;
  fadeOut?: boolean;
  fadeOutColor?: string;
  scaleOnHover?: boolean;
  renderItem?: (item: LogoItem, key: string) => React.ReactNode;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
};

/* ---------------- CONSTANTS ---------------- */

const ANIMATION_CONFIG = {
  SMOOTH_TAU: 0.25,
  MIN_COPIES: 2,
  COPY_HEADROOM: 2,
};

const toCssLength = (value?: number | string) =>
  typeof value === "number" ? `${value}px` : value;

/* ---------------- HOOKS ---------------- */

const useResizeObserver = (
  callback: () => void,
  elements: React.RefObject<HTMLElement | null>[],
  deps: unknown[]
) => {
  useEffect(() => {
    if (!window.ResizeObserver) {
      window.addEventListener("resize", callback);
      callback();
      return () => window.removeEventListener("resize", callback);
    }

    const observers = elements.map((ref) => {
      if (!ref.current) return null;
      const ro = new ResizeObserver(callback);
      ro.observe(ref.current);
      return ro;
    });

    callback();
    return () => observers.forEach((o) => o?.disconnect());
  }, [callback, ...deps]);
};

const useImageLoader = (
  seqRef: React.RefObject<HTMLElement | null>,
  onLoad: () => void,
  deps: unknown[]
) => {
  useEffect(() => {
    const images = seqRef.current?.querySelectorAll("img") ?? [];
    if (!images.length) {
      onLoad();
      return;
    }

    let remaining = images.length;
    const done = () => {
      remaining--;
      if (!remaining) onLoad();
    };

    images.forEach((img) => {
      if ((img as HTMLImageElement).complete) done();
      else {
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", done, { once: true });
      }
    });

    return () => {
      images.forEach((img) => {
        img.removeEventListener("load", done);
        img.removeEventListener("error", done);
      });
    };
  }, [onLoad, ...deps]);
};

const useAnimationLoop = (
  trackRef: React.RefObject<HTMLDivElement | null>,
  velocity: number,
  seqWidth: number,
  seqHeight: number,
  hovered: boolean,
  hoverSpeed: number | undefined,
  vertical: boolean
) => {
  const raf = useRef<number | null>(null);
  const last = useRef<number | null>(null);
  const offset = useRef(0);
  const currentVelocity = useRef(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const size = vertical ? seqHeight : seqWidth;

    const animate = (t: number) => {
      if (last.current === null) last.current = t;
      const dt = (t - last.current) / 1000;
      last.current = t;

      const target =
        hovered && hoverSpeed !== undefined ? hoverSpeed : velocity;

      const ease = 1 - Math.exp(-dt / ANIMATION_CONFIG.SMOOTH_TAU);
      currentVelocity.current += (target - currentVelocity.current) * ease;

      if (size > 0) {
        offset.current = (offset.current + currentVelocity.current * dt) % size;
        track.style.transform = vertical
          ? `translate3d(0, ${-offset.current}px, 0)`
          : `translate3d(${-offset.current}px, 0, 0)`;
      }

      raf.current = requestAnimationFrame(animate);
    };

    raf.current = requestAnimationFrame(animate);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
      last.current = null;
    };
  }, [velocity, seqWidth, seqHeight, hovered, hoverSpeed, vertical]);
};

/* ---------------- COMPONENT ---------------- */

const LogoLoop = memo(
  ({
    logos,
    speed = 120,
    direction = "left",
    width = "100%",
    logoHeight = 28,
    gap = 32,
    pauseOnHover,
    hoverSpeed,
    fadeOut = false,
    fadeOutColor,
    scaleOnHover = false,
    renderItem,
    ariaLabel = "Partner logos",
    className,
    style,
  }: LogoLoopProps) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const trackRef = useRef<HTMLDivElement | null>(null);
    const seqRef = useRef<HTMLUListElement | null>(null);

    const [seqWidth, setSeqWidth] = useState(0);
    const [seqHeight, setSeqHeight] = useState(0);
    const [copies, setCopies] = useState(ANIMATION_CONFIG.MIN_COPIES);
    const [hovered, setHovered] = useState(false);

    const vertical = direction === "up" || direction === "down";

    const velocity = useMemo(() => {
      const mag = Math.abs(speed);
      const dir = vertical
        ? direction === "up"
          ? 1
          : -1
        : direction === "left"
        ? 1
        : -1;
      return mag * dir * (speed < 0 ? -1 : 1);
    }, [speed, direction, vertical]);

    const effectiveHoverSpeed = hoverSpeed ?? (pauseOnHover ? 0 : undefined);

    const update = useCallback(() => {
      const rect = seqRef.current?.getBoundingClientRect();
      if (!rect) return;

      if (vertical) {
        setSeqHeight(rect.height);
        const view = containerRef.current?.clientHeight ?? rect.height;
        setCopies(
          Math.max(
            ANIMATION_CONFIG.MIN_COPIES,
            Math.ceil(view / rect.height) + ANIMATION_CONFIG.COPY_HEADROOM
          )
        );
      } else {
        setSeqWidth(rect.width);
        const view = window.innerWidth;
        setCopies(
          Math.max(
            ANIMATION_CONFIG.MIN_COPIES,
            Math.ceil(view / rect.width) + ANIMATION_CONFIG.COPY_HEADROOM
          )
        );
      }
    }, [vertical]);

    useResizeObserver(
      update,
      [containerRef, seqRef],
      [logos, gap, logoHeight, vertical]
    );

    useImageLoader(seqRef, update, [logos]);

    useAnimationLoop(
      trackRef,
      velocity,
      seqWidth,
      seqHeight,
      hovered,
      effectiveHoverSpeed,
      vertical
    );

    const vars: CSSProperties & Record<string, string | number | undefined> = {
      width: "100vw",
      left: "50%",
      transform: "translateX(-50%)",
      position: "relative",
      "--logoloop-gap": `${gap}px`,
      "--logoloop-logoHeight": `${logoHeight}px`,
      ...(fadeOutColor && { "--logoloop-fadeColor": fadeOutColor }),
      ...style,
    };

    const classes = [
      "logoloop",
      vertical && "logoloop--vertical",
      fadeOut && "logoloop--fade",
      scaleOnHover && "logoloop--scale-hover",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div
        ref={containerRef}
        className={classes}
        style={vars}
        role="region"
        aria-label={ariaLabel}
      >
        <div
          ref={trackRef}
          className="logoloop__track"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {Array.from({ length: copies }).map((_, c) => (
            <ul
              key={c}
              ref={c === 0 ? seqRef : undefined}
              className="logoloop__list"
              aria-hidden={c > 0}
            >
              {logos.map((item, i) => {
                const key = `${c}-${i}`;
                if (renderItem)
                  return (
                    <li key={key} className="logoloop__item">
                      {renderItem(item, key)}
                    </li>
                  );

                if ("node" in item) {
                  return (
                    <li key={key} className="logoloop__item">
                      {item.node}
                    </li>
                  );
                }

                const img = (
                  <div className="relative group flex items-center justify-center">
                    <img
                      src={item.src}
                      alt={item.alt ?? ""}
                      draggable={false}
                      className="pointer-events-none"
                    />

                    {(item.alt || item.title) && (
                      <span
                        className="
                        absolute -top-12 left-1/2 -translate-x-1/2
                        whitespace-nowrap
                        rounded-lg
                        bg-black/85 text-white
                        px-4 py-2
                        text-sm font-semibold tracking-wide
                        opacity-0 group-hover:opacity-100
                        transition-all duration-200 ease-out
                        backdrop-blur-md
                        pointer-events-none
                        z-50
                        group-hover:-translate-y-1
                      "
                      >
                        {item.alt || item.title}
                      </span>
                    )}
                  </div>
                );

                return (
                  <li key={key} className="logoloop__item">
                    {item.href ? (
                      <a
                        className="logoloop__link"
                        href={item.href}
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        {img}
                      </a>
                    ) : (
                      img
                    )}
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
      </div>
    );
  }
);

LogoLoop.displayName = "LogoLoop";
export default LogoLoop;
