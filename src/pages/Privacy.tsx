import { Link } from 'react-router-dom';
import LegalPage, { LegalSection } from '@/components/legal/LegalPage';

const SUPPORT_EMAIL = 'support@ontrackle.com';

const Privacy = () => (
  <LegalPage title="Privacy Policy" lastUpdated="December 18, 2026">
    <LegalSection heading="Overview">
      <p>
        Trackle lets you record your scores from daily word games and puzzles and compare them
        with friends. This policy explains what information Trackle collects, how it is used, and
        the choices you have. It applies to the Trackle website and the Trackle mobile app.
      </p>
    </LegalSection>

    <LegalSection heading="Information we collect">
      <ul>
        <li><strong>Account details:</strong> your email address and a password. Passwords are stored in hashed form and we cannot read them.</li>
        <li><strong>Profile:</strong> your username and, if you choose to add them, your name and a profile picture.</li>
        <li><strong>Game activity:</strong> the games you follow, the scores you log, their dates, and any notes you add.</li>
        <li><strong>Social activity:</strong> your friend connections, the groups you create or join, and messages you post in groups.</li>
        <li><strong>Support messages:</strong> anything you send us through the contact form.</li>
        <li><strong>Website usage:</strong> the website uses Google Analytics to count page views. The mobile app does not include analytics or advertising trackers.</li>
      </ul>
    </LegalSection>

    <LegalSection heading="How we use it">
      <ul>
        <li>To run the service: signing you in, saving your scores, and showing statistics and leaderboards.</li>
        <li>To show your username, profile picture and scores to other Trackle users, such as your friends, your groups and on leaderboards.</li>
        <li>To generate the optional insights on the Analytics page.</li>
        <li>To reply when you contact support.</li>
      </ul>
      <p>We do not sell your personal information and we do not use it for advertising.</p>
    </LegalSection>

    <LegalSection heading="Who we share it with">
      <p>We share information only with the service providers that Trackle runs on:</p>
      <ul>
        <li><strong>Supabase</strong> stores the database, accounts and profile pictures.</li>
        <li><strong>Heroku</strong> hosts the website.</li>
        <li><strong>OpenAI</strong> receives summary statistics about your scores when you ask for an insight.</li>
        <li><strong>Resend</strong> delivers support emails.</li>
        <li><strong>Google Analytics</strong> receives page-view data from the website.</li>
      </ul>
      <p>We may also disclose information if the law requires it.</p>
    </LegalSection>

    <LegalSection heading="Keeping and deleting your data">
      <p>
        We keep your information for as long as your account exists. You can delete your account
        at any time from Profile, then Settings, then Account &amp; Password. Deleting your account
        permanently removes your profile, scores, connections, groups and messages.
      </p>
      <p>
        If you cannot sign in, email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> from the
        address on your account and we will delete it for you.
      </p>
    </LegalSection>

    <LegalSection heading="Children">
      <p>
        Trackle is not directed at children under 13, and we do not knowingly collect information
        from them. If you believe a child has created an account, contact us and we will remove it.
      </p>
    </LegalSection>

    <LegalSection heading="Changes to this policy">
      <p>
        If this policy changes, we will update this page and the date at the top. Significant
        changes will be announced in the app.
      </p>
    </LegalSection>

    <LegalSection heading="Contact">
      <p>
        Questions about privacy can be sent to <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        See also the <Link to="/terms">Terms of Use</Link>.
      </p>
    </LegalSection>
  </LegalPage>
);

export default Privacy;
