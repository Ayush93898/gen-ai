const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });

const listSection = (title, items, renderItem) => {
  if (!items?.length) {
    return "";
  }

  return `
    <section class="section">
      <h2 class="section-title">${escapeHtml(title)}</h2>
      ${items.map(renderItem).join("")}
    </section>
  `;
};

const renderResumeHtml = (resume) => {
  const displayName = resume.fullName?.trim() || "Resume";
  const contactItems = (resume.contact || []).filter((item) => String(item ?? "").trim());
  const skills = (resume.skills || []).filter((item) => String(item ?? "").trim());
  const certifications = (resume.certifications || []).filter((item) => String(item ?? "").trim());

  const skillsSection = skills.length
    ? `
      <section class="section">
        <h2 class="section-title">Technical Skills</h2>
        <div class="skills-grid">
          ${skills.map((skill) => `<span class="skill-chip">${escapeHtml(skill)}</span>`).join("")}
        </div>
      </section>
    `
    : "";

  const certificationsSection = certifications.length
    ? `
      <section class="section">
        <h2 class="section-title">Certifications</h2>
        <ul class="cert-list">
          ${certifications.map((cert) => `<li>${escapeHtml(cert)}</li>`).join("")}
        </ul>
      </section>
    `
    : "";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(displayName)}</title>
    <style>
      @page {
        size: A4;
        margin: 15mm 16mm;
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        color: #1F1B16;
        background: #FFFFFF;
        font-family: "Inter", "Segoe UI", "Helvetica Neue", Arial, sans-serif;
        font-size: 9.5pt;
        line-height: 1.48;
        -webkit-font-smoothing: antialiased;
      }

      .doc-header {
        padding-bottom: 14px;
        margin-bottom: 16px;
        border-bottom: 2px solid #1F1B16;
      }

      .doc-header__top {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      h1 {
        margin: 0;
        color: #171410;
        font-size: 24pt;
        font-weight: 700;
        letter-spacing: -0.03em;
        line-height: 1.08;
      }

      .headline {
        margin: 0;
        color: #8A5A10;
        font-size: 10.5pt;
        font-weight: 600;
        letter-spacing: 0.01em;
      }

      .contact {
        display: flex;
        flex-wrap: wrap;
        gap: 6px 14px;
        margin: 9px 0 0;
        color: #524A3E;
        font-size: 8.6pt;
      }

      .contact span {
        position: relative;
      }

      .contact span:not(:last-child)::after {
        content: "|";
        position: absolute;
        right: -9px;
        color: #C4B8A5;
      }

      .section {
        margin-bottom: 16px;
        break-inside: auto;
        page-break-inside: auto;
      }

      .section-title {
        position: relative;
        margin: 0 0 9px;
        padding-bottom: 4px;
        color: #171410;
        font-size: 8.6pt;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        border-bottom: 1px solid #D9CFC0;
        break-after: avoid;
        page-break-after: avoid;
      }

      .section-title::after {
        content: "";
        position: absolute;
        left: 0;
        bottom: -1px;
        width: 34px;
        height: 1.5px;
        background: #9A6716;
      }

      .summary {
        margin: 0;
        color: #2E2922;
        font-size: 9.4pt;
        line-height: 1.55;
      }

      .skills-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }

      .skill-chip {
        padding: 3px 9px;
        color: #27221A;
        background: #F6F1E7;
        border: 0.75pt solid #DED3C1;
        font-size: 8.4pt;
        font-weight: 500;
        line-height: 1.3;
      }

      .entry {
        margin-bottom: 11px;
        break-inside: avoid;
        page-break-inside: avoid;
      }

      .entry:last-child {
        margin-bottom: 0;
      }

      .entry__row {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
      }

      .entry__title {
        margin: 0;
        color: #171410;
        font-size: 9.8pt;
        font-weight: 700;
        line-height: 1.3;
      }

      .entry__dates {
        flex: 0 0 auto;
        color: #665B4A;
        font-size: 8.3pt;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
      }

      .entry__subtitle {
        margin: 1px 0 4px;
        color: #8A5A10;
        font-size: 8.9pt;
        font-weight: 600;
      }

      .bullets {
        margin: 4px 0 0;
        padding: 0;
        list-style: none;
      }

      .bullets li {
        position: relative;
        padding-left: 12px;
        margin-bottom: 3px;
        color: #2E2922;
        font-size: 9.1pt;
        line-height: 1.46;
        orphans: 2;
        widows: 2;
      }

      .bullets li::before {
        content: "▪";
        position: absolute;
        left: 0;
        top: 0;
        color: #9A6716;
        font-size: 7.5pt;
      }

      .cert-list {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 4px 18px;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .cert-list li {
        position: relative;
        padding-left: 11px;
        color: #2E2922;
        font-size: 9pt;
      }

      .cert-list li::before {
        content: "▪";
        position: absolute;
        left: 0;
        color: #9A6716;
        font-size: 7.5pt;
      }

      @media print {
        body {
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
      }
    </style>
  </head>
  <body>
    <header class="doc-header">
      <div class="doc-header__top">
        <h1>${escapeHtml(displayName)}</h1>
        ${resume.headline ? `<p class="headline">${escapeHtml(resume.headline)}</p>` : ""}
      </div>
      ${
        contactItems.length
          ? `<div class="contact">${contactItems.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}</div>`
          : ""
      }
    </header>

    ${
      resume.summary
        ? `
          <section class="section">
            <h2 class="section-title">Professional Summary</h2>
            <p class="summary">${escapeHtml(resume.summary)}</p>
          </section>
        `
        : ""
    }

    ${skillsSection}

    ${listSection(
      "Professional Experience",
      resume.experience,
      (item) => `
        <article class="entry">
          <div class="entry__row">
            <h3 class="entry__title">${escapeHtml(item.role)}</h3>
            ${item.dates ? `<span class="entry__dates">${escapeHtml(item.dates)}</span>` : ""}
          </div>
          ${item.company ? `<p class="entry__subtitle">${escapeHtml(item.company)}</p>` : ""}
          ${
            item.bullets?.length
              ? `<ul class="bullets">${item.bullets.map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join("")}</ul>`
              : ""
          }
        </article>
      `,
    )}

    ${listSection(
      "Selected Projects",
      resume.projects,
      (item) => `
        <article class="entry">
          <div class="entry__row">
            <h3 class="entry__title">${escapeHtml(item.name)}</h3>
          </div>
          ${
            item.bullets?.length
              ? `<ul class="bullets">${item.bullets.map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join("")}</ul>`
              : ""
          }
        </article>
      `,
    )}

    ${listSection(
      "Education",
      resume.education,
      (item) => `
        <article class="entry">
          <div class="entry__row">
            <h3 class="entry__title">${escapeHtml(item.degree)}</h3>
            ${item.dates ? `<span class="entry__dates">${escapeHtml(item.dates)}</span>` : ""}
          </div>
          ${item.institution ? `<p class="entry__subtitle">${escapeHtml(item.institution)}</p>` : ""}
          ${
            item.details?.length
              ? `<ul class="bullets">${item.details.map((detail) => `<li>${escapeHtml(detail)}</li>`).join("")}</ul>`
              : ""
          }
        </article>
      `,
    )}

    ${certificationsSection}
  </body>
</html>`;
};

async function generateResumePdf(resume) {
  const { default: puppeteer } = await import("puppeteer");
  const launchOptions = {
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
    ],
  };

  if (process.platform !== "win32") {
    const { default: chromium } = await import("@sparticuz/chromium");
    launchOptions.args = [...new Set([...chromium.args, ...launchOptions.args])];
    launchOptions.executablePath = await chromium.executablePath();
    launchOptions.defaultViewport = chromium.defaultViewport;
  }

  const browser = await puppeteer.launch(launchOptions);

  try {
    const page = await browser.newPage();

    await page.setContent(renderResumeHtml(resume), {
      waitUntil: "domcontentloaded",
    });

    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
    });

    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}

module.exports = generateResumePdf;
