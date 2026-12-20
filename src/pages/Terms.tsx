import { Link } from 'react-router-dom';
import LegalPage, { LegalSection } from '@/components/legal/LegalPage';

const SUPPORT_EMAIL = 'support@ontrackle.com';

const Terms = () => (
  <LegalPage title="Terms of Use" lastUpdated="December 18, 2026">
    <LegalSection heading="Using Trackle">
      <p>
        Trackle is a free service for recording scores from daily word games and puzzles and
        sharing them with friends. By creating an account or using Trackle you agree to these terms.
      </p>
    </LegalSection>

    <LegalSection heading="Your account">
      <ul>
        <li>You must be at least 13 years old to use Trackle.</li>
        <li>You are responsible for keeping your password private and for activity on your account.</li>
        <li>You can delete your account at any time from Settings.</li>
      </ul>
    </LegalSection>

    <LegalSection heading="Acceptable use">
      <p>When using Trackle, do not:</p>
      <ul>
        <li>post usernames, profile pictures, notes or messages that are abusive, harassing, hateful, sexually explicit or unlawful;</li>
        <li>impersonate another person;</li>
        <li>attempt to access other people's accounts or data, or disrupt the service;</li>
        <li>use automated tools to create accounts or submit scores.</li>
      </ul>
      <p>
        We may remove content or suspend accounts that break these rules. To report a user or
        content, email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
      </p>
    </LegalSection>

    <LegalSection heading="Your content">
      <p>
        The scores, notes, messages and profile details you add remain yours. You give Trackle
        permission to store them and show them to other users as part of running the service.
      </p>
    </LegalSection>

    <LegalSection heading="Other games and trademarks">
      <p>
        Trackle is an independent score tracker. It is not affiliated with, endorsed by or
        sponsored by the publishers of the games you track. Game names belong to their owners.
      </p>
    </LegalSection>

    <LegalSection heading="No warranty">
      <p>
        Trackle is provided as is, without warranties of any kind. We try to keep the service
        running and your data safe, but we cannot guarantee it will always be available or free
        of errors. To the extent the law allows, Trackle is not liable for any loss arising from
        your use of the service.
      </p>
    </LegalSection>

    <LegalSection heading="Changes">
      <p>
        We may update these terms from time to time. We will update this page and the date at the
        top; continuing to use Trackle after a change means you accept the new terms.
      </p>
    </LegalSection>

    <LegalSection heading="Contact">
      <p>
        Questions can be sent to <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. See also
        the <Link to="/privacy">Privacy Policy</Link>.
      </p>
    </LegalSection>
  </LegalPage>
);

export default Terms;
