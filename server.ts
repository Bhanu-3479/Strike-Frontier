import "dotenv/config";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { createServer } from "http";
import { Server } from "socket.io";
import { PrismaClient } from "@prisma/client";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";

let prisma: PrismaClient | null = null;

function getPrisma() {
  const url = process.env.DATABASE_URL;
  if (!url || typeof url !== 'string' || url.trim().length < 10) {
    console.warn("DATABASE_URL not set or invalid, database operations will be skipped");
    return null;
  }
  if (!prisma) {
    try {
      console.log("Initializing PrismaClient with pg adapter...");
      const pool = new pg.Pool({ connectionString: url });
      const adapter = new PrismaPg(pool as any);
      prisma = new PrismaClient({ adapter: adapter as any });
      console.log("PrismaClient initialized with pg adapter");
    } catch (error) {
      console.error("Failed to initialize PrismaClient:", error);
      return null;
    }
  }
  return prisma;
}

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    },
    pingTimeout: 60000,
  });

  const PORT = 3000;

  // Middleware for parsing JSON
  app.use(express.json());

  // Helper to check if DB is configured
  const isDbConfigured = () => {
    const url = process.env.DATABASE_URL;
    return !!(url && typeof url === 'string' && url.trim().length >= 10);
  };

  // Socket.IO Logic
  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    socket.on("join-leaderboard", () => {
      socket.join("leaderboard");
      console.log(`Socket ${socket.id} joined leaderboard room`);
    });

    socket.on("error", (error) => {
      console.error("Socket error:", error);
    });

    socket.on("disconnect", (reason) => {
      console.log("User disconnected:", socket.id, "Reason:", reason);
    });
  });

  // API Routes

  // User Profile Endpoints
  app.get("/api/user/:userId", async (req, res) => {
    const p = getPrisma();
    if (!p) {
      return res.status(503).json({ error: "Database not configured" });
    }
    try {
      const { userId } = req.params;
      const user = await p.user.findUnique({
        where: { userId }
      });
      if (user) {
        res.json(user);
      } else {
        res.status(404).json({ error: "User not found" });
      }
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/user", async (req, res) => {
    const p = getPrisma();
    if (!p) {
      return res.status(503).json({ error: "Database not configured" });
    }
    try {
      const userData = req.body;
      const { userId } = userData;

      if (!userId) {
        return res.status(400).json({ error: "Missing userId" });
      }

      // Clean up userData to avoid validation errors
      // createdAt is handled by Prisma defaults, and string-to-date conversion can be finicky
      const { createdAt, ...dataToSync } = userData;

      // Upsert user
      const user = await p.user.upsert({
        where: { userId },
        update: dataToSync,
        create: dataToSync
      });

      res.json({ success: true, user });
    } catch (error) {
      console.error("Error syncing user:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/leaderboard", async (req, res) => {
    const p = getPrisma();
    if (!p) {
      // Fallback for no DB
      return res.json([
        { userId: "ace", username: "Ace", score: 5000, timestamp: new Date().toISOString() },
        { userId: "shadow", username: "Shadow", score: 4200, timestamp: new Date().toISOString() },
        { userId: "ranger", username: "Ranger", score: 3800, timestamp: new Date().toISOString() },
      ]);
    }
    try {
      const results = await p.leaderboard.findMany({
        orderBy: { score: 'desc' },
        take: 10
      });
      res.json(results);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/leaderboard", async (req, res) => {
    const p = getPrisma();
    if (!p) return res.json({ success: false, message: "DB not configured" });
    try {
      const { userId, username, score } = req.body;
      if (username && typeof score === 'number') {
        const uid = userId || username.toLowerCase();
        
        // Check current score
        const existing = await p.leaderboard.findUnique({
          where: { userId: uid }
        });

        if (!existing || score > existing.score) {
          await p.leaderboard.upsert({
            where: { userId: uid },
            update: { score, username, timestamp: new Date() },
            create: { userId: uid, username, score, timestamp: new Date() }
          });
          
          // Broadcast update
          const topScores = await p.leaderboard.findMany({
            orderBy: { score: 'desc' },
            take: 10
          });
          io.to("leaderboard").emit("leaderboard-update", topScores);
        }

        res.json({ success: true });
      } else {
        res.status(400).json({ error: "Invalid data" });
      }
    } catch (error) {
      console.error("Error updating leaderboard:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Game Records Endpoints
  app.get("/api/records/:userId", async (req, res) => {
    const p = getPrisma();
    if (!p) {
      return res.json([]);
    }
    try {
      const { userId } = req.params;
      // Return only the single highest score record for this player
      const records = await p.gameRecord.findMany({
        where: { userId },
        orderBy: { score: 'desc' },
        take: 1
      });
      res.json(records);
    } catch (error) {
      console.error("Error fetching records:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/records", async (req, res) => {
    const p = getPrisma();
    if (!p) return res.json({ success: false, message: "DB not configured" });
    try {
      const recordData = req.body;
      const newRecord = await p.gameRecord.create({
        data: {
          ...recordData,
          timestamp: new Date()
        }
      });
      res.json({ success: true, record: newRecord });
    } catch (error) {
      console.error("Error saving record:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });


  // API Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", dbConfigured: isDbConfigured() });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA fallback
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);

