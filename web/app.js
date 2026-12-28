const $ = s => document.querySelector(s);
const state = { ws:null, nickname:"", room:"", groups:[], rooms:[], reconnect:false };
$("#year").textContent = new Date().getFullYear();
function setStatus(s,ok=false){const e=$("#connection-state");e.textContent=s;e.classList.toggle("connected",ok)}
function send(data){if(state.ws?.readyState===WebSocket.OPEN)state.ws.send(JSON.stringify(data))}
function socketUrl(){return(location.protocol==="https:"?"wss://":"ws://")+location.host}
function connect(){
 if(state.ws&&[WebSocket.OPEN,WebSocket.CONNECTING].includes(state.ws.readyState))return;
 setStatus("CONNESSIONE…");const ws=new WebSocket(socketUrl());state.ws=ws;
 ws.addEventListener("open",()=>{setStatus("ONLINE",true);if(state.nickname&&state.room&&state.reconnect)join(state.room)});
 ws.addEventListener("message",e=>{let d;try{d=JSON.parse(e.data)}catch{return}handle(d)});
 ws.addEventListener("close",()=>{setStatus("DISCONNESSO");if(state.reconnect)setTimeout(connect,2500)});
 ws.addEventListener("error",()=>setStatus("ERRORE RETE"));
}
function render(){
 const directory=$("#room-directory"),select=$("#room-select"),dock=$("#dock-list");
 directory.replaceChildren();select.replaceChildren();dock.replaceChildren();
 state.groups.forEach(group=>{
  const section=document.createElement("section");section.className="room-group "+(group.section==="red"?"group-red":"group-blue");
  const heading=document.createElement("div");heading.className="group-heading";
  const title=document.createElement("h3");title.textContent=group.sectionName;
  const cat=document.createElement("span");cat.textContent=group.category;heading.append(title,cat);
  const grid=document.createElement("div");grid.className="room-grid";
  group.rooms.forEach(name=>{
   const tile=document.createElement("button");tile.type="button";tile.className="room-tile "+(group.section==="red"?"tile-red":"tile-blue");tile.dataset.room=name;
   const strong=document.createElement("strong");strong.textContent=name;const small=document.createElement("small");small.textContent=group.category+(group.section==="red"?" · 18+":"");tile.append(strong,small);tile.addEventListener("click",()=>selectRoom(name));grid.append(tile);
   const option=document.createElement("option");option.value=name;option.textContent=name;select.append(option);
   const quick=document.createElement("button");quick.type="button";quick.className="dock-room";quick.dataset.room=name;quick.textContent=name;quick.addEventListener("click",()=>join(name));dock.append(quick);
  });
  section.append(heading,grid);directory.append(section);
 });
 selectRoom(state.rooms[0]?.name);
}
function selectRoom(name){
 if(!name)return;$("#room-select").value=name;
 const room=state.rooms.find(r=>r.name===name);$("#age-row").classList.toggle("hidden",!room?.ageRestricted);$("#age-confirm").checked=false;
 $("#entry-message").textContent=room?.ageRestricted?"Area riservata ai maggiorenni: conferma di avere almeno 18 anni.":"Non usare dati personali nel nickname.";
 document.querySelectorAll(".room-tile").forEach(b=>b.classList.toggle("selected",b.dataset.room===name));
}
function join(name){
 const room=state.rooms.find(r=>r.name===name);if(!room)return;
 if(!state.nickname){selectRoom(name);$("#nickname").focus();$("#entry-message").textContent="Inserisci un nickname per entrare.";return}
 const ageConfirmed=room.ageRestricted&&$("#age-confirm").checked;
 if(room.ageRestricted&&!ageConfirmed){selectRoom(name);$("#entry-message").textContent="Conferma di avere almeno 18 anni per entrare nell’Area rossa.";$("#age-confirm").focus();return}
 state.room=name;state.reconnect=true;
 if(state.ws?.readyState===WebSocket.OPEN)send({type:"join",nickname:state.nickname,room:name,ageConfirmed:!!ageConfirmed});else connect();
}
function line(text,cls="system"){const p=document.createElement("p");p.className=cls;p.textContent=text;$("#messages").append(p);$("#messages").scrollTop=$("#messages").scrollHeight}
function message(m){const row=document.createElement("article");row.className="chat-message";const who=document.createElement("strong");who.textContent=m.nickname;const time=document.createElement("time");time.textContent=new Date(m.at).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"});const body=document.createElement("p");body.textContent=m.text;row.append(who,time,body);$("#messages").append(row);$("#messages").scrollTop=$("#messages").scrollHeight}
function handle(d){
 if(d.type==="hello"){state.groups=d.groups||[];state.rooms=d.rooms||[];render();return}
 if(d.type==="error"){ $("#entry-message").textContent=d.message;line(d.message);return}
 if(d.type==="joined"){
  state.room=d.room;$("#welcome").classList.add("hidden");$("#room-info").classList.add("hidden");$("#chat-panel").classList.remove("hidden");$("#room-dock").classList.remove("hidden");
  $("#active-room").textContent=d.room;$("#active-category").textContent=(d.roomInfo?.sectionName||"ROOMIX")+" · "+(d.roomInfo?.category||"");
  $("#messages").replaceChildren();(d.history||[]).forEach(message);$("#online-count").textContent=(d.counts?.[d.room]||1)+" online";
  document.querySelectorAll(".dock-room").forEach(b=>b.classList.toggle("active",b.dataset.room===d.room));return;
 }
 if(d.type==="message")message(d.message);
 if(d.type==="system"){line(d.text);if(d.counts)$("#online-count").textContent=(d.counts[state.room]||0)+" online"}
}
$("#entry-form").addEventListener("submit",e=>{e.preventDefault();const n=$("#nickname").value.trim();if(n.length<2){$("#entry-message").textContent="Il nickname deve avere almeno 2 caratteri.";return}state.nickname=n;join($("#room-select").value)});
$("#room-select").addEventListener("change",e=>selectRoom(e.target.value));
$("#message-form").addEventListener("submit",e=>{e.preventDefault();const input=$("#message-input"),text=input.value.trim();if(!text)return;send({type:"message",text});input.value="";input.focus()});
$("#leave-button").addEventListener("click",()=>{send({type:"leave"});state.reconnect=false;state.room="";$("#chat-panel").classList.add("hidden");$("#room-dock").classList.add("hidden");$("#welcome").classList.remove("hidden");$("#room-info").classList.remove("hidden")});
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));
connect();