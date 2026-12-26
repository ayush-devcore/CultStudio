import { lazy, Suspense, useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Code2,
  Menu,
  Palette,
  Send,
  Sparkles,
  TrendingUp,
  Workflow,
  X,
} from 'lucide-react';
import { Analytics } from '@vercel/analytics/react';
import { CONTACT_EMAIL, GOOGLE_CLIENT_ID } from './config';
import MotionProvider from './components/motion/MotionProvider';
import AgenticWorkflow from './components/motion/AgenticWorkflow';
import ProjectArtwork from './components/motion/ProjectArtwork';
import ProjectCarousel from './components/motion/ProjectCarousel';
import CaseStudyBook from './components/motion/CaseStudyBook';
import StudioBloom from './components/motion/StudioBloom';
import 'lenis/dist/lenis.css';
import './components/motion/motion.css';

const OrbitalScene = lazy(() => import('./components/OrbitalScene'));

const pageContent: Record<string, { title: string; description: string; intro: string; points: string[]; label: string }> = {
  '/contact': { title: 'Let’s make something matter.', description: 'Contact CultStudio about your website, software, automation, growth or creative project.', intro: 'Tell us what you’re trying to make, improve or untangle. A rough idea is enough to start a useful conversation.', points: ['Share your name and the best email to reach you.', 'Choose the kind of help you are looking for.', 'Add a little context about the goal or challenge.', 'Your details are used to respond to your enquiry. See our privacy notice.'], label: 'PROJECT ENQUIRY' },
  '/services': { title: 'Services with a point of view.', description: 'Explore CultStudio services across web development, AI and automation, digital growth and creative branding.', intro: 'The right solution starts with the real problem. Explore the ways we can help shape, build and improve your digital presence.', points: ['Web development — websites, web applications and custom software.', 'AI & automation — useful workflows, integrations and AI-assisted tools.', 'Digital growth — SEO foundations, conversion improvements and campaign support.', 'Creative & branding — visual identity, graphic design and digital experiences.'], label: 'WHAT WE DO' },
  '/services/web-development': { title: 'Websites built to do more.', description: 'CultStudio web development for responsive websites, web applications, e-commerce and custom software.', intro: 'A useful website makes the next step clear. We plan and build digital experiences around your audience, content and business needs.', points: ['Responsive marketing and portfolio websites.', 'Web applications and focused product interfaces.', 'E-commerce experiences and storefront improvements.', 'Custom software and practical integrations, scoped to the project.'], label: 'WEB DEVELOPMENT' },
  '/services/ai-automation': { title: 'Make repetitive work flow.', description: 'Practical AI and workflow automation planned around real business processes.', intro: 'Automation is most useful when it solves a specific bottleneck. We map the work first, then identify where integrations or AI assistance can help.', points: ['Workflow mapping and opportunity review.', 'Lead capture, routing and notification flows.', 'AI-assisted tools with clear human review points.', 'Integrations between existing business systems where supported.'], label: 'AI & AUTOMATION' },
  '/services/digital-growth': { title: 'Build clearer paths to growth.', description: 'Digital growth support including SEO foundations, conversion improvements and content direction.', intro: 'Growth work begins with a clearer experience and sound foundations. We help make your digital presence easier to understand, find and act on.', points: ['Technical and on-page SEO foundations.', 'Content structure and landing page improvements.', 'Conversion path reviews and practical recommendations.', 'Campaign and measurement planning aligned to your goals.'], label: 'DIGITAL GROWTH' },
  '/services/creative-branding': { title: 'Give good ideas a visual voice.', description: 'Creative and branding services for visual identity, graphic design and digital experiences.', intro: 'A coherent visual system helps people recognise and understand your work. We shape a distinctive direction and carry it across the touchpoints that matter.', points: ['Visual identity direction and practical brand assets.', 'Typography, colour and layout systems.', 'Digital interface and campaign creative.', 'Graphics for web and social channels.'], label: 'CREATIVE & BRANDING' },
  '/work': { title: 'Concepts made to think with.', description: 'Explore CultStudio concept explorations in web design, automation and visual identity.', intro: 'These independent explorations show how we approach different kinds of digital challenges. They are concepts, not commissioned client results.', points: ['KINFORM — fitness website concept focused on class discovery.', 'FLOWSTATE — enquiry routing and workflow automation concept.', 'FORME — visual identity study for a distinctive digital presence.'], label: 'SELECTED WORK' },
  '/work/kinform': { title: 'KINFORM — move with purpose.', description: 'A CultStudio fitness business website concept exploration.', intro: 'KINFORM explores a clearer online home for a fitness business, with class discovery and coaching information at the centre.', points: ['Challenge: make classes, coaching and next steps easy to find.', 'Direction: energetic warm colour, confident type and clear information hierarchy.', 'Approach: prioritise class discovery, coaching details and a concise enquiry path.', 'Status: independent website concept; no client outcome is claimed.'], label: 'WEBSITE CONCEPT · 01' },
  '/work/flowstate': { title: 'FLOWSTATE — make the next step flow.', description: 'A CultStudio lead and workflow automation concept exploration.', intro: 'FLOWSTATE demonstrates a simple way an enquiry might move from capture to organisation and human follow-up.', points: ['Challenge: reduce manual sorting of incoming enquiries.', 'Direction: visualise each step so the flow is understandable.', 'Approach: capture, organise, then notify the right person.', 'Status: illustrative automation concept; no live system or result is claimed.'], label: 'AUTOMATION CONCEPT · 02' },
  '/work/forme': { title: 'FORME — form follows feeling.', description: 'A CultStudio creative identity concept exploration.', intro: 'FORME explores how a flexible typographic and colour system can create a recognisable digital voice.', points: ['Challenge: create a consistent identity across touchpoints.', 'Direction: expressive typography paired with a considered palette.', 'Approach: carry the identity across web and social applications.', 'Status: visual identity concept; not a commissioned client identity.'], label: 'BRAND CONCEPT · 03' },
  '/studio': { title: 'A small studio for big ideas.', description: 'Learn about CultStudio’s philosophy and approach to creative technology.', intro: 'CultStudio brings design, engineering, automation and creative thinking into one collaborative studio. We care about ideas that look considered and work in real life.', points: ['Start with the people using the experience.', 'Make scope, trade-offs and next steps clear.', 'Bring design and implementation into the same conversation.', 'Treat the details as part of the whole experience.'], label: 'ABOUT CULTSTUDIO' },
};

