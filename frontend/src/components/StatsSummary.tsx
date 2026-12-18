import type { StatsSummary as Summary } from './organizerStats'

const numbers = new Intl.NumberFormat('fr-FR')
const percents = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 0 })

type StatsSummaryProps = {
  summary: Summary
  /** Nom accessible de la liste d'indicateurs, par exemple l'événement choisi. */
  label: string
}

/** Indicateurs clés : billets vendus en tête, puis remplissage, places restantes et capacité. */
export function StatsSummary({ summary, label }: StatsSummaryProps) {
  return (
    <dl className="stats-summary" aria-label={label}>
      <div className="stats-tile stats-tile-hero">
        <dt>Billets vendus</dt>
        <dd>{numbers.format(summary.sold)}</dd>
      </div>
      <div className="stats-tile">
        <dt>Taux de remplissage</dt>
        <dd>{percents.format(summary.fillRate)}</dd>
      </div>
      <div className="stats-tile">
        <dt>Places restantes</dt>
        <dd>{numbers.format(summary.remaining)}</dd>
      </div>
      <div className="stats-tile">
        <dt>Capacité totale</dt>
        <dd>{numbers.format(summary.capacity)}</dd>
      </div>
    </dl>
  )
}
