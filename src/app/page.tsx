"use client";

import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import {
  Camera,
  Keyboard,
  ShieldCheck,
  ArrowRight,
  GraduationCap,
  Volume2,
  Sparkles,
  ChevronDown,
  Users,
  Globe,
  MessagesSquare,
  Video,
  Hand,
} from "lucide-react";
import Logo from "@/components/brand/Logo";
import AnimatedLogo from "@/components/brand/AnimatedLogo";

const facts = [
  {
    stat: "70M+",
    label: "Deaf people use sign language worldwide",
    source: "World Federation of the Deaf",
  },
  {
    stat: "300+",
    label: "distinct sign languages in active use across the globe",
    source: "World Federation of the Deaf",
  },
  {
    stat: "Full",
    label: "natural languages — sign has its own grammar; it is not signed English",
    source: "Linguistic consensus",
  },
];

const features = [
  {
    icon: ShieldCheck,
    title: "Private by design",
    description:
      "The camera and hand-tracking run entirely in your browser. Nothing is uploaded, no account is needed.",
  },
  {
    icon: GraduationCap,
    title: "Made for learning",
    description:
      "Built for classrooms, study groups, and one-on-one practice — a patient companion, not a replacement for interpreters.",
  },
  {
    icon: Volume2,
    title: "Reads and speaks",
    description:
      "Signs become on-screen text and are spoken aloud, so a hearing partner can both read and hear the message.",
  },
  {
    icon: Globe,
    title: "Open technology",
    description:
      "Powered by the open-source sign.mt pose engine and Google MediaPipe hand tracking — transparent, not a black box.",
  },
];

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