const serviceRoutes = [
  '/services/web-development/',
  '/services/ai-automation/',
  '/services/digital-growth/',
  '/services/creative-branding/',
];

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: { client_id: string; callback: (response: { credential: string }) => void; auto_select?: boolean; use_fedcm_for_button?: boolean }) => void;
          renderButton: (element: HTMLElement, options: { theme: string; size: string; text: string; shape: string; width: number }) => void;
        };
      };
    };
  }
}

function GoogleSignInButton({ onCredential, disabled }: { onCredential: (credential: string) => void; disabled: boolean }) {
  const buttonRef = useRef<HTMLDivElement>(null);
  const [loadError, setLoadError] = useState(false);
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !buttonRef.current) return;
    let active = true;
    const render = () => {
      if (!active || !buttonRef.current || !window.google) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: ({ credential }) => { if (active) onCredential(credential); },
        auto_select: false,
        use_fedcm_for_button: true,
      });
      window.google.accounts.id.renderButton(buttonRef.current, { theme: 'outline', size: 'large', text: 'signin_with', shape: 'rectangular', width: Math.min(320, buttonRef.current.clientWidth || 320) });
    };
    const fail = () => setLoadError(true);
    let script = document.querySelector<HTMLScriptElement>('script[data-google-identity]');
    if (!script) {
      script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.dataset.googleIdentity = 'true';
      document.head.append(script);
    }
    if (window.google) render();
    else {
      script.addEventListener('load', render, { once: true });
      script.addEventListener('error', fail, { once: true });
    }
    return () => { active = false; script?.removeEventListener('load', render); script?.removeEventListener('error', fail); };
  }, [onCredential]);

  if (!GOOGLE_CLIENT_ID) return <p className="google-signin__setup">Google sign-in is not configured yet. Please try again later.</p>;
  return <div className={`google-signin${disabled ? ' google-signin--disabled' : ''}`} aria-label="Sign in with Google">
    <div ref={buttonRef} />
    {disabled && <span className="google-signin__cover" aria-hidden="true" />}
    {loadError && <p className="google-signin__setup" role="alert">Google sign-in could not load. Check your connection and try again.</p>}
  </div>;
}

