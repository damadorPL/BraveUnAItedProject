import dotenv from "dotenv";
dotenv.config();

import path from "path";
import fs from "fs";
import express from "express";
import cors from "cors";
import { dbManager } from "./db/index.js";
import { authRouter } from "./routes/auth.js";
import { callersRouter } from "./routes/callers.js";
import { recordsRouter } from "./routes/records.js";
import { adminRouter } from "./routes/admin.js";
import { attachmentsRouter } from "./routes/attachments.js";
import {
  initAttachmentStorage,
} from "./storage/attachmentStorage.js";
import { staticLimiter } from "./middleware/rateLimit.js";

const app = express();
const PORT = process.env.PORT || 3001;

/**
 * Resolves the Express `trust proxy` hop count from `TRUST_PROXY`.
 * Defaults to `1` for single reverse-proxy deployments (e.g. Coolify/Traefik).
 */
export function resolveTrustProxy(trustProxyEnv = process.env.TRUST_PROXY): number {
  const trimmed = trustProxyEnv?.trim();
  if (trimmed && /^\d+$/.test(trimmed)) {
    return Number.parseInt(trimmed, 10);
  }
  return 1;
}

const DEFAULT_DEV_CORS_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
  "http://localhost:3001",
  "http://127.0.0.1:3001",
];

/**
 * Resolves the allowlisted CORS origins from `CORS_ORIGIN`, falling back to
 * explicit localhost dev origins outside production or `false` (same-origin only) in production.
 */
export function resolveCorsOrigins(
  corsOriginEnv = process.env.CORS_ORIGIN,
  nodeEnv = process.env.NODE_ENV,
): string[] | false {
  const configured = (corsOriginEnv || "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .flatMap((entry) => {
      try {
        const parsed = new URL(entry);
        if (parsed.protocol === "http:" || parsed.protocol === "https:") {
          return [parsed.origin];
        }
      } catch {
        // Ignore invalid origin entries (including "*", "null", etc.)
      }
      return [];
    });

  if (configured.length > 0) {
    return Array.from(new Set(configured));
  }

  return nodeEnv === "production" ? false : DEFAULT_DEV_CORS_ORIGINS;
}

// Middleware
app.set("trust proxy", resolveTrustProxy());
app.use(cors({ origin: resolveCorsOrigins(), credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Health Check
app.get("/api/health", async (_req, res) => {
  try {
    const adapter = await dbManager.getAdapter();
    const isDbOk = await adapter.ping();
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      databaseEngine: adapter.engine,
      databaseOk: isDbOk,
    });
  } catch (err: any) {
    res.status(500).json({ status: "error", error: err.message });
  }
});

// Mount Routes
app.use("/api/auth", authRouter);
app.use("/api/callers", callersRouter);
app.use("/api/records", recordsRouter);
app.use("/api/admin", adminRouter);
app.use("/api/attachments", attachmentsRouter);

// Serve frontend static build in production
const distPath = path.resolve(process.cwd(), "dist");
if (fs.existsSync(distPath)) {
  app.use(staticLimiter);
  app.use(express.static(distPath));
  app.use((req, res, next) => {
    if (req.method === "GET" && !req.path.startsWith("/api/")) {
      return res.sendFile(path.join(distPath, "index.html"));
    }
    next();
  });
}

// Global Error Handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Unhandled API Error:", err);
  res.status(err.status || 500).json({
    error: err.message || "Wystąpił wewnętrzny błąd serwera",
  });
});

// Bootstrap server
async function startServer() {
  try {
    console.log("Initializing database connection...");
    await dbManager.init();
    console.log(`Database initialized with engine: ${dbManager.getConfig().engine}`);

    // Initialize attachments storage directory
    const attachmentsDir = initAttachmentStorage();
    console.log(`Attachment storage initialized at: ${attachmentsDir}`);

    app.listen(PORT, () => {
      console.log(`🚀 SYNAPSIS Backend Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

// Only start when run directly
if (process.env.NODE_ENV !== "test") {
  void startServer();
}

export default app;
