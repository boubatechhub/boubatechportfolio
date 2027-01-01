import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Briefcase,
  Check,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  User,
} from "lucide-react";
import { CONTACT_DETAILS, CONTACT_SOCIALS } from "../../constants";
import { handleDatabaseError, OperationType } from "../../services/errorHandling";
import { getProjectPath } from "../../services/projectsService";
import { isSupabaseConfigured } from "../../services/supabase";
import { insertRow } from "../../services/supabaseDb";
import type {
  ContentWork,
  Education,
  Experience,
  Project,
  Settings,
  SkillGroup,
} from "../../types";
import { getDirectImageUrl, getProfileImageSrc } from "../../utils";
import { SkillIcon } from "../SkillsSection";

/** Image de couverture exploitable (ignore les placeholders). */
export function coverSrc(...urls: (string | undefined)[]): string {
  for (const url of urls) {
    const raw = getDirectImageUrl(url);
    if (raw && !raw.includes("picsum.photos") && !raw.includes("giphy.com")) {
      return raw;
    }
  }
  return "";
}

export function projectCover(project: Project): string {
  return coverSrc(project.imageUrl, ...(project.images || []));
}

function Cover({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div
        className={`${className} flex items-center justify-center bg-[#efe9df] font-serif-accent text-3xl text-white/25`}
        aria-hidden
      >
        {alt.slice(0, 1)}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      className={`${className} object-cover`}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-white/10 bg-[#f3efe8] px-2.5 py-1 font-mono text-[0.68rem] uppercase tracking-[0.08em] text-white/60">
      {children}
    </span>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="py-10 text-center font-mono text-sm text-white/40">{children}</p>
  );
}

/* ——— Projets ——— */

export function ProjectsPanel({
  projects,
  loading,
  error,
  onOpenProject,
}: {
  projects: Project[];
  loading: boolean;
  error: string | null;
  onOpenProject: (project: Project) => void;
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="aspect-[16/11] animate-pulse rounded-2xl bg-white/[0.05]"
            aria-hidden
          />
        ))}
      </div>
    );
  }
  if (error) {
    return (
      <p className="py-10 text-center text-sm text-red-500" role="alert">
        {error}
      </p>
    );
  }
  if (projects.length === 0) return <Empty>Aucun projet publié pour le moment.</Empty>;

  return (
    <div className="space-y-6">
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {projects.map((project) => (
          <li key={project.id}>
            <button
              type="button"
              onClick={() => onOpenProject(project)}
              className="group block w-full rounded-2xl border border-white/10 bg-[#fffefb] p-2 text-left transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-brand-orange/50"
            >
              <Cover
                src={projectCover(project)}
                alt={project.title}
                className="aspect-[16/10] w-full rounded-xl"
              />
              <div className="flex items-start justify-between gap-3 px-2 pb-1.5 pt-3">
                <div className="min-w-0">
                  <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-white/45">
                    {project.category}
                  </p>
                  <p className="mt-0.5 truncate font-display text-base font-medium tracking-[-0.015em] text-white">
                    {project.title}
                  </p>
                </div>
                <ArrowUpRight
                  size={16}
                  className="mt-1 shrink-0 text-white/35 transition-colors group-hover:text-brand-orange"
                  aria-hidden
                />
              </div>
            </button>
          </li>
        ))}
      </ul>
      <Link
        to="/projets"
        className="inline-flex items-center gap-2 text-sm font-medium text-white/70 underline decoration-white/20 underline-offset-4 transition-colors hover:text-brand-orange"
      >
        Ouvrir la page de tous les projets
        <ArrowUpRight size={14} aria-hidden />
      </Link>
    </div>
  );
}

