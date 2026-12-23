import type { ReactNode } from 'react'

export function Section({ title, icon, children }: { title: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-[2rem] bg-white p-6 shadow-card sm:p-8">
      <h2 className="mb-5 flex items-center gap-3 text-3xl"><span className="text-orange">{icon}</span>{title}</h2>
      <div className="space-y-5">{children}</div>
    </section>
  )
}

export function Row({ title, text, action }: { title: string; text?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0 flex-1"><div className="font-semibold">{title}</div>{text && <div className="text-sm text-slate">{text}</div>}</div>
      {action}
    </div>
  )
}
