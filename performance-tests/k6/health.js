import http from "k6/http";
import { sleep } from "k6";
import {
  baseUrl,
  checkOk,
  endpointDuration,
  endpointRequests,
  loadOptions,
} from "./common.js";

export const options = loadOptions;

export default function () {
  const response = http.get(`${baseUrl}/`, { tags: { endpoint: "health" } });
  endpointDuration.health.add(response.timings.duration);
  endpointRequests.health.add(1);
  checkOk(response, "health");
  sleep(1);
}
