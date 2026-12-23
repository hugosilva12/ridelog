import type { ReactNode } from 'react'

/** Chart container with title, visible caption and a screen-reader summary. */
export function ChartCard({ title, caption, summary, children, className = '' }: { title: string; caption?: string; summary: string; children: ReactNode; className?: string }) {
  return (
    <figure className={`card rounded-[2rem] bg-white p-5 shadow-card sm:p-7 ${className}`}>
      <figcaption>
        <h3 className="text-2xl font-bold">{title}</h3>
        {caption && <p className="mt-0.5 text-sm text-slate">{caption}</p>}
      </figcaption>
      <p className="sr-only">{summary}</p>
      <div className="mt-4" role="img" aria-label={summary}>{children}</div>
    </figure>
  )
}

export const axisProps = { tick: { fill: '#747B80', fontSize: 12 }, tickLine: false, axisLine: false } as const
export const tooltipStyle = { borderRadius: 16, border: 'none', boxShadow: '0 12px 32px -12px rgb(21 23 24 / 0.35)', fontSize: 13 } as const
