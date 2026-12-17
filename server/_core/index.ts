import "dotenv/config";
import { createServer } from "http";
import net from "net";
import app from "./app";
import { startAutomationWorker } from "../automation-worker";
function isPortAvailable(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(port, () => server.close(() => resolve(true)));
    server.on("error", () => resolve(false));
  });
}
async function findAvailablePort(startPort = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port += 1) if (await isPortAvailable(port)) return port;
  throw new Error(`No available port found starting from ${startPort}`);
}
async function startServer() {
  const preferredPort = Number.parseInt(process.env.PORT || "3000", 10);
  const port = await findAvailablePort(preferredPort);
  createServer(app).listen(port, () => {
    console.log(`[api] server listening on port ${port}`);
    startAutomationWorker();
  });
}
if (!process.env.VERCEL) startServer().catch(console.error);
export { app };
