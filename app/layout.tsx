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
      <body>
        {children}
        <footer className="site-footer" aria-label="Role Trail information">
          <div className="wrap footer-row">
            <span className="footer-brand">Role Trail</span>
            <a href="/privacy">Privacy Policy</a>
            <a href="/terms">Terms of Use</a>
            <a href="/contact" aria-label="Contact & accessibility">
              Contact<span className="footer-extra">&nbsp;&amp; accessibility</span>
            </a>
          </div>
        </footer>
      </body>
    </html>
  )
}
