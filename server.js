const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { WebSocketServer, WebSocket } = require("ws");

const ROOT = __dirname;
const WEB = path.join(ROOT, "web");
const PORT = Number(process.env.PORT || 3000);
const rooms = new Map();
const clients = new Map();
const MAX_HISTORY = 50;
const MAX_MESSAGE = 700;
const MIME = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".json":"application/json; charset=utf-8", ".svg":"image/svg+xml" };

function safeText(value, max) {
  return String(value || "").replace(/[<>\u0000-\u001f]/g, "").trim().slice(0, max);
}
function roomState(name) {
  if (!rooms.has(name)) rooms.set(name, []);
  return rooms.get(name);
}
function send(ws, data) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data));
}
function broadcast(room, data) {
  for (const [ws, client] of clients) if (client.room === room) send(ws, data);
}
function roomCounts() {
  const counts = {};
  for (const [, client] of clients) counts[client.room] = (counts[client.room] || 0) + 1;
  return counts;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/health") {
    res.writeHead(200, { "content-type":"application/json" });
    return res.end(JSON.stringify({ ok:true, service:"ROOMIX realtime beta" }));
  }
  let requested = decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname);
  const file = path.resolve(WEB, "." + requested);
  if (!file.startsWith(WEB + path.sep) && file !== path.join(WEB, "index.html")) {
    res.writeHead(403); return res.end("Forbidden");
  }
  fs.readFile(file, (err, body) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, { "content-type": MIME[path.extname(file)] || "application/octet-stream", "x-content-type-options":"nosniff", "referrer-policy":"strict-origin-when-cross-origin" });
    res.end(body);
  });
});

const wss = new WebSocketServer({ server, maxPayload: 16 * 1024 });
wss.on("connection", (ws) => {
  let lastMessageAt = 0;
  clients.set(ws, { nickname:"", room:"" });
  send(ws, { type:"hello", rooms:["Generale","Internazionale","Musica","Tempo libero"] });

  ws.on("message", (raw) => {
    let data;
    try { data = JSON.parse(raw.toString()); } catch { return send(ws, { type:"error", message:"Richiesta non valida." }); }
    const client = clients.get(ws);
    if (!client) return;
    if (data.type === "join") {
      const nickname = safeText(data.nickname, 24);
      const room = safeText(data.room, 32);
      if (nickname.length < 2) return send(ws, { type:"error", message:"Nickname: almeno 2 caratteri." });
      if (!["Generale","Internazionale","Musica","Tempo libero"].includes(room)) return send(ws, { type:"error", message:"Stanza non disponibile." });
      if (client.room) broadcast(client.room, { type:"system", text: client.nickname + " ha lasciato la stanza." });
      client.nickname = nickname;
      client.room = room;
      const history = roomState(room);
      send(ws, { type:"joined", nickname, room, history, counts:roomCounts() });
      broadcast(room, { type:"system", text:nickname + " è entrato nella stanza.", counts:roomCounts() });
      return;
    }
    if (data.type === "message") {
      if (!client.room) return send(ws, { type:"error", message:"Entra prima in una stanza." });
      const now = Date.now();
      if (now - lastMessageAt < 650) return send(ws, { type:"error", message:"Aspetta un momento prima di inviare un altro messaggio." });
      lastMessageAt = now;
      const text = safeText(data.text, MAX_MESSAGE);
      if (!text) return;
      const message = { nickname:client.nickname, text, at:now };
      const history = roomState(client.room);
      history.push(message);
      if (history.length > MAX_HISTORY) history.shift();
      broadcast(client.room, { type:"message", message });
      return;
    }
    if (data.type === "leave") {
      if (client.room) broadcast(client.room, { type:"system", text:client.nickname + " ha lasciato la stanza." });
      client.room = "";
    }
  });
  ws.on("close", () => {
    const client = clients.get(ws);
    if (client?.room) broadcast(client.room, { type:"system", text:client.nickname + " si è disconnesso." });
    clients.delete(ws);
  });
});

server.listen(PORT, "0.0.0.0", () => console.log("ROOMIX server listening on " + PORT));
