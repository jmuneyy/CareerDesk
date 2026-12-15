import { Information } from '@/components/information'

export const metadata = {
  title: 'Privacy Policy',
  description: 'How Role Trail handles demo edits, private career records, public portfolios and privacy requests.',
}

export default function Privacy() {
  return (
    <Information
      title="Privacy Policy"
      intro="Role Trail is an independently operated career organizer based in the United States. Your workspace is private. Publishing a portfolio makes a separate copy available to anyone."
    >
      <div className="info-jump">
        <a href="#collection">What we collect</a>
        <a href="#publishing">Public portfolios</a>
        <a href="#retention">Retention</a>
        <a href="#choices">Your choices</a>
        <a href="/contact">Make a request</a>
      </div>
      <section id="collection">
        <h2>What we collect and why</h2>
        <p>
          <strong>Visitors.</strong> When you visit roletrail.io, our hosting provider, Vercel,
          processes information such as your IP address, browser, requested path, request time and
          response status to deliver the site, diagnose errors and prevent abuse.
        </p>
        <p>
          <strong>Demo.</strong> Use fictional information only. We keep demo edits in your
          browser’s session storage for that tab. Demo changes do not update the sample portfolio
          or your private workspace.
        </p>
        <p>
          <strong>Invitations and accounts.</strong> The operator supplies the invited email
          address. We use it to deliver the invitation and verify account access. Supabase
          handles your email, one-time code, password and session credentials for authentication.
          We keep your account ID, invitation and sign-in records. When you select Activate workspace,
          we record the time, the minimum age you confirmed you meet and the terms version you
          accepted. We do not ask for your birth date or exact age.
        </p>
        <p>
          <strong>Career records.</strong> We store what you save to organize your search. This may
          include job listings, employers, contacts, application history, notes, salary preferences,
          skills, résumé and cover letter versions, job board settings, imported backups and
          portfolio drafts. We use these records to display matches, prepare documents and carry out
          actions you choose. Leave out sensitive details such as government IDs, financial account
          numbers and medical information.
        </p>
        <p>
          <strong>Requests.</strong> We collect your reply email, topic, message and submission time
          to handle privacy, accessibility and other support requests. You can contact us without
          a workspace. Please leave passwords, codes and private documents out of your message.
        </p>
      </section>
      <section id="publishing">
        <h2>What becomes public</h2>
        <p>
          When you publish, anyone can find, read, copy or share the published snapshot. This
          includes your portfolio address, display name, headline, selected projects and any
          location, bio, skills, email or links you include. The publication time and public
          fields are also available through our data service. A link is not an access control.
        </p>
        <p>
          Review the preview before publishing. Saving edits to your draft leaves the live
          version unchanged. Publish again to update it, or use Unpublish to remove it from
          Role Trail. This cannot recall other people’s downloads, screenshots or cached copies.
        </p>
      </section>
      <section>
        <h2>Who handles information</h2>
        <p>
          Vercel hosts Role Trail. Supabase provides authentication, database storage and private
          file storage in a U.S. project. Email delivery providers process addresses and messages
          for invitations and support. The operator and authorized service personnel may need
          access to run or secure the service, answer requests or meet legal obligations. Private
          workspaces are separated by account. We may disclose information when required by law.
        </p>
        <p>
          When you search job boards, our server requests listings from Greenhouse or Ashby using
          the company’s board identifier. Role Trail filters titles on our server. We do not send
          these boards your résumé, account email or search words. External job, employer and
          project links open sites with their own privacy practices.
        </p>
      </section>
      <section>
        <h2>Cookies and tracking signals</h2>
        <p>
          We use cookies to maintain and refresh signed-in sessions. The demo uses browser session
          storage. Blocking this storage may interrupt sign-in or reset your edits. We do not sell
          personal information, share it for cross-context behavioral advertising, run targeted ads
          or embed third-party advertising or analytics trackers.
        </p>
        <p>
          We do not authorize third parties to track your activity across unrelated sites through
          Role Trail for their own advertising. The app does not change its behavior in response to
          Do Not Track or Global Privacy Control signals. Its no-sale and no-targeted-advertising
          practices apply to everyone.
        </p>
      </section>
      <section id="retention">
        <h2>How long information stays</h2>
        <p>
          Reset demo clears your demo edits. Closing the tab usually clears them too, although
          browsers may restore sessions. Sign out of the private workspace on shared devices.
          Signing out leaves saved records in your account.
        </p>
        <p>
          Account and agreement records stay while the account is open. An unused invitation may
          leave a pending account even after its code expires. Saved records stay until edited,
          removed or the account is deleted. Published copies stay until replaced, unpublished or
          removed with the account. Private DOCX archives are separate and remain until removed.
          Local exports and unencrypted JSON backups stay under your control.
        </p>
        <p>
          We keep request records to resolve the issue, document the outcome and meet applicable
          legal obligations. We remove them when those purposes end. Providers may retain
          operational logs and backup copies through their own retention cycles. Limited records
          may remain longer when needed for security, legal claims or compliance.
        </p>
      </section>
      <section id="choices">
        <h2>Your choices and requests</h2>
        <p>
          Review and edit your records in the workspace. Under Account → Settings, Export JSON
          downloads your saved workspace data. This excludes account credentials, the published
          snapshot and separately archived files.
        </p>
        <p>
          <a href="/contact">Send a private request</a> for access, a copy, correction, deletion,
          account closure or removal of an invitation, published material or archive. You can also
          ask us to reconsider a decision. Use your account email if possible. We may ask you to
          confirm control of that address or authority to act for someone else before releasing or
          deleting information. Rights and response periods depend on the law where you live.
        </p>
      </section>
      <section>
        <h2>Children and young people</h2>
        <p>
          Private accounts are by invitation for people 16 and older. Your workspace starts
          private. Before publishing, review the preview and leave out your home address, school
          schedule and personal contact details. You can unpublish from your portfolio at any time.
        </p>
        <p>
          We do not knowingly collect personal information from children under 13. If you think
          someone under 16 has a workspace, or you need help removing a young person’s information,
          {' '}<a href="/contact">contact Role Trail</a>. Please leave sensitive details out of the message.
        </p>
      </section>
      <section>
        <h2>Changes and contact</h2>
        <p>
          We will post updates here with a revised effective date. For material changes we will
          also post a notice on the sign-in page and obtain any consent required by law. Contact
          the <a href="/contact">Role Trail operator</a> with questions about this policy.
        </p>
      </section>
    </Information>
  )
}
