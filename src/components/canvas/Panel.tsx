import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { motion, useDragControls } from "motion/react";
import { Hash, Minus, X } from "lucide-react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";

type PanelProps = {
  /** Nom du cadre, affiché au-dessus comme une étiquette de frame Figma. */
  label: string;
  title: ReactNode;
  children: ReactNode;
  onClose: () => void;
  onMinimize: () => void;
  onFocus: () => void;
  /** Rang dans la pile des panneaux ouverts (0 = le plus ancien). */
  order: number;
  /** Emplacement stable, qui fixe le décalage du panneau. */
  slot: number;
  isTop: boolean;
  isDesktop: boolean;
  /** Plein écran (au-dessus de la barre des tâches), sans déplacement possible. */
  fullscreen?: boolean;
  boundsRef: RefObject<HTMLElement | null>;
};

const EASE = [0.23, 1, 0.32, 1] as const;

/** Hauteur de la barre des tâches, que les panneaux ne recouvrent jamais. */
const TASKBAR = "3.5rem";

/**
 * Panneau de contenu posé sur la toile : déplaçable par sa barre sur ordinateur,
 * en feuille sur mobile, ou en plein écran. Le contenu défile à l'intérieur ; la page, jamais.
 */
export function Panel({
  label,
  title,
  children,
  onClose,
  onMinimize,
  onFocus,
  order,
  slot,
  isTop,
  isDesktop,
  fullscreen = false,
  boundsRef,
}: PanelProps) {
  const controls = useDragControls();
  const reduceMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

  const floating = isDesktop && !fullscreen;
  const offset = floating ? (slot % 5) * 26 : 0;

  const motionProps = reduceMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.15 },
      }
    : fullscreen
      ? {
          initial: { opacity: 0, scale: 0.97 },
          animate: { opacity: 1, scale: 1 },
          exit: { opacity: 0, scale: 0.98 },
          transition: { duration: 0.3, ease: EASE },
        }
      : isDesktop
        ? {
            initial: { opacity: 0, scale: 0.94, y: 18 },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: { opacity: 0, scale: 0.96, y: 10 },
            transition: { duration: 0.32, ease: EASE },
          }
        : {
            initial: { y: "100%" },
            animate: { y: 0 },
            exit: { y: "100%" },
            transition: { duration: 0.38, ease: EASE },
          };

  const containerClass = fullscreen
    ? "pointer-events-none fixed inset-x-0 top-0 flex"
    : isDesktop
      ? "pointer-events-none fixed inset-x-0 top-0 flex items-center justify-center px-4 pb-5 pt-20"
      : "pointer-events-none fixed inset-x-0 top-0 flex items-end";

  const panelClass = fullscreen
    ? "pointer-events-auto relative flex h-full w-full flex-col outline-none"
    : isDesktop
      ? "pointer-events-auto relative flex max-h-[min(44rem,calc(100dvh-10rem))] w-[min(56rem,92vw)] flex-col outline-none"
      : "pointer-events-auto relative flex h-[calc(100%-2.5rem)] w-full flex-col outline-none";

  const surfaceClass = fullscreen
    ? "border-transparent"
    : isDesktop
      ? `rounded-[1.4rem] ${isTop ? "border-brand-orange/60" : "border-white/10"}`
      : "rounded-t-[1.6rem] border-white/10";

  return (
    <div className={containerClass} style={{ zIndex: 70 + order, bottom: TASKBAR }}>
      {!isDesktop && !fullscreen ? (
        <motion.button
          type="button"
          aria-label={`Réduire ${label}`}
          tabIndex={-1}
          onClick={onMinimize}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pointer-events-auto absolute inset-0 bg-[#1a1814]/25"
        />
      ) : null}
      <motion.div
        ref={ref}
        role="dialog"
        aria-label={label}
        tabIndex={-1}
        drag={floating && !reduceMotion}
        dragControls={controls}
        dragListener={false}
        dragMomentum={false}
        dragElastic={0.04}
        dragConstraints={boundsRef}
        onPointerDownCapture={onFocus}
        {...motionProps}
        style={floating ? { marginLeft: offset * 2, marginTop: offset * 2 } : undefined}
        className={panelClass}
      >
        {floating ? (
          <span
            className={`mb-1.5 inline-flex items-center gap-1 self-start font-mono text-[0.7rem] ${
              isTop ? "text-brand-orange" : "text-white/45"
            }`}
          >
            <Hash size={11} aria-hidden />
            {label}
          </span>
        ) : null}

        <div
          className={`flex min-h-0 flex-1 flex-col overflow-hidden border bg-[#fffefb] ${
            fullscreen ? "" : "canvas-paper-shadow"
          } ${surfaceClass}`}
        >
          <div
            onPointerDown={(e) => {
              if (floating) controls.start(e);
            }}
            className={`relative flex shrink-0 items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-3.5 md:px-6 ${
              floating ? "cursor-grab active:cursor-grabbing" : ""
            }`}
          >
            {!isDesktop && !fullscreen ? (
              <span
                className="absolute left-1/2 top-1.5 h-1 w-10 -translate-x-1/2 rounded-full bg-white/15"
                aria-hidden
              />
            ) : null}
            <h2 className="min-w-0 truncate pt-1 font-display text-lg font-medium tracking-[-0.02em] text-white md:pt-0 md:text-xl">
              {title}
            </h2>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={onMinimize}
                onPointerDown={(e) => e.stopPropagation()}
                aria-label={`Réduire ${label}`}
                title="Réduire dans la barre des tâches"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/60 transition-colors hover:border-white/25 hover:text-white"
              >
                <Minus size={16} aria-hidden />
              </button>
              <button
                type="button"
                onClick={onClose}
                onPointerDown={(e) => e.stopPropagation()}
                aria-label={`Fermer ${label}`}
                title="Fermer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/60 transition-colors hover:border-brand-orange hover:bg-brand-orange hover:text-[#fffefb]"
              >
                <X size={16} aria-hidden />
              </button>
            </div>
          </div>
          <div
            className={`panel-scroll min-h-0 flex-1 overflow-y-auto px-5 py-5 md:px-7 md:py-6 ${
              fullscreen ? "md:px-10 md:py-8" : ""
            }`}
          >
            {fullscreen ? <div className="mx-auto w-full max-w-5xl">{children}</div> : children}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
