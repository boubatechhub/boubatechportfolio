import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Briefcase,
  Download,
  FolderGit2,
  Layers,
  Mail,
  MapPin,
  PenTool,
  UserRound,
} from "lucide-react";
import { CONTACT_DETAILS, CV_URL } from "../constants";
import { usePortfolioData } from "../hooks/usePortfolioData";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { usePublishedProjects } from "../hooks/usePublishedProjects";
import { getDirectDownloadUrl, getProfileImageSrc } from "../utils";
import type { Project } from "../types";
import { Panel } from "../components/canvas/Panel";
import {
  AboutPanel,
  ContactPanel,
  CreationsPanel,
  JourneyPanel,
  ProjectPanel,
  ProjectsPanel,
  SkillsPanel,
  projectCover,
} from "../components/canvas/PanelContents";
import { Taskbar, type TaskbarApp } from "../components/canvas/Taskbar";
import {
  CanvasItem,
  CursorTag,
  CvVisual,
  FolderVisual,
  NoteVisual,
  PhoneVisual,
  PhotoVisual,
  ProjectsVisual,
  RecruiterDemo,
  SkillsVisual,
  Squiggle,
  Star,
  Swatches,
} from "../components/canvas/CanvasObjects";

type Section = "projets" | "creations" | "competences" | "parcours" | "apropos" | "contact";
type PanelKey = Section | `projet:${string}`;

const SECTIONS: { key: Section; label: string; icon: typeof FolderGit2 }[] = [
  { key: "projets", label: "Projets", icon: FolderGit2 },
  { key: "creations", label: "Créations", icon: PenTool },
  { key: "competences", label: "Compétences", icon: Layers },
  { key: "parcours", label: "Parcours", icon: Briefcase },
  { key: "apropos", label: "À propos", icon: UserRound },
  { key: "contact", label: "Contact", icon: Mail },
];

/** Anciennes ancres de la page à sections → panneau correspondant. */
const HASH_TO_SECTION: Record<string, Section> = {
  projets: "projets",
  "créations": "creations",
  creations: "creations",
  "compétences": "competences",
  competences: "competences",
  formation: "parcours",
  "expériences": "parcours",
  parcours: "parcours",
  "à-propos": "apropos",
  apropos: "apropos",
  contact: "contact",
};

/** La toile libre demande de la place ; en dessous, on passe en « écran d'accueil ». */
const CANVAS_QUERY = "(min-width: 1180px) and (min-height: 600px)";

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches,
  );
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

const EASE = [0.23, 1, 0.32, 1] as const;

