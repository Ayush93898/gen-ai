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
  const response = http.get(
    `${baseUrl}/api/interview/report/${__ENV.PERF_REPORT_ID}`,
    authParams(data.token, "report-detail"),
  );
  endpointDuration.report.add(response.timings.duration);
  endpointRequests.report.add(1);
  checkOk(response, "report detail");
  sleep(1);
}
