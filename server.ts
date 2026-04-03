import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, query, where, getDocs, limit } from "firebase/firestore";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load Firebase config
const firebaseConfigPath = path.join(__dirname, "firebase-applet-config.json");
let db: any = null;

if (fs.existsSync(firebaseConfigPath)) {
  const firebaseConfig = JSON.parse(fs.readFileSync(firebaseConfigPath, "utf-8"));
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Custom Domain Middleware
  app.use(async (req: any, res, next) => {
    if (!db) return next();

    const host = req.headers.host;
    const appUrl = process.env.APP_URL || "";
    const appDomain = appUrl.replace(/^https?:\/\//, "");

    // If it's a custom domain (not the main app domain and not localhost)
    if (host && host !== appDomain && !host.includes("localhost") && !host.includes(".run.app")) {
      try {
        const q = query(collection(db, "profiles"), where("customDomain", "==", host), limit(1));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          // Found a profile for this domain
          req.profileId = querySnapshot.docs[0].id;
        }
      } catch (error) {
        console.error("Error checking custom domain:", error);
      }
    }
    next();
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    
    // Custom HTML transformation for dev
    app.use(async (req: any, res, next) => {
      if (req.profileId) {
        const url = req.originalUrl;
        try {
          let template = fs.readFileSync(path.resolve(__dirname, "index.html"), "utf-8");
          template = await vite.transformIndexHtml(url, template);
          const html = template.replace(
            '<div id="root">',
            `<script>window.__PROFILE_ID__ = "${req.profileId}";</script><div id="root">`
          );
          return res.status(200).set({ "Content-Type": "text/html" }).end(html);
        } catch (e) {
          vite.ssrFixStacktrace(e as Error);
          next(e);
        }
      } else {
        vite.middlewares(req, res, next);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath, { index: false }));
    app.get("*", (req: any, res) => {
      let html = fs.readFileSync(path.join(distPath, "index.html"), "utf-8");
      if (req.profileId) {
        html = html.replace(
          '<div id="root">',
          `<script>window.__PROFILE_ID__ = "${req.profileId}";</script><div id="root">`
        );
      }
      res.send(html);
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
