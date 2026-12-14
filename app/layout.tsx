import type { Metadata } from 'next'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/fraunces'
import './style.css'
export const metadata: Metadata = {
  title: { default: 'CareerDesk · Job explorer', template: '%s · CareerDesk' },
  description:
    'Explore jobs, track applications, tailor documents and share a curated portfolio with employers.',
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
