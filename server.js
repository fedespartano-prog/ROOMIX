const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { WebSocketServer, WebSocket } = require("ws");

const ROOT = __dirname;
const WEB = path.join(ROOT, "web");
const PORT = Number(process.env.PORT || 3000);
const MAX_HISTORY = 50;
const MAX_MESSAGE = 700;
const MIME = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".json":"application/json; charset=utf-8", ".svg":"image/svg+xml" };

const ROOM_GROUPS = [
  { section:"blue", sectionName:"AREA BLU", category:"Piazza e socialità", rooms:["Ciao ROOMIX","Piazza Italia","Amicizia","Nuove conoscenze","Due chiacchiere","Salotto"] },
  { section:"blue", sectionName:"AREA BLU", category:"Età e community", rooms:["I 20 e dintorni","Over 30","Over 40","Over 50","Over 60","Amici senior"] },
  { section:"blue", sectionName:"AREA BLU", category:"Italia", rooms:["Nord Italia","Centro Italia","Sud Italia","Isole","Puglia","Campania","Lazio","Lombardia","Sicilia"] },
  { section:"blue", sectionName:"AREA BLU", category:"Interessi", rooms:["Musica","Cinema e serie TV","Sport","Calcio","Viaggi","Cucina","Libri e cultura","Videogiochi","Tempo libero"] },
  { section:"blue", sectionName:"AREA BLU", category:"Incontri e giochi", rooms:["Single","Amici Game","Quiz e giochi","Eventi e feste"] },
  { section:"red", sectionName:"AREA ROSSA · 18+", category:"Adulti", rooms:["Adulti 18+","Incontri adulti","Single adulti","Coppie adulti","Conversazioni 18+"] }
];
const ROOMS = ROOM_GROUPS.flatMap(group => group.rooms.map(name => ({ name, section:group.section, sectionName:group.sectionName, category:group.category, ageRestricted:group.section === "red" })));
const ROOM_NAMES = new Set(ROOMS.map(room => room.name));
const histories = new Map();
const clients = new Map();

function safeText(value, max) {
  return String(value || "").replace(/[<>\u0000-\u001f]/g, "").trim().slice(0, max);
}
function send(ws, data) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data));
}
function historyFor(room) {
  if (!histories.has(room)) histories.set(room, []);
  return histories.get(room);
}
function roomCounts() {
  const counts = {};
  for (const [, client] of clients) if (client.room) counts[client.room] = (counts[client.room] || 0) + 1;
  return counts;
}
function broadcast(room, data) {
  for (const [ws, client] of clients) if (client.room === room) send(ws, data);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/health") {
    res.writeHead(200, { "content-type":"application/json" });
    return res.end(JSON.stringify({ ok:true, service:"ROOMIX" }));
  }
  let requested;
  try { requested = decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname); }
  catch { res.writeHead(400); return res.end("Bad request"); }
  const file = path.resolve(WEB, "." + requested);
  if (!file.startsWith(WEB + path.sep) && file !== path.join(WEB, "index.html")) {
    res.writeHead(403); return res.end("Forbidden");
  }
  fs.readFile(file, (err, body) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, { "content-type":MIME[path.extname(file)] || "application/octet-stream", "x-content-type-options":"nosniff", "referrer-policy":"strict-origin-when-cross-origin" });
    res.end(body);
  });
});

const wss = new WebSocketServer({ server, maxPayload:16 * 1024 });
wss.on("connection", ws => {
  let lastMessageAt = 0;
  clients.set(ws, { nickname:"", room:"" });
  send(ws, { type:"hello", groups:ROOM_GROUPS, rooms:ROOMS });
  ws.on("message", raw => {
    let data;
    try { data = JSON.parse(raw.toString()); }
    catch { return send(ws, { type:"error", message:"Richiesta non valida." }); }
    const client = clients.get(ws);
    if (!client) return;
    if (data.type === "join") {
      const nickname = safeText(data.nickname, 24);
      const room = safeText(data.room, 48);
      const roomInfo = ROOMS.find(item => item.name === room);
      if (nickname.length < 2) return send(ws, { type:"error", message:"Il nickname deve avere almeno 2 caratteri." });
      if (!roomInfo || !ROOM_NAMES.has(room)) return send(ws, { type:"error", message:"Stanza non disponibile." });
      if (roomInfo.ageRestricted && data.ageConfirmed !== true) return send(ws, { type:"error", message:"Per entrare nell’Area rossa devi confermare di avere almeno 18 anni." });
      if (client.room) broadcast(client.room, { type:"system", text:client.nickname + " ha lasciato la stanza.", counts:roomCounts() });
      client.nickname = nickname;
      client.room = room;
      send(ws, { type:"joined", nickname, room, roomInfo, history:historyFor(room), counts:roomCounts() });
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
      const history = historyFor(client.room);
      history.push(message);
      if (history.length > MAX_HISTORY) history.shift();
      broadcast(client.room, { type:"message", message });
      return;
    }
    if (data.type === "leave") {
      if (client.room) broadcast(client.room, { type:"system", text:client.nickname + " ha lasciato la stanza.", counts:roomCounts() });
      client.room = "";
    }
  });
  ws.on("close", () => {
    const client = clients.get(ws);
    if (client?.room) broadcast(client.room, { type:"system", text:client.nickname + " si è disconnesso.", counts:roomCounts() });
    clients.delete(ws);
  });
});
server.listen(PORT, "0.0.0.0", () => console.log("ROOMIX listening on " + PORT));
