import http from "k6/http";
import { check } from "k6";
import {
  authenticate,
  authParams,
  baseUrl,
  endpointDuration,
  endpointRequests,
} from "./common.js";

export const options = {
  vus: 1,
  iterations: 1,
};

export function setup() {
  if (!__ENV.PERF_REPORT_ID) {
    throw new Error("Set PERF_REPORT_ID to the synthetic report created by fixture.cjs.");
  }
  return authenticate();
}

export default function (data) {
  const response = http.post(
    `${baseUrl}/api/interview/report/${__ENV.PERF_REPORT_ID}/answer-feedback`,
    JSON.stringify({
      mode: "mock",
      questionType: "technical",
      questionIndex: 0,
      answer: "I would clarify requirements, implement the solution, and add focused tests.",
    }),
    {
      ...authParams(data.token, "ai-answer-feedback"),
      headers: {
        ...authParams(data.token, "ai-answer-feedback").headers,
        "Content-Type": "application/json",
      },
    },
  );
  endpointDuration.aiFeedback.add(response.timings.duration);
  endpointRequests.aiFeedback.add(1);
  check(response, {
    "AI feedback returns 200": (res) => res.status === 200,
  });
}
