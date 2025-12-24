const WebSocket = require("ws");

const PORT = process.env.PORT || 8080;
const MAX = 800;
const REVEAL_DELAY = 5000;

let count = 0;
let revealTime = null;

const wss = new WebSocket.Server({ port: PORT });

function broadcastState() {
  const payload = JSON.stringify({
    type: "STATE",
    count,
    max: MAX,
    revealTime
  });

  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}

wss.on("connection", ws => {
  // send state immediately
  ws.send(JSON.stringify({
    type: "STATE",
    count,
    max: MAX,
    revealTime
  }));

  ws.on("message", msg => {
    let data;
    try {
      data = JSON.parse(msg);
    } catch {
      return;
    }

    if (data.type === "JOIN" && count < MAX) {
      count++;

      if (count >= MAX && !revealTime) {
        revealTime = Date.now() + REVEAL_DELAY;
      }

      broadcastState();
    }
  });
});

console.log(`WebSocket server running on port ${PORT}`);