function ContactForm({ onSubmit, onGoogleCredential, verifiedEmail, verifying, submitting, sent, error, id = 'contact-form' }: { onSubmit: (event: FormEvent<HTMLFormElement>) => void; onGoogleCredential: (credential: string) => void; verifiedEmail: string; verifying: boolean; submitting: boolean; sent: boolean; error: string; id?: string }) {
  return <form id={id} className="contact-form" onSubmit={onSubmit} aria-busy={submitting}>
    <div className="form-heading"><span>PROJECT ENQUIRY</span><span>GOOGLE VERIFIED</span></div>
    <label className="form-honeypot" aria-hidden="true">Leave this field empty<input name="_gotcha" type="text" tabIndex={-1} autoComplete="off" /></label>
    <div className="form-row"><label>Your name<input required name="name" autoComplete="name" placeholder="Name" /></label><label>Verified Gmail<input required name="email" type="email" autoComplete="email" value={verifiedEmail} readOnly placeholder="Sign in with Google first" /></label></div>
    <div className="google-signin-step"><span className="google-signin-step__label">Verify your Gmail account</span><GoogleSignInButton onCredential={onGoogleCredential} disabled={verifying || submitting} /><p aria-live="polite" className="google-signin-step__status">{verifying ? 'Checking your Google account…' : verifiedEmail ? `Verified as ${verifiedEmail}` : 'Your project details are only sent after Google confirms your account.'}</p></div>
    <label>Business name <span className="optional-label">OPTIONAL</span><input name="company" autoComplete="organization" placeholder="Your business" /></label>
    <label>What do you need help with?<select name="service" defaultValue=""><option value="" disabled>Choose a service</option><option>Website or software</option><option>AI or automation</option><option>Digital marketing</option><option>Branding or creative</option><option>Not sure yet</option></select></label>
    <label>Estimated budget<select name="budget" defaultValue=""><option value="" disabled>Select a range (optional)</option><option>Under ₹10,000</option><option>₹10,000–₹25,000</option><option>₹25,000–₹50,000</option><option>₹50,000+</option><option>Need guidance</option></select></label>
    <label>Tell us about the project<textarea required name="details" rows={4} placeholder="A little context, your goals and what success looks like…" /></label>
    <label className="consent-label"><input required type="checkbox" name="consent" /> I agree that CultStudio may use these details to respond. Google verifies my sign-in and Formspree processes the enquiry. <a href="/privacy.html">Privacy notice</a>.</label>
    <button className="button button-primary form-submit" type="submit" disabled={submitting || verifying || !verifiedEmail}>{submitting ? 'Sending…' : sent ? 'Send another enquiry' : 'Send project brief'} <ArrowUpRight size={17}/></button>
    {error && <p className="form-message form-message--error" role="alert">{error}</p>}{sent && <p className="form-message" role="status" aria-live="polite">Your enquiry was submitted successfully. We’ll be in touch.</p>}
    <p className="form-privacy">Sign-in is verified by Google. Your enquiry is sent to Formspree and may be stored in its dashboard. See our <a href="/privacy.html">privacy notice</a>.</p>
  </form>;
}

type ContactFormProps = { onSubmit: (event: FormEvent<HTMLFormElement>) => void; onGoogleCredential: (credential: string) => void; verifiedEmail: string; verifying: boolean; submitting: boolean; sent: boolean; error: string };

