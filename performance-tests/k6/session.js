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
    `${baseUrl}/api/auth/get-me`,
    authParams(data.token, "auth-session"),
  );
  endpointDuration.session.add(response.timings.duration);
  endpointRequests.session.add(1);
  checkOk(response, "session");
  sleep(1);
}
