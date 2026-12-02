import http from "k6/http";
import { check, sleep } from "k6";
import {
  baseUrl,
  endpointDuration,
  endpointRequests,
  loadOptions,
} from "./common.js";

export const options = loadOptions;

export default function () {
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
      tags: { endpoint: "auth-login" },
    },
  );
  endpointDuration.login.add(response.timings.duration);
  endpointRequests.login.add(1);
  check(response, {
    "login returns 200": (res) => res.status === 200,
  });
  sleep(1);
}