function PrivacyNotice() {
  return <main id="main-content" className="route-page route-page--privacy">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span>Privacy notice</span></nav>
    <article className="privacy-policy">
      <h1>Privacy notice</h1>
      <p>CultStudio uses Google Identity Services to confirm that a person signing in controls an existing Gmail account before the website accepts a project enquiry. Google provides the verified account email and sign-in response; the website does not ask for or store a Google password.</p>
      <h2>Information collected</h2>
      <p>After Google verifies your Gmail account, the form sends your verified email address, name, optional business name, selected service, optional budget, project description and consent response to Formspree so CultStudio can respond. Please do not include passwords, payment details or other sensitive information.</p>
      <h2>How the information is used</h2>
      <p>CultStudio uses the enquiry to respond about your project. Formspree processes the submission and stores it in the connected form account. Email notifications depend on that form’s settings. Submission retention depends on the Formspree plan and account settings.</p>
      <h2>Third-party processing</h2>
      <p>Google Identity Services and Formspree are external service providers. Their privacy notices explain how they handle information, including international processing and retention: <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Google Privacy Policy</a> and <a href="https://formspree.io/legal/privacy-policy/" target="_blank" rel="noreferrer">Formspree Privacy Policy</a>.</p>
      <h2>Questions or deletion requests</h2>
      <p>Use the project enquiry form to contact CultStudio about information submitted through this website. Requests relating to data held by Formspree may also need to be made under its privacy policy.</p>
      <p><a href="/">Return to the website</a></p>
    </article>
  </main>;
}

function ContentPage({ path, formProps }: { path: string; formProps: ContactFormProps }) {
  if (path === '/privacy.html') return <PrivacyNotice />;
  const page = pageContent[path];
  if (!page) return <main id="main-content" className="route-page route-404"><p className="eyebrow">404 · PAGE NOT FOUND</p><h1>That page wandered off.</h1><p>Try the main pages or head back to the homepage.</p><a className="button button-primary" href="/">Back to CultStudio <ArrowRight size={16}/></a></main>;
  return <main id="main-content" className={`route-page${path === '/contact' ? ' route-page--contact' : ''}`}>
    <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span>{page.label}</span></nav>
    <section className="route-hero">
      <div className={`route-hero__art${path === '/studio' ? ' route-hero__art--studio' : ''}`} aria-hidden="true">{path === '/studio' ? <StudioBloom/> : <><span>{path.includes('/work') ? '✳' : '↗'}</span><i/><b/></>}</div>
      <div className="route-hero__copy"><SectionLabel>{page.label}</SectionLabel><h1>{page.title}</h1><p>{page.intro}</p>{path !== '/contact' && <a className="button button-primary" data-ripple href="/contact/">Talk about a project <ArrowUpRight size={17}/></a>}</div>
    </section>
    {path === '/services/ai-automation' && <section className="route-details"><SectionLabel>A WORKFLOW, MADE VISIBLE</SectionLabel><AgenticWorkflow /></section>}
    {path === '/work' && <ProjectGallery />}
    {path === '/contact' ? <section className="contact-section route-contact-section"><div className="contact-layout"><div className="contact-copy"><SectionLabel>LET’S START WITH THE IDEA</SectionLabel><h2>Tell us<br/><em>what’s next.</em></h2><p>Share the goal, challenge, or early thought. We’ll respond using the contact details you provide.</p><p><a href="mailto:cultstudio16@gmail.com">cultstudio16@gmail.com</a></p></div><ContactForm {...formProps} id="contact-page-form" /></div></section> : <section className="route-details"><SectionLabel>THE DETAILS</SectionLabel><div className="route-detail-grid">{page.points.map((point, index) => <article className={path === '/services' ? 'route-detail-card--linked' : undefined} key={point}><span>{String(index + 1).padStart(2, '0')}</span><p>{point}</p>{path === '/services' && serviceRoutes[index] && <a className="route-detail-link" href={serviceRoutes[index]} aria-label={`Explore ${point.split(' — ')[0]}`} />}</article>)}</div></section>}
    {path.startsWith('/work/') && <CaseStudyVisual path={path} />}
    <section className="route-cta"><p>Have a question or an idea taking shape?</p><a data-ripple href="/contact/">Let’s talk <ArrowUpRight size={17}/></a></section>
  </main>;
}

