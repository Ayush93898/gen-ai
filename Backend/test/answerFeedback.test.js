const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  evaluateStarAnswer,
  evaluateMockAnswer,
} = require("../src/services/answerFeedback.service");

const mockGroqResponse = (content) => new Response(JSON.stringify({
  id: "test-completion",
  object: "chat.completion",
  created: 1,
  model: "openai/gpt-oss-120b",
  choices: [{
    index: 0,
    message: { role: "assistant", content: JSON.stringify(content) },
    finish_reason: "stop",
  }],
}), {
  status: 200,
  headers: { "content-type": "application/json" },
});

const withGroqMock = (t, content) => {
  const previousApiKey = process.env.GROQ_API_KEY;
  process.env.GROQ_API_KEY = "test-key";
  t.after(() => {
    if (previousApiKey === undefined) {
      delete process.env.GROQ_API_KEY;
    } else {
      process.env.GROQ_API_KEY = previousApiKey;
    }
  });
  t.mock.method(globalThis, "fetch", async () => mockGroqResponse(content));
};

test("validates structured STAR feedback from Groq", async (t) => {
  withGroqMock(t, {
    situation: { present: true, feedback: "You gave context." },
    task: { present: true, feedback: "Your responsibility is clear." },
    action: { present: true, feedback: "You explained what you did." },
    result: { present: false, feedback: "Add the outcome." },
    strengths: ["Specific action"],
    improvements: ["Clarify the result"],
    suggestedAnswer: "I coordinated the release. [Add the outcome]",
  });

  const feedback = await evaluateStarAnswer({
    question: "Tell me about a difficult project.",
    intention: "Understand collaboration.",
    roleTitle: "Engineer",
    answer: "I coordinated the release.",
  });

  assert.equal(feedback.situation.present, true);
  assert.equal(feedback.result.present, false);
  assert.match(feedback.suggestedAnswer, /Add the outcome/);
});

test("validates structured mock interview feedback from Groq", async (t) => {
  withGroqMock(t, {
    score: 7.5,
    strengths: ["Clear explanation"],
    weaknesses: ["Could explain trade-offs"],
    suggestions: ["Compare the alternatives"],
    improvedSampleAnswer: "I would compare both approaches before choosing.",
  });

  const feedback = await evaluateMockAnswer({
    question: "How do you choose a data structure?",
    intention: "Assess reasoning.",
    referenceAnswer: "Explain trade-offs.",
    roleTitle: "Engineer",
    jobDescription: "Build web services.",
    answer: "I compare the use cases.",
  });

  assert.equal(feedback.score, 7.5);
  assert.equal(feedback.suggestions.length, 1);
});

test("rejects malformed AI feedback rather than returning an unvalidated result", async (t) => {
  withGroqMock(t, { score: 11 });

  await assert.rejects(
    evaluateMockAnswer({
      question: "Explain caching.",
      intention: "",
      referenceAnswer: "",
      roleTitle: "Engineer",
      jobDescription: "",
      answer: "Caching stores reusable results.",
    }),
    { name: "ZodError" },
  );
});
