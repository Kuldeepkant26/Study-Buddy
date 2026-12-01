import type { IncomingMessage, ServerResponse } from "node:http";
import { run } from "../server/http.js";
import { progress } from "../server/handlers.js";

export default function handler(req: IncomingMessage, res: ServerResponse) {
  return run(req, res, progress);
}
