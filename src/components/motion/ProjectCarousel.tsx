import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import ProjectArtwork from './ProjectArtwork';

type Project = { index: string; name: string; kind: string; title: string; description: string; approach: string; style: string; label: string };

export default function ProjectCarousel({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  const suppressClickTimer = useRef<number | null>(null);
  const lastTrail = useRef({ x: 0, y: 0, time: 0 });
  const trailNodes = useRef<HTMLElement[]>([]);
  useEffect(() => () => {
    if (suppressClickTimer.current !== null) window.clearTimeout(suppressClickTimer.current);
    trailNodes.current.forEach((node) => node.remove());
    trailNodes.current = [];
  }, []);

  const move = (direction: number) => setActive((current) => (current + direction + projects.length) % projects.length);
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); move(1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); }
  };
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    pointerStart.current = { x: event.clientX, y: event.clientY };
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointerStart.current) return;
    const deltaX = event.clientX - pointerStart.current.x;
    const deltaY = event.clientY - pointerStart.current.y;
    pointerStart.current = null;
    if (event.pointerType !== 'mouse' && Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
      suppressClick.current = true;
      if (suppressClickTimer.current !== null) window.clearTimeout(suppressClickTimer.current);
      suppressClickTimer.current = window.setTimeout(() => { suppressClick.current = false; suppressClickTimer.current = null; }, 450);
      move(deltaX < 0 ? 1 : -1);
    }
  };
  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (suppressClick.current) {
      event.preventDefault(); event.stopPropagation(); suppressClick.current = false;
      if (suppressClickTimer.current !== null) window.clearTimeout(suppressClickTimer.current);
      suppressClickTimer.current = null;
    }
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const host = stageRef.current;
    if (!host) return;
    const now = performance.now();
    const dx = event.clientX - lastTrail.current.x;
    const dy = event.clientY - lastTrail.current.y;
    if (now - lastTrail.current.time < 85 || dx * dx + dy * dy < 38 * 38) return;
    lastTrail.current = { x: event.clientX, y: event.clientY, time: now };
    const source = host.querySelector<HTMLElement>('[data-active="true"] [data-project-artwork]');
    if (!source) return;
    const bounds = host.getBoundingClientRect();
    const preview = source.cloneNode(true) as HTMLElement;
    preview.classList.add('photo-trail-preview');
    preview.setAttribute('aria-hidden', 'true');
    preview.inert = true;
    preview.style.left = `${event.clientX - bounds.left}px`;
    preview.style.top = `${event.clientY - bounds.top}px`;
    preview.addEventListener('animationend', () => {
      preview.remove();
      trailNodes.current = trailNodes.current.filter((node) => node !== preview);
    }, { once: true });
    while (trailNodes.current.length >= 3) trailNodes.current.shift()?.remove();
    trailNodes.current.push(preview);
    host.appendChild(preview);
  };

  const activeProject = projects[active];
  return <div className="project-carousel" role="region" aria-label="CultStudio concept projects" aria-roledescription="carousel">
    <div ref={stageRef} className="project-carousel__stage" tabIndex={0} aria-label="Project carousel. Use left and right arrow keys to choose a concept." onKeyDown={onKeyDown} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { pointerStart.current = null; }} onPointerMove={onPointerMove} onClickCapture={onClickCapture}>
      <div className="project-carousel__cylinder">
        {projects.map((project, index) => {
          let offset = index - active;
          if (offset > projects.length / 2) offset -= projects.length;
          if (offset < -projects.length / 2) offset += projects.length;
          const isActive = index === active;
          const angle = offset * 56;
          return <a className="project-carousel__card" data-active={isActive} aria-hidden={!isActive} aria-current={isActive ? 'true' : undefined} aria-label={`${project.name}, ${index + 1} of ${projects.length}: ${project.title}`} href={`/work/${project.name.toLowerCase()}/`} key={project.index} style={{ transform: `rotateY(${angle}deg) translateZ(var(--carousel-radius)) rotateY(${-angle}deg)` }} tabIndex={isActive ? 0 : -1}>
            <ProjectArtwork project={project} flashlight={project.style === 'workflow'} />
            <span className="project-carousel__meta">{project.kind} · {project.index} / 03</span>
            <strong>{project.name}</strong><span>{project.title}</span><span className="project-carousel__link">Open concept <ArrowUpRight size={15}/></span>
          </a>;
        })}
      </div>
    </div>
    <div className="project-carousel__controls">
      <button type="button" className="project-carousel__arrow" onClick={() => move(-1)} aria-label="Previous project"><ArrowLeft size={18}/></button>
      <p aria-live="polite" aria-atomic="true"><span>{activeProject.index}</span> / 03 <b>{activeProject.name}</b></p>
      <button type="button" className="project-carousel__arrow" onClick={() => move(1)} aria-label="Next project"><ArrowRight size={18}/></button>
    </div>
    <p className="project-carousel__hint">Drag or use the arrow keys to explore</p>
  </div>;
}
