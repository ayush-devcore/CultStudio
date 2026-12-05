import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import ProjectArtwork from './ProjectArtwork';

type Project = { index: string; name: string; kind: string; title: string; description: string; approach: string; style: string; label: string };

export default function CaseStudyBook({ project }: { project: Project }) {
  const [turned, setTurned] = useState(false);
  const startX = useRef<number | null>(null);
  const suppressClick = useRef(false);
  const suppressClickTimer = useRef<number | null>(null);
  useEffect(() => () => { if (suppressClickTimer.current !== null) window.clearTimeout(suppressClickTimer.current); }, []);
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); setTurned(true); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); setTurned(false); }
  };
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => { startX.current = event.clientX; };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (startX.current === null) return;
    if (event.pointerType !== 'mouse' && Math.abs(event.clientX - startX.current) > 42) {
      suppressClick.current = true;
      if (suppressClickTimer.current !== null) window.clearTimeout(suppressClickTimer.current);
      suppressClickTimer.current = window.setTimeout(() => { suppressClick.current = false; suppressClickTimer.current = null; }, 450);
      setTurned(event.clientX < startX.current);
    }
    startX.current = null;
  };
  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (!suppressClick.current) return;
    event.preventDefault(); event.stopPropagation(); suppressClick.current = false;
    if (suppressClickTimer.current !== null) window.clearTimeout(suppressClickTimer.current);
    suppressClickTimer.current = null;
  };

  return <section className="route-details case-study-visual" aria-labelledby="case-study-visual-heading">
    <div id="case-study-visual-heading" className="section-label"><span className="section-label__dot"/>{project.kind} · VISUAL STUDY</div>
    <div className="case-study-book" role="group" aria-label={`${project.name} project study, interactive two-page presentation`}>
      <div className="case-study-book__stage" role="group" tabIndex={0} aria-label="Project book. Use left or right arrow keys to turn the page." onKeyDown={onKeyDown} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { startX.current = null; }} onClickCapture={onClickCapture}>
        <div className={`case-study-book__spread${turned ? ' is-turned' : ''}`}>
          <article className="case-study-book__page case-study-book__page--front" aria-hidden={turned}>
            <span className="case-study-book__folio">{project.name} / {project.index}</span>
            <ProjectArtwork project={project} className="case-study-book__art" />
            <h2>{project.title}</h2><p>{project.description}</p>
          </article>
          <article className="case-study-book__page case-study-book__page--back" aria-hidden={!turned}>
            <span className="case-study-book__folio">DIRECTION / {project.index}</span>
            <span className="case-study-book__eyebrow">THE APPROACH</span>
            <h2>{project.approach}</h2>
            <p>{project.label} · Independent concept exploration.</p>
            <a href="/contact/" className="case-study-book__contact" tabIndex={turned ? 0 : -1}>Discuss a project <ArrowUpRight size={16}/></a>
          </article>
        </div>
      </div>
      <div className="case-study-book__controls">
        <button type="button" className="project-carousel__arrow" onClick={() => setTurned((value) => !value)} aria-label={turned ? 'Turn back to project overview' : 'Turn to project approach'}>{turned ? <ArrowLeft size={18}/> : <ArrowRight size={18}/>}</button>
        <span aria-live="polite">{turned ? '02 / APPROACH' : '01 / CONCEPT'}</span>
        <button type="button" className="case-study-book__turn" aria-pressed={turned} onClick={() => setTurned((value) => !value)}>{turned ? 'Back to the concept' : 'Turn the page'}</button>
      </div>
      <p className="case-study-book__hint">Use the button, arrow keys or swipe to turn the page.</p>
    </div>
  </section>;
}