export default function Home() {
  return (
    <main className="min-h-screen bg-brand-paper text-brand-ink">
      {/* ============================ HERO ============================ */}
      <section className="grain relative isolate flex min-h-screen flex-col overflow-hidden">
        {/* Warm aurora — single palette, no cold colors */}
        <div className="aurora-blob left-[-12%] top-[-10%] h-[40rem] w-[40rem] bg-clay-300/55" />
        <div
          className="aurora-blob right-[-14%] top-[2%] h-[34rem] w-[34rem] bg-brand-sand/80"
          style={{ animationDelay: "-7s" }}
        />
        <div
          className="aurora-blob bottom-[-20%] left-[26%] h-[36rem] w-[36rem] bg-clay-200/60"
          style={{ animationDelay: "-13s" }}
        />
        <div className="hero-grid pointer-events-none absolute inset-0" />

        {/* Expanding rings centered behind the logo */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="hero-ring h-72 w-72" />
          <span className="hero-ring h-72 w-72" style={{ animationDelay: "2s" }} />
          <span className="hero-ring h-72 w-72" style={{ animationDelay: "4s" }} />
        </div>

        {/* Floating conversation chips (the two-way idea, shown literally) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="pointer-events-none absolute left-[8%] top-[34%] hidden lg:block"
        >
          <div className="animate-float rounded-2xl border border-brand-border bg-brand-surface/90 px-4 py-3 shadow-card backdrop-blur-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-clay-700">Hearing types</p>
            <p className="mt-1 text-sm text-brand-ink">“How are you feeling today?”</p>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 0.8 }}
          className="pointer-events-none absolute right-[8%] top-[46%] hidden lg:block"
        >
          <div
            className="animate-float rounded-2xl border border-brand-border bg-brand-surface/90 px-4 py-3 shadow-card backdrop-blur-sm"
            style={{ animationDelay: "-3s" }}
          >
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-700">
              <Hand className="h-3.5 w-3.5" /> Deaf signs
            </p>
            <p className="mt-1 text-sm text-brand-ink">“I feel good — thank you”</p>
          </div>
        </motion.div>

        {/* Nav */}
        <nav className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
          <Link href="/" className="flex items-center gap-2.5">
            <Logo size={36} />
            <span className="font-display text-xl font-semibold tracking-tight">SignBridge</span>
          </Link>
          <div className="hidden items-center gap-8 text-sm font-medium text-brand-slate md:flex">
            <a href="#why" className="transition hover:text-clay-700">
              Why it matters
            </a>
            <a href="#modes" className="transition hover:text-clay-700">
              How you use it
            </a>
            <a href="#how" className="transition hover:text-clay-700">
              How it works
            </a>
          </div>
          <Link href="/translate" className="btn-primary">
            Open SignBridge
          </Link>
        </nav>

        {/* Hero content */}
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 py-12 text-center"
        >
          <motion.div variants={item}>
            <AnimatedLogo size={150} />
          </motion.div>

          <motion.span
            variants={item}
            className="mt-8 inline-flex items-center gap-2 rounded-full border border-clay-200 bg-clay-50 px-4 py-1.5 text-sm font-medium text-clay-800"
          >
            <Sparkles className="h-4 w-4" aria-hidden />
            Inclusive communication for Deaf &amp; hearing people
          </motion.span>

          <motion.h1
            variants={item}
            className="mt-6 font-display text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl"
          >
            A live bridge between
            <span className="mt-1 block text-gradient">sign and speech</span>
          </motion.h1>

          <motion.p variants={item} className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-brand-slate md:text-xl">
            SignBridge lets Deaf and hearing people talk, collaborate, and learn together. Type and a
            signing avatar appears. Sign to the camera and it becomes text — and is spoken aloud. Two
            directions, one shared screen, in real time.
          </motion.p>

          <motion.div variants={item} className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
            <Link href="/translate" className="btn-glow">
              Start communicating
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <a href="#how" className="btn-outline">
              See how it works
            </a>
          </motion.div>

          <motion.div
            variants={item}
            className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-brand-muted"
          >
            <span className="flex items-center gap-2">
              <span className="status-active" /> Real-time
            </span>
            <span className="hidden h-1 w-1 rounded-full bg-brand-muted/50 sm:block" />
            <span>Runs in your browser</span>
            <span className="hidden h-1 w-1 rounded-full bg-brand-muted/50 sm:block" />
            <span>No sign-up</span>
          </motion.div>
        </motion.div>

        <div className="relative z-10 flex justify-center pb-8">
          <a href="#why" aria-label="Scroll" className="text-brand-muted hover:text-clay-700">
            <ChevronDown className="scroll-dot h-6 w-6" aria-hidden />
          </a>
        </div>
      </section>

      {/* ============================ WHY ============================ */}
      <section id="why" className="relative px-6 py-24 md:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Why it matters"
            title="Built around how Deaf people actually communicate"
            sub="Captions alone leave many people out. For signers whose first language is sign — not written English — a faithful signing avatar is the difference between reading and understanding."
          />

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {facts.map((f, i) => (
              <motion.div
                key={f.label}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ delay: i * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-3xl border border-brand-border bg-brand-surface p-7 shadow-card"
              >
                <p className="font-display text-5xl font-semibold text-clay-600">{f.stat}</p>
                <p className="mt-3 text-base leading-relaxed text-brand-slate">{f.label}</p>
                <p className="mt-4 text-xs font-medium uppercase tracking-wider text-brand-muted">
                  {f.source}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================ MODES ============================ */}
      <section id="modes" className="relative px-6 py-24 md:py-28">
        {/* gentle warm wash, not a hard color break */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-brand-sand/40 via-transparent to-brand-sand/40" />
        <div className="relative mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="How you use it"
            title="Two ways to bridge a conversation"
            sub="The same two-way engine, in the room or across the world."
          />

          <div className="mt-14 grid gap-6 md:grid-cols-2">
            <ModeCard
              available
              icon={Users}
              kicker="Available now"
              title="In person, one shared device"
              body="Both people are together and pass — or place — a single phone or laptop between them. The hearing person types and the Deaf person watches the signing avatar (ideal for signers who don't read written English). The Deaf person signs to the camera and clear text appears, spoken aloud for the hearing person."
            />
            <ModeCard
              icon={Video}
              kicker="Coming soon"
              title="Remote, like a video call"
              body="A Zoom-style experience that carries the very same bidirectional bridge across distance — sign on one side, speech and text on the other — so distance is no longer a barrier to an inclusive conversation."
            />
          </div>
        </div>
      </section>

      {/* ============================ HOW ============================ */}
      <section id="how" className="px-6 py-24 md:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="How it works"
            title="A bridge that runs both ways"
            sub="Pick the direction that matches who is communicating. Both live side by side in the same session."
          />

          <div className="mt-14 grid gap-6 md:grid-cols-2">
            <DirectionCard
              tag="Hearing → Deaf"
              icon={Keyboard}
              title="Type or speak → Sign"
              steps={[
                "Type a message, or talk into the mic.",
                "Optional AI cleanup tidies punctuation and stray words.",
                "A skeleton avatar signs it in ASL using the open sign.mt pose engine — readable even for those who don't read English.",
              ]}
            />
            <DirectionCard
              tag="Deaf → Hearing"
              icon={Camera}
              title="Sign → Text & Voice"
              steps={[
                "Turn on the camera and sign whole words (HELLO, THANK YOU, YES…).",
                "On-device hand tracking recognizes each sign and builds a sentence.",
                "After a short pause the sentence appears as text and is spoken aloud.",
              ]}
            />
          </div>
        </div>
      </section>

      {/* ============================ FEATURES ============================ */}
      <section className="px-6 py-24 md:py-28">
        <div className="pointer-events-none absolute" />
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Principles"
            title="Thoughtful tech, calm design"
            sub="Grounded in open sign-language research and built to be understood in seconds."
          />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f, i) => (
              <motion.article
                key={f.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ delay: i * 0.07, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -6 }}
                className="group rounded-2xl border border-brand-border bg-brand-surface p-6 transition-shadow hover:shadow-card"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-clay-100 text-clay-700">
                  <f.icon className="h-6 w-6" aria-hidden />
                </div>
                <h3 className="font-display text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-slate">{f.description}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* ============================ CTA ============================ */}
      <section className="px-6 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="grain relative isolate mx-auto max-w-4xl overflow-hidden rounded-[2rem] border border-clay-200 bg-clay-50 px-8 py-16 text-center md:px-14 md:py-20"
        >
          <div className="aurora-blob left-[12%] top-[-30%] h-72 w-72 bg-clay-300/60" />
          <div
            className="aurora-blob right-[10%] bottom-[-30%] h-72 w-72 bg-brand-sand"
            style={{ animationDelay: "-8s" }}
          />
          <div className="relative z-10 flex flex-col items-center">
            <Logo size={56} className="logo-glow" />
            <h2 className="mt-6 font-display text-3xl font-semibold md:text-5xl">
              Start a conversation without barriers
            </h2>
            <p className="mx-auto mt-4 max-w-md text-brand-slate">
              No install, no sign-up. Open SignBridge and try both directions in under a minute.
            </p>
            <Link href="/translate" className="btn-glow mt-9">
              Open SignBridge
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* ======================= BUILT BY GRAVITY ======================= */}
      <section className="px-6 pb-20 pt-4">
        <GravityCredit />
      </section>

      {/* ============================ FOOTER ============================ */}
      <footer className="border-t border-brand-border px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-brand-muted sm:flex-row">
          <Link href="/" className="flex items-center gap-2">
            <Logo size={26} />
            <span className="font-display font-semibold text-brand-slate">SignBridge</span>
          </Link>
          <p className="flex items-center gap-2 text-center">
            <MessagesSquare className="h-4 w-4" aria-hidden />
            Sign animation by{" "}
            <a
              href="https://github.com/sign/translate"
              className="text-clay-700 underline-offset-2 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              sign.mt
            </a>{" "}
            · Built for learning · Not a certified interpreter
          </p>
        </div>
      </footer>
    </main>
  );
}

function GravityCredit() {
  const word = "Gravity".split("");
  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
  };
  // Each letter falls from above and settles with a spring — a literal sense of gravity.
  const drop: Variants = {
    hidden: { y: -64, opacity: 0 },
    show: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 460, damping: 11, mass: 0.7 },
    },
  };

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-brand-muted">
        A project by team
      </p>

      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        className="relative mt-3 inline-flex items-center justify-center px-10 py-2"
      >
        {/* a small moon held in orbit — gravity at play */}
        <span aria-hidden className="gravity-orbit">
          <span className="gravity-moon" />
        </span>
        <span className="font-display text-5xl font-semibold tracking-tight text-brand-ink md:text-6xl">
          {word.map((c, i) => (
            <motion.span key={i} variants={drop} className="inline-block">
              {c}
            </motion.span>
          ))}
        </span>
      </motion.div>

      <p className="mt-5 max-w-sm text-sm leading-relaxed text-brand-muted">
        Bending the distance between Deaf and hearing — so every conversation has its own pull toward
        understanding.
      </p>
    </div>
  );
}