function ProjectGallery() {
  return <section className="route-details work-gallery"><SectionLabel>THREE WAYS INTO A PROBLEM</SectionLabel><ProjectCarousel projects={projects}/></section>;
}


function CaseStudyVisual({ path }: { path: string }) {
  const project = projects.find((item) => path.endsWith(item.name.toLowerCase()));
  if (!project) return null;
  return <CaseStudyBook project={project}/>;
}

const services = [
  {
    number: '01',
    icon: Code2,
    title: 'Web & software',
    description: 'Fast, responsive digital experiences that make your business easier to discover, trust and choose.',
    tags: ['Websites', 'Web apps', 'UI / UX'],
  },
  {
    number: '02',
    icon: Workflow,
    title: 'AI & automation',
    description: 'Practical workflows that reduce repetitive work, connect your tools and help your team move faster.',
    tags: ['Workflow design', 'AI integrations', 'Systems'],
  },
  {
    number: '03',
    icon: TrendingUp,
    title: 'Digital growth',
    description: 'Clear content, strong foundations and measurable campaigns built around your business goals.',
    tags: ['SEO foundations', 'Social media', 'Campaigns'],
  },
  {
    number: '04',
    icon: Palette,
    title: 'Creative studio',
    description: 'A consistent visual identity and thoughtful creative that gives your brand a recognisable point of view.',
    tags: ['Brand identity', 'Creative assets', 'Content'],
  },
];

const projects = [
  {
    index: '01',
    name: 'KINFORM',
    kind: 'WEBSITE CONCEPT',
    title: 'A clearer digital home for a fitness brand.',
    description: 'A concept for a fitness business focused on clearer class discovery and enquiries.',
    approach: 'Prioritise class discovery, coaching details and a concise enquiry path.',
    style: 'fitness',
    label: 'WEB DESIGN / DEVELOPMENT',
  },
  {
    index: '02',
    name: 'FLOWSTATE',
    kind: 'AUTOMATION CONCEPT',
    title: 'Less admin. A more useful workflow.',
    description: 'A demonstration concept for capturing, organising and routing incoming enquiries.',
    approach: 'Map a lightweight lead flow from capture through sorting to human follow-up.',
    style: 'workflow',
    label: 'AI / WORKFLOW DESIGN',
  },
  {
    index: '03',
    name: 'FORME',
    kind: 'BRAND CONCEPT',
    title: 'One visual language, across every touchpoint.',
    description: 'A sample identity concept for a distinctive, consistent digital presence.',
    approach: 'Carry a flexible typographic and colour system across web and social touchpoints.',
    style: 'creative',
    label: 'BRANDING / CREATIVE',
  },
];

const steps = [
  { no: '01', title: 'Discover', text: 'We learn about the business, the audience and the problem that actually needs solving.' },
  { no: '02', title: 'Define', text: 'We agree on scope, deliverables, milestones and what a successful outcome looks like.' },
  { no: '03', title: 'Design', text: 'We shape the visual direction and user experience around your audience and goals.' },
  { no: '04', title: 'Build', text: 'We implement, integrate and test the solution across the devices people use.' },
  { no: '05', title: 'Deliver', text: 'We launch, hand over clearly and provide the support agreed for the project.' },
];

function BrandMark({ small = false }: { small?: boolean }) {
  return <img className={`brand-mark${small ? ' brand-mark--small' : ''}`} src="/assets/cultstudio-logo-64.webp" srcSet="/assets/cultstudio-logo-64.webp 64w, /assets/cultstudio-logo-128.webp 128w" sizes={small ? '40px' : '58px'} width={small ? 40 : 58} height={small ? 40 : 58} alt="" aria-hidden="true" />;
}

function SectionLabel({ children }: { children: ReactNode }) {
  return <div className="section-label"><span className="section-label__dot" />{children}</div>;
}

