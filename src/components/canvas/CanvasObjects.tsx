import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { motion, useAnimate } from "motion/react";
import { FileText, User } from "lucide-react";
import type { ContentWork, Project, SkillGroup } from "../../types";
import { SkillIcon } from "../SkillsSection";
import { coverSrc, projectCover } from "./PanelContents";

/* ——— Objet déplaçable ——— */

type CanvasItemProps = {
  label: string;
  position: CSSProperties;
  rotate: number;
  delay: number;
  onOpen: () => void;
  boundsRef: RefObject<HTMLElement | null>;
  reduceMotion: boolean;
  children: ReactNode;
};

/**
 * Objet posé sur la toile : on peut l'attraper pour le déplacer ; un simple clic
 * (sans déplacement) ouvre son contenu.
 */
export function CanvasItem({
  label,
  position,
  rotate,
  delay,
  onOpen,
  boundsRef,
  reduceMotion,
  children,
}: CanvasItemProps) {
  const moved = useRef(false);
  const [z, setZ] = useState(1);

  return (
    <motion.div
      className="absolute"
      style={{ ...position, zIndex: z }}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.85, rotate: rotate * 2.5 }}
      animate={{ opacity: 1, scale: 1, rotate }}
      transition={{ delay, type: "spring", stiffness: 240, damping: 22 }}
      drag={!reduceMotion}
      dragConstraints={boundsRef}
      dragMomentum={false}
      dragElastic={0.08}
      whileHover={reduceMotion ? undefined : { scale: 1.03 }}
      whileDrag={{ scale: 1.06, rotate: 0 }}
      onPointerDown={() => {
        moved.current = false;
      }}
      onDragStart={() => {
        moved.current = true;
        setZ(Date.now() % 1_000_000);
      }}
    >
      <button
        type="button"
        aria-label={label}
        onClick={() => {
          if (!moved.current) onOpen();
        }}
        className="group block cursor-grab touch-none select-none text-left outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-4 focus-visible:ring-offset-[#f7f5f1] active:cursor-grabbing"
      >
        {children}
      </button>
    </motion.div>
  );
}

/** Légende manuscrite sous un objet. */
function Caption({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`mt-2 block text-center font-serif-accent text-[1.15rem] leading-none text-white/70 transition-colors group-hover:text-brand-orange ${className}`}
    >
      {children}
    </span>
  );
}

