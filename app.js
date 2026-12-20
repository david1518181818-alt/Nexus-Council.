import { Camera } from "@capacitor/camera";
import { Geolocation } from "@capacitor/geolocation";
import { PushNotifications } from "@capacitor/push-notifications";

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const AGENTS=["ESPACE","ATLAS","ECHO","TITAN","SAGE","NOVA","BEST-HEARTED"];
const PERMS=[["mic","Micrófono","Conversaciones por voz"],["camera","Cámara","Fotografías y funciones visuales"],["calendar","Calendario","Consultar y organizar eventos"],["contacts","Contactos","Buscar contactos autorizados"],["location","Ubicación","Mapas y servicios cercanos"],["notifications","Notificaciones","Avisos y recordatorios"],["files","Fotos y archivos","Adjuntar y guardar documentos"],["screen","Captura de pantalla","Compartir pantalla con autorización"],["accessibility","Accesibilidad","Navegación y acciones compatibles"],["bluetooth","Bluetooth","Accesorios y dispositivos"],["nearby","Dispositivos cercanos","Vinculación con PC y accesorios"],["alarms","Alarmas y reloj","Alarmas, temporizadores y recordatorios"],["phone","Teléfono y mensajes","Preparar llamadas y mensajes"],["wear","Reloj inteligente","Conexión con wearables"],["localnet","Red local","Comunicación segura con PC"]];
const KEY="nexus-council-state-v2";let state={chats:[],projects:[],prefs:{},current:null,filter:"all"};
try{state={...state,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch(e){try{const recovered=JSON.parse(localStorage.getItem("nexus-council-auto-backup-v1")||"null");if(recovered)state={...state,...recovered}}catch(restoreError){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
function id(){return "c"+Date.now()+Math.random().toString(16).slice(2,6)}
function allCouncil(members){return AGENTS.slice(0,6).every(a=>members.includes(a))}
function category(chat){return allCouncil(chat.members)?"family":chat.members.length===1?"individual":"group"}
function createChat(members,title){const chat={id:id(),members,title:title|| (allCouncil(members)?"FAMILIA · Nueva conversación":members.join(" + ")),messages:[],pinned:false,archived:false,locked:false,created:Date.now()};state.chats.unshift(chat);state.current=chat.id;save();render();return chat}
function current(){return state.chats.find(c=>c.id===state.current)||state.chats[0]}
function openChat(chatId){state.current=chatId;save();showScreen(category(current())==="family"?"home":"chats");render();openChatWindow()}
function openChatWindow(){const c=current();if(!c)return;modal("Chat · "+c.title,`<div class="chat-thread" id="thread"></div><textarea class="input-area" id="chatInput" placeholder="Escribe un mensaje..."></textarea><button class="primary" id="chatSend">Enviar</button><p class="notice">Gemini todavía no está conectado a este prototipo. Tus mensajes se guardan localmente en este dispositivo; no se inventan respuestas de IA.</p>`);const thread=$("#thread");c.messages.forEach(m=>{const d=document.createElement("div");d.className="chat-card";d.textContent=m.who+": "+m.text;thread.append(d)});$("#chatSend").onclick=()=>{const v=$("#chatInput").value.trim();if(!v)return;c.messages.push({who:"TÚ",text:v});save();closeModal();openChatWindow();};}
function renderList(target,type){const el=$(target);if(!el)return;el.innerHTML="";const items=state.chats.filter(c=>!c.archived&&category(c)===type).sort((a,b)=>(b.pinned-a.pinned)||b.created-a.created);if(!items.length){el.innerHTML='<div class="empty-state">Todavía no tienes conversaciones aquí. Crea un chat nuevo para comenzar.</div>';return}items.forEach(c=>{const b=document.createElement("button");b.className="chat-card";b.innerHTML=`<span class="chat-symbol">${type==="family"?"✧":type==="individual"?"◉":"◈"}</span><span class="chat-info"><b></b><small></small></span><span class="chat-meta">${c.pinned?"FIJADO":"ABRIR"}　›</span>`;b.querySelector("b").textContent=c.title;b.querySelector("small").textContent=c.members.join(" · ")+" · "+c.messages.length+" mensajes";b.onclick=()=>openChat(c.id);el.append(b)})}
function render(){renderList("#familyList","family");const el=$("#smallList");if(el){el.innerHTML="";state.chats.filter(c=>!c.archived&&(state.filter==="all"?category(c)!=="family":category(c)===state.filter)).sort((a,b)=>(b.pinned-a.pinned)||b.created-a.created).forEach(c=>{const b=document.createElement("button");b.className="chat-card";b.innerHTML='<span class="chat-symbol">◈</span><span class="chat-info"><b></b><small></small></span><span class="chat-meta">ABRIR　›</span>';b.querySelector("b").textContent=c.title;b.querySelector("small").textContent=c.members.join(" · ")+" · "+c.messages.length+" mensajes";b.onclick=()=>openChat(c.id);el.append(b)});if(!el.children.length)el.innerHTML='<div class="empty-state">No hay chats en esta categoría.</div>'}const recent=$("#recentChats");if(recent){recent.innerHTML="";state.chats.filter(c=>!c.archived).slice(0,5).forEach(c=>{const b=document.createElement("button");b.className="chat-card";b.innerHTML='<span class="chat-info"><b></b><small></small></span>';b.querySelector("b").textContent=c.title;b.querySelector("small").textContent=c.members.join(" · ");b.onclick=()=>openChat(c.id);recent.append(b)})}const projects=$("#projectList");if(projects){projects.innerHTML="";state.projects.forEach(p=>{const b=document.createElement("div");b.className="chat-card";b.innerHTML='<span class="chat-symbol">▣</span><span class="chat-info"><b></b><small></small></span>';b.querySelector("b").textContent=p.name;b.querySelector("small").textContent=p.description||"Proyecto";projects.append(b)});if(!projects.children.length)projects.innerHTML='<div class="empty-state">Todavía no has creado proyectos.</div>'}}
function showScreen(name){$$(".screen").forEach(s=>s.classList.toggle("active",s.id==="screen-"+name));$$(".bottom-nav button").forEach(b=>b.classList.toggle("active",b.dataset.tab===name));$("#sidebar").classList.remove("open");$("#scrim").classList.remove("show");$("#chatMenu").classList.add("hidden");window.scrollTo({top:0,behavior:"smooth"})}
$$("[data-screen]").forEach(b=>b.addEventListener("click",()=>showScreen(b.dataset.screen)));
$$(".bottom-nav button").forEach(b=>b.onclick=()=>showScreen(b.dataset.tab));
$("#menuBtn").onclick=()=>{$("#sidebar").classList.add("open");$("#scrim").classList.add("show")};$("#closeMenu").onclick=()=>{$("#sidebar").classList.remove("open");$("#scrim").classList.remove("show")};$("#scrim").onclick=$("#closeMenu").onclick;
function modal(title,html){$("#modalTitle").textContent=title;$("#modalBody").innerHTML=html;$("#modal").classList.remove("hidden")}
function closeModal(){$("#modal").classList.add("hidden")}$("#modalClose").onclick=closeModal;$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")closeModal()});
function newChatDialog(defaultFamily){const opts=AGENTS.map((a,i)=>`<label class="choice"><input type="checkbox" value="${a}" ${defaultFamily&&i<6?"checked":""}><span>${a}</span></label>`).join("");modal(defaultFamily?"Nuevo chat FAMILIA":"Crear chat individual o grupo",`<p class="notice">Elige quién participará. Si seleccionas a los seis agentes del Consejo, el chat aparecerá en Principal / FAMILIA. Si eliges uno o varios menos, aparecerá en Chats.</p><label>Nombre de la conversación</label><input id="chatTitle" placeholder="Ej. Ideas para mi proyecto"><div class="choices">${opts}</div><button id="makeChat" class="primary">Crear conversación</button>`);$("#makeChat").onclick=()=>{const members=$$("#modalBody input:checked").map(x=>x.value);if(!members.length){alert("Selecciona al menos un agente.");return}const title=$("#chatTitle").value.trim();const c=createChat(members,title);closeModal();showScreen(category(c)==="family"?"home":"chats");openChatWindow()}}
$("#newChat").onclick=()=>newChatDialog(true);$("#familyNew").onclick=()=>newChatDialog(true);$("#createSmall").onclick=()=>newChatDialog(false);
$("#chatMenuBtn").onclick=()=>$("#chatMenu").classList.toggle("hidden");
$("#chatMenu").addEventListener("click",e=>{const btn=e.target.closest("button[data-action]");if(!btn)return;const c=current();if(!c){alert("Abre o crea una conversación primero.");return}const act=btn.dataset.action;$("#chatMenu").classList.add("hidden");if(act==="pin"){c.pinned=!c.pinned;save();render();alert(c.pinned?"Chat fijado.":"Chat desfijado.")}else if(act==="lock"){c.locked=!c.locked;save();alert(c.locked?"Bloqueo visual activado en este prototipo.":"Bloqueo desactivado.")}else if(act==="archive"){c.archived=true;save();state.current=null;render();alert("Chat archivado localmente.")}else if(act==="delete"){if(confirm("¿Eliminar esta conversación de este dispositivo?")){state.chats=state.chats.filter(x=>x.id!==c.id);state.current=null;save();render()}}else if(act==="project"){if(!state.projects.length){alert("Primero crea un proyecto en el menú lateral.");return}modal("Agregar al proyecto",state.projects.map(p=>`<button class="wide-action" data-project="${p.id}">${p.name}</button>`).join(""));$$("[data-project]").forEach(b=>b.onclick=()=>{const p=state.projects.find(x=>x.id===b.dataset.project);p.chatIds=[...(p.chatIds||[]),c.id];save();closeModal();alert("Conversación agregada al proyecto.")})}else if(act==="find"){modal("Buscar en el chat",'<input id="findTerm" class="input-area" placeholder="Palabra o frase"><button id="doFind" class="primary">Buscar</button><div id="findResults"></div>');$("#doFind").onclick=()=>{$("#findResults").textContent=c.messages.filter(m=>m.text.toLowerCase().includes($("#findTerm").value.toLowerCase())).map(m=>m.who+": "+m.text).join(" · ")||"No se encontraron mensajes."}}else if(act==="files"){modal("Archivos cargados",'<div class="empty-state">Los archivos adjuntos se mostrarán aquí cuando se implemente la carga y biblioteca.</div>')}else if(act==="plugins"){showScreen("explore")}else if(act==="share"){modal("Compartir chat",'<p class="notice">La opción para crear un enlace compartible se activará cuando exista sincronización segura. Por ahora puedes copiar manualmente el contenido de tus mensajes.</p>')}else if(act==="home"){alert("Acceso al inicio previsto; se activará con la gestión de accesos directos Android.")}});
$$(".agent").forEach(b=>b.onclick=()=>{const a=b.dataset.agent;newChatDialog(false);const inp=$$("#modalBody input").find(x=>x.value===a);if(inp){$$('#modalBody input').forEach(x=>x.checked=x===inp)}});
$(".special-agent").onclick=()=>{const c=createChat(["BEST-HEARTED"],"BEST-HEARTED");showScreen("chats");openChatWindow()};
$$(".filter").forEach(b=>b.onclick=()=>{state.filter=b.dataset.filter;$$(".filter").forEach(x=>x.classList.toggle("active",x===b));render()});
$("#newProject").onclick=()=>{modal("Crear proyecto",'<label>Nombre del proyecto</label><input id="projectName" placeholder="Ej. Mi aplicación"><label>Descripción</label><input id="projectDesc" placeholder="¿En qué consiste?"><button id="saveProject" class="primary">Crear proyecto</button>');$("#saveProject").onclick=()=>{const name=$("#projectName").value.trim();if(!name)return;state.projects.unshift({id:id(),name,description:$("#projectDesc").value.trim(),chatIds:[]});save();render();closeModal()}};
$$("[data-code]").forEach(b=>b.onclick=()=>{$("#codeEditor").focus();$("#codeEditor").placeholder=b.dataset.code==="new"?"Comienza a escribir un nuevo archivo...":"Pega aquí el código que quieres "+b.dataset.code;});
$("#codeAsk").onclick=()=>alert($("#codeEditor").value.trim()?"Tu consulta está preparada. La revisión con IA se activará al conectar Gemini de forma segura.":"Escribe o pega código primero.");
$$("[data-pair]").forEach(b=>b.onclick=()=>{const kind=b.dataset.pair;modal("Vincular dispositivo",kind==="qr"?'<div class="empty-state">El lector QR se habilitará al implementar el módulo nativo de vinculación.</div>':kind==="network"?'<div class="empty-state">La búsqueda de red local necesita el servicio compañero de PC.</div>':'<label>Introduce el código de vinculación</label><input id="pairCode" placeholder="Código proporcionado por el otro dispositivo"><button class="primary" id="pairSubmit">Continuar</button>');if($("#pairSubmit"))$("#pairSubmit").onclick=()=>alert("El emparejamiento seguro se implementará con el servicio compañero. No se ha vinculado ningún dispositivo.")});
function renderPermissions(){const el=$("#permissionList");if(!el)return;el.innerHTML=PERMS.map(([id,name,desc])=>`<label class="permission-item"><span class="perm-icon">◇</span><div><b>${name}</b><small>${desc} · ${state.prefs[id]?"Preferencia activada":"No habilitada"}</small></div><input type="checkbox" data-perm="${id}" ${state.prefs[id]?"checked":""}></label>`).join("");$$("[data-perm]").forEach(x=>x.onchange=()=>{state.prefs[x.dataset.perm]=x.checked;save();renderPermissions()})}
renderPermissions();render();
window.addEventListener("load",()=>setTimeout(()=>$("#launch")?.classList.add("hide"),950));


// CONFIGURACIÓN REAL DE PERMISOS ANDROID (Capacitor)
const PERMISSION_FIRST_RUN_KEY = "nexus-council-permission-intro-v1";
const NATIVE_PERMISSION_ITEMS = [
  ["microphone","Micrófono","Para hablar con los asistentes por voz."],
  ["camera","Cámara","Para funciones visuales y tomar fotografías."],
  ["location","Ubicación","Solo para funciones que dependan de tu ubicación."],
  ["notifications","Notificaciones","Para avisos y recordatorios."]
];
function permissionStatusLabel(value) {
  if (value === "granted") return "Permitido";
  if (value === "denied") return "Denegado";
  if (value === "prompt" || value === "prompt-with-rationale") return "Aún no solicitado";
  return "Estado no disponible";
}
async function requestNativePermission(kind) {
  const native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  if (!native) {
    alert("Esta solicitud real aparece dentro de la APK Android instalada. En la vista web no se pueden conceder permisos Android.");
    return;
  }
  try {
    if (kind === "microphone") {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("El micrófono no está disponible en este dispositivo.");
      const stream = await navigator.mediaDevices.getUserMedia({audio:true});
      stream.getTracks().forEach(track => track.stop());
    } else if (kind === "camera") {
      await Camera.requestPermissions({permissions:["camera"]});
    } else if (kind === "location") {
      await Geolocation.requestPermissions();
    } else if (kind === "notifications") {
      const result = await PushNotifications.requestPermissions();
      if (result.receive === "granted") console.info("Notificaciones autorizadas; falta conectar el servicio de avisos.");
    }
    await refreshNativePermissionList();
  } catch (error) {
    console.warn("Permission request:", kind, error);
    alert("Android no concedió ese permiso o la función no está disponible. Puedes revisarlo después en Ajustes > Aplicaciones > NEXUS COUNCIL > Permisos.");
    await refreshNativePermissionList();
  }
}
async function getNativePermissionStatus(kind) {
  try {
    if (kind === "microphone") {
      if (navigator.permissions && navigator.permissions.query) {
        const result = await navigator.permissions.query({name:"microphone"});
        return result.state;
      }
      return "prompt";
    }
    if (kind === "camera") return (await Camera.checkPermissions()).camera;
    if (kind === "location") return (await Geolocation.checkPermissions()).location;
    if (kind === "notifications") return (await PushNotifications.checkPermissions()).receive;
  } catch (e) {}
  return "prompt";
}
async function refreshNativePermissionList() {
  const el = document.querySelector("#permissionList");
  if (!el) return;
  const native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  el.innerHTML = "";
  for (const [kind,name,desc] of NATIVE_PERMISSION_ITEMS) {
    const status = native ? await getNativePermissionStatus(kind) : "prompt";
    const card = document.createElement("div");
    card.className = "permission-item";
    const info = document.createElement("div");
    info.innerHTML = "<b></b><small></small>";
    info.querySelector("b").textContent = name;
    info.querySelector("small").textContent = desc + " · " + (native ? permissionStatusLabel(status) : "Disponible al instalar la APK");
    const button = document.createElement("button");
    button.className = "textbtn";
    button.textContent = status === "granted" ? "Permitido" : "Activar";
    button.disabled = status === "granted";
    button.onclick = () => requestNativePermission(kind);
    card.append(info,button);
    el.append(card);
  }
}
function showFirstLaunchPermissionIntro() {
  if (localStorage.getItem(PERMISSION_FIRST_RUN_KEY) === "done") return;
  modal("Antes de comenzar", '<p class="notice">Para preparar NEXUS COUNCIL, primero puedes autorizar sus funciones básicas. Android mostrará sus propias ventanas oficiales y tú decides si permites o rechazas cada acceso.</p><div class="permission-item"><div><b>Micrófono</b><small>Conversaciones por voz.</small></div></div><div class="permission-item"><div><b>Cámara</b><small>Funciones visuales.</small></div></div><div class="permission-item"><div><b>Ubicación</b><small>Funciones que la necesiten.</small></div></div><div class="permission-item"><div><b>Notificaciones</b><small>Avisos y recordatorios.</small></div></div><p class="notice">No pediremos contactos, llamadas ni accesibilidad ahora. Esos permisos son delicados y solo se solicitarán cuando exista una función que los necesite.</p><button id="startPermissionSetup" class="primary">Configurar permisos</button><button id="laterPermissionSetup" class="wide-action">Ahora no</button>');
  document.querySelector("#startPermissionSetup").onclick = async () => {
    closeModal();
    localStorage.setItem(PERMISSION_FIRST_RUN_KEY,"done");
    showScreen("permissions");
    for (const kind of ["microphone","camera","location","notifications"]) await requestNativePermission(kind);
    await refreshNativePermissionList();
  };
  document.querySelector("#laterPermissionSetup").onclick = () => {
    localStorage.setItem(PERMISSION_FIRST_RUN_KEY,"done");
    closeModal();
  };
}
renderPermissions = refreshNativePermissionList;
refreshNativePermissionList();
window.addEventListener("load", () => setTimeout(showFirstLaunchPermissionIntro, 1100));


/* Navegación y acciones de las pantallas del diseño de referencia */
const AGENT_INFO={
 ESPACE:["Coordinador y asistente principal. Responde cuando lo llamas y organiza las funciones del teléfono con tu autorización.","#55c7ff"],
 ATLAS:["Estrategia y planificación. Te ayuda a ordenar objetivos y tomar decisiones con claridad.","#58c9ff"],
 ECHO:["Análisis y pensamiento crítico. Examina ideas, compara posibilidades y explica sus conclusiones.","#ae82ff"],
 TITAN:["Programación y tecnología. Te acompaña al crear, revisar y entender código.","#ffc86d"],
 SAGE:["Guía de conocimiento. Enseña, investiga y explica temas paso a paso.","#62e8dc"],
 NOVA:["Creatividad y diseño. Te ayuda a imaginar conceptos, historias y soluciones originales.","#79baff"]
};
function openAgentProfile(name){
 const info=AGENT_INFO[name]||["Tu compañero especial del universo NEXUS.","#e89bff"];
 $("#agentName").textContent=name;
 $("#agentDescription").textContent=info[0];
 $("#agentOrb").textContent=name==="ESPACE"?"◉":name==="ATLAS"?"◐":name==="ECHO"?"◒":name==="TITAN"?"⬡":name==="SAGE"?"◌":"✧";
 $("#agentOrb").style.borderColor=info[1];
 $("#agentOrb").style.boxShadow="0 0 32px "+info[1];
 $("#talkToAgent").onclick=()=>{const c=createChat([name],name);showScreen("chats");openChatWindow()};
 showScreen("agent");
}
$$(".agent").forEach(b=>b.onclick=()=>openAgentProfile(b.dataset.agent));
$(".special-agent").onclick=()=>showScreen("besthearted");
$$("[data-action-home='voice']").forEach(b=>b.onclick=async()=>{
 showScreen("permissions");
 await requestNativePermission("microphone");
 alert("El permiso de micrófono se ha solicitado. La conversación de voz con Gemini se activará cuando conectemos el motor de IA.");
});
function renderMemories(kind="all"){
 const el=$("#memoryList");if(!el)return;el.innerHTML="";
 const items=state.chats.filter(c=>!c.archived).flatMap(c=>c.messages.map(m=>({chat:c,message:m}))).reverse();
 if(kind==="voice"||kind==="photo"){el.innerHTML='<div class="empty-state">Todavía no hay '+(kind==="voice"?"grabaciones de voz":"fotos")+" guardadas."+'</div>';return}
 if(!items.length){el.innerHTML='<div class="empty-state">Tus conversaciones guardadas aparecerán aquí.</div>';return}
 items.forEach(({chat,message})=>{const card=document.createElement("button");card.className="chat-card";card.innerHTML='<span class="chat-symbol">✧</span><span class="chat-info"><b></b><small></small></span><span class="chat-meta">›</span>';card.querySelector("b").textContent=chat.title;card.querySelector("small").textContent=message.who+": "+message.text;card.onclick=()=>openChat(chat.id);el.append(card)});
}
$$("[data-memory-filter]").forEach(b=>b.onclick=()=>{$$("[data-memory-filter]").forEach(x=>x.classList.toggle("active",x===b));renderMemories(b.dataset.memoryFilter)});
const oldShowScreen=showScreen;
showScreen=function(name){oldShowScreen(name);if(name==="memories")renderMemories();if(name==="settings")refreshNativePermissionList()};
$("#resetPrefs")?.addEventListener("click",()=>{if(confirm("¿Restablecer las preferencias visuales y de la aplicación?")){state.prefs={};save();alert("Preferencias locales restablecidas.");}});
$("#settingNotifications")?.addEventListener("change",async e=>{if(e.target.checked)await requestNativePermission("notifications");});
$$("[data-screen='settings']").forEach(b=>b.addEventListener("click",()=>showScreen("settings")));

$('#familyNewCouncil')?.addEventListener('click',()=>newChatDialog(true));


/* NEXUS LOCAL-FIRST: conexión, voz local, respaldo y diagnóstico */
const AUTO_BACKUP_KEY="nexus-council-auto-backup-v1";
const SYSTEM_LABELS={online:"Con Internet · Gemini disponible al conectar la API",offline:"Sin Internet · modo local activo"};
const baseSave=save;
save=function(){
  baseSave();
  try{localStorage.setItem(AUTO_BACKUP_KEY,JSON.stringify({chats:state.chats,projects:state.projects,prefs:state.prefs,current:state.current,filter:state.filter,backupAt:Date.now()}));}
  catch(e){console.warn("No se pudo actualizar el respaldo local",e);}
};
function connectionState(){
 const online=navigator.onLine!==false;
 const node=document.querySelector("#networkState");
 if(node){node.textContent=online?"● Conectado":"● Sin Internet · Modo local";node.classList.toggle("offline",!online);}
 const badge=document.querySelector("#systemStatus");
 if(badge && !badge.dataset.report){badge.innerHTML='<div class="system-line"><b>Conectividad</b><span>'+(online?"Con Internet":"Sin Internet · modo local")+'</span></div><div class="system-line"><b>Almacenamiento</b><span>Chats guardados en este teléfono</span></div><div class="system-line"><b>Voz de respaldo</b><span>'+(window.speechSynthesis?"Sí, si Android tiene una voz instalada":"No disponible en este WebView")+'</span></div>';}
}
window.addEventListener("online",connectionState);
window.addEventListener("offline",connectionState);
function speakLocal(text){
 return new Promise((resolve,reject)=>{
  if(!("speechSynthesis" in window)){reject(new Error("El teléfono no ofrece síntesis de voz en esta aplicación."));return;}
  try{
   window.speechSynthesis.cancel();
   const utterance=new SpeechSynthesisUtterance(String(text||"").slice(0,1800));
   utterance.lang="es-ES";utterance.rate=1;utterance.pitch=1;
   const voices=window.speechSynthesis.getVoices();
   const spanish=voices.find(v=>/^es(-|_)/i.test(v.lang))||voices.find(v=>/spanish|español/i.test(v.name));
   if(spanish)utterance.voice=spanish;
   utterance.onend=resolve;utterance.onerror=()=>reject(new Error("La voz local no pudo reproducirse."));
   window.speechSynthesis.speak(utterance);
  }catch(e){reject(e);}
 });
}
function backupPayload(){
 return {format:"nexus-council-backup",version:1,createdAt:new Date().toISOString(),data:{chats:state.chats,projects:state.projects,prefs:state.prefs,current:state.current,filter:state.filter}};
}
function exportLocalBackup(){
 const blob=new Blob([JSON.stringify(backupPayload(),null,2)],{type:"application/json"});
 const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="NEXUS-COUNCIL-respaldo.json";a.click();URL.revokeObjectURL(url);
}
function validateAndRepairState(candidate){
 const fixed={...candidate};
 if(!Array.isArray(fixed.chats))fixed.chats=[];
 if(!Array.isArray(fixed.projects))fixed.projects=[];
 if(!fixed.prefs||typeof fixed.prefs!=="object"||Array.isArray(fixed.prefs))fixed.prefs={};
 fixed.chats=fixed.chats.filter(c=>c&&typeof c==="object"&&typeof c.id==="string"&&Array.isArray(c.messages)&&Array.isArray(c.members));
 fixed.projects=fixed.projects.filter(p=>p&&typeof p==="object"&&typeof p.name==="string");
 fixed.chats.forEach(c=>{c.messages=c.messages.filter(m=>m&&typeof m.text==="string"&&typeof m.who==="string");});
 return fixed;
}
function runLocalDiagnostics(){
 const checks=[
  ["Aplicación JavaScript",typeof showScreen==="function"],
  ["Almacenamiento local",!!window.localStorage],
  ["Conversaciones",Array.isArray(state.chats)],
  ["Respaldo automático",!!localStorage.getItem(AUTO_BACKUP_KEY)],
  ["Motor de voz local",!!window.speechSynthesis],
  ["Estado de conexión",true]
 ];
 const node=$("#systemStatus");if(!node)return;
 node.dataset.report="yes";
 node.innerHTML=checks.map(([name,ok])=>'<div class="system-line"><b>'+name+'</b><span class="'+(ok?"ok":"offline")+'">'+(ok?"Correcto":"Revisar")+'</span></div>').join("")+'<p class="notice">Conexión: '+(navigator.onLine?"con Internet":"sin Internet")+'. Gemini no puede responder sin conexión ni hasta configurar su API.</p>';
 return checks.every(x=>x[1]);
}
function repairLocalData(){
 try{
  const currentCandidate={chats:state.chats,projects:state.projects,prefs:state.prefs,current:state.current,filter:state.filter};
  let repaired=validateAndRepairState(currentCandidate);
  if(!repaired.chats.length&&!repaired.projects.length){
   const snapshot=JSON.parse(localStorage.getItem(AUTO_BACKUP_KEY)||"null");
   if(snapshot)repaired=validateAndRepairState(snapshot);
  }
  state={...state,...repaired};
  save();render();renderPermissions();
  const node=$("#systemStatus");if(node){node.dataset.report="yes";node.innerHTML='<div class="system-line"><b>Revisión de datos</b><span class="ok">Completada</span></div><p class="notice">ESPACE revisó la estructura local y corrigió campos inválidos cuando fue posible. No se borraron tus conversaciones válidas.</p>';}
  return true;
 }catch(e){console.error("Reparación local",e);alert("No se pudo reparar automáticamente. Conserva tu archivo de respaldo y solicita revisión.");return false;}
}
$("#runDiagnostics")?.addEventListener("click",runLocalDiagnostics);
$("#repairLocal")?.addEventListener("click",repairLocalData);
$("#exportBackup")?.addEventListener("click",exportLocalBackup);
$("#importBackup")?.addEventListener("click",()=>$("#backupFile")?.click());
$("#backupFile")?.addEventListener("change",async e=>{
 const file=e.target.files?.[0];if(!file)return;
 try{
  const parsed=JSON.parse(await file.text());
  const data=parsed?.format==="nexus-council-backup"?parsed.data:parsed;
  if(!data||!Array.isArray(data.chats)||!Array.isArray(data.projects))throw new Error("Formato no reconocido");
  if(!confirm("Restaurar este respaldo reemplazará los datos locales actuales. ¿Continuar?"))return;
  state={...state,...validateAndRepairState(data)};save();render();alert("Respaldo restaurado en este teléfono.");
 }catch(err){alert("No se pudo leer el respaldo. Comprueba que sea un archivo JSON de NEXUS COUNCIL.");}
 e.target.value="";
});
const originalOpenChatWindow=openChatWindow;
openChatWindow=function(){
 originalOpenChatWindow();
 const send=$("#chatSend"),input=$("#chatInput");
 if(!send||!input)return;
 const previous=send.onclick;
 send.onclick=()=>{
  const text=input.value.trim();if(!text)return;
  const chat=current();if(!chat)return;
  chat.messages.push({who:"TÚ",text});save();
  closeModal();originalOpenChatWindow();
  if(!navigator.onLine){
   const offlineMessage="Ahora estás sin Internet. Puedo conservar tus mensajes y usar la voz local del teléfono, pero Gemini necesita conexión para generar una respuesta.";
   chat.messages.push({who:"ESPACE · MODO LOCAL",text:offlineMessage});save();closeModal();originalOpenChatWindow();
   speakLocal(offlineMessage).catch(()=>{});
  }
 };
};
$$("[data-action-home='voice']").forEach(b=>b.onclick=async()=>{
 try{await requestNativePermission("microphone");await speakLocal("Hola. La voz local de respaldo de NEXUS está disponible.");}
 catch(e){alert("No se pudo iniciar la voz local. Revisa si Android tiene instalado un motor de texto a voz y una voz en español.");}
});
connectionState();
window.addEventListener("load",()=>{connectionState();try{save();}catch(e){}});


// NEXUS COUNCIL · Gemini real y accesibilidad visual
const NEXUS_GEMINI_KEY = "nexus-council-gemini-key-v1";
const NEXUS_GEMINI_MODEL = "gemini-2.5-flash";
function nexusGetGeminiKey(){ return localStorage.getItem(NEXUS_GEMINI_KEY)||""; }
function nexusAgentInstruction(chat){
 const names=(chat.members||["ESPACE"]).join(", ");
 const descriptions={
 ESPACE:"Eres ESPACE, coordinador principal: directo, útil y respetuoso.",
 ATLAS:"Eres ATLAS: estrategia, planificación y organización.",
 ECHO:"Eres ECHO: análisis crítico, razonamiento claro y comparación.",
 TITAN:"Eres TITAN: programación, tecnología y explicación de código.",
 SAGE:"Eres SAGE: enseñanza y conocimiento paso a paso.",
 NOVA:"Eres NOVA: creatividad, diseño e ideas originales.",
 "BEST-HEARTED":"Eres BEST-HEARTED: compañero amable, positivo y atento; no sustituyes apoyo humano."
 };
 return "Eres parte de NEXUS COUNCIL. Responde en español latinoamericano, con claridad y sin inventar acciones que no puedes ejecutar. Miembros activos: "+names+". "+(chat.members||[]).map(n=>descriptions[n]||"").join(" ");
}
async function nexusGeminiRequest(contents, systemInstruction){
 const key=nexusGetGeminiKey();
 if(!key) throw new Error("Falta configurar la clave de Gemini en Ajustes > Conexión con Gemini.");
 const url="https://generativelanguage.googleapis.com/v1beta/models/"+NEXUS_GEMINI_MODEL+":generateContent?key="+encodeURIComponent(key);
 const response=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({systemInstruction:{parts:[{text:systemInstruction}]},contents:contents,generationConfig:{temperature:0.7,maxOutputTokens:2048}})});
 const data=await response.json().catch(()=>({}));
 if(!response.ok){const msg=data.error&&data.error.message?data.error.message:"Error HTTP "+response.status;throw new Error(msg);}
 const answer=(data.candidates||[])[0]?.content?.parts?.map(p=>p.text||"").join("").trim();
 if(!answer) throw new Error("Gemini no devolvió texto. Comprueba el modelo y los límites de tu API.");
 return answer;
}
function nexusAddChatBubble(thread,who,text){
 const d=document.createElement("div");d.className="chat-card";const b=document.createElement("b");b.textContent=who+": ";const span=document.createElement("span");span.textContent=text;d.append(b,span);thread.append(d);thread.scrollTop=thread.scrollHeight;
}
function nexusRenderAccount(){
 const status=document.querySelector("#geminiStatus");if(!status)return;
 status.textContent=nexusGetGeminiKey()?"Clave guardada solo en este dispositivo. Pulsa Probar conexión.":"Todavía no hay una clave guardada en este dispositivo.";
}
function nexusInstallGeminiSettings(){
 const screen=document.querySelector("#screen-account");if(!screen||document.querySelector("#nexusGeminiPanel"))return;
 const panel=document.createElement("div");panel.id="nexusGeminiPanel";panel.className="settings-list";
 panel.innerHTML='<h3>Conexión con Gemini</h3><p class="notice">La clave de GitHub Actions no llega automáticamente a la APK. Pega aquí tu clave de Google AI Studio para usarla en este teléfono. Se guarda localmente y no se escribe en GitHub.</p><label class="field-label" for="nexusGeminiKey">Clave API de Gemini</label><input id="nexusGeminiKey" class="input-area" type="password" autocomplete="off" placeholder="Pega tu API key aquí"><div class="row"><button id="nexusSaveGemini" class="primary">Guardar clave</button><button id="nexusTestGemini" class="secondary">Probar conexión</button></div><button id="nexusRemoveGemini" class="wide-action">Eliminar clave de este teléfono</button><p id="geminiStatus" class="notice" aria-live="polite"></p><p class="notice">Aviso: una clave usada directamente en una APK puede extraerse de un dispositivo. Para publicar la aplicación, lo correcto es mover la llamada a un servidor seguro con la clave guardada allí.</p><h3>Accesibilidad visual</h3><label>Tamaño del texto<select id="nexusTextSize"><option value="normal">Normal</option><option value="large">Grande</option><option value="xlarge">Muy grande</option></select></label><label>Alto contraste<input id="nexusContrast" type="checkbox"></label><label>Reducir animaciones<input id="nexusMotion" type="checkbox"></label>';
 screen.append(panel);
 const keyInput=document.querySelector("#nexusGeminiKey");
 document.querySelector("#nexusSaveGemini").onclick=()=>{const value=keyInput.value.trim();if(!value){alert("Pega tu clave API primero.");return;}localStorage.setItem(NEXUS_GEMINI_KEY,value);keyInput.value="";nexusRenderAccount();alert("Clave guardada en este teléfono.");};
 document.querySelector("#nexusRemoveGemini").onclick=()=>{localStorage.removeItem(NEXUS_GEMINI_KEY);nexusRenderAccount();alert("Clave eliminada de este teléfono.");};
 document.querySelector("#nexusTestGemini").onclick=async()=>{const status=document.querySelector("#geminiStatus");status.textContent="Probando conexión…";try{const result=await nexusGeminiRequest([{role:"user",parts:[{text:"Responde exactamente: Conexión correcta."}]}],"Responde de forma breve.");status.textContent="Conexión correcta: "+result;}catch(e){status.textContent="No se pudo conectar: "+e.message;}};
 const prefs=state.prefs||{};
 const size=document.querySelector("#nexusTextSize");size.value=prefs.textSize||"normal";
 const contrast=document.querySelector("#nexusContrast");contrast.checked=!!prefs.highContrast;
 const motion=document.querySelector("#nexusMotion");motion.checked=!!prefs.reduceMotion;
 function applyA11y(){document.documentElement.classList.toggle("nexus-large-text",size.value!=="normal");document.documentElement.classList.toggle("nexus-xlarge-text",size.value==="xlarge");document.documentElement.classList.toggle("nexus-high-contrast",contrast.checked);document.documentElement.classList.toggle("nexus-reduce-motion",motion.checked);state.prefs.textSize=size.value;state.prefs.highContrast=contrast.checked;state.prefs.reduceMotion=motion.checked;save();}
 [size,contrast,motion].forEach(el=>el.addEventListener("change",applyA11y));applyA11y();nexusRenderAccount();
}
const nexusPreviousOpenChatWindow=openChatWindow;
openChatWindow=function(){
 nexusPreviousOpenChatWindow();
 const send=document.querySelector("#chatSend"),input=document.querySelector("#chatInput"),thread=document.querySelector("#thread");
 if(!send||!input||!thread)return;
 send.onclick=async()=>{
  const prompt=input.value.trim();if(!prompt)return;
  const chat=current();if(!chat)return;
  chat.messages.push({who:"TÚ",text:prompt});save();input.value="";
  nexusAddChatBubble(thread,"TÚ",prompt);
  const wait=document.createElement("div");wait.className="notice";wait.textContent="ESPACE está consultando Gemini…";thread.append(wait);
  send.disabled=true;
  try{
   const history=chat.messages.slice(-24).map(m=>({role:m.who==="TÚ"?"user":"model",parts:[{text:m.text}]}));
   const answer=await nexusGeminiRequest(history,nexusAgentInstruction(chat));
   wait.remove();chat.messages.push({who:(chat.members||["ESPACE"]).join(" + "),text:answer});save();
   nexusAddChatBubble(thread,(chat.members||["ESPACE"]).join(" + "),answer);
   if(state.prefs&&state.prefs.voiceReplies) speakLocal(answer).catch(()=>{});
  }catch(error){
   wait.remove();const message="No pude obtener respuesta de Gemini: "+error.message;
   chat.messages.push({who:"SISTEMA",text:message});save();nexusAddChatBubble(thread,"SISTEMA",message);
  }finally{send.disabled=false;input.focus();}
 };
};
const nexusOldShowScreen=showScreen;
showScreen=function(name){nexusOldShowScreen(name);if(name==="account")nexusInstallGeminiSettings();};
window.addEventListener("load",()=>{nexusInstallGeminiSettings();});
