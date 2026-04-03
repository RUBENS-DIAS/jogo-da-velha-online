const WebSocket = require("ws");

const wss = new WebSocket.Server({ port: 3000 });

console.log("Servidor rodando na porta 3000");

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