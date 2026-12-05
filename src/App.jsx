import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ReactLenis, useLenis } from 'lenis/react';
import { motion, AnimatePresence, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import {
  Code2, Server, Smartphone, Database, Wrench, Globe, Monitor, ShoppingCart, User,
  Briefcase, GraduationCap, Download, Phone, Maximize2, ArrowDown, ArrowUpRight,
} from 'lucide-react';
import { LinkedInIcon, GithubIcon, InstagramIcon, FacebookIcon } from './components/SocialIcons';
import ContactForm from './components/ContactForm';
import Chatbot from './components/Chatbot';
import useVisitorNotification from './hooks/useVisitorNotification';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';

const Scene3D = lazy(() => import('./Scene3D')); // three.js chunk loads after first paint

/* ---------------- data ---------------- */
const FRAME_COUNT = 240; // public/frames/000.webp … 239.webp — every frame of the 720×1280 source

const skills = [
  { category: 'Languages', icon: Code2, items: ['Python', 'Java', 'C#', 'JavaScript', 'HTML', 'SQL', 'PHP'] },
  { category: 'Web & API', icon: Server, items: ['React.js', 'Node.js', 'Spring Boot', 'REST APIs'] },
  { category: 'Mobile', icon: Smartphone, items: ['React Native', 'Android Java'] },
  { category: 'Databases', icon: Database, items: ['MySQL', 'MS SQL', 'PostgreSQL', 'Firebase', 'MongoDB'] },
  { category: 'Tools & IDEs', icon: Wrench, items: ['Git', 'Postman', 'Figma', 'VS Code', 'IntelliJ IDEA', 'Android Studio'] },
];

const experiences = [
  { role: 'Software Engineer', company: 'Ministry Of Digital Economy', years: '2026 — Present', desc: 'Built scalable applications using React and Spring Boot, integrating AI-driven automation to optimize government digital services.' },
  { role: 'Full-Stack & Systems Developer', company: 'Self-Employed / Freelance', years: '2023 — Present', desc: 'Designed and deployed custom web, mobile and system solutions for diverse clients, focusing on scalable architecture, cloud integration and seamless UX.' },
  { role: 'ICT Teacher', company: 'School / Institution', years: '2023 — 2025', desc: 'Delivered ICT theory and programming lessons, created personalized exercises and developed strong mentoring and communication skills.' },
];

const projects = [
  { name: 'Elite Motors', img: '/projects/elite1.png', desc: 'Car sales management system with a customer website.', stack: 'Spring Boot · React · PostgreSQL · Tailwind' },
  { name: 'Statok', img: '/projects/statok1.png', desc: 'Personal finance management system.', stack: 'Java · PHP · MySQL · HTML5 · CSS3 · JS' },
  { name: 'Pizza Mania', img: '/projects/pizza1.png', desc: 'Android food-ordering app with maps and live data.', stack: 'Android Java · SQLite · Google Maps · Firebase' },
  { name: 'SafeRoute AI', img: '/projects/saferoute1.png', desc: 'Accident detection & SOS navigation mobile app.', stack: 'React Native · Firebase · Maps API · AI' },
  { name: 'Corporate Visa System', img: '/projects/visa1.png', desc: 'Applicants apply for visas; admins review, manage and approve.', stack: 'React (Vite) · TanStack Query · i18next · Express · jsPDF' },
  { name: 'Document & Task Mgmt', img: '/projects/docmgmt1.png', desc: 'Centralized documents & tasks with secure files, workflows and reporting.', stack: 'React (Vite) · Express · ExcelJS · PDFKit' },
];

const education = [
  { period: '2024 — Present', degree: 'BSc (Hons) Computer Science with Applied AI', school: 'Coventry University London', gpa: '3.82' },
  { period: '2022 — 2024', degree: 'Advanced Diploma in Software Engineering', school: 'National Institute Of Business Management', gpa: '3.64' },
  { period: '2022 — On Hold', degree: 'BSc (Hons) Health Information & Communication Technology', school: 'University of Kelaniya | GWUIM', gpa: '3.45' },
  { period: '2020 — 2021', degree: 'Assured Diploma in Information Technology', school: 'Esoft Metro Campus', gpa: '3.50' },
];

const services = [
  { title: 'Web Apps', icon: Globe, desc: 'Scalable, high-performance web applications with modern, interactive UIs.' },
  { title: 'Mobile Apps', icon: Smartphone, desc: 'Native and cross-platform iOS & Android apps.' },
  { title: 'Software Solutions', icon: Monitor, desc: 'Custom enterprise software, automation tools and robust backends.' },
  { title: 'E-Commerce', icon: ShoppingCart, desc: 'Online stores with secure payments, inventory and smooth checkout.' },
  { title: 'Portfolios', icon: User, desc: 'Interactive portfolios that showcase work and drive engagement.' },
  { title: 'Full-Stack Systems', icon: Database, desc: 'End-to-end architecture, database design and turnkey builds.' },
];

const socials = [
  { Icon: LinkedInIcon, href: 'https://www.linkedin.com/in/kisandu-wethmal-9ba67633b/', label: 'LinkedIn' },
  { Icon: GithubIcon, href: 'https://github.com/Wethmal', label: 'GitHub' },
  { Icon: InstagramIcon, href: 'https://www.instagram.com/_kishu_x_?igsh=eWV4cWE2eTdqNWFr&utm_source=qr', label: 'Instagram' },
  { Icon: FacebookIcon, href: 'https://www.facebook.com/share/1DzbCzXVqy/?mibextid=wwXIfr', label: 'Facebook' },
];

/* ---------------- building blocks ---------------- */

// Scroll-scrubbed video: frames drawn to a canvas, frame index follows story scroll progress.
function VideoStage({ progress }) {
  const canvasRef = useRef(null);
  const frames = useRef([]);
  const current = useRef(-1);

  const draw = (i) => {
    const img = frames.current[i];
    if (!img?.complete || !img.naturalWidth || current.current === i) return;
    current.current = i;
    canvasRef.current.getContext('2d').drawImage(img, 0, 0, 720, 1280);
  };

  useEffect(() => {
    frames.current = Array.from({ length: FRAME_COUNT }, (_, i) => {
      const img = new Image();
      img.src = `/frames/${String(i).padStart(3, '0')}.webp`;
      if (i === 0) img.onload = () => draw(0);
      return img;
    });
  }, []);

  useMotionValueEvent(progress, 'change', (p) => {
    const i = Math.min(FRAME_COUNT - 1, Math.round(p * (FRAME_COUNT - 1)));
    requestAnimationFrame(() => draw(i));
  });

  const scale = useTransform(progress, [0, 0.06], [1.18, 1]);

  return (
    <div className="fixed inset-0 z-0 flex items-center justify-center pointer-events-none">
      <div className="absolute w-[60vh] h-[60vh] rounded-full bg-red-700/20 blur-[140px]" />
      <motion.div style={{ scale }} className="relative h-full max-lg:w-full video-mask">
        {/* contrast crushes the video's grey backdrop to true black; .video-mask feathers every edge to transparent */}
        <canvas ref={canvasRef} width={720} height={1280} className="h-full w-auto aspect-[9/16] max-lg:w-full max-lg:object-cover [filter:contrast(1.12)_brightness(0.92)]" />
        <div className="absolute inset-0 bg-black/60 lg:hidden" />
      </motion.div>
    </div>
  );
}

// 3D card: tilts toward the cursor; click opens a detail popup.
function Card3D({ front, detail }) {
  const [open, setOpen] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const lenis = useLenis();

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTilt({ x: ((e.clientX - r.left) / r.width - 0.5) * 18, y: -((e.clientY - r.top) / r.height - 0.5) * 18 });
  };
  const toggle = (v) => {
    setOpen(v);
    if (v) lenis?.stop(); else lenis?.start();
  };

  return (
    <Dialog open={open} onOpenChange={toggle}>
      <div className="[perspective:1200px]" onMouseMove={onMove} onMouseLeave={() => setTilt({ x: 0, y: 0 })}>
        <DialogTrigger asChild>
          <Card
            role="button"
            tabIndex={0}
            className="relative cursor-pointer rounded-3xl p-6 border-0 shadow-2xl shadow-black/60 transition-[transform,background-color] duration-300 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring hover:bg-red-950/50"
            style={{ transform: `rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)` }}
          >
            {front}
            <Maximize2 className="absolute top-5 right-5 w-4 h-4 text-white/30" />
          </Card>
        </DialogTrigger>
      </div>
      <DialogContent
        data-lenis-prevent
        className="w-[calc(100vw-2rem)] max-w-3xl max-h-[85dvh] overflow-y-auto block p-0 rounded-3xl sm:rounded-3xl border-white/10 bg-neutral-950/95 backdrop-blur-2xl shadow-2xl shadow-red-950/40 [&>button]:right-5 [&>button]:top-5 [&>button>svg]:size-5"
      >
        <Detail {...detail} />
      </DialogContent>
    </Dialog>
  );
}