export function ProjectPanel({ project }: { project: Project }) {
  const summary = project.shortDescription || project.description;
  return (
    <article className="space-y-6">
      <Cover
        src={projectCover(project)}
        alt={project.title}
        className="aspect-[16/9] max-h-[50dvh] w-full rounded-2xl border border-white/10"
      />
      <div className="grid gap-6 md:grid-cols-[1fr_14rem]">
        <div className="space-y-4">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-brand-orange">
            {project.category}
          </p>
          <p className="text-[0.98rem] leading-relaxed text-white/70">{summary}</p>
          {project.stack?.length ? (
            <div className="flex flex-wrap gap-1.5">
              {project.stack.map((s) => (
                <Chip key={s}>{s}</Chip>
              ))}
            </div>
          ) : null}
        </div>
        <dl className="space-y-3 border-t border-white/10 pt-4 text-sm md:border-l md:border-t-0 md:pl-5 md:pt-0">
          {project.role ? (
            <div>
              <dt className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-white/40">
                Rôle
              </dt>
              <dd className="mt-0.5 text-white/80">{project.role}</dd>
            </div>
          ) : null}
          {project.period ? (
            <div>
              <dt className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-white/40">
                Période
              </dt>
              <dd className="mt-0.5 text-white/80">{project.period}</dd>
            </div>
          ) : null}
        </dl>
      </div>
      <div className="flex flex-wrap gap-2.5 border-t border-white/10 pt-5">
        <Link
          to={getProjectPath(project)}
          className="inline-flex items-center gap-2 rounded-full bg-[#1a1814] px-5 py-2.5 text-sm font-medium text-[#fffefb] transition-colors hover:bg-brand-orange"
        >
          Étude de cas complète <ArrowUpRight size={15} aria-hidden />
        </Link>
        {project.link ? (
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-brand-orange hover:text-brand-orange"
          >
            <Globe size={15} aria-hidden /> Voir le site
          </a>
        ) : null}
        {project.githubUrl ? (
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-brand-orange hover:text-brand-orange"
          >
            <Github size={15} aria-hidden /> Code
          </a>
        ) : null}
      </div>
    </article>
  );
}

/* ——— Créations UI/UX ——— */

