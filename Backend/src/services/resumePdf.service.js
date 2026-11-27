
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
    <section>
      <h2>${escapeHtml(title)}</h2>
      ${items.map(renderItem).join("")}
    </section>
  `;
};

const renderResumeHtml = (resume) => {
  const contact = (resume.contact || []).map(escapeHtml).join(" | ");

  const skillsSection = resume.skills?.length
    ? `
      <section>
        <h2>Technical Skills</h2>
        <p class="skills">
          ${resume.skills.map(escapeHtml).join(" • ")}
        </p>
      </section>
    `
    : "";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">

    <meta name="viewport" content="width=device-width, initial-scale=1">

    <title>${escapeHtml(resume.fullName || "Resume")}</title>

    <style>
      @page {
        size: A4;
        margin: 18mm;
      }

      * {
        box-sizing: border-box;
      }

      body {
        color: #20252b;
        font-family: Arial, sans-serif;
        font-size: 10.5pt;
        line-height: 1.45;
      }

      h1 {
        font-size: 22pt;
        margin: 0;
      }

      h2 {
        border-bottom: 1px solid #667085;
        font-size: 12pt;
        margin: 18px 0 8px;
        padding-bottom: 3px;
        text-transform: uppercase;
      }

      h3 {
        font-size: 10.5pt;
        margin: 8px 0 2px;
      }

      p {
        margin: 4px 0;
      }

      ul {
        margin: 4px 0 8px;
        padding-left: 18px;
      }

      li {
        margin: 2px 0;
      }

      .headline {
        font-size: 12pt;
        font-weight: bold;
        margin-top: 4px;
      }

      .contact {
        color: #475467;
        margin-top: 5px;
      }

      .dates {
        color: #475467;
        float: right;
        font-weight: normal;
      }

      .skills {
        line-height: 1.8;
        margin: 4px 0 8px;
      }

      section {
        break-inside: auto;
        page-break-inside: auto;
      }

      article {
        break-inside: avoid;
        page-break-inside: avoid;
      }

      h2 {
        break-after: avoid;
        page-break-after: avoid;
      }

      p, li {
        orphans: 2;
        widows: 2;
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

    <header>
      <h1>${escapeHtml(resume.fullName || "Candidate")}</h1>

      ${
        resume.headline
          ? `<p class="headline">${escapeHtml(resume.headline)}</p>`
          : ""
      }

      ${
        contact
          ? `<p class="contact">${contact}</p>`
          : ""
      }
    </header>

    ${
      resume.summary
        ? `
          <section>
            <h2>Professional Summary</h2>
            <p>${escapeHtml(resume.summary)}</p>
          </section>
        `
        : ""
    }

    ${skillsSection}

    ${listSection(
      "Professional Experience",
      resume.experience,
      (item) => `
        <article>
          <h3>
            ${escapeHtml(item.role)}
            ${
              item.dates
                ? `<span class="dates">${escapeHtml(item.dates)}</span>`
                : ""
            }
          </h3>

          ${
            item.company
              ? `<p>${escapeHtml(item.company)}</p>`
              : ""
          }

          ${
            item.bullets?.length
              ? `
                <ul>
                  ${item.bullets
                    .map((bullet) => `<li>${escapeHtml(bullet)}</li>`)
                    .join("")}
                </ul>
              `
              : ""
          }
        </article>
      `,
    )}

    ${listSection(
      "Projects",
      resume.projects,
      (item) => `
        <article>
          <h3>${escapeHtml(item.name)}</h3>

          ${
            item.bullets?.length
              ? `
                <ul>
                  ${item.bullets
                    .map((bullet) => `<li>${escapeHtml(bullet)}</li>`)
                    .join("")}
                </ul>
              `
              : ""
          }
        </article>
      `,
    )}

    ${listSection(
      "Education",
      resume.education,
      (item) => `
        <article>
          <h3>
            ${escapeHtml(item.degree)}
            ${
              item.dates
                ? `<span class="dates">${escapeHtml(item.dates)}</span>`
                : ""
            }
          </h3>

          ${
            item.institution
              ? `<p>${escapeHtml(item.institution)}</p>`
              : ""
          }

          ${
            item.details?.length
              ? `
                <ul>
                  ${item.details
                    .map((detail) => `<li>${escapeHtml(detail)}</li>`)
                    .join("")}
                </ul>
              `
              : ""
          }
        </article>
      `,
    )}

    ${listSection(
      "Certifications",
      resume.certifications,
      (certification) => `<p>${escapeHtml(certification)}</p>`,
    )}

  </body>
</html>`;
};

async function generateResumePdf(resume) {
  const { default: puppeteer } = await import("puppeteer");
  const launchOptions = {
    headless: true,
    args: [],
  };

  if (process.platform !== "win32") {
    const { default: chromium } = await import("@sparticuz/chromium");
    launchOptions.args = chromium.args;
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