// Popup detail layout shared by every card type.
function Detail({ kicker, title, subtitle, image, Icon, body, chips, stat }) {
  return (
    <div className="grid md:grid-cols-[2fr_3fr] gap-6 md:gap-8 items-center p-6 md:p-8">
      <div className="relative flex items-center justify-center">
        <div className="absolute w-2/3 aspect-square rounded-full bg-red-700/25 blur-[80px]" />
        {image
          ? <img src={image} alt={title} className="relative w-full rounded-2xl border border-white/10 shadow-xl shadow-red-950/50" />
          : <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-[2rem] bg-gradient-to-br from-red-600 to-red-950 flex items-center justify-center shadow-xl shadow-red-900/50">
              {stat ? <span className="text-4xl md:text-5xl font-black">{stat}</span> : Icon && <Icon className="w-16 h-16" />}
            </div>}
      </div>
      <div className="relative space-y-4">
        <p className="text-xs font-bold tracking-[0.35em] uppercase text-red-500">{kicker}</p>
        <DialogTitle className="text-2xl md:text-4xl font-black uppercase tracking-tighter leading-[0.95] pr-6">{title}</DialogTitle>
        {subtitle && <p className="text-base md:text-lg text-amber-400 font-semibold">{subtitle}</p>}
        <DialogDescription className="text-sm md:text-base text-white/70 leading-relaxed">{body}</DialogDescription>
        {chips && <Chips items={chips} />}
      </div>
    </div>
  );
}

