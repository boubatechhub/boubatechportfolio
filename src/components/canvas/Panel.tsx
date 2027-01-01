import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { motion, useDragControls } from "motion/react";
import { Hash, X } from "lucide-react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";

type PanelProps = {
  /** Nom du cadre, affiché au-dessus comme une étiquette de frame Figma. */
  label: string;
  title: ReactNode;
  children: ReactNode;
  onClose: () => void;
  onFocus: () => void;
  /** Rang dans la pile des panneaux ouverts (0 = le plus ancien). */
  order: number;
  /** Emplacement stable, qui fixe le décalage du panneau. */
  slot: number;
  isTop: boolean;
  isDesktop: boolean;
  boundsRef: RefObject<HTMLElement | null>;
  width?: "md" | "lg";
};

const EASE = [0.23, 1, 0.32, 1] as const;

/**
 * Panneau de contenu posé sur la toile : déplaçable par sa barre sur ordinateur,
 * en feuille plein écran sur mobile. Le contenu défile à l'intérieur ; la page, jamais.
 */
export function Panel({
  label,
  title,
  children,
  onClose,
  onFocus,
  order,
  slot,
  isTop,
  isDesktop,
  boundsRef,
  width = "lg",
}: PanelProps) {
  const controls = useDragControls();
  const reduceMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

  const offset = isDesktop ? (slot % 5) * 26 : 0;
  const widthClass =
    width === "md" ? "w-[min(34rem,92vw)]" : "w-[min(56rem,92vw)]";

  const motionProps = reduceMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.15 },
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

  return (
    <div
      className={
        isDesktop
          ? "pointer-events-none fixed inset-0 z-[70] flex items-center justify-center px-4 pb-6 pt-20"
          : "pointer-events-none fixed inset-0 z-[70] flex items-end"
      }
      style={{ zIndex: 70 + order }}
    >
      {!isDesktop ? (
        <motion.button
          type="button"
          aria-label={`Fermer ${label}`}
          tabIndex={-1}
          onClick={onClose}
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
        drag={isDesktop && !reduceMotion}
        dragControls={controls}
        dragListener={false}
        dragMomentum={false}
        dragElastic={0.04}
        dragConstraints={boundsRef}
        onPointerDownCapture={onFocus}
        {...motionProps}
        style={isDesktop ? { marginLeft: offset * 2, marginTop: offset * 2 } : undefined}
        className={
          isDesktop
            ? `pointer-events-auto relative flex max-h-[min(44rem,calc(100dvh-7rem))] ${widthClass} flex-col outline-none`
            : "pointer-events-auto relative flex h-[92dvh] w-full flex-col outline-none"
        }
      >
        {isDesktop ? (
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
          className={`flex min-h-0 flex-1 flex-col overflow-hidden border bg-[#fffefb] canvas-paper-shadow ${
            isDesktop ? "rounded-[1.4rem]" : "rounded-t-[1.6rem]"
          } ${isTop && isDesktop ? "border-brand-orange/60" : "border-white/10"}`}
        >
          <div
            onPointerDown={(e) => {
              if (isDesktop) controls.start(e);
            }}
            className={`flex shrink-0 items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-3.5 md:px-6 ${
              isDesktop ? "cursor-grab active:cursor-grabbing" : ""
            }`}
          >
            {!isDesktop ? (
              <span
                className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-white/15"
                aria-hidden
              />
            ) : null}
            <h2 className="min-w-0 truncate pt-1 font-display text-lg font-medium tracking-[-0.02em] text-white md:pt-0 md:text-xl">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              onPointerDown={(e) => e.stopPropagation()}
              aria-label={`Fermer ${label}`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-white/60 transition-colors hover:border-brand-orange hover:bg-brand-orange hover:text-[#fffefb]"
            >
              <X size={16} aria-hidden />
            </button>
          </div>
          <div className="panel-scroll min-h-0 flex-1 overflow-y-auto px-5 py-5 md:px-7 md:py-6">
            {children}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
