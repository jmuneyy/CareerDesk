import { PrivateDesk } from '@/components/private'
import { configured } from '@/lib/server'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Accept invitation', robots: 'noindex' }
export default function Invite() {
  return <PrivateDesk connected={configured()} invite />
}