export function CreationsPanel({ works }: { works: ContentWork[] }) {
  if (works.length === 0) return <Empty>Aucune création pour le moment.</Empty>;
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
      {works.map((work) => (
        <li key={work.id}>
          <Link
            to={`/uiux/${work.id}`}
            className="group block overflow-hidden rounded-2xl border border-white/10 bg-[#fffefb] p-1.5 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-brand-orange/50"
          >
            <Cover
              src={coverSrc(work.imageUrl, ...(work.images || []))}
              alt={work.title}
              className="aspect-[4/5] w-full rounded-xl"
            />
            <p className="truncate px-1.5 pb-1 pt-2 text-sm font-medium text-white">
              {work.title}
            </p>
            <p className="truncate px-1.5 pb-1 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-white/40">
              {work.category}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* ——— Compétences ——— */

export function SkillsPanel({ groups }: { groups: SkillGroup[] }) {
  const visible = groups.filter((g) => g.skills?.length);
  if (visible.length === 0) return <Empty>Aucune compétence renseignée.</Empty>;
  return (
    <div className="space-y-7">
      {visible.map((group) => (
        <section key={group.title}>
          <h3 className="mb-3 flex items-baseline gap-3">
            <span className="font-serif-accent text-2xl text-white">{group.title}</span>
            <span className="font-mono text-[0.68rem] text-white/35">
              {String(group.skills.length).padStart(2, "0")}
            </span>
          </h3>
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
            {group.skills.map((skill) => (
              <li
                key={skill.name}
                className="flex flex-col items-center gap-2 rounded-2xl border border-white/[0.08] bg-[#faf7f2] px-2 py-3 text-center"
              >
                <SkillIcon skill={skill} className="h-9 w-9" />
                <span className="line-clamp-2 text-[0.72rem] leading-tight text-white/70">
                  {skill.name}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/* ——— Parcours ——— */

function Timeline({
  items,
}: {
  items: { id: string; title: string; place: string; period: string; body?: React.ReactNode }[];
}) {
  return (
    <ol className="relative space-y-6 border-l border-dashed border-white/20 pl-6">
      {items.map((item) => (
        <li key={item.id} className="relative">
          <span
            className="absolute -left-[1.86rem] top-1.5 h-3 w-3 rounded-full border-2 border-[#fffefb] bg-brand-orange shadow-[0_0_0_1px_rgba(226,105,31,0.4)]"
            aria-hidden
          />
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-white/40">
            {item.period}
          </p>
          <p className="mt-1 font-display text-base font-medium leading-snug tracking-[-0.01em] text-white">
            {item.title}
          </p>
          <p className="text-sm text-brand-orange">{item.place}</p>
          {item.body ? <div className="mt-2">{item.body}</div> : null}
        </li>
      ))}
    </ol>
  );
}

export function JourneyPanel({
  experiences,
  education,
}: {
  experiences: Experience[];
  education: Education[];
}) {
  return (
    <div className="grid gap-10 md:grid-cols-2 md:gap-8">
      <section>
        <h3 className="mb-5 flex items-center gap-2 font-serif-accent text-2xl text-white">
          <Briefcase size={18} className="text-brand-orange" aria-hidden />
          Expériences
        </h3>
        {experiences.length ? (
          <Timeline
            items={experiences.map((e) => ({
              id: e.id,
              title: e.title,
              place: e.company,
              period: e.period,
              body: e.description ? (
                <p className="text-sm leading-relaxed text-white/60">{e.description}</p>
              ) : undefined,
            }))}
          />
        ) : (
          <Empty>Aucune expérience renseignée.</Empty>
        )}
      </section>
      <section>
        <h3 className="mb-5 flex items-center gap-2 font-serif-accent text-2xl text-white">
          <GraduationCap size={19} className="text-brand-orange" aria-hidden />
          Formation
        </h3>
        {education.length ? (
          <Timeline
            items={education.map((e) => {
              const tags = [...(e.technologies || []), ...(e.skills || [])].slice(0, 6);
              return {
                id: e.id,
                title: e.title,
                place: e.institution,
                period: e.period,
                body: tags.length ? (
                  <div className="flex flex-wrap gap-1.5">
                    {tags.map((t) => (
                      <Chip key={t}>{t}</Chip>
                    ))}
                  </div>
                ) : undefined,
              };
            })}
          />
        ) : (
          <Empty>Aucune formation renseignée.</Empty>
        )}
      </section>
    </div>
  );
}

/* ——— À propos ——— */

const VALUE_POINTS = [
  "Compréhension des besoins métier",
  "Développement full stack moderne",
  "Interfaces orientées UX",
  "L'IA quand elle apporte une vraie valeur",
  "Code propre, évolutif et maintenable",
] as const;

export function AboutPanel({ settings }: { settings: Settings }) {
  const photo = getProfileImageSrc(settings.profileImageUrl);
  const name =
    settings.name && settings.name !== "BT." ? settings.name : CONTACT_DETAILS.fullName;
  return (
    <div className="grid gap-7 md:grid-cols-[13rem_1fr] md:gap-9">
      <div className="mx-auto w-44 rotate-[-2deg] rounded-md bg-[#fffefb] p-2 pb-8 canvas-paper-shadow md:mx-0 md:w-full">
        {photo ? (
          <img
            src={photo}
            alt={`Photo de ${name}`}
            className="aspect-[4/5] w-full rounded-sm object-cover"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="flex aspect-[4/5] w-full items-center justify-center bg-[#efe9df] text-white/25">
            <User size={56} aria-hidden />
          </div>
        )}
      </div>
      <div className="space-y-4 text-[0.98rem] leading-relaxed text-white/65">
        <p>
          Je suis <span className="text-white">{name}</span>, développeur web &amp; mobile et
          designer UI/UX. Ce qui me passionne, c&apos;est transformer une idée floue en
          produit concret : rapide, soigné et vraiment utile.
        </p>
        <p>
          {settings.bio ||
            "Je fais ce métier par passion et par envie de créer. Chaque projet est une occasion d'apprendre, d'itérer et de livrer quelque chose dont on peut être fier."}
        </p>
        <p>
          Aujourd&apos;hui, je cherche une{" "}
          <span className="font-serif-accent text-[1.2em] text-brand-orange">alternance</span>{" "}
          pour contribuer à des produits ambitieux et continuer à progresser.
        </p>
        <ul className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
          {VALUE_POINTS.map((point) => (
            <li key={point} className="flex items-center gap-3 py-2.5 text-sm text-white/80">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-orange/15 text-brand-orange">
                <Check size={12} strokeWidth={3} aria-hidden />
              </span>
              {point}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ——— Contact ——— */

const SOCIAL_ICONS = { GitHub: Github, LinkedIn: Linkedin, "Site web": Globe } as const;

const INPUT_CLASS =
  "w-full rounded-xl border border-white/10 bg-[#faf7f2] px-4 py-3 text-[0.95rem] transition-colors placeholder:text-white/30 focus:border-brand-orange focus:outline-none";

export function ContactPanel() {
  const [form, setForm] = useState({ name: "", email: "", message: "", website: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.website.trim()) return; // pot de miel anti-spam
    const last = Number(localStorage.getItem("contact_last_submit_ts") || "0");
    if (Date.now() - last < 30_000) {
      alert("Merci. Veuillez patienter quelques secondes avant de renvoyer un message.");
      return;
    }
    if (!isSupabaseConfigured) {
      alert("Supabase n'est pas configuré : impossible d'envoyer le message.");
      return;
    }
    const payload = {
      name: form.name.trim().slice(0, 80),
      email: form.email.trim().slice(0, 120),
      message: form.message.trim().slice(0, 2000),
    };
    if (!payload.name || !payload.email || !payload.message) {
      alert("Merci de compléter tous les champs.");
      return;
    }
    setStatus("sending");
    try {
      await insertRow("messages", {
        ...payload,
        createdAt: new Date().toISOString(),
        read: false,
      });
      localStorage.setItem("contact_last_submit_ts", String(Date.now()));
      setForm({ name: "", email: "", message: "", website: "" });
      setStatus("sent");
    } catch (error) {
      setStatus("idle");
      await handleDatabaseError(error, OperationType.CREATE, "messages");
    }
  };

  const details = [
    { icon: Mail, label: "Email", value: CONTACT_DETAILS.email, href: `mailto:${CONTACT_DETAILS.email}` },
    {
      icon: Phone,
      label: "Téléphone",
      value: CONTACT_DETAILS.phone,
      href: `tel:${CONTACT_DETAILS.phone.replace(/\s/g, "")}`,
    },
    { icon: MapPin, label: "Localisation", value: CONTACT_DETAILS.location },
  ];

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_1.1fr]">
      <div className="space-y-6">
        <p className="font-serif-display text-3xl leading-tight text-white md:text-[2.1rem]">
          Construisons quelque chose{" "}
          <span className="font-serif-accent text-brand-orange">ensemble.</span>
        </p>
        <ul className="space-y-3.5">
          {details.map(({ icon: Icon, label, value, href }) => {
            const inner = (
              <>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f3efe8] text-brand-orange">
                  <Icon size={17} aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block font-mono text-[0.65rem] uppercase tracking-[0.14em] text-white/40">
                    {label}
                  </span>
                  <span className="block break-all text-sm text-white/85">{value}</span>
                </span>
              </>
            );
            return (
              <li key={label}>
                {href ? (
                  <a href={href} className="flex items-center gap-3 transition-colors hover:text-brand-orange">
                    {inner}
                  </a>
                ) : (
                  <div className="flex items-center gap-3">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
        <div className="flex flex-wrap gap-2 border-t border-white/10 pt-5">
          {CONTACT_SOCIALS.map(({ label, href, handle }) => {
            const Icon = SOCIAL_ICONS[label as keyof typeof SOCIAL_ICONS];
            return (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${label} — ${handle}`}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3.5 py-2 text-sm text-white/75 transition-colors hover:border-brand-orange hover:text-brand-orange"
              >
                <Icon size={15} aria-hidden />
                {label}
              </a>
            );
          })}
        </div>
      </div>

      <form onSubmit={submit} className="space-y-3 rounded-2xl border border-white/10 bg-[#fffefb] p-4 md:p-5">
        <div className="hidden" aria-hidden="true">
          <label htmlFor="panel-website">Website</label>
          <input
            id="panel-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
          />
        </div>
        <label className="block space-y-1.5">
          <span className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-white/45">Nom</span>
          <input
            required
            autoComplete="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={INPUT_CLASS}
            placeholder="Votre nom"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-white/45">Email</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className={INPUT_CLASS}
            placeholder="vous@exemple.fr"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-white/45">Message</span>
          <textarea
            required
            rows={4}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className={`${INPUT_CLASS} resize-none`}
            placeholder="Parlez-moi de votre projet ou de votre offre…"
          />
        </label>
        <button
          type="submit"
          disabled={status === "sending"}
          className="w-full rounded-full bg-brand-orange px-5 py-3 text-sm font-medium text-[#fffefb] transition-colors hover:bg-[#1a1814] disabled:opacity-60"
        >
          {status === "sending"
            ? "Envoi en cours…"
            : status === "sent"
              ? "Message envoyé, merci !"
              : "Envoyer le message"}
        </button>
      </form>
    </div>
  );
}
