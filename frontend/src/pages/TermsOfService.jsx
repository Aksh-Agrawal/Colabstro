import "./Legal.css";

const TermsOfService = () => {
  return (
    <div className="legal-page container">
      <h1>Terms of Service</h1>
      <p className="legal-updated">Last updated: March 3, 2026</p>

      <section>
        <h2>1. Acceptance of Terms</h2>
        <p>
          By creating an account or using ColabStro, you agree to be bound by
          these Terms of Service. If you do not agree, please do not use the
          platform.
        </p>
      </section>

      <section>
        <h2>2. Account Responsibilities</h2>
        <ul>
          <li>You must be at least 13 years old to use ColabStro.</li>
          <li>
            You are responsible for maintaining the confidentiality of your
            login credentials.
          </li>
          <li>
            You are responsible for all activity that occurs under your account.
          </li>
          <li>
            Providing false or misleading information may result in account
            termination.
          </li>
        </ul>
      </section>

      <section>
        <h2>3. User Content</h2>
        <ul>
          <li>
            You retain ownership of the stories, poems, novels, branches,
            suggestions, and other content you create.
          </li>
          <li>
            By publishing content publicly, you grant ColabStro a non-exclusive,
            royalty-free license to display and distribute that content on the
            platform.
          </li>
          <li>
            You agree not to post content that is illegal, harmful, hateful,
            harassing, defamatory, or sexually explicit.
          </li>
          <li>
            You must not plagiarize or infringe on the intellectual property
            rights of others.
          </li>
        </ul>
      </section>

      <section>
        <h2>4. Prohibited Conduct</h2>
        <p>You agree not to:</p>
        <ul>
          <li>Use the platform for spam, phishing, or automated scraping</li>
          <li>Attempt to gain unauthorized access to other users' accounts</li>
          <li>Circumvent security features or rate limits</li>
          <li>Upload malicious code, viruses, or harmful content</li>
          <li>Impersonate other users or entities</li>
        </ul>
      </section>

      <section>
        <h2>5. Branching & Collaboration</h2>
        <p>
          ColabStro allows users to create branches of publicly shared stories,
          poems, and novels. By setting a story, poem, or novel to
          &quot;Public,&quot; you acknowledge that other users may create
          derivative branches based on your work, with attribution to the
          original.
        </p>
      </section>

      <section>
        <h2>6. Termination</h2>
        <p>
          We reserve the right to suspend or terminate accounts that violate
          these terms, at our sole discretion. You may delete your account at
          any time via Settings &gt; Account &gt; Delete Account.
        </p>
      </section>

      <section>
        <h2>7. Disclaimer</h2>
        <p>
          ColabStro is provided &quot;as is&quot; without warranties of any
          kind. We do not guarantee uninterrupted access to the platform.
        </p>
      </section>

      <section>
        <h2>8. Limitation of Liability</h2>
        <p>
          To the maximum extent permitted by law, ColabStro shall not be liable
          for any indirect, incidental, or consequential damages arising from
          your use of the platform.
        </p>
      </section>

      <section>
        <h2>9. Changes to Terms</h2>
        <p>
          We may update these terms from time to time. Continued use of
          ColabStro after changes constitutes acceptance of the updated terms.
        </p>
      </section>

      <section>
        <h2>10. Contact</h2>
        <p>
          Questions about these Terms? Contact us at{" "}
          <strong>colabstroak@gmail.com</strong>.
        </p>
      </section>
    </div>
  );
};

export default TermsOfService;
