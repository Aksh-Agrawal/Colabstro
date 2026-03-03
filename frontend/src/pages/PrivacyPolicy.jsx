import "./Legal.css";

const PrivacyPolicy = () => {
  return (
    <div className="legal-page container">
      <h1>Privacy Policy</h1>
      <p className="legal-updated">Last updated: March 3, 2026</p>

      <section>
        <h2>1. Information We Collect</h2>
        <p>When you use ColabStro, we collect the following information:</p>
        <ul>
          <li>
            <strong>Account Information:</strong> Your username, email address,
            and profile picture (if provided). If you sign up via Google OAuth,
            we receive your name, email, and Google profile photo.
          </li>
          <li>
            <strong>User-Generated Content:</strong> Stories, poems, novels,
            branches, suggestions, and chat messages you create on the platform.
          </li>
          <li>
            <strong>Usage Data:</strong> Page views, interactions (likes,
            follows), and basic device/browser information collected
            automatically.
          </li>
        </ul>
      </section>

      <section>
        <h2>2. How We Store Your Data</h2>
        <p>
          Your data is stored securely using{" "}
          <strong>Firebase (Google Cloud)</strong> infrastructure. Passwords are
          hashed using bcrypt before storage. We do not store plaintext
          passwords.
        </p>
      </section>

      <section>
        <h2>3. How We Use Your Data</h2>
        <ul>
          <li>To provide and maintain the ColabStro service</li>
          <li>To authenticate your identity and protect your account</li>
          <li>
            To display your public profile, stories, poems, and novels to other
            users
          </li>
          <li>To send you important account-related notifications</li>
        </ul>
      </section>

      <section>
        <h2>4. Data Sharing</h2>
        <p>
          We do <strong>not</strong> sell your personal data. We may share data
          only in the following cases:
        </p>
        <ul>
          <li>With your consent</li>
          <li>To comply with legal obligations</li>
          <li>
            With service providers (Firebase/Google Cloud, ImgBB for image
            hosting) who process data on our behalf
          </li>
        </ul>
      </section>

      <section>
        <h2>5. Your Rights</h2>
        <p>You have the right to:</p>
        <ul>
          <li>
            <strong>Access:</strong> View the personal data we hold about you
            via your profile and settings pages.
          </li>
          <li>
            <strong>Update:</strong> Modify your username, bio, and avatar at
            any time from the Settings page.
          </li>
          <li>
            <strong>Delete:</strong> Permanently delete your account and all
            associated data from Settings &gt; Account &gt; Delete Account.
          </li>
          <li>
            <strong>Data Export:</strong> Contact us to request a copy of your
            data.
          </li>
        </ul>
      </section>

      <section>
        <h2>6. Cookies</h2>
        <p>
          ColabStro uses <strong>essential cookies</strong> and localStorage to
          maintain your login session and theme preference. We do not use
          third-party tracking or advertising cookies.
        </p>
      </section>

      <section>
        <h2>7. Children's Privacy</h2>
        <p>
          ColabStro is not intended for children under 13. We do not knowingly
          collect data from children under 13.
        </p>
      </section>

      <section>
        <h2>8. Contact Us</h2>
        <p>
          If you have questions about this Privacy Policy, please contact us at{" "}
          <strong>colabstroak@gmail.com</strong>.
        </p>
      </section>
    </div>
  );
};

export default PrivacyPolicy;
