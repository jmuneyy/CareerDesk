import { DeskApp } from '@/components/desk'
import { dateAt } from '@/lib/model'
export const dynamic = 'force-dynamic'
export default function Home() {
  return <DeskApp mode="demo" today={dateAt()} />
}