const Reveal = ({ from = 0, children, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, x: from, y: 40, filter: 'blur(8px)' }}
    whileInView={{ opacity: 1, x: 0, y: 0, filter: 'blur(0px)' }}
    viewport={{ amount: 0.25 }}
    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
    className={className}
  >
    {children}
  </motion.div>
);

// Name letters rise out of a mask one by one.
const SplitName = ({ text, delay = 0, className = '' }) => (
  <h1 className={`huge-text font-black flex overflow-hidden pb-2 ${className}`} aria-label={text}>
    {text.split('').map((c, i) => (
      <motion.span
        key={i}
        aria-hidden
        initial={{ y: '110%', rotate: 8 }}
        animate={{ y: 0, rotate: 0 }}
        transition={{ duration: 1, delay: delay + i * 0.06, ease: [0.16, 1, 0.3, 1] }}
        className="inline-block"
      >
        {c}
      </motion.span>
    ))}
  </h1>
);

const ROLES = ['Software Engineer', 'Applied AI Developer', 'Full-Stack Builder', 'Mobile App Developer'];

function Hero({ progress }) {
  const [role, setRole] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setRole((r) => (r + 1) % ROLES.length), 2400);
    return () => clearInterval(t);
  }, []);

  // as you start scrolling the two halves of the name slide apart and fade
  const xL = useTransform(progress, [0, 0.08], [0, -220]);
  const xR = useTransform(progress, [0, 0.08], [0, 220]);
  const fade = useTransform(progress, [0, 0.07], [1, 0]);
  const fadeIn = (d) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay: d } });

  return (
    <section id="hero" className="relative min-h-[100svh] grid lg:grid-cols-[1fr_min(56.25vh,34vw)_1fr] max-lg:content-end items-end lg:items-center gap-y-3 px-6 lg:px-12 pt-28 pb-12 lg:py-24">
      <motion.div style={{ x: xL, opacity: fade }} className="lg:pr-8 flex flex-col lg:items-end lg:text-right gap-5">
        <motion.div {...fadeIn(0.2)}>
          <Badge variant="secondary" className="rounded-full gap-2 px-4 py-1.5 border-white/10 backdrop-blur">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75 animate-ping" /><span className="relative inline-flex h-2 w-2 rounded-full bg-green-400" /></span>
            Available for freelance work
          </Badge>
        </motion.div>
        <motion.p {...fadeIn(0.35)} className="text-white/50 text-sm tracking-[0.35em] uppercase">Hello, I'm</motion.p>
        <SplitName text="KISANDU" delay={0.3} className="lg:justify-end" />
        <div className="h-8 overflow-hidden text-lg md:text-2xl font-semibold">
          <AnimatePresence mode="wait">
            <motion.p
              key={role}
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -30, opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="text-red-500"
            >
              {ROLES[role]}
            </motion.p>
          </AnimatePresence>
        </div>
      </motion.div>

      <div className="max-lg:hidden" />

      <motion.div style={{ x: xR, opacity: fade }} className="lg:pl-8 flex flex-col gap-5">
        <SplitName text="WETHMAL" delay={0.6} />
        <motion.p {...fadeIn(1.1)} className="text-white/60 max-w-sm text-base md:text-lg">
          Building scalable ecosystems and intelligent digital products, from idea to production.
        </motion.p>
        <motion.div {...fadeIn(1.3)} className="flex flex-wrap gap-3">
          <Button asChild size="lg" className="rounded-full shadow-lg shadow-red-900/50"><a href="#projects">View my work <ArrowUpRight /></a></Button>
          <Button asChild size="lg" variant="secondary" className="rounded-full backdrop-blur"><a href="#contact">Let's talk</a></Button>
        </motion.div>
        <motion.div {...fadeIn(1.6)} className="flex items-center gap-2 text-xs tracking-[0.3em] uppercase text-white/40">
          <ArrowDown className="w-4 h-4 animate-bounce text-red-500" /> Scroll to explore
        </motion.div>
      </motion.div>
    </section>
  );
}

