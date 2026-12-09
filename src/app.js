import cors from "cors";
import express from "express";
import { createStudentRouter } from "./routes/studentRoutes.js";

/**
 * Build an Express application bound to the supplied student repository.
 */
export function createApp(repository) {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/api/health", async (_req, res) => {
    try {
      await repository.ping();
      res.status(200).json({ status: "ok", database: "connected" });
    } catch (error) {
      res.status(503).json({
        status: "error",
        database: "disconnected",
        message: error.message,
      });
    }
  });

  app.use("/api/students", createStudentRouter(repository));

  app.use((_req, res) => {
    res.status(404).json({ error: "Route not found." });
  });

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error." });
  });

  return app;
}
