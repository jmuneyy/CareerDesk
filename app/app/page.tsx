import { PrivateDesk } from '@/components/private'
import { configured } from '@/lib/server'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Private workspace', robots: 'noindex' }
export default function Page() {
  return <PrivateDesk connected={configured()} />
}