// Three-column chapter: left content | video gap | right content.
const Chapter = ({ id, left, right }) => (
  <section id={id} className="relative lg:min-h-screen grid lg:grid-cols-[1fr_min(56.25vh,34vw)_1fr] items-center gap-y-5 px-5 sm:px-6 lg:px-12 py-16 lg:py-24">
    <Reveal from={-80} className="lg:pr-8 space-y-5">{left}</Reveal>
    <div className="max-lg:hidden" />
    <Reveal from={80} className="lg:pl-8 space-y-5">{right}</Reveal>
  </section>
);

const Title = ({ kicker, children }) => (
  <div className="mb-2">
    <p className="text-xs font-bold tracking-[0.35em] uppercase text-red-500 mb-3">{kicker}</p>
    <h2 className="text-4xl sm:text-5xl xl:text-7xl font-black uppercase tracking-tighter leading-[0.9]">{children}</h2>
  </div>
);

const Chips = ({ items }) => (
  <div className="flex flex-wrap gap-2">
    {items.map((s) => <Badge key={s} variant="secondary" className="rounded-full px-3 py-1">{s}</Badge>)}
  </div>
);

const SkillCard = ({ s }) => (
  <Card3D
    front={<div className="flex items-center gap-4"><s.icon className="w-9 h-9 text-red-500" /><div><h3 className="text-xl font-bold">{s.category}</h3><p className="text-white/50 text-sm">{s.items.length} technologies · click to open</p></div></div>}
    detail={{ kicker: 'Skills', title: s.category, Icon: s.icon, body: `The ${s.category.toLowerCase()} I use to design, build and ship production software.`, chips: s.items }}
  />
);

const ExpCard = ({ e }) => (
  <Card3D
    front={<><Briefcase className="w-6 h-6 text-red-500 mb-3" /><p className="text-xs tracking-[0.2em] text-amber-400 font-bold">{e.years}</p><h3 className="text-xl font-bold mt-1">{e.role}</h3><p className="text-white/60">{e.company}</p></>}
    detail={{ kicker: e.years, title: e.role, subtitle: e.company, Icon: Briefcase, body: e.desc }}
  />
);

const ProjectCard = ({ p }) => (
  <Card3D
    front={<><img src={p.img} alt={p.name} loading="lazy" className="w-full h-36 object-cover object-top rounded-2xl mb-4" /><h3 className="text-xl font-bold">{p.name}</h3><p className="text-white/50 text-sm">{p.desc}</p></>}
    detail={{ kicker: 'Project', title: p.name, image: p.img, body: p.desc, chips: p.stack.split(' · ') }}
  />
);

