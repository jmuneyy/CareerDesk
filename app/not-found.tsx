import { Brand } from '@/components/brand'
export default function Missing() {
  return (
    <main className="wrap page stack">
      <Brand />
      <h1>Page unavailable</h1>
      <p>Check the link. This page may have been unpublished.</p>
      <div>
        <a href="/demo" className="button primary">
          Explore the demo
        </a>
      </div>
    </main>
  )
}