function SafeImg({ src, alt, className }: { src: string; alt: string; className: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return <span className={`${className} block bg-[#efe9df]`} aria-hidden />;
  }
  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      className={`${className} object-cover`}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

/* ——— Visuels des objets ——— */

const STACK_TILTS = [-7, 5, 0];

export function ProjectsVisual({ projects }: { projects: Project[] }) {
  const shown = projects.slice(0, 3);
  const slots = shown.length ? shown : [null, null, null];
  return (
    <span className="block w-[clamp(150px,13vw,230px)]">
      <span className="relative block aspect-[4/3]">
        {slots.map((project, i) => (
          <span
            key={project?.id ?? i}
            className="absolute inset-0 block rounded-lg bg-[#fffefb] p-1.5 canvas-paper-shadow transition-transform duration-300"
            style={{
              transform: `rotate(${STACK_TILTS[i % 3] * (i === slots.length - 1 ? 0 : 1)}deg) translate(${(i - 1) * 6}px, ${(slots.length - 1 - i) * -4}px)`,
            }}
          >
            {project ? (
              <SafeImg src={projectCover(project)} alt="" className="h-full w-full rounded" />
            ) : (
              <span className="block h-full w-full rounded bg-[#efe9df]" />
            )}
          </span>
        ))}
        <span className="absolute -right-3 -top-3 flex h-8 min-w-8 items-center justify-center rounded-full bg-brand-orange px-2 font-mono text-xs font-medium text-[#fffefb] shadow-md">
          {projects.length || "…"}
        </span>
      </span>
      <Caption>mes projets</Caption>
    </span>
  );
}

export function PhotoVisual({ photo, name }: { photo: string; name: string }) {
  return (
    <span className="block w-[clamp(120px,9.5vw,175px)] rounded-[4px] bg-[#fffefb] p-2 pb-1 canvas-paper-shadow">
      {photo ? (
        <SafeImg src={photo} alt={`Photo de ${name}`} className="aspect-[4/5] w-full rounded-[2px]" />
      ) : (
        <span className="flex aspect-[4/5] w-full items-center justify-center bg-[#efe9df] text-white/25">
          <User size={44} aria-hidden />
        </span>
      )}
      <Caption className="mb-1.5 mt-1.5 text-[1.05rem]">c&apos;est moi</Caption>
    </span>
  );
}

export function SkillsVisual({ groups }: { groups: SkillGroup[] }) {
  const skills = groups.flatMap((g) => g.skills || []).slice(0, 9);
  const total = groups.reduce((n, g) => n + (g.skills?.length || 0), 0);
  return (
    <span className="block w-[clamp(160px,12.5vw,220px)]">
      <span className="block rounded-2xl border border-white/10 bg-[#fffefb] p-3 canvas-paper-shadow">
        <span className="mb-2.5 flex items-center justify-between font-mono text-[0.62rem] uppercase tracking-[0.14em] text-white/45">
          Stack
          <span className="text-brand-orange">{total}</span>
        </span>
        <span className="grid grid-cols-3 gap-2">
          {skills.map((skill) => (
            <span
              key={skill.name}
              className="flex aspect-square items-center justify-center rounded-xl bg-[#f6f2ec]"
              title={skill.name}
            >
              <SkillIcon skill={skill} className="h-[55%] w-[55%]" />
            </span>
          ))}
        </span>
      </span>
      <Caption>compétences</Caption>
    </span>
  );
}

export function PhoneVisual({ works }: { works: ContentWork[] }) {
  const work = works.find((w) => coverSrc(w.imageUrl, ...(w.images || []))) ?? works[0];
  const src = work ? coverSrc(work.imageUrl, ...(work.images || [])) : "";
  return (
    <span className="block w-[clamp(92px,7.2vw,130px)]">
      <span className="relative block aspect-[9/19] rounded-[1.35rem] border-[5px] border-[#1a1814] bg-[#1a1814] canvas-paper-shadow">
        <SafeImg src={src} alt="" className="h-full w-full rounded-[1rem]" />
        <span className="absolute left-1/2 top-1.5 h-1.5 w-8 -translate-x-1/2 rounded-full bg-[#1a1814]" />
      </span>
      <Caption>UI/UX</Caption>
    </span>
  );
}

export function FolderVisual({ count }: { count: number }) {
  return (
    <span className="block w-[clamp(120px,9.5vw,165px)]">
      <span className="relative block aspect-[5/4]">
        <span className="absolute left-0 top-0 h-[22%] w-[45%] rounded-t-lg bg-[#e8a06a]" />
        <span className="absolute inset-x-[8%] top-[12%] h-[40%] rotate-[-3deg] rounded-sm bg-[#fffefb] shadow-sm" />
        <span className="absolute inset-x-[12%] top-[8%] h-[40%] rotate-[4deg] rounded-sm bg-[#f3efe8] shadow-sm" />
        <span className="absolute inset-x-0 bottom-0 top-[18%] flex items-end justify-between rounded-lg rounded-tl-none bg-[#f0b07e] px-3 pb-2.5 canvas-paper-shadow">
          <span className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-[#1a1814]/70">
            Parcours
          </span>
          <span className="font-mono text-[0.62rem] text-[#1a1814]/55">{count}</span>
        </span>
      </span>
      <Caption>mon parcours</Caption>
    </span>
  );
}

const NOTE_LINES = [
  { text: "Un projet ?", className: "font-serif-accent text-[clamp(1.2rem,1.5vw,1.45rem)] leading-[1.15] text-[#1a1814]" },
  { text: "Une alternance ?", className: "font-serif-accent text-[clamp(1.2rem,1.5vw,1.45rem)] leading-[1.15] text-[#1a1814]" },
  { text: "Écris-moi →", className: "mt-3 text-sm font-medium text-[#1a1814]/75 group-hover:text-brand-orange" },
] as const;

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

/**
 * Post-it de contact. Le curseur « Recruteur » souligne chaque ligne l'une après
 * l'autre, puis le trait s'efface, en boucle.
 */
export function NoteVisual({ reduceMotion }: { reduceMotion: boolean }) {
  const [scope, animate] = useAnimate<HTMLSpanElement>();
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (reduceMotion) return;
    let cancelled = false;
    const cursor = scope.current?.querySelector<HTMLElement>("[data-note-cursor]");
    if (!cursor) return;

    const run = async () => {
      await wait(1400);
      while (!cancelled) {
        for (let i = 0; i < NOTE_LINES.length && !cancelled; i += 1) {
          const line = lineRefs.current[i];
          const mark = line?.querySelector<HTMLElement>("[data-note-mark]");
          if (!line || !mark) continue;
          const x0 = line.offsetLeft;
          const x1 = x0 + line.offsetWidth;
          const y = line.offsetTop + line.offsetHeight + 1;

          // 1. le curseur rejoint le début de la ligne
          await animate(cursor, { x: x0 - 2, y, opacity: 1 }, { duration: 0.55, ease: "easeInOut" });
          if (cancelled) return;
          // 2. il souligne la ligne
          await animate(mark, { originX: 0 }, { duration: 0 });
          await Promise.all([
            animate(cursor, { x: x1 }, { duration: 0.8, ease: "easeInOut" }),
            animate(mark, { scaleX: 1 }, { duration: 0.8, ease: "easeInOut" }),
          ]);
          if (cancelled) return;
          await wait(450);
          // 3. le trait s'efface (de gauche à droite)
          await animate(mark, { originX: 1 }, { duration: 0 });
          await animate(mark, { scaleX: 0 }, { duration: 0.45, ease: "easeIn" });
          if (cancelled) return;
        }
        await wait(900);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [animate, reduceMotion, scope]);

  return (
    <span
      ref={scope}
      className="relative block w-[clamp(150px,11.5vw,200px)] bg-[#ffe7a3] px-4 pb-5 pt-6 shadow-[0_14px_24px_-14px_rgba(26,24,20,0.45)]"
    >
      <span className="absolute left-1/2 top-0 h-4 w-14 -translate-x-1/2 -translate-y-1/2 rotate-[-3deg] bg-[#fffefb]/70" />
      {NOTE_LINES.map((line, i) => (
        <span key={line.text} className="block">
          <span
            ref={(el) => {
              lineRefs.current[i] = el;
            }}
            className={`relative inline-block whitespace-nowrap ${line.className}`}
          >
            {line.text}
            <span
              data-note-mark
              className="absolute -bottom-0.5 left-0 h-[2px] w-full rounded-full bg-brand-orange"
              style={{ transform: "scaleX(0)", transformOrigin: "0% 50%" }}
              aria-hidden
            />
          </span>
        </span>
      ))}

      {!reduceMotion ? (
        <span
          data-note-cursor
          className="pointer-events-none absolute left-0 top-0 z-10 flex items-start opacity-0 will-change-transform"
          aria-hidden
        >
          <svg width="18" height="20" viewBox="0 0 18 20" className="-translate-x-[2px] -translate-y-[2px]">
            <path
              d="M1.5 1.5l14 7.2-6.2 1.6-3.1 6.2z"
              fill="#e2691f"
              stroke="#fffefb"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
          <span className="ml-0.5 mt-3 rounded-full bg-brand-orange px-2 py-0.5 font-sans text-[0.68rem] font-medium text-[#fffefb] shadow-sm">
            Recruteur
          </span>
        </span>
      ) : null}
    </span>
  );
}

export function CvVisual() {
  return (
    <span className="flex w-[92px] flex-col items-center">
      <span className="relative flex h-[104px] w-[80px] flex-col justify-end rounded-md border border-white/10 bg-[#fffefb] p-2 canvas-paper-shadow [clip-path:polygon(0_0,72%_0,100%_22%,100%_100%,0_100%)]">
        <span className="absolute right-0 top-0 h-[22%] w-[28%] rounded-bl-md bg-[#ebe5dc]" />
        <FileText size={22} className="mb-auto mt-3 text-brand-orange" aria-hidden />
        <span className="mb-1 block h-1 w-full rounded bg-white/10" />
        <span className="mb-1 block h-1 w-4/5 rounded bg-white/10" />
        <span className="block w-fit rounded bg-brand-orange px-1.5 py-0.5 font-mono text-[0.55rem] font-medium text-[#fffefb]">
          PDF
        </span>
      </span>
      <span className="mt-2 rounded bg-[#fffefb]/70 px-1.5 font-mono text-[0.7rem] text-white/70 group-hover:text-brand-orange">
        CV_2027.pdf
      </span>
    </span>
  );
}

/* ——— Croquis décoratifs ——— */

export function Star({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" className={className} aria-hidden fill="none">
      <path
        d="M30 4c2 12 5 19 8 22 4 3 10 4 18 5-8 2-14 3-17 6-3 3-5 10-9 20-2-10-4-17-8-20s-10-4-18-6c9-1 15-2 18-5 3-3 6-10 8-22z"
        stroke="#e2691f"
        strokeWidth="2.4"
        strokeLinejoin="round"
        fill="#e2691f"
        fillOpacity="0.12"
      />
    </svg>
  );
}

export function Squiggle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 70" className={className} aria-hidden fill="none">
      <path
        d="M4 14c18-12 34 8 22 20-10 10-22-4-8-12 20-10 48 6 66 20 14 10 30 14 44 10"
        stroke="#1a1814"
        strokeOpacity="0.55"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M120 46l12 6-10 8"
        stroke="#1a1814"
        strokeOpacity="0.55"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Swatches({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-1.5 ${className}`} aria-hidden>
      {["#1a1814", "#e2691f", "#f0b07e", "#ffe7a3", "#fffefb"].map((c) => (
        <span
          key={c}
          className="h-5 w-5 rounded-full border border-[#1a1814]/15 shadow-sm"
          style={{ background: c }}
        />
      ))}
    </span>
  );
}

/* ——— Curseurs « multijoueur » ——— */

type CursorTagProps = {
  label: string;
  color: string;
  path: { x: number[]; y: number[] };
  duration: number;
  position: CSSProperties;
  reduceMotion: boolean;
  /** « loop » fait le tour complet (orbite) ; « mirror » fait l'aller-retour. */
  repeatType?: "loop" | "mirror";
};

export function CursorTag({
  label,
  color,
  path,
  duration,
  position,
  reduceMotion,
  repeatType = "mirror",
}: CursorTagProps) {
  return (
    <motion.div
      className="pointer-events-none absolute z-[5] flex items-start will-change-transform"
      style={position}
      aria-hidden
      initial={{ opacity: 0 }}
      animate={
        reduceMotion
          ? { opacity: 1 }
          : { opacity: 1, x: path.x, y: path.y }
      }
      transition={
        reduceMotion
          ? { duration: 0.3 }
          : {
              opacity: { duration: 0.5, delay: 1 },
              x: { duration, repeat: Infinity, repeatType, ease: "easeInOut" },
              y: { duration, repeat: Infinity, repeatType, ease: "easeInOut" },
            }
      }
    >
      <svg width="18" height="20" viewBox="0 0 18 20">
        <path
          d="M1.5 1.5l14 7.2-6.2 1.6-3.1 6.2z"
          fill={color}
          stroke="#fffefb"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className="ml-0.5 mt-3.5 rounded-full px-2.5 py-1 text-xs font-medium text-[#fffefb] shadow-sm"
        style={{ background: color }}
      >
        {label}
      </span>
    </motion.div>
  );
}
