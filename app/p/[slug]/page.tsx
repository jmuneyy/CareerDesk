import { notFound } from 'next/navigation'
import { EmployerPage } from '@/components/portfolio'
import { example } from '@/lib/example'
import { forPublication, publicationSchema, slugSchema } from '@/lib/model'
import { publicClient, configured } from '@/lib/server'
export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Portfolio',
  description: 'Explore selected projects, skills and professional experience on Role Trail.',
  robots: 'noindex',
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (slug === 'demo') return <EmployerPage demo profile={forPublication(example().profile)} />
  if (!configured() || !slugSchema.safeParse(slug).success) notFound()
  const { data, error } = await publicClient()
    .from('portfolio_publications')
    .select('profile')
    .eq('slug', slug)
    .maybeSingle()
  if (error) throw new Error('Unable to read portfolio')
  if (!data) notFound()
  return <EmployerPage profile={publicationSchema.parse(data.profile)} />
}
