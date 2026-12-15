import { Information } from '@/components/information'

export const metadata = {
  title: 'Terms of Use',
  description: 'Who can use a Role Trail workspace, how sharing works and how to report a concern.',
}

export default function Terms() {
  return (
    <Information
      title="Terms of Use"
      intro="Role Trail helps you organize your own job search and publish selected work. These terms cover the demo, private workspaces and public portfolios."
    >
      <section>
        <h2>Who can use a workspace</h2>
        <p>
          You must be at least 16 and have an invitation sent to you to open a private workspace.
          By selecting Activate workspace, you confirm you meet the minimum age and agree to these
          terms. If the law where you live requires permission from a parent or guardian, obtain
          it before activating your account.
        </p>
        <p>
          Keep passwords and verification codes private. Contact us if you suspect someone has
          accessed your account. Visitors can explore fictional data and view public portfolios
          without creating an account.
        </p>
      </section>
      <section>
        <h2>Use your own judgment</h2>
        <p>
          Role Trail is a personal organizer. It does not screen candidates for employers, submit
          applications or guarantee interviews, employment or compensation. Skill matches compare
          listed skills with the ones you enter. Job listings and pay estimates can be inaccurate
          or out of date. Check the original posting and verify every document before sharing it.
          The demo uses fictional people, companies and roles.
        </p>
      </section>
      <section>
        <h2>Your work and your portfolio</h2>
        <p>
          You keep your rights in your content. You give Role Trail permission to store, process,
          display and export it as needed to provide the service. When you publish, you also
          authorize us to make the selected snapshot publicly available until you replace or
          remove it. Anyone can copy a public portfolio. Review the preview and remove confidential
          information before publishing.
        </p>
        <p>
          Use only content you have permission to include. Respect other people’s privacy,
          copyrights, employment agreements and confidentiality obligations. Avoid putting real
          information into the demo. If you view someone’s portfolio, respect the creator’s rights
          and use their contact details responsibly.
        </p>
      </section>
      <section>
        <h2>Responsible use</h2>
        <p>
          Do not impersonate people, publish deceptive or unlawful material, send spam, harvest
          personal data, interfere with the service or try to access another person’s records.
          We may restrict access or remove content to address misuse, security risks or legal
          obligations. <a href="/contact">Report a concern or request a review</a> using a public
          page link and a short description.
        </p>
      </section>
      <section>
        <h2>Account closure and changes</h2>
        <p>
          Save a secure backup of important work. Features and availability can change. You can
          unpublish a portfolio at any time from your workspace and <a href="/contact">request
          account closure</a>. Our <a href="/privacy">Privacy Policy</a> explains how we handle
          information, including archived documents and requests.
        </p>
        <p>
          We will post revised terms here with an updated effective date and give users notice of
          material changes on the sign-in page. For accessibility help, a different format or
          questions about the terms, <a href="/contact">contact Role Trail</a>.
        </p>
      </section>
    </Information>
  )
}
