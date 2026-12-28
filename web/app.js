const $ = (s) => document.querySelector(s);
const state = { ws:null, nickname:"", room:"", reconnect:false };
$("#year").textContent = new Date().getFullYear();
const statusEl = $("#connection-state");
function setStatus(text, ok=false) { statusEl.textContent=text; statusEl.classList.toggle("connected",ok); }
function socketUrl() { return (location.protocol === "https:" ? "wss://" : "ws://") + location.host; }
function connect() {
  if (state.ws && (state.ws.readyState===WebSocket.OPEN || state.ws.readyState===WebSocket.CONNECTING)) return;
  setStatus("CONNESSIONE…");
  const ws = new WebSocket(socketUrl()); state.ws=ws;
  ws.addEventListener("open",()=>{setStatus("ONLINE",true); if(state.nickname && state.room) send({type:"join",nickname:state.nickname,room:state.room});});
  ws.addEventListener("message",(event)=>{let data;try{data=JSON.parse(event.data)}catch{return} handle(data);});
  ws.addEventListener("close",()=>{setStatus("DISCONNESSO"); if(state.reconnect) setTimeout(connect,2500);});
  ws.addEventListener("error",()=>setStatus("ERRORE RETE"));
}
function send(data) { if(state.ws?.readyState===WebSocket.OPEN) state.ws.send(JSON.stringify(data)); }
function addLine(text, cls="system") { const p=document.createElement("p"); p.className=cls; p.textContent=text; $("#messages").append(p); $("#messages").scrollTop=$("#messages").scrollHeight; }
function addMessage(message) { const row=document.createElement("article");row.className="chat-message";const head=document.createElement("strong");head.textContent=message.nickname;const body=document.createElement("p");body.textContent=message.text;const time=document.createElement("time");time.textContent=new Date(message.at).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"});row.append(head,time,body);$("#messages").append(row);$("#messages").scrollTop=$("#messages").scrollHeight; }
function handle(data) {
 if(data.type==="hello") return;
 if(data.type==="error") { $("#entry-message").textContent=data.message; addLine(data.message); return; }
 if(data.type==="joined") { state.room=data.room; $("#welcome").classList.add("hidden");$("#chat-panel").classList.remove("hidden");$("#room-info").classList.add("hidden");$("#room-dock").classList.remove("hidden");document.querySelectorAll(".dock-room").forEach(button=>button.classList.toggle("active",button.dataset.room===data.room));$("#active-room").textContent=data.room;$("#messages").replaceChildren();(data.history||[]).forEach(addMessage);$("#online-count").textContent=(data.counts?.[data.room]||1)+" online";return; }
 if(data.type==="message") addMessage(data.message);
 if(data.type==="system") { addLine(data.text); if(data.counts?.[state.room]!==undefined) $("#online-count").textContent=data.counts[state.room]+" online"; }
}
$("#entry-form").addEventListener("submit",(event)=>{event.preventDefault();const nickname=$("#nickname").value.trim();if(nickname.length<2){$("#entry-message").textContent="Il nickname deve avere almeno 2 caratteri.";return;}state.nickname=nickname;state.room=$("#room-select").value;state.reconnect=true;if(state.ws?.readyState===WebSocket.OPEN)send({type:"join",nickname,room:state.room});else connect();});
$("#message-form").addEventListener("submit",(event)=>{event.preventDefault();const input=$("#message-input");const text=input.value.trim();if(!text)return;send({type:"message",text});input.value="";input.focus();});
$("#leave-button").addEventListener("click",()=>{send({type:"leave"});state.reconnect=false;state.room="";$("#chat-panel").classList.add("hidden");$("#room-dock").classList.add("hidden");$("#welcome").classList.remove("hidden");$("#room-info").classList.remove("hidden");});
document.querySelectorAll(".dock-room").forEach(button=>button.addEventListener("click",()=>{const room=button.dataset.room;if(!state.nickname||!room)return;state.room=room;if(state.ws?.readyState===WebSocket.OPEN)send({type:"join",nickname:state.nickname,room});else connect();}));
if("serviceWorker" in navigator) window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));
connect();
