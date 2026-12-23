import type { ReactNode } from 'react'

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center rounded-[2rem] border-2 border-dashed border-asphalt/15 px-6 py-12 text-center">
      <div className="mb-4 grid h-16 w-16 place-items-center rounded-full bg-sand text-orange">{icon}</div>
      <h3 className="text-2xl font-bold">{title}</h3>
      <p className="mt-2 text-sm text-slate">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
