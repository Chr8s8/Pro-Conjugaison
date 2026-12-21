import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 3000);
const publicFiles = new Map([
  ["/", "index.html"],
  ["/index.html", "index.html"],
  ["/styles.css", "styles.css"],
  ["/data/questions.js", "data/questions.js"],
  ["/js/quiz.js", "js/quiz.js"],
  ["/js/app.js", "js/app.js"]
]);
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8"
};

const server = http.createServer((request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Méthode non autorisée");
    return;
  }

  const pathname = new URL(request.url, "http://127.0.0.1").pathname;
  const relativeFile = publicFiles.get(pathname);

  if (!relativeFile) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Page introuvable");
    return;
  }

  const filePath = path.join(root, relativeFile);
  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Impossible de charger cette ressource");
      return;
    }

    response.writeHead(200, { "Content-Type": contentTypes[path.extname(filePath)] });
    response.end(request.method === "HEAD" ? undefined : content);
  });
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Pro-Conjugaison disponible sur http://127.0.0.1:${port}`);
});
