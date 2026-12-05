import { Check, Layers3, Workflow } from 'lucide-react';

type ProjectArtworkData = { name: string; index: string; style: string };

export default function ProjectArtwork({ project, className = '', flashlight = false }: { project: ProjectArtworkData; className?: string; flashlight?: boolean }) {
  return <div className={`project-visual project-visual--${project.style}${className ? ` ${className}` : ''}${flashlight ? ' project-visual--flashlight' : ''}`} data-project-artwork data-shatter aria-hidden="true">
    <div className="project-visual__noise" />
    <div className="project-visual__top"><span>{project.name}</span><span>{project.index} / 03</span></div>
    {project.style === 'fitness' && <div className="fitness-composition"><span className="fitness-kicker">MOVE WITH PURPOSE</span><span className="fitness-title">TRAIN<br/><i>YOUR WAY.</i></span><div className="fitness-lines"/><span className="visual-pill">MEMBERSHIPS · CLASSES · COACHING</span></div>}
    {project.style === 'workflow' && <div className="workflow-composition"><div className="flow-node flow-node--a"><span className="flow-node__icon"><Layers3 size={16}/></span><b>New enquiry</b><small>Form received</small></div><div className="flow-connector"/><div className="flow-node flow-node--b"><span className="flow-node__icon"><Workflow size={16}/></span><b>Organise</b><small>Route to the right place</small></div><div className="flow-connector"/><div className="flow-node flow-node--c"><span className="flow-node__icon"><Check size={16}/></span><b>Follow up</b><small>Team notified</small></div></div>}
    {project.style === 'creative' && <div className="creative-composition"><span className="creative-kicker">FORME / IDENTITY STUDY</span><span className="creative-serif">Form<br/><i>follows</i><br/>feeling.</span><div className="creative-swatches"><i/><i/><i/><i/></div><span className="creative-caption">A SYSTEM FOR A DISTINCT POINT OF VIEW.</span></div>}
    <div className="project-shatter" aria-hidden="true"><i/><i/><i/><i/><i/><i/></div>
  </div>;
}
