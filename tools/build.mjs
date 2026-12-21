// Builds dist/: static public pages + React login/dashboard app (app.html)
import { execSync } from "node:child_process";
import { cpSync, rmSync, renameSync, readdirSync } from "node:fs";
execSync("npm --prefix frontend install && npm --prefix frontend run build", { stdio: "inherit" });
rmSync("dist", { recursive: true, force: true });
cpSync("frontend/dist", "dist", { recursive: true });
renameSync("dist/index.html", "dist/app.html");
for (const f of [...readdirSync(".").filter((n) => n.endsWith(".html")), "style.css", "script.js", "robots.txt", "sitemap.xml"]) cpSync(f, `dist/${f}`);
cpSync("frontend/src/data/siteContent.js", "dist/content.js");