const EduCard = ({ e }) => (
  <Card3D
    front={<><GraduationCap className="w-6 h-6 text-red-500 mb-3" /><p className="text-xs tracking-[0.2em] text-amber-400 font-bold">{e.period}</p><h3 className="text-lg font-bold mt-1 leading-snug">{e.degree}</h3></>}
    detail={{ kicker: e.period, title: e.degree, subtitle: e.school, stat: e.gpa, body: `GPA ${e.gpa} / 4.00.` }}
  />
);

const ServiceCard = ({ s }) => (
  <Card3D
    front={<div className="flex items-center gap-4"><s.icon className="w-7 h-7 text-red-500" /><h3 className="text-lg font-bold">{s.title}</h3></div>}
    detail={{ kicker: 'Service', title: s.title, Icon: s.icon, body: s.desc }}
  />
);

// Signature written on scroll: glyph outlines draw in, then ink fills, then a flourish underline.
function Signature() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 60%', 'end end'] }); // starts writing as soon as the section rises into view
  const dash = useTransform(scrollYProgress, [0, 0.5], [1600, 0]);
  const fill = useTransform(scrollYProgress, [0.4, 0.65], [0, 1]);
  const line = useTransform(scrollYProgress, [0.55, 0.8], [0, 1]);
  const caption = useTransform(scrollYProgress, [0.7, 0.9], [0, 1]);
  return (
    <section ref={ref} className="relative z-20 h-[200vh] bg-black">
      <div className="absolute inset-x-0 bottom-full h-[40vh] bg-gradient-to-b from-transparent to-black pointer-events-none" />
      <div className="sticky top-0 h-screen flex flex-col items-center justify-center overflow-hidden">
        <div className="absolute w-[50vw] h-[30vh] rounded-full bg-red-700/20 blur-[120px]" />
        <svg viewBox="0 0 1200 360" className="relative w-[92vw] max-w-6xl" aria-label="Kisandu Wethmal signature">
          <motion.text
            x="50%" y="58%" textAnchor="middle"
            className="font-signature" fontSize="150" textLength="1080" lengthAdjust="spacingAndGlyphs"
            stroke="#fff" strokeWidth="1.6" strokeDasharray="1600"
            style={{ strokeDashoffset: dash, fill: '#fff', fillOpacity: fill }}
          >
            Kisandu Wethmal
          </motion.text>
          <motion.path
            d="M180 290 C 420 250, 760 330, 1040 268 S 1120 250, 1080 300"
            fill="none" stroke="#dc2626" strokeWidth="4" strokeLinecap="round"
            style={{ pathLength: line }}
          />
        </svg>
        <motion.p style={{ opacity: caption }} className="relative mt-6 px-6 text-center text-[10px] sm:text-xs font-bold tracking-[0.3em] sm:tracking-[0.4em] uppercase text-white/50">
          Thanks for scrolling — let's build something
        </motion.p>
      </div>
    </section>
  );
}