export function HomePage() {
  const reduceMotion = usePrefersReducedMotion();
  const isDesktop = useMediaQuery(CANVAS_QUERY);
  const boundsRef = useRef<HTMLDivElement>(null);
  const noteRef = useRef<HTMLSpanElement>(null);
  const contactButtonRef = useRef<HTMLButtonElement>(null);

  const { projects, loading: projectsLoading, error: projectsError } =
    usePublishedProjects();
  const { contentWorks, experiences, education, skills, settings } = usePortfolioData();

  /** Panneau ouvert (un seul à la fois : en ouvrir un ferme l'autre). */
  const [open, setOpen] = useState<PanelKey[]>([]);
  /** Panneau réduit dans la barre des tâches (toujours ouvert, mais masqué). */
  const [minimized, setMinimized] = useState<PanelKey[]>([]);

  const visible = open.filter((k) => !minimized.includes(k));
  const topKey = visible[visible.length - 1] ?? null;

  /** Retour à l'accueil : tout se ferme. */
  const goHome = useCallback(() => {
    setOpen([]);
    setMinimized([]);
  }, []);

  const openPanel = useCallback((key: PanelKey) => {
    setMinimized([]);
    setOpen([key]);
  }, []);

  /** Fermer ramène à l'accueil. */
  const closePanel = useCallback(
    (_key: PanelKey) => {
      goHome();
    },
    [goHome],
  );

  const minimizePanel = useCallback((key: PanelKey) => {
    setMinimized((prev) => (prev.includes(key) ? prev : [...prev, key]));
  }, []);

  /** Clic dans la barre des tâches : ouvrir, remettre au premier plan, ou réduire. */
  const onTaskbarApp = (key: PanelKey) => {
    if (!open.includes(key) || minimized.includes(key) || key !== topKey) openPanel(key);
    else minimizePanel(key);
  };

  // Échap ferme le panneau du dessus.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !topKey) return;
      closePanel(topKey);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [topKey, closePanel]);

  // Les liens partagés vers l'ancienne page (#projets, #contact…) ouvrent le bon panneau.
  useEffect(() => {
    const hash = decodeURIComponent(window.location.hash.replace("#", ""));
    const section = HASH_TO_SECTION[hash];
    if (section) openPanel(section);
  }, [openPanel]);

  const featured = useMemo(() => {
    const selected = projects.filter((p) => p.isFeatured);
    const ids = new Set(selected.map((p) => p.id));
    return [...selected, ...projects.filter((p) => !ids.has(p.id))];
  }, [projects]);

  const skillCount = useMemo(
    () => skills.reduce((n, g) => n + (g.skills?.length || 0), 0),
    [skills],
  );

  const displayName =
    settings.name && settings.name !== "BT." ? settings.name : CONTACT_DETAILS.fullName;
  const [firstName, ...rest] = displayName.split(" ");
  const lastName = rest.join(" ");
  const photo = getProfileImageSrc(settings.profileImageUrl);
  const cvHref = getDirectDownloadUrl(settings.cvUrl || CV_URL);
  const openCv = () => window.open(cvHref, "_blank", "noopener,noreferrer");

  const projectById = (id: string): Project | undefined =>
    projects.find((p) => p.id === id);

  const renderPanel = (key: PanelKey, order: number) => {
    const common = {
      order,
      slot: 0,
      isTop: key === topKey,
      isDesktop,
      boundsRef,
      onClose: () => closePanel(key),
      onMinimize: () => minimizePanel(key),
      onFocus: () => {
        if (key !== topKey) openPanel(key);
      },
    };
    let label: string;
    let title: ReactNode;
    let body: ReactNode;
    let fullscreen = false;

    if (key.startsWith("projet:")) {
      const project = projectById(key.slice(7));
      if (!project) return null;
      label = `projet / ${project.title}`;
      title = project.title;
      body = <ProjectPanel project={project} />;
      fullscreen = true;
    } else {
      switch (key as Section) {
        case "projets":
          label = "projets";
          title = (
            <>
              Projets web <span className="font-serif-accent text-brand-orange">&amp; mobile</span>
            </>
          );
          body = (
            <ProjectsPanel
              projects={featured}
              loading={projectsLoading}
              error={projectsError}
              onOpenProject={(p) => openPanel(`projet:${p.id}`)}
            />
          );
          break;
        case "creations":
          label = "créations";
          title = (
            <>
              Designs <span className="font-serif-accent text-brand-orange">UI/UX</span>
            </>
          );
          body = <CreationsPanel works={contentWorks} />;
          break;
        case "competences":
          label = "compétences";
          title = (
            <>
              Ma <span className="font-serif-accent text-brand-orange">boîte à outils</span>
            </>
          );
          body = <SkillsPanel groups={skills} />;
          break;
        case "parcours":
          label = "parcours";
          title = (
            <>
              Mon <span className="font-serif-accent text-brand-orange">parcours</span>
            </>
          );
          body = <JourneyPanel experiences={experiences} education={education} />;
          break;
        case "apropos":
          label = "à-propos";
          title = (
            <>
              Un profil hybride,{" "}
              <span className="font-serif-accent text-brand-orange">une vision produit</span>
            </>
          );
          body = <AboutPanel settings={settings} />;
          break;
        case "contact":
        default:
          label = "contact";
          title = "Me contacter";
          body = <ContactPanel />;
          break;
      }
    }

    return (
      <Panel key={key} label={label} title={title} fullscreen={fullscreen} {...common}>
        {body}
      </Panel>
    );
  };

  const isOpen = (key: Section) => open.includes(key);

  /** Toutes les « applications » + les projets ouverts, pour la barre des tâches. */
  const taskbarApps: TaskbarApp[] = [
    ...SECTIONS.map((s) => ({ key: s.key, label: s.label, icon: s.icon })),
    ...open
      .filter((k) => k.startsWith("projet:"))
      .flatMap((k) => {
        const project = projectById(k.slice(7));
        return project
          ? [{ key: k, label: project.title, thumb: projectCover(project) }]
          : [];
      }),
  ];

  const fade = (delay: number) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: EASE },
        };

  /* ——— Bloc central (commun aux deux mises en page) ——— */
  const hero = (
    <div className="relative mx-auto flex max-w-[38rem] flex-col items-center text-center">
      <motion.p
        {...fade(0.05)}
        className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-[#fffefb] px-3.5 py-1.5 text-[0.8rem] text-white/70 canvas-paper-shadow sm:text-sm"
      >
        <span className="relative flex h-2 w-2" aria-hidden>
          {!reduceMotion ? (
            <span className="absolute inset-0 animate-ping rounded-full bg-brand-orange/60" />
          ) : null}
          <span className="relative h-2 w-2 rounded-full bg-brand-orange" />
        </span>
        En recherche d&apos;une alternance · full stack
      </motion.p>

      <motion.h1
        {...fade(0.12)}
        className="relative mt-5 font-serif-display text-[clamp(3.1rem,14vw,4.6rem)] xl:whitespace-nowrap leading-[0.9] text-white xl:mt-7 xl:text-[clamp(4.4rem,6.6vw,7.4rem)]"
      >
        {firstName}{" "}
        {lastName ? (
          <span className="font-serif-accent text-brand-orange">
            {lastName}
          </span>
        ) : null}
      </motion.h1>

      <motion.p
        {...fade(0.2)}
        className="mt-5 max-w-[30rem] text-[0.98rem] leading-relaxed text-white/60 xl:mt-7 xl:text-lg"
      >
        Développeur web &amp; mobile et designer UI/UX. Je conçois et développe des
        produits rapides, soignés et utiles.
      </motion.p>

      <motion.div
        {...fade(0.28)}
        className="mt-6 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row xl:mt-8"
      >
        <button
          type="button"
          onClick={() => openPanel("projets")}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#1a1814] px-6 text-[0.95rem] font-medium text-[#fffefb] transition-[background-color,transform] duration-200 hover:bg-[#2b2822] active:scale-[0.97]"
        >
          Voir mes projets <ArrowRight size={17} aria-hidden />
        </button>
        <button
          type="button"
          ref={contactButtonRef}
          onClick={() => openPanel("contact")}
          className="relative inline-flex min-h-12 items-center justify-center gap-2 overflow-hidden rounded-full bg-brand-orange px-6 text-[0.95rem] font-medium text-[#fffefb] transition-[background-color,scale] duration-200 hover:bg-[#c95a16] active:scale-[0.97]"
        >
          {/* Onde du « clic » simulé par le curseur Recruteur */}
          <span
            data-click-ripple
            className="pointer-events-none absolute h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fffefb]/70"
            style={{ transform: "scale(0)", opacity: 0 }}
            aria-hidden
          />
          Me contacter
        </button>
      </motion.div>

      <motion.ul
        {...fade(0.36)}
        className="mt-5 hidden flex-wrap items-center justify-center gap-2 text-[0.8rem] text-white/60 sm:flex xl:mt-7"
      >
        <li className="rounded-full border border-white/10 bg-[#fffefb]/80 px-3 py-1.5">
          <span className="font-medium text-white">{projects.length || "—"}</span> projets publiés
        </li>
        <li className="rounded-full border border-white/10 bg-[#fffefb]/80 px-3 py-1.5">
          <span className="font-medium text-white">{skillCount}</span> technologies
        </li>
        <li className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#fffefb]/80 px-3 py-1.5">
          <MapPin size={13} className="text-brand-orange" aria-hidden />
          {CONTACT_DETAILS.location}
        </li>
      </motion.ul>
    </div>
  );

  /* ——— Barre de navigation en pilule ——— */
  const nav = (
    <motion.nav
      {...(reduceMotion
        ? {}
        : {
            initial: { opacity: 0, y: -12 },
            animate: { opacity: 1, y: 0 },
            transition: { duration: 0.6, ease: EASE },
          })}
      aria-label="Navigation principale"
      className="relative z-[60] mx-auto flex w-fit items-center gap-1 rounded-full bg-[#1a1814] p-1.5 pl-2 text-[#fffefb] shadow-[0_10px_30px_-12px_rgba(26,24,20,0.6)]"
    >
      <span className="mr-1 flex h-9 w-9 items-center justify-center rounded-full bg-[#fffefb] font-display text-sm font-semibold tracking-[-0.04em] text-[#1a1814]">
        BT<span className="text-brand-orange">.</span>
      </span>
      {isDesktop
        ? SECTIONS.filter((s) => s.key !== "contact").map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => (isOpen(s.key) ? closePanel(s.key) : openPanel(s.key))}
              aria-pressed={isOpen(s.key)}
              className={`rounded-full px-3.5 py-2 text-sm transition-colors ${
                isOpen(s.key)
                  ? "bg-[#fffefb]/15 text-[#fffefb]"
                  : "text-[#fffefb]/65 hover:text-[#fffefb]"
              }`}
            >
              {s.label}
            </button>
          ))
        : null}
      <button
        type="button"
        onClick={openCv}
        className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm text-[#fffefb]/65 transition-colors hover:text-[#fffefb]"
      >
        <Download size={14} aria-hidden /> CV
      </button>
      <button
        type="button"
        onClick={() => openPanel("contact")}
        className="ml-1 rounded-full bg-brand-orange px-4 py-2 text-sm font-medium text-[#fffefb] transition-colors hover:bg-[#c95a16]"
      >
        Contact
      </button>
    </motion.nav>
  );

  /** Hors de l'écran d'accueil (un contenu est affiché), le header disparaît : la barre des tâches prend le relais. */
  const headerHidden = visible.length > 0;
  const headerNav = (
    <motion.div
      animate={
        headerHidden
          ? { opacity: 0, y: reduceMotion ? 0 : -24 }
          : { opacity: 1, y: 0 }
      }
      transition={{ duration: 0.3, ease: EASE }}
      className={headerHidden ? "pointer-events-none" : undefined}
      aria-hidden={headerHidden || undefined}
      inert={headerHidden || undefined}
    >
      {nav}
    </motion.div>
  );

  const footer = (
    <p className="text-[0.72rem] text-white/40">
      © {new Date().getFullYear()} {displayName} ·{" "}
      <Link to="/confidentialite" className="underline underline-offset-2 hover:text-brand-orange">
        Confidentialité
      </Link>
    </p>
  );

  return (
    <div className="canvas-dots relative h-[100dvh] w-full overflow-hidden selection:bg-brand-orange selection:text-[#fffefb]">
      {isDesktop ? (
        <div className="relative flex h-full flex-col">
          <header className="relative z-[69] shrink-0 px-6 pt-5">{headerNav}</header>

          <main ref={boundsRef} className="relative isolate min-h-0 flex-1">
            {/* Croquis décoratifs */}
            <Star className="pointer-events-none absolute left-[27%] top-[9%] h-12 w-12 rotate-12" />
            <Squiggle className="pointer-events-none absolute bottom-[20%] left-[26%] h-14 w-28 -rotate-6" />
            <Swatches className="pointer-events-none absolute right-[27%] top-[7%] rotate-[-4deg]" />

            {/* Objets de la toile */}
            <CanvasItem
              label={`Ouvrir les projets (${projects.length})`}
              position={{ left: "4%", top: "9%" }}
              rotate={-4}
              delay={0.35}
              onOpen={() => openPanel("projets")}
              boundsRef={boundsRef}
              reduceMotion={reduceMotion}
            >
              <ProjectsVisual projects={featured} />
            </CanvasItem>

            <CanvasItem
              label="Ouvrir les créations UI/UX"
              position={{ left: "17%", top: "40%" }}
              rotate={6}
              delay={0.45}
              onOpen={() => openPanel("creations")}
              boundsRef={boundsRef}
              reduceMotion={reduceMotion}
            >
              <PhoneVisual works={contentWorks} />
            </CanvasItem>

            <CanvasItem
              label="Ouvrir le parcours"
              position={{ left: "4.5%", top: "62%" }}
              rotate={-3}
              delay={0.55}
              onOpen={() => openPanel("parcours")}
              boundsRef={boundsRef}
              reduceMotion={reduceMotion}
            >
              <FolderVisual count={experiences.length + education.length} />
            </CanvasItem>

            <CanvasItem
              label="Ouvrir la présentation"
              position={{ right: "5%", top: "6%" }}
              rotate={5}
              delay={0.4}
              onOpen={() => openPanel("apropos")}
              boundsRef={boundsRef}
              reduceMotion={reduceMotion}
            >
              <PhotoVisual photo={photo} name={displayName} />
            </CanvasItem>

            <CanvasItem
              label="Ouvrir les compétences"
              position={{ right: "15.5%", top: "34%" }}
              rotate={-3}
              delay={0.5}
              onOpen={() => openPanel("competences")}
              boundsRef={boundsRef}
              reduceMotion={reduceMotion}
            >
              <SkillsVisual groups={skills} />
            </CanvasItem>

            <CanvasItem
              label="Ouvrir le contact"
              position={{ right: "4%", top: "60%" }}
              rotate={3}
              delay={0.6}
              onOpen={() => openPanel("contact")}
              boundsRef={boundsRef}
              reduceMotion={reduceMotion}
            >
              <NoteVisual noteRef={noteRef} />
            </CanvasItem>

            <CanvasItem
              label="Télécharger le CV"
              position={{ right: "20%", top: "74%" }}
              rotate={-6}
              delay={0.65}
              onOpen={openCv}
              boundsRef={boundsRef}
              reduceMotion={reduceMotion}
            >
              <CvVisual />
            </CanvasItem>

            {/* Curseurs */}
            <CursorTag
              label="Client"
              color="#1a1814"
              position={{ left: "19%", top: "24%" }}
              path={{ x: [0, 20, -6, 14], y: [0, 18, 36, 8] }}
              duration={11}
              reduceMotion={reduceMotion}
            />
            <CursorTag
              label="Designer"
              color="#3f7d6e"
              position={{ left: "36%", top: "80%" }}
              path={{ x: [0, 60, 20, 90], y: [0, -20, 10, -10] }}
              duration={13}
              reduceMotion={reduceMotion}
            />

            {!reduceMotion ? (
              <RecruiterDemo noteRef={noteRef} targetRef={contactButtonRef} />
            ) : null}

            {/* Bloc central */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center pb-10">
              <div className="pointer-events-auto">{hero}</div>
            </div>

            <div className="pointer-events-none absolute inset-x-6 bottom-4 flex items-end justify-between">
              <div className="pointer-events-auto">{footer}</div>
              <p className="font-serif-accent text-base text-white/45">
                Attrape les objets, clique pour les ouvrir
              </p>
            </div>
          </main>
        </div>
      ) : (
        /* ——— Écran d'accueil compact (tablette / mobile) ——— */
        <div ref={boundsRef} className="relative flex h-full flex-col px-4 pb-4 pt-4 sm:px-8">
          <header className="shrink-0">{headerNav}</header>

          <main className="flex min-h-0 flex-1 flex-col justify-center gap-[clamp(1.25rem,4dvh,2.75rem)] py-4">
            <div className="relative">
              <Star className="pointer-events-none absolute -top-2 right-[6%] h-9 w-9 rotate-12 sm:right-[18%]" />
              {hero}
            </div>

            <ul className="mx-auto grid w-full max-w-md grid-cols-3 gap-x-3 gap-y-[clamp(0.6rem,2dvh,1.1rem)]">
              {SECTIONS.map(({ key, label, icon: Icon }, i) => (
                <motion.li
                  key={key}
                  {...(reduceMotion
                    ? {}
                    : {
                        initial: { opacity: 0, y: 12, scale: 0.9 },
                        animate: { opacity: 1, y: 0, scale: 1 },
                        transition: { delay: 0.35 + i * 0.05, duration: 0.5, ease: EASE },
                      })}
                >
                  <button
                    type="button"
                    onClick={() => openPanel(key)}
                    className="group flex w-full flex-col items-center gap-1.5"
                  >
                    <span
                      className={`flex aspect-square w-[min(4.2rem,16vw)] sm:w-[4.75rem] items-center justify-center rounded-[1.3rem] canvas-paper-shadow transition-transform group-active:scale-95 ${
                        key === "contact"
                          ? "bg-brand-orange text-[#fffefb]"
                          : key === "projets"
                            ? "bg-[#1a1814] text-[#fffefb]"
                            : "border border-white/10 bg-[#fffefb] text-white"
                      }`}
                    >
                      <Icon size={24} strokeWidth={1.7} aria-hidden />
                    </span>
                    <span className="text-[0.78rem] text-white/70">{label}</span>
                  </button>
                </motion.li>
              ))}
            </ul>
          </main>

          <footer className="flex shrink-0 justify-center">{footer}</footer>
        </div>
      )}

      {/* Voile : quand un panneau est ouvert, la toile passe à l'arrière-plan. */}
      <AnimatePresence>
        {isDesktop && visible.length > 0 ? (
          <motion.button
            key="voile"
            type="button"
            aria-label="Fermer les panneaux"
            tabIndex={-1}
            onClick={goHome}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[65] cursor-default bg-[#f7f5f1]/[0.88]"
          />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {open.map((key, i) => (minimized.includes(key) ? null : renderPanel(key, i)))}
      </AnimatePresence>

      <AnimatePresence>
        {open.length > 0 ? (
          <Taskbar
            key="barre-des-taches"
            apps={taskbarApps}
            openKeys={open}
            activeKey={topKey}
            minimizedKeys={minimized}
            onHome={goHome}
            onApp={(key) => onTaskbarApp(key as PanelKey)}
            onCv={openCv}
            isDesktop={isDesktop}
            reduceMotion={reduceMotion}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}
