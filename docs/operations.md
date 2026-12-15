# Operating Role Trail

Use this checklist for the invitation-only version of Role Trail. Keep real records, inbox messages and credentials outside the repository.

## Configure invitations

1. In Supabase **Authentication → Sign In / Providers**, keep email enabled. Disable **Allow new users to sign up** and anonymous sign-ins. This prevents stray accounts and registration emails. The app and database separately check for confirmed invitations.
2. In **Authentication → Email Templates → Invite user**, replace the message body with [the invitation template](../supabase/templates/invite.html) and save. For another domain, update every URL in the template. Set the canonical HTTPS site address in **URL Configuration**. Avoid wildcard return URLs.
3. Open **Authentication → Users → Add user → Send invitation** and invite your own team email first. Directly creating a password account skips the invitation timestamp that Role Trail checks.
4. Open [the invitation page](https://www.roletrail.io/invite) with that email and the one-time code in the message. Choose a password. Review the Terms of Use and the minimum age requirement, then select **Activate workspace** to agree. Sign out and sign in again at [the workspace](https://www.roletrail.io/app). The page URL may be shared. The code belongs only to the recipient.
5. Before inviting anyone outside the Supabase team, configure [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp). [Resend supports Supabase SMTP](https://resend.com/docs/send-with-supabase-smtp). Use a verified sending domain. A dedicated subdomain can separate transactional mail from other traffic. Keep the receiving domain’s existing MX records in place. Enter mail credentials only in provider settings. Test delivery with an address you control. Disable email click tracking.

Private accounts require an invitation and a minimum age of 16. The activation button records the terms version and minimum age acknowledged, without asking for a birth date. This is self-attestation. For younger users, review applicable privacy, consent and public-sharing requirements before issuing invitations. Do not rely on the activation button as proof of age or parental permission.

For an expired unused code, confirm the intended address and reissue the invitation. For a partially activated account, check its confirmation and agreement status privately. Verify ownership and resolve access with the account holder. Never request their code or password, fabricate acceptance or delete an account to troubleshoot sign-in.

## Check the private inbox

Open Supabase **Table Editor → public → privacy_requests**. The form creates rows without email alerts. Check unresolved requests every business day. Limit project access to authorized maintainers and protect their accounts with MFA.

1. Record receipt and determine the applicable response period. Escalate possible security incidents immediately. Treat submissions as untrusted. A reply address alone does not prove account ownership.
2. For private records, confirm control of the account independently before disclosing, changing or deleting data. Verify authorized representatives as needed. Ask for the minimum information required. Keep IDs, credentials and documents out of tickets and GitHub.
3. For access or portability, review applicable data beyond the JSON export, including invitations, agreements, published snapshots, archived files and support records. Exclude credentials, tokens and other people’s private information. Use an appropriately protected delivery method.
4. For deletion, confirm scope and legal retention needs. Unpublish the relevant snapshot when requested. For full closure, revoke active sessions, remove the user’s files through the Storage dashboard or API, then delete the verified Auth account through the dashboard. Confirm the workspace, agreement and publication rows were removed by the foreign key cascades. Do not delete Storage metadata directly. Handle pending invitations, downloads and request correspondence separately.
5. Communicate the result and any appeal route. Set `resolved_at`. Keep only what is needed for follow-up, legal obligations or disputes. Review resolved rows and unused invitations regularly. Dispose of unneeded personal data securely after applicable retention periods.

A monitored role address can supplement the form. Verify delivery and replies before listing one on the site. Confirm that replies keep the operator’s personal address private.

## Publication and incident checklist

- Test the demo, invitation, sign-in, a sample draft, publication, unpublishing and archive removal with fictional records in an isolated project. Check that an unrelated account cannot access them. Keep production credentials out of CI.
- Compare the policy with actual fields, integrations and retention practices before changes. Preserve dated versions. Update effective dates, invitation email and agreement checks as needed. Announce material changes on the sign-in page and obtain fresh consent where required.
- For a suspected incident, restrict access, preserve evidence, determine the affected information, places of residence and dates, and contact qualified counsel promptly. Track each applicable notification clock. Assess notices to affected people, regulators and service partners.
- Check keyboard navigation, focus visibility, contrast, labels, error announcements, screen-reader output, zoom and mobile reflow. Offer alternate formats. Automated tests only cover some of these checks.
- Reassess before adding advertising, analytics, paid plans, employer screening, accounts for people under 16, sensitive information or a wider geographic audience.
