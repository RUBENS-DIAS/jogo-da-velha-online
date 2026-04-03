const WebSocket = require("ws");

const port = process.env.PORT || 3000;

// ⚠️ cria servidor HTTP (obrigatório no Render)
const server = require("http").createServer();

const wss = new WebSocket.Server({ server });

console.log("Servidor rodando...");

let players = [];

wss.on("connection", (ws) => {
  players.push(ws);
  console.log("Jogador conectado");

  // limitar a 2 jogadores
  if (players.length > 2) {
    ws.send(JSON.stringify({ tipo: "cheio" }));
    ws.close();
    return;
  }

  ws.on("message", (message) => {
    players.forEach(player => {
      if (player !== ws && player.readyState === WebSocket.OPEN) {
        player.send(message.toString());
      }
    });
  });

  ws.on("close", () => {
    players = players.filter(p => p !== ws);
    console.log("Jogador saiu");
  });
});

// 🔥 ESSENCIAL PRO RENDER
server.listen(port, () => {
  console.log("Rodando na porta " + port);
});