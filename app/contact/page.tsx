import { Information } from '@/components/information'
import { ContactForm } from '@/components/contact'
import { configured } from '@/lib/server'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Contact', description: 'Reach Role Trail about privacy, accessibility or support.' }

export default function Contact() {
  return (
    <Information
      title="Contact Role Trail"
      intro="Send a private message about your information, an accessibility barrier or an account issue. You can reach the operator without signing in."
      effective={false}
    >
      {configured() ? (
        <ContactForm />
      ) : (
        <p>For privacy and accessibility requests, <a href="https://www.roletrail.io/contact">use the live contact form</a>.</p>
      )}
      <section>
        <h2>What happens next</h2>
        <p>
          The operator reviews messages manually. For requests about private records, use your
          account email if possible. We may need to verify your identity or authority before
          acting. Submitting a message does not automatically change or delete any records.
        </p>
      </section>
    </Information>
  )
}
