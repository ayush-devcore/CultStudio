/** Decorative workflow illustration; it describes a concept, not a live AI system. */
export default function AgenticWorkflow() {
  return <div className="agentic-workflow" role="img" aria-label="Illustration of a brief moving through planning, connected workflow steps, and a completed output">
    <div className="agentic-workflow__heading"><span>WORKFLOW STUDY</span><span>BRIEF → OUTPUT</span></div>
    <svg className="agentic-workflow__wires" viewBox="0 0 720 260" aria-hidden="true" focusable="false">
      <path d="M105 130H260M350 130H495M350 130C410 130 405 54 495 54M350 130C410 130 405 206 495 206M585 54C650 54 632 130 665 130M585 206C650 206 632 130 665 130" />
      <path className="agentic-workflow__flow" d="M105 130H260M350 130H495M350 130C410 130 405 54 495 54M350 130C410 130 405 206 495 206M585 54C650 54 632 130 665 130M585 206C650 206 632 130 665 130" />
    </svg>
    <div className="agentic-node agentic-node--brief"><span>01</span><b>Brief</b><small>Goal & context</small></div>
    <div className="agentic-node agentic-node--plan"><span>02</span><b>Plan</b><small>Map the work</small></div>
    <div className="agentic-node agentic-node--task-a"><span>03A</span><b>Connect</b></div>
    <div className="agentic-node agentic-node--task-b"><span>03B</span><b>Organise</b></div>
    <div className="agentic-node agentic-node--output"><span>04</span><b>Output</b><small>Human review</small></div>
    <p className="agentic-workflow__caption">An illustrative flow. Every automation is scoped to the real process.</p>
  </div>;
}
