type ReadinessState = 'ready' | 'review' | 'missing'

export type ReadinessItem = {
  label: string
  state: ReadinessState
  detail?: string
}

type ChecklistProps = {
  title: string
  hint: string
  items: ReadinessItem[]
  readyLabel: string
  blockedLabel: string
}

export function ReadinessChecklist({ title, hint, items, readyLabel, blockedLabel }: ChecklistProps) {
  const ready = items.every(item => item.state === 'ready')
  return (
    <aside className="readiness-panel" aria-label={title}>
      <div className="readiness-heading">
        <div>
          <h4>{title}</h4>
          <p>{hint}</p>
        </div>
        <span className={`readiness-summary ${ready ? 'ready' : 'missing'}`}>
          <span className="status-dot" aria-hidden="true" />
          {ready ? readyLabel : blockedLabel}
        </span>
      </div>
      <ul className="readiness-list">
        {items.map(item => (
          <li key={item.label} className={`readiness-item ${item.state}`}>
            <span className="status-dot" aria-hidden="true" />
            <span><strong>{item.label}</strong>{item.detail ? <small>{item.detail}</small> : null}</span>
          </li>
        ))}
      </ul>
    </aside>
  )
}

type DealStage = {
  label: string
  state: ReadinessState
}

export function DealStageBar({ label, stages }: { label: string; stages: DealStage[] }) {
  return (
    <div className="deal-stage-wrap" aria-label={label}>
      <ol className="deal-stage-bar">
        {stages.map((stage, index) => (
          <li key={stage.label} className={`deal-stage ${stage.state}`}>
            <span className="deal-stage-index">{index + 1}</span>
            <span className="deal-stage-label">{stage.label}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
