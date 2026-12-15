import { ArrowUpRight } from 'lucide-react'
import { Brand } from './brand'

type Props = {
  title: string
  intro: string
  children: React.ReactNode
  effective?: boolean
}

export function Information({ title, intro, children, effective = true }: Props) {
  return (
    <>
      <header className="info-header wrap">
        <Brand />
        <a className="link" href="/app">Sign in <ArrowUpRight /></a>
      </header>
      <main className="info">
        <div className="info-hero">
          <div className="info-wrap">
            <span className="eyebrow">
              {effective
                ? <time dateTime="2026-12-14">Effective December 14, 2026 · Revision 2</time>
                : 'Role Trail support'}
            </span>
            <h1>{title}</h1>
            <p>{intro}</p>
          </div>
        </div>
        <div className="info-wrap info-body">{children}</div>
      </main>
    </>
  )
}
