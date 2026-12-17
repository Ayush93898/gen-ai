import { useEffect, useRef } from "react";
import { Link } from "react-router";
import Brand from "../../../components/Brand";
import SiteFooter from "../../../components/SiteFooter";
import { usePageReveal } from "../../../utils/motion";

const faqItems = [
  {
    question: "How does Prepwise work?",
    answer: "Add the job description and either a PDF/DOCX resume or a short self-description. The app uses that information to create an interview report with role-focused questions, skill gaps, a match score, and a preparation roadmap.",
  },
  {
    question: "Do I need to upload a resume?",
    answer: "No. You can provide a self-description instead. A job description and at least one profile source—a resume or a self-description—are required.",
  },
  {
    question: "Which resume formats are supported?",
    answer: "The upload currently accepts PDF and DOCX files up to 3 MB. A PDF must contain readable text for the resume content to be used.",
  },
  {
    question: "Can I use the platform without a resume?",
    answer: "Yes. Enter your experience and key skills in the self-description field. You may also provide both a resume and a self-description.",
  },
  {
    question: "How are interview questions generated?",
    answer: "The app sends the job description and the profile information you provide to its configured AI service and uses the returned report. Generated suggestions can be incomplete or inaccurate, so review them before relying on them.",
  },
  {
    question: "What does the match score represent?",
    answer: "It is an AI-generated estimate based on the profile information and job description provided. It is not a standardized assessment, a hiring prediction, or a guarantee of interview or job outcomes.",
  },
  {
    question: "What is the skill gap section?",
    answer: "It lists skills identified in the generated report as areas to strengthen for the target role. Use it as a preparation aid and check each item against the actual job requirements and your experience.",
  },
  {
    question: "Can I download my generated resume?",
    answer: "A saved interview plan includes a Download Resume action that requests a generated PDF. It requires an active sign-in and the configured AI and PDF-generation services to be available.",
  },
  {
    question: "What should I do if AI generation fails?",
    answer: "Check that the job description and profile information are valid, then try again. If the issue continues, the configured AI service, database, or PDF service may be unavailable; this app does not currently provide a support form.",
  },
];

