import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../out", import.meta.url));
const port = Number(process.env.PORT || 3100);
const mimeTypes = {
  ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".css":"text/css; charset=utf-8",
  ".json":"application/json; charset=utf-8", ".txt":"text/plain; charset=utf-8", ".svg":"image/svg+xml",
  ".webp":"image/webp", ".jpg":"image/jpeg", ".woff2":"font/woff2", ".glb":"model/gltf-binary",
  ".hdr":"application/octet-stream", ".wasm":"application/wasm", ".ico":"image/x-icon",
};

createServer(async (request,response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  try {
    const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    const localPath = path.resolve(root, "."+pathname);
    if (localPath !== root && !localPath.startsWith(root+path.sep)) {
      response.writeHead(403).end();
      return;
    }
    const file = pathname.endsWith("/") ? path.join(localPath,"index.html") : localPath;
    const info = await stat(file);
    if (!info.isFile()) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200,{
      "Content-Type":mimeTypes[path.extname(file)] || "application/octet-stream",
      "Content-Length":info.size,
    });
    if (request.method === "HEAD") response.end();
    else createReadStream(file).on("error",()=>response.destroy()).pipe(response);
  } catch {
    response.writeHead(404).end();
  }
}).listen(port,"127.0.0.1",()=>console.log(`FORM. is available at http://127.0.0.1:${port}`));
