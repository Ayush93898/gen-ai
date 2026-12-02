import http from "k6/http";
import { sleep } from "k6";
import {
  authenticate,
  authParams,
  baseUrl,
  checkOk,
  endpointDuration,
  endpointRequests,
  loadOptions,
} from "./common.js";

export const options = loadOptions;

export function setup() {
  if (!__ENV.PERF_REPORT_ID) {
    throw new Error("Set PERF_REPORT_ID to the synthetic report created by fixture.cjs.");
  }
  return authenticate();
}

export default function (data) {
  const headers = authParams(data.token, "auth-session");
  const session = http.get(`${baseUrl}/api/auth/get-me`, headers);
  endpointDuration.session.add(session.timings.duration);
  endpointRequests.session.add(1);
  checkOk(session, "session");
  sleep(0.25);

  const reports = http.get(
    `${baseUrl}/api/interview/`,
    authParams(data.token, "reports-list"),
  );
  endpointDuration.reports.add(reports.timings.duration);
  endpointRequests.reports.add(1);
  checkOk(reports, "reports list");
  sleep(0.25);

  const report = http.get(
    `${baseUrl}/api/interview/report/${__ENV.PERF_REPORT_ID}`,
    authParams(data.token, "report-detail"),
  );
  endpointDuration.report.add(report.timings.duration);
  endpointRequests.report.add(1);
  checkOk(report, "report detail");
  sleep(0.25);

  const health = http.get(`${baseUrl}/`, { tags: { endpoint: "health" } });
  endpointDuration.health.add(health.timings.duration);
  endpointRequests.health.add(1);
  checkOk(health, "health");
  sleep(1);
}