/* ---------------- page ---------------- */
function App() {
  useVisitorNotification();
  const storyRef = useRef(null);
  const [isMobile] = useState(() => window.matchMedia('(max-width: 1023px)').matches);
  const { scrollYProgress } = useScroll({ target: storyRef, offset: ['start start', 'end end'] });

  useEffect(() => {
    const noMenu = (e) => e.preventDefault();
    const noDevtools = (e) => {
      if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J')) || (e.ctrlKey && e.key === 'U')) e.preventDefault();
    };
    document.addEventListener('contextmenu', noMenu);
    document.addEventListener('keydown', noDevtools);
    return () => {
      document.removeEventListener('contextmenu', noMenu);
      document.removeEventListener('keydown', noDevtools);
    };
  }, []);

  const half = (arr) => [arr.slice(0, Math.ceil(arr.length / 2)), arr.slice(Math.ceil(arr.length / 2))];
  const [skL, skR] = half(skills);
  const [prL, prR] = half(projects);
  const [edL, edR] = half(education);
  const [svL, svR] = half(services);

  return (
    <ReactLenis root options={{ lerp: 0.08, smoothWheel: true }}>
      <div className="relative bg-black text-white overflow-x-clip">
        {!isMobile && <Suspense fallback={null}><Scene3D progress={scrollYProgress} /></Suspense>}
        <VideoStage progress={scrollYProgress} />

        <header className="fixed top-0 inset-x-0 z-40 flex items-center justify-between px-6 lg:px-12 py-5 bg-gradient-to-b from-black/80 to-transparent">
          <a href="#hero" className="font-black tracking-tighter text-xl">KW.</a>
          <nav className="hidden md:flex gap-8 text-xs font-bold tracking-[0.25em] uppercase">
            {['about', 'skills', 'experience', 'projects', 'education', 'contact'].map((s) => <a key={s} href={`#${s}`} className="hover:text-red-500">{s}</a>)}
          </nav>
          <Button asChild size="sm" className="rounded-full"><a href="/kisandu-wethmal.pdf" download><Download /> CV</a></Button>
        </header>

        <motion.div style={{ scaleX: scrollYProgress }} className="fixed top-0 left-0 right-0 h-[2px] bg-red-600 origin-left z-50" />

        <main ref={storyRef} className="relative z-10">
          <Hero progress={scrollYProgress} />

          <Chapter
            id="about"
            left={<>
              <Title kicker="01 — About">Who<br /><span className="text-white/30">I am.</span></Title>
              <p className="text-xl sm:text-2xl xl:text-3xl font-medium leading-snug">I'm a <span className="text-red-500">Software Engineer & Applied AI Developer</span>, focused on highly scalable systems and intelligent products.</p>
            </>}
            right={<>
              <div className="grid grid-cols-2 gap-6">
                {[['3+', 'Years exp'], ['20+', 'Projects'], ['10+', 'Technologies'], ['3.82', 'Current GPA']].map(([n, t]) => (
                  <div key={t}><p className="text-5xl font-black tracking-tighter">{n}</p><p className="text-xs uppercase tracking-[0.2em] text-white/40 mt-1">{t}</p></div>
                ))}
              </div>
              <p className="text-white/60 leading-relaxed">I integrate Machine Learning models into robust, real-world applications and turn complex problems into elegant, minimal software.</p>
              <Chips items={['Software Engineering', 'AI Integration', 'Full-Stack', 'Problem Solving']} />
            </>}
          />

          <Chapter
            id="skills"
            left={<><Title kicker="02 — Skills">Tech<br /><span className="text-white/30">Stack.</span></Title>{skL.map((s) => <SkillCard key={s.category} s={s} />)}</>}
            right={skR.map((s) => <SkillCard key={s.category} s={s} />)}
          />

          <Chapter
            id="experience"
            left={<><Title kicker="03 — Experience">Work<br /><span className="text-white/30">History.</span></Title><ExpCard e={experiences[0]} /></>}
            right={experiences.slice(1).map((e) => <ExpCard key={e.role} e={e} />)}
          />

          <Chapter
            id="projects"
            left={<><Title kicker="04 — Projects">Selected<br /><span className="text-white/30">Works.</span></Title>{prL.map((p) => <ProjectCard key={p.name} p={p} />)}</>}
            right={prR.map((p) => <ProjectCard key={p.name} p={p} />)}
          />

          <Chapter
            id="education"
            left={<><Title kicker="05 — Education">Academic<br /><span className="text-white/30">Journey.</span></Title>{edL.map((e) => <EduCard key={e.degree} e={e} />)}</>}
            right={edR.map((e) => <EduCard key={e.degree} e={e} />)}
          />

          <Chapter
            id="services"
            left={<><Title kicker="06 — Services">What<br /><span className="text-white/30">I build.</span></Title>{svL.map((s) => <ServiceCard key={s.title} s={s} />)}</>}
            right={svR.map((s) => <ServiceCard key={s.title} s={s} />)}
          />
        </main>

        <Signature />

        <div className="relative z-20 bg-black">
          <ContactForm />
          <footer className="py-12 flex flex-col items-center gap-6 border-t border-white/10">
            <div className="flex gap-4">
              {socials.map(({ Icon, href, label }) => (
                <Button key={label} asChild variant="secondary" size="icon" className="rounded-full hover:bg-primary"><a href={href} target="_blank" rel="noreferrer" aria-label={label}><Icon size={18} /></a></Button>
              ))}
              <Button asChild size="icon" className="rounded-full bg-[#25D366] hover:bg-[#1ebe5a]"><a href="https://api.whatsapp.com/send?phone=94769930678" target="_blank" rel="noreferrer" aria-label="WhatsApp"><Phone /></a></Button>
            </div>
            <p className="text-xs tracking-widest font-bold text-white/40 uppercase">© {new Date().getFullYear()} Kisandu Wethmal. All rights reserved.</p>
          </footer>
        </div>

        <Chatbot />
      </div>
    </ReactLenis>
  );
}

export default App;
