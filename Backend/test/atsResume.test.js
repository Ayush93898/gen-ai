const assert = require("node:assert/strict");
const { test } = require("node:test");
const generateAtsResume = require("../src/services/atsResume.service");

test("fills optional ATS resume fields omitted by the AI response", async (t) => {
  const previousApiKey = process.env.GROQ_API_KEY;
  process.env.GROQ_API_KEY = "test-key";

  t.after(() => {
    if (previousApiKey === undefined) {
      delete process.env.GROQ_API_KEY;
    } else {
      process.env.GROQ_API_KEY = previousApiKey;
    }
  });

  t.mock.method(globalThis, "fetch", async () => new Response(JSON.stringify({
    id: "test-completion",
    object: "chat.completion",
    created: 1,
    model: "openai/gpt-oss-120b",
    choices: [{
      index: 0,
      message: { role: "assistant", content: JSON.stringify({ fullName: "Sample Candidate" }) },
      finish_reason: "stop",
    }],
  }), {
    status: 200,
    headers: { "content-type": "application/json" },
  }));

  const resume = await generateAtsResume({
    resume: "Sample resume",
    selfDescription: "",
    jobDescription: "Software developer",
  });

  assert.equal(resume.fullName, "Sample Candidate");
  assert.deepEqual(resume.contact, []);
  assert.deepEqual(resume.experience, []);
  assert.deepEqual(resume.education, []);
  assert.deepEqual(resume.projects, []);
  assert.deepEqual(resume.certifications, []);
});
