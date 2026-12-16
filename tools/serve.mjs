// Starts a Vite dev server for the lifetime of a script (used by checks/bakes).
import { createServer } from "vite";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export async function withServer(fn) {
  const server = await createServer({
    root: ROOT,
    logLevel: "error",
    server: { port: 0, host: "127.0.0.1" },
  });
  await server.listen();
  const { port } = server.httpServer.address();
  try {
    return await fn(`http://127.0.0.1:${port}`);
  } finally {
    await server.close();
  }
}
