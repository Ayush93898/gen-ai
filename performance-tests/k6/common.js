import http from "k6/http";
import { Counter, Trend } from "k6/metrics";
import { check } from "k6";

export const baseUrl = (__ENV.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
export const endpointDuration = {
  setupLogin: new Trend("setup_login_duration", true),
  login: new Trend("login_duration", true),
  session: new Trend("session_duration", true),
  reports: new Trend("reports_list_duration", true),
  report: new Trend("report_detail_duration", true),
  health: new Trend("health_duration", true),
  aiFeedback: new Trend("ai_feedback_duration", true),
};
export const endpointRequests = {
  setupLogin: new Counter("setup_login_requests"),
  login: new Counter("login_requests"),
  session: new Counter("session_requests"),
  reports: new Counter("reports_list_requests"),
  report: new Counter("report_detail_requests"),
  health: new Counter("health_requests"),
  aiFeedback: new Counter("ai_feedback_requests"),
};

if (__ENV.PERF_TEST_DATABASE_ISOLATED !== "true") {
  throw new Error("Set PERF_TEST_DATABASE_ISOLATED=true only for a disposable test database.");
}

if (
  !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?:\/|$)/i.test(baseUrl) &&
  __ENV.PERF_REMOTE_TARGET_CONFIRMED !== "true"
) {
  throw new Error("Remote targets require PERF_REMOTE_TARGET_CONFIRMED=true.");
}

export const loadOptions = {
  vus: Number(__ENV.VUS || 1),
  duration: __ENV.DURATION || "30s",
  thresholds: {
    checks: ["rate>0.99"],
  },
};

export function authenticate() {
  const email = __ENV.PERF_TEST_EMAIL;
  const password = __ENV.PERF_TEST_PASSWORD;
  if (!email || !password) {
    throw new Error("Set PERF_TEST_EMAIL and PERF_TEST_PASSWORD for the synthetic test account.");
  }

  const response = http.post(
    `${baseUrl}/api/auth/login`,
    JSON.stringify({ email, password }),
    {
      headers: { "Content-Type": "application/json" },
      tags: { endpoint: "auth-login", phase: "setup" },
    },
  );
  endpointDuration.setupLogin.add(response.timings.duration);
  endpointRequests.setupLogin.add(1);
  const valid = check(response, {
    "test account login returns 200": (res) => res.status === 200,
  });
  const token = response.cookies?.token?.[0]?.value;

  if (!valid || !token) {
    throw new Error("Could not authenticate the synthetic test account.");
  }

  return { token };
}

export function authParams(token, endpoint) {
  return {
    headers: { Cookie: `token=${token}` },
    tags: { endpoint },
  };
}

export function checkOk(response, label) {
  return check(response, {
    [`${label} returns 200`]: (res) => res.status === 200,
  });
}