function App({ pagePath = '/' }: { pagePath?: string }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerifyingGoogle, setIsVerifyingGoogle] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState('');
  const [googleCredential, setGoogleCredential] = useState('');
  const [sceneEnabled, setSceneEnabled] = useState(false);

  useEffect(() => {
    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (handle: number) => void;
    };
    if (idleWindow.requestIdleCallback) {
      const handle = idleWindow.requestIdleCallback(() => setSceneEnabled(true), { timeout: 1000 });
      return () => idleWindow.cancelIdleCallback?.(handle);
    }
    const handle = window.setTimeout(() => setSceneEnabled(true), 500);
    return () => window.clearTimeout(handle);
  }, []);

  const closeMenu = () => setMobileOpen(false);

  const handleGoogleCredential = useCallback(async (credential: string) => {
    setError('');
    setGoogleCredential('');
    setVerifiedEmail('');
    setIsVerifyingGoogle(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ action: 'verify', credential }),
      });
      const result = await response.json() as { email?: string; error?: string };
      if (!response.ok || !result.email) {
        setGoogleCredential('');
        setVerifiedEmail('');
        setError(result.error || 'Google could not verify this account. Please try again.');
        return;
      }
      setGoogleCredential(credential);
      setVerifiedEmail(result.email);
    } catch {
      setError('We could not verify your Google account. Check your connection and try again.');
    } finally {
      setIsVerifyingGoogle(false);
    }
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSent(false);

    if (!googleCredential || !verifiedEmail) {
      setError('Sign in with Google to verify your Gmail before sending the enquiry.');
      return;
    }

    const formElement = event.currentTarget;
    const formData = new FormData(formElement);
    const submission = Object.fromEntries(Array.from(formData.entries()).map(([key, value]) => [key, String(value)]));
    submission.email = verifiedEmail;

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ action: 'submit', credential: googleCredential, submission }),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({})) as { error?: string };
        setError(result.error || 'We could not send this enquiry. Please try again shortly.');
        return;
      }

      formElement.reset();
      setGoogleCredential('');
      setVerifiedEmail('');
      setSent(true);
    } catch {
      setError('We could not reach the enquiry service. Check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <div className="site-shell">
      <div className="topline"><span>DESIGN · ENGINEERING · AUTOMATION</span><span>INDIA · GLOBAL</span></div>
      <header className="site-header">
        <a href="/" className="brand-lockup" onClick={closeMenu}>
          <BrandMark />
          <span className="brand-wordmark">CULT<span>STUDIO</span><small>DIGITAL · TECH · CREATIVE</small></span>
        </a>
        <button className="mobile-menu-button" aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMobileOpen(!mobileOpen)} aria-expanded={mobileOpen} aria-controls="primary-navigation">
          {mobileOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav id="primary-navigation" className={`main-nav${mobileOpen ? ' main-nav--open' : ''}`} aria-label="Main navigation">
          <a href="/work/" onClick={closeMenu}>Work</a>
          <a href="/services/" onClick={closeMenu}>Services</a>
          <a href="/studio/" onClick={closeMenu}>Studio</a>
          <a href="/#process" onClick={closeMenu}>Process</a>
          <a href="/#faq" onClick={closeMenu}>FAQ</a>
          <a className="nav-cta" data-ripple href="/contact/" onClick={closeMenu}>Start a project <ArrowUpRight size={15} /></a>
        </nav>
        <span className="scroll-progress" aria-hidden="true"><span className="scroll-progress__bar" /></span>
      </header>
      <MotionProvider routeKey={pagePath} />

      {pagePath !== '/' ? <ContentPage path={pagePath} formProps={{ onSubmit: handleSubmit, onGoogleCredential: handleGoogleCredential, verifiedEmail, verifying: isVerifyingGoogle, submitting: isSubmitting, sent, error }} /> : <main id="main-content">
        <section className="hero section-wrap" id="home">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-pulse" />INDEPENDENT CREATIVE TECHNOLOGY STUDIO</div>
            <h1 className="hero-brand-title"><span className="hero-brand-title__cult">WE MAKE</span><span className="hero-brand-title__studios">DIGITAL</span><span className="hero-brand-title__matter">MATTER.</span></h1>
            <p className="hero-manifesto">GOOD IDEAS. <em>BIG ENERGY.</em></p>
            <p className="hero-description">We shape clear, useful digital experiences across web, AI and creative — from first thought to final detail.</p>
            <div className="hero-actions">
              <a className="button button-primary" data-ripple href="#contact">Start a project <ArrowUpRight size={17} /></a>
              <a className="text-link" href="#work">Explore our work <ArrowDownRight size={16} /></a>
            </div>
            <div className="hero-footnote"><span className="tiny-star">✳</span> THOUGHTFUL BY DESIGN. BUILT TO WORK.</div>
          </div>

          <div className="hero-art" aria-hidden="true"><div className="hero-art__glow"/><div className="hero-shape hero-shape--circle"/><div className="hero-shape hero-shape--square"/><div className="hero-shape hero-shape--spark">✳</div>{sceneEnabled ? <Suspense fallback={<div className="hero-scene hero-scene--fallback"/>}><OrbitalScene /></Suspense> : <div className="hero-scene hero-scene--fallback"/>}<span className="scene-caption"><span/> FORM, IN MOTION</span></div>
          <div className="hero-bottomline"><span>WEB & SOFTWARE</span><span>AI & AUTOMATION</span><span>DESIGN & GROWTH</span></div>
        </section>

        <div className="studio-marquee" aria-hidden="true">
          <div className="studio-marquee__track" aria-hidden="true"><span>DESIGN IT <b>✳</b> BUILD IT <b>↗</b> MAKE IT MATTER <b>✳</b> DESIGN IT <b>↗</b> BUILD IT <b>✳</b> MAKE IT MATTER <b>↗</b></span></div>
        </div>

        <section className="intro-strip section-wrap">
          <div className="intro-strip__mark"><Sparkles size={19}/></div>
          <p>Not just a pretty interface. <strong>A useful solution, built around your business.</strong></p>
          <a href="#services" aria-label="Explore services"><ArrowRight size={20}/></a>
        </section>

        <section className="section-wrap section-block" id="services">
          <div className="section-heading">
            <div><SectionLabel>WHAT WE DO</SectionLabel><h2>Different disciplines.<br/><em>One clear direction.</em></h2></div>
            <p>Bring us a business problem, a half-formed idea or a growth goal. We’ll help you find the right combination of design and technology.</p>
          </div>
          <div className="services-grid">
            {services.map(({ number, icon: Icon, title, description, tags }) => (
              <article className="service-card" data-motion-tilt key={number}>
                <div className="service-card__top"><span className="card-number">{number}</span><span className="service-icon"><Icon size={20} strokeWidth={1.6}/></span></div>
                <h3>{title}</h3><p>{description}</p>
                <div className="tag-list">{tags.map(tag => <span key={tag}>{tag}</span>)}</div>
                <a className="card-arrow" href="#contact" aria-label={`Discuss ${title}`}><ArrowUpRight size={18}/></a>
              </article>
            ))}
          </div>
        </section>

        <section className="work-section" id="work">
          <div className="section-wrap section-block">
            <div className="section-heading section-heading--work">
              <div><SectionLabel>THE KIND OF WORK WE DO</SectionLabel><h2>Small concepts.<br/><em>Real-world thinking.</em></h2></div>
              <div className="work-disclaimer"><span className="disclaimer-dot"/> CONCEPT EXPLORATIONS<br/><small>These are illustrative concepts, not client claims.</small></div>
            </div>
            <div className="projects-grid">
              {projects.map(project => (
                <article className="project-card" data-motion-tilt key={project.index}>
                  <ProjectArtwork project={project} flashlight={project.style === 'workflow'} />
                  <div className="project-meta"><span>{project.kind}</span><span>{project.label}</span></div>
                  <h3>{project.title}</h3><p>{project.description}</p><details className="project-details"><summary>Explore concept details <ArrowUpRight size={14}/></summary><div><p><b>Objective</b>{project.description}</p><p><b>Approach</b>{project.approach}</p><p><b>Services</b>{project.label}</p></div></details>
                </article>
              ))}
            </div>
          </div>
        </section>


        <section className="why-section section-wrap" aria-labelledby="why-heading"><div><SectionLabel>WHY CULTSTUDIO</SectionLabel><h2 id="why-heading">Good thinking.<br/><em>Careful execution.</em></h2></div><div className="why-list"><p><span>01</span><b>Creative and technical thinking, together.</b><small>Design and engineering decisions stay connected from the first conversation.</small></p><p><span>02</span><b>Clear scope and communication.</b><small>Know what we are building, what it includes and what happens next.</small></p><p><span>03</span><b>Built for real use.</b><small>Responsive, considered experiences shaped around your goals and constraints.</small></p></div></section>
        <section className="section-wrap section-block process-section" id="studio">
          <div className="section-heading">
            <div><SectionLabel>HOW WE WORK</SectionLabel><h2>Clear process.<br/><em>Better collaboration.</em></h2></div>
            <p>Good work comes from clear expectations, steady communication and care at every stage — not surprises at the end.</p>
          </div>
          <div className="process-grid" id="process">
            {steps.map(step => <article className="process-step" key={step.no}><span className="process-number">{step.no}</span><h3>{step.title}</h3><p>{step.text}</p><span className="process-line" /></article>)}
          </div>
          <div className="studio-note"><div className="studio-note__mark"><BrandMark small/></div><div><span className="studio-note__label">A LITTLE ABOUT THE STUDIO</span><h3>A small team.<br/><em>One clear direction.</em></h3><p>CultStudio brings design, engineering, automation and growth into one collaborative studio. We keep the process direct, the decisions thoughtful and the details considered.</p></div><div className="studio-note__side">IDEAS, MADE<br/>USEFUL.</div></div>
        </section>

        <section className="faq-section section-wrap" id="faq" aria-labelledby="faq-heading"><div className="faq-intro"><SectionLabel>GOOD TO KNOW</SectionLabel><h2 id="faq-heading">A few clear<br/><em>answers.</em></h2><p>Still have a question? Tell us what you’re thinking.</p><a className="text-link" href="#contact">Talk to the studio <ArrowRight size={16}/></a></div><div className="faq-list"><details><summary>What can CultStudio help with?<span>+</span></summary><p>Websites and software, practical AI automation, digital marketing foundations, brand identity and creative assets.</p></details><details><summary>How does a project get started?<span>+</span></summary><p>Share a little about the idea through the enquiry form. We’ll use that context to start a conversation about the goal, scope and next steps.</p></details><details><summary>Do I need a finished brief?<span>+</span></summary><p>No. A rough idea, a business challenge or a list of things that should work better is enough to begin.</p></details><details><summary>Are the projects shown client work?<span>+</span></summary><p>The examples on this site are concept explorations created to show the kinds of problems and visual directions we work with.</p></details></div></section>

        <section className="contact-section" id="contact">
          <div className="section-wrap contact-layout">
            <div className="contact-copy"><SectionLabel>HAVE SOMETHING IN MIND?</SectionLabel><h2>Let’s make<br/><em>it useful.</em></h2><p>Tell us a little about what you’re building, what’s getting in the way or what you want to improve. We’ll take it from there.</p><p className="contact-email"><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p><div className="contact-aside"><span className="contact-aside__icon"><Send size={17}/></span><span><b>Every good project starts with a conversation.</b><small>No pressure. Just a clear first step.</small></span></div></div>
        <ContactForm onSubmit={handleSubmit} onGoogleCredential={handleGoogleCredential} verifiedEmail={verifiedEmail} verifying={isVerifyingGoogle} submitting={isSubmitting} sent={sent} error={error} />
          </div>
        </section>
      </main>}

      <footer className="site-footer section-wrap">
        <a href="/" className="brand-lockup brand-lockup--footer"><BrandMark small/><span className="brand-wordmark">CULT<span>STUDIO</span><small>DIGITAL · TECH · CREATIVE</small></span></a>
        <span className="footer-note">Ideas into digital experiences.</span>
        <div className="footer-links"><a href="/work/">Work</a><a href="/services/">Services</a><a href="/studio/">Studio</a><a href="/#faq">FAQ</a><a href="/contact/">Contact</a><a href="/privacy.html">Privacy</a><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></div>
        <span className="copyright">© {new Date().getFullYear()} CultStudio</span>
      </footer>
      <Analytics />
    </div>
    </>
  );
}

export default App;