function SectionHeading({ eyebrow, title, sub }: { eyebrow: string; title: string; sub: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="mx-auto max-w-2xl text-center"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-clay-600">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl font-semibold md:text-5xl">{title}</h2>
      <p className="mt-4 text-lg leading-relaxed text-brand-slate">{sub}</p>
    </motion.div>
  );
}

function ModeCard({
  icon: Icon,
  kicker,
  title,
  body,
  available = false,
}: {
  icon: React.ComponentType<{ className?: string }>;
  kicker: string;
  title: string;
  body: string;
  available?: boolean;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6 }}
      className="relative overflow-hidden rounded-3xl border border-brand-border bg-brand-surface p-8 shadow-card transition-shadow hover:shadow-soft"
    >
      <div className="flex items-center justify-between">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-clay-100 text-clay-700">
          <Icon className="h-7 w-7" aria-hidden />
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            available ? "bg-clay-600 text-white" : "border border-brand-border bg-brand-cream text-brand-muted"
          }`}
        >
          {kicker}
        </span>
      </div>
      <h3 className="mt-6 font-display text-2xl font-semibold">{title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-brand-slate">{body}</p>
    </motion.article>
  );
}

function DirectionCard({
  tag,
  icon: Icon,
  title,
  steps,
}: {
  tag: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  steps: string[];
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6 }}
      className="group relative overflow-hidden rounded-3xl border border-brand-border bg-brand-surface p-8 shadow-card transition-shadow hover:shadow-soft"
    >
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-clay-100 text-clay-700 ring-1 ring-clay-200">
          <Icon className="h-7 w-7" aria-hidden />
        </div>
        <span className="inline-flex items-center rounded-full bg-clay-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-clay-700 ring-1 ring-clay-100">
          {tag}
        </span>
      </div>
      <h3 className="mt-5 font-display text-2xl font-semibold">{title}</h3>
      <ol className="mt-6 space-y-4">
        {steps.map((step, i) => (
          <li key={i} className="flex gap-3 text-sm leading-relaxed text-brand-slate">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-clay-600 text-xs font-semibold text-white">
              {i + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
    </motion.article>
  );
}
