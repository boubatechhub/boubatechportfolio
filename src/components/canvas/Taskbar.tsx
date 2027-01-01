import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Download, House, type LucideIcon } from "lucide-react";

export type TaskbarApp = {
  key: string;
  label: string;
  icon?: LucideIcon;
  /** Vignette (projets ouverts). */
  thumb?: string;
};

type TaskbarProps = {
  apps: TaskbarApp[];
  openKeys: string[];
  activeKey: string | null;
  minimizedKeys: string[];
  onHome: () => void;
  onApp: (key: string) => void;
  onCv: () => void;
  isDesktop: boolean;
  reduceMotion: boolean;
};

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

/**
 * Barre des tâches, façon Windows : « Accueil » à gauche pour revenir à la toile,
 * toutes les applications au centre (un trait sous celles qui sont ouvertes),
 * l'heure à droite.
 */
export function Taskbar({
  apps,
  openKeys,
  activeKey,
  minimizedKeys,
  onHome,
  onApp,
  onCv,
  isDesktop,
  reduceMotion,
}: TaskbarProps) {
  const now = useClock();
  const time = now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  const date = now.toLocaleDateString("fr-FR");

  return (
    <motion.nav
      aria-label="Barre des tâches"
      initial={reduceMotion ? { opacity: 0 } : { y: "100%" }}
      animate={reduceMotion ? { opacity: 1 } : { y: 0 }}
      exit={reduceMotion ? { opacity: 0 } : { y: "100%" }}
      transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
      className="fixed inset-x-0 bottom-0 z-[95] flex h-14 items-center gap-2 border-t border-[#fffefb]/10 bg-[#1a1814]/95 px-2 text-[#fffefb] backdrop-blur-xl sm:px-3"
    >
      <button
        type="button"
        onClick={onHome}
        className="flex h-11 shrink-0 items-center gap-2 rounded-lg px-2 transition-colors hover:bg-[#fffefb]/10"
        aria-label="Accueil"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-orange">
          <House size={17} aria-hidden />
        </span>
        {isDesktop ? <span className="pr-1 text-sm font-medium">Accueil</span> : null}
      </button>

      <span className="h-6 w-px shrink-0 bg-[#fffefb]/15" aria-hidden />

      <ul
        className={`flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none] ${
          isDesktop ? "justify-center" : ""
        }`}
      >
        {apps.map((app) => {
          const isOpenApp = openKeys.includes(app.key);
          const isActive = app.key === activeKey;
          const isMin = minimizedKeys.includes(app.key);
          const Icon = app.icon;
          return (
            <li key={app.key} className="shrink-0">
              <button
                type="button"
                onClick={() => onApp(app.key)}
                aria-label={app.label}
                aria-pressed={isActive}
                title={app.label}
                className={`group relative flex h-11 items-center gap-2 rounded-lg px-2.5 transition-colors ${
                  isActive ? "bg-[#fffefb]/15" : "hover:bg-[#fffefb]/10"
                }`}
              >
                {app.thumb !== undefined ? (
                  <span className="h-7 w-7 overflow-hidden rounded-md bg-[#fffefb]/15">
                    {app.thumb ? (
                      <img
                        src={app.thumb}
                        alt=""
                        className="h-full w-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : null}
                  </span>
                ) : Icon ? (
                  <Icon
                    size={20}
                    strokeWidth={1.8}
                    className={isOpenApp ? "text-[#fffefb]" : "text-[#fffefb]/70"}
                    aria-hidden
                  />
                ) : null}
                {app.thumb !== undefined && isDesktop ? (
                  <span className="max-w-[9rem] truncate text-sm">{app.label}</span>
                ) : null}
                {isOpenApp ? (
                  <span
                    className={`absolute bottom-0.5 left-1/2 h-[3px] -translate-x-1/2 rounded-full transition-all ${
                      isActive && !isMin ? "w-5 bg-brand-orange" : "w-1.5 bg-[#fffefb]/55"
                    }`}
                    aria-hidden
                  />
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>

      {isDesktop ? (
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onCv}
            className="flex h-11 items-center gap-1.5 rounded-lg px-3 text-sm text-[#fffefb]/75 transition-colors hover:bg-[#fffefb]/10 hover:text-[#fffefb]"
          >
            <Download size={16} aria-hidden /> CV
          </button>
          <span className="flex flex-col items-end px-2 text-right text-[0.72rem] leading-tight text-[#fffefb]/80 tabular-nums">
            <span>{time}</span>
            <span>{date}</span>
          </span>
        </div>
      ) : null}
    </motion.nav>
  );
}
