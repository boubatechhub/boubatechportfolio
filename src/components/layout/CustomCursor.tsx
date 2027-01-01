import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

const isFineMouse = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(pointer: fine)").matches &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  window.innerWidth >= 1024;

/**
 * Curseur personnalisé. La position passe par des motion values : aucun rendu React
 * à chaque mouvement de souris, seulement un transform sur deux éléments.
 */
export function CustomCursor() {
  const active = useRef(isFineMouse());
  const [isHovering, setIsHovering] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { damping: 22, stiffness: 380, mass: 0.45 });
  const ringY = useSpring(y, { damping: 22, stiffness: 380, mass: 0.45 });

  useEffect(() => {
    if (!active.current) return;

    const handleMouseMove = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      setIsHovering(!!target.closest("button, a, input, textarea"));
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseover", handleMouseOver, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseover", handleMouseOver);
    };
  }, [x, y]);

  if (!active.current) return null;

  return (
    <>
      {/* Anneau */}
      <motion.div
        style={{ x: ringX, y: ringY, translateX: "-50%", translateY: "-50%" }}
        className={`pointer-events-none fixed left-0 top-0 z-[9999] hidden h-9 w-9 rounded-full border transition-[scale,border-color,opacity] duration-200 will-change-transform pointer-fine:lg:block ${
          isHovering
            ? "scale-[1.35] border-[rgba(242,125,38,0.75)] opacity-95"
            : "border-[rgba(26,24,20,0.25)] opacity-70"
        }`}
      />
      {/* Point */}
      <motion.div
        style={{ x, y, translateX: "-50%", translateY: "-50%" }}
        className={`pointer-events-none fixed left-0 top-0 z-[9999] hidden h-1.5 w-1.5 rounded-full will-change-transform pointer-fine:lg:block ${
          isHovering ? "bg-[rgba(242,125,38,0.95)]" : "bg-[rgba(26,24,20,0.55)]"
        }`}
      />
    </>
  );
}
