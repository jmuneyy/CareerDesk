import type { Metadata } from 'next'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/fraunces'
import './style.css'
export const metadata: Metadata = {
  applicationName: 'Role Trail',
  metadataBase: new URL('https://www.roletrail.io'),
  title: { default: 'Role Trail · Job explorer', template: '%s · Role Trail' },
  openGraph: { siteName: 'Role Trail', type: 'website' },
  twitter: { card: 'summary_large_image' },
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
