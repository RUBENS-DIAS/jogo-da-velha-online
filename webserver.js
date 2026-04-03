const http = require("http");
const fs = require("fs");
const path = require("path");

const server = http.createServer((req, res) => {
  let filePath = path.join(__dirname, req.url === "/" ? "index.html" : req.url);

  const ext = path.extname(filePath);
  const types = {
    ".html": "text/html",
    ".js": "text/javascript",
    ".css": "text/css"
  };

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end("Erro ao carregar arquivo");
    } else {
      res.writeHead(200, { "Content-Type": types[ext] || "text/plain" });
      res.end(data);
    }
  });
});

server.listen(8080, "0.0.0.0", () => {
  console.log("🔥 Servidor web rodando:");
  console.log("👉 http://localhost:8080");
});