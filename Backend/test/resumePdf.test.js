const assert = require("node:assert/strict");
const { test } = require("node:test");
const { PDFParse } = require("pdf-parse");
const generateResumePdf = require("../src/services/resumePdf.service");

test("generates a readable ATS resume PDF", async () => {
  const pdf = await generateResumePdf({
    fullName: "Sample Candidate",
    contact: ["sample@example.com"],
    headline: "Software Engineer",
    summary: "Builds reliable web applications.",
    skills: ["JavaScript", "Node.js"],
    experience: [
      {
        role: "Developer",
        company: "Example Company",
        dates: "2022–2025",
        bullets: ["Improved application performance."],
      },
    ],
    education: [],
    projects: [],
    certifications: [],
  });

  assert.equal(pdf.toString("ascii", 0, 5), "%PDF-");

  const parser = new PDFParse({ data: pdf });
  try {
    const extracted = await parser.getText();
    assert.match(extracted.text, /Sample Candidate/);
    assert.match(extracted.text, /Software Engineer/);
    assert.match(extracted.text, /Improved application performance/);
  } finally {
    await parser.destroy();
  }
});