const pageContent = {
  about: {
    eyebrow: "About Prepwise",
    title: "Preparation made personal.",
    intro: "Prepwise helps you turn a specific opportunity into a clearer, more focused interview preparation plan.",
    cards: [
      ["Why it exists", "Interview preparation can feel broad and scattered. Prepwise is designed to turn one target job description into specific material you can review and practice."],
      ["How AI assists", "The configured AI service uses the role requirements and your provided profile to draft interview questions, example answers, a match estimate, skill focus areas, and a preparation roadmap."],
      ["Your experience comes first", "Share a resume or describe your background. Generated material is based on the information you provide and should be checked for accuracy."],
      ["Know where to focus", "Review technical and behavioral practice questions, the report’s role-alignment estimate, identified skill gaps, and a day-by-day preparation roadmap."],
    ],
  },
  "how-it-works": {
    eyebrow: "A focused workflow",
    title: "From job description to a plan you can use.",
    intro: "A simple workflow to help you organize your preparation around one target role.",
    steps: [
      ["Create an account", "Sign in or create an account to save and revisit your interview plans."],
      ["Add the target role", "Paste the job description. The current input limit is 5,000 characters."],
      ["Share your profile", "Upload a PDF or DOCX resume up to 3 MB, write a self-description, or provide both."],
      ["Generate your strategy", "Submit the information to generate a personalized interview report. Generation depends on the configured AI service."],
      ["Explore the report", "Review technical and behavioral questions, model answers, the generated match score, and skill gaps."],
      ["Follow the roadmap", "Use the preparation plan to structure the topics and tasks in the generated report."],
      ["Download the resume PDF", "From a saved report, request an ATS-oriented resume PDF based on the information supplied. Review it carefully before use."],
    ],
  },
  guide: {
    eyebrow: "Preparation guide",
    title: "How to get the most out of every session.",
    intro: "Practical habits for turning your Prepwise report into confident, structured interview answers.",
    cards: [
      ["Start with the exact role", "Paste the full job description—including responsibilities, required stack, and seniority signals—so generated questions and skill gaps reflect what interviewers actually test."],
      ["Lead with measurable outcomes", "When practicing behavioral questions with the Answer Coach, frame each story using Situation, Task, Action, and concrete Result metrics."],
      ["Close your highest-priority gaps", "Focus first on the skill gaps marked high-severity in your report. Review core concepts and prepare one real example or mini-project for each."],
      ["Rehearse out loud in Mock Interview", "Use the timed Mock Interview mode to practice thinking under pressure, then compare your answers against the AI feedback and model responses."],
    ],
  },
  privacy: {
    eyebrow: "Privacy information",
    title: "Privacy policy draft.",
    intro: "This draft describes data handling visible in the current application implementation. It is not legal advice and needs owner review before being treated as a final policy.",
    notice: "Owner confirmation required before production: confirm the database host, retention and backup practices, applicable user rights and request process, Groq data-processing terms, and an official privacy contact.",
    cards: [
      ["Information you provide", "The service receives account details such as username and email, plus the job description, resume content extracted from uploaded files, and any self-description submitted for a report."],
      ["How the information is used", "Profile and job information are sent to the configured AI service to generate interview preparation reports and resume content. Generated reports are saved to the application database so they can be listed and reopened."],
      ["Storage and retention", "The backend stores the job description, extracted resume text, self-description, report, and generated resume data in MongoDB. The current app does not expose a self-service report or account deletion flow, and a retention period is not defined here. Database backups and deletion practices depend on the deployment and require owner confirmation."],
      ["Third-party processing", "The configured Groq service receives prompts for AI generation. The app also uses the MongoDB provider configured by the operator. Review the current terms and data practices of those providers for the deployment you use."],
      ["Account security", "Authentication is handled by the application using a session cookie. Do not submit information you are not comfortable processing through the configured AI provider. Deployment security, access controls, and backup safeguards should be reviewed by the operator."],
      ["Your choices and questions", "You can choose whether to upload a resume or enter a self-description. There is no self-service account/report deletion or full-data export feature at present; a resume PDF can be generated from a saved plan. An official contact channel has not been configured in this project; the operator should provide one before production use."],
    ],
  },
  terms: {
    eyebrow: "Terms of service",
    title: "Use Prepwise thoughtfully.",
    intro: "These service terms are a practical draft for this application and should be reviewed by the operator before production use.",
    cards: [
      ["Your account", "You are responsible for providing accurate registration details, keeping your sign-in credentials private, and activity performed through your account."],
      ["Acceptable use", "Use the service lawfully and do not attempt to disrupt, abuse, or gain unauthorized access to the application, its database, or connected services."],
      ["Information you submit", "You are responsible for having the right to submit your job descriptions, resume, and profile information for processing. Avoid submitting unnecessary sensitive personal information."],
      ["AI-generated material", "Interview questions, suggested answers, skill gaps, match scores, roadmaps, and resume content are generated suggestions. They may be incomplete or inaccurate and should be reviewed and edited. A score or generated document does not predict or guarantee hiring outcomes."],
      ["Your documents and content", "You retain responsibility for the content you provide and for reviewing any generated resume before sharing it. Do not present inaccurate or invented information as fact."],
      ["Intellectual property", "Only submit material you have the right to use. This draft does not define ownership or licensing terms for AI-generated output; the service operator should confirm and publish those terms before production."],
      ["Availability and changes", "The service depends on configured database, AI, and PDF-generation services and may be unavailable or change over time. The operator should publish any applicable notice or updated terms."],
      ["Limitations", "Prepwise is a preparation aid, not a recruiting, hiring, or career-advice guarantee. To the extent allowed by applicable law, use generated materials at your own discretion and verify important information."],
    ],
  },
};

