const assert = require("node:assert/strict");
const { test } = require("node:test");
const { evaluateAnswerController } = require("../src/controllers/interview.controller");

const createResponse = () => ({
  statusCode: null,
  body: null,
  status(statusCode) {
    this.statusCode = statusCode;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
});

test("rejects malformed report IDs before attempting answer evaluation", async () => {
  const response = createResponse();
  await evaluateAnswerController({
    params: { interviewId: "not-an-object-id" },
    body: {},
    user: { id: "user-1" },
  }, response);

  assert.equal(response.statusCode, 400);
  assert.equal(response.body.message, "Invalid interview report ID");
});

test("rejects invalid answer feedback input before loading a report", async () => {
  const response = createResponse();
  await evaluateAnswerController({
    params: { interviewId: "64a000000000000000000001" },
    body: { mode: "mock", questionType: "technical", questionIndex: -1, answer: "" },
    user: { id: "user-1" },
  }, response);

  assert.equal(response.statusCode, 400);
  assert.match(response.body.message, /valid question type/);
});

test("limits STAR coaching to behavioral questions", async () => {
  const response = createResponse();
  await evaluateAnswerController({
    params: { interviewId: "64a000000000000000000001" },
    body: {
      mode: "star",
      questionType: "technical",
      questionIndex: 0,
      answer: "A valid answer.",
    },
    user: { id: "user-1" },
  }, response);

  assert.equal(response.statusCode, 400);
  assert.equal(response.body.message, "STAR coaching is available for behavioral questions only");
});
