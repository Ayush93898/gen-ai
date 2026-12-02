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
  return authenticate();
}

export default function (data) {
  const response = http.get(
    `${baseUrl}/api/interview/`,
    authParams(data.token, "reports-list"),
  );
  endpointDuration.reports.add(response.timings.duration);
  endpointRequests.reports.add(1);
  checkOk(response, "reports list");
  sleep(1);
}