const NAV_PAGES = [
  { id: "how-it-works", label: "How it works", to: "/how-it-works" },
  { id: "guide", label: "Guide", to: "/guide" },
  { id: "faq", label: "FAQ", to: "/faq" },
  { id: "about", label: "About", to: "/about" },
];

function PageHeader({ currentPage }) {
  return (
    <header className="info-header">
      <Brand />
      <nav className="info-header__nav" aria-label="Information pages">
        {NAV_PAGES.map((item) => (
          <Link
            key={item.id}
            to={item.to}
            className={currentPage === item.id ? "is-active" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <Link className="info-header__link" to="/">Open studio <span aria-hidden="true">→</span></Link>
    </header>
  );
}

function FAQContent() {
  return (
    <div className="faq-list">
      {faqItems.map((item) => (
        <details className="faq-item" key={item.question}>
          <summary>{item.question}</summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </div>
  );
}

function ContactContent() {
  return (
    <div className="info-card">
      <h2>No support channel is configured yet</h2>
      <p>This project does not currently provide an official support email address or contact form. Please use the contact channel supplied by the person or organization operating your deployment. No message is sent from this page.</p>
    </div>
  );
}

function NotFoundContent() {
  return (
    <>
      <div className="info-card">
        <h2>This page isn’t here</h2>
        <p>The address may have changed, or the page may not exist.</p>
      </div>
      <p className="info-cta"><Link to="/">Back to Prepwise <span aria-hidden="true">→</span></Link></p>
    </>
  );
}

export default function InfoPage({ page }) {
  const pageRef = useRef(null);
  usePageReveal(pageRef, [page]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  const isFaq = page === "faq";
  const isContact = page === "contact";
  const content = pageContent[page];
  const isNotFound = !isFaq && !isContact && !content;
  const title = isFaq
    ? "Good questions, clear answers."
    : isContact
      ? "We’re here to help you find your way."
      : content?.title || "Page not found.";
  const eyebrow = isFaq ? "Frequently asked questions" : isContact ? "Contact" : content?.eyebrow || "Prepwise";
  const intro = isFaq
    ? "Learn what to expect from the current interview preparation workflow."
    : isContact
      ? "Need help with the application? Here’s what contact support looks like right now."
      : content?.intro || "Return to the Prepwise workspace.";

  return (
    <div ref={pageRef} className="info-page page-enter">
      <PageHeader currentPage={page} />
      <main className="info-main">
        <header className="info-hero" data-animate="reveal">
          <span className="eyebrow"><span className="eyebrow__dot" />{eyebrow}</span>
          <h1>{title}</h1>
          <p>{intro}</p>
        </header>

        <div className="info-content" data-animate="reveal">
          {isNotFound ? (
            <NotFoundContent />
          ) : isFaq ? (
            <FAQContent />
          ) : isContact ? (
            <ContactContent />
          ) : (
            <>
              {page === "privacy" && (
                <section className="info-card info-card--notice">
                  <h2>Draft — operator review required</h2>
                  <p>{content.notice}</p>
                </section>
              )}
              {content.steps
                ? content.steps.map(([stepTitle, description], index) => (
                  <article className="info-step" key={stepTitle}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <div><h2>{stepTitle}</h2><p>{description}</p></div>
                  </article>
                ))
                : content.cards.map(([cardTitle, description]) => (
                  <article className="info-card" key={cardTitle}>
                    <h2>{cardTitle}</h2>
                    <p>{description}</p>
                  </article>
                ))}
              {page === "how-it-works" && (
                <p className="info-card">
                  <strong>Keep in mind:</strong> generated content is a starting point. Review every answer and resume detail before you rely on or share it.
                </p>
              )}
            </>
          )}
        </div>
        {!isNotFound && (
          <div className="info-cta"><Link to="/">Create an interview plan <span aria-hidden="true">→</span></Link></div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
