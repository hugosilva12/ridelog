import { t } from '@/i18n'
import type { ReactNode } from 'react'
import { Logo } from './Logo'
import { Photo } from '@/components/ui/Photo'
import { photo } from '@/lib/photos'

export function AuthLayout({ title, subtitle, children, img = 1 }: { title: string; subtitle: string; children: ReactNode; img?: number }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden bg-asphalt lg:block">
        <Photo src={photo('hero', img)} alt="" className="absolute inset-0 h-full w-full" eager />
        <div className="absolute inset-0 bg-gradient-to-t from-asphalt/90 via-asphalt/20 to-asphalt/40" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-paper"><p className="eyebrow">Every road tells a story</p><p className="display-lg mt-3 max-w-md">{t('auth.tagline')}</p></div>
        <Logo light className="absolute left-10 top-10" />
      </div>
      <div className="flex flex-col justify-center px-6 py-10 sm:px-14">
        <Logo className="mb-10 lg:hidden" />
        <div className="mx-auto w-full max-w-md">
          <h1 className="text-5xl font-extrabold leading-[0.9]">{title}</h1>
          <p className="mb-8 mt-3 text-slate">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  )
}
