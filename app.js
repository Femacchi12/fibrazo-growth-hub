"use strict";
const apps=[
  ["FIBRAZO Forms","Formularios y relevamientos","https://fibrazo-forms.vercel.app/","M6 3h12v18H6z M9 8h6 M9 12h6 M9 16h4"],
  ["Exploración Territorial","Mapas y relevamiento territorial","https://fibrazo-forms.vercel.app/?view=map","M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15"],
  ["Competencia","Inteligencia comercial","https://femacchi12.github.io/dashboard-competencia-fibrazo/","M5 19V9 M12 19V5 M19 19v-7"],
  ["Impacto Social","Escuelas, fundaciones y socialización","https://femacchi12.github.io/dash-impacto-social-fibrazo/","M3 10l9-6 9 6-9 6z M6 12v5l6 3 6-3v-5"],
  ["Redmine","Seguimiento de tickets","https://femacchi12.github.io/dashboard-redmine/","M4 5h16v14H4z M8 9h8 M8 13h8"],
  ["Visuales FIBRAZO","Comparación de propuestas del Portal Mi Fibrazo","./visuales-fibrazo/","M3 5h8v14H3z M13 5h8v14h-8z M5 9h4 M15 9h4 M5 13h4 M15 13h4"],
  ["Tareas","Gestión de actividades corporativas",null,"M5 12l4 4 10-10"]
];
const get=id=>document.getElementById(id);
const status=get("status"), login=get("login"), logout=get("logout"), brand=get("brand");
brand.src="./fibrazo.svg";
function renderCatalog(){
  for(const [title,description,url,path] of apps){
    const article=document.createElement("article");
    const icon=document.createElementNS("http://www.w3.org/2000/svg","svg");
    icon.setAttribute("viewBox","0 0 24 24");
    icon.setAttribute("aria-hidden","true");
    const shape=document.createElementNS(icon.namespaceURI,"path");
    for(const [key,value] of Object.entries({d:path,fill:"none",stroke:"currentColor","stroke-width":"1.7","stroke-linejoin":"round","stroke-linecap":"round"}))shape.setAttribute(key,value);
    icon.append(shape);
    const heading=document.createElement("h2"),summary=document.createElement("p");
    heading.textContent=title;summary.textContent=description;
    const action=document.createElement(url?"a":"span");
    action.textContent=url?"Abrir dashboard ↗":"Enlace pendiente de confirmar";
    if(url){action.href=url;action.className="action";action.setAttribute("aria-label","Abrir "+title);}
    article.append(icon,heading,summary,action);
    get("catalog").append(article);
  }
}
const ALLOWED_DOMAIN="@fibrazo.com";
const OWNER_EMAIL="fernandoemacchi@gmail.com";
function isAuthorized(user){
  const email=String(user?.email||"").trim().toLowerCase();
  return !!user?.emailVerified && (email===OWNER_EMAIL || (/^[^@\s]+@fibrazo\.com$/.test(email) && email.endsWith(ALLOWED_DOMAIN)));
}
let deniedMessage="";
function setSession(user){
  const authorized=isAuthorized(user);
  get("signin").hidden=authorized;
  get("account").hidden=!user;
  get("identity").textContent=user?(user.email||"Sesión iniciada"):"";
  get("catalog").replaceChildren();
  get("catalog").hidden=!authorized;
  if(authorized)renderCatalog();
  login.disabled=false;
  if(user&&!authorized)deniedMessage="Acceso denegado. Inicia sesión con una cuenta @fibrazo.com autorizada.";
  if(authorized)deniedMessage="";
  status.textContent=deniedMessage;
}
try{
  firebase.initializeApp(window.FIBRAZO_FIREBASE_CONFIG);
  const auth=firebase.auth();
  auth.onAuthStateChanged(async user=>{
    setSession(user);
    if(user&&!isAuthorized(user)){
      try{await auth.signOut();}
      catch{status.textContent=deniedMessage+" Cierra la sesión para cambiar de cuenta.";}
    }
  },()=>{
    setSession(null);
    status.textContent="No se pudo comprobar la sesión.";
  });
  login.addEventListener("click",async()=>{
    login.disabled=true;
    deniedMessage="";
    status.textContent="Abriendo Google…";
    try{await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());}
    catch(error){status.textContent=error.code==="auth/unauthorized-domain"?"El dominio del portal no está habilitado en Firebase.":"No se pudo iniciar sesión. Puedes intentarlo nuevamente.";}
    finally{login.disabled=false;}
  });
  logout.addEventListener("click",async()=>{
    logout.disabled=true;
    try{await auth.signOut();}
    catch{status.textContent="No se pudo cerrar sesión. Intenta nuevamente.";}
    finally{logout.disabled=false;}
  });
}catch{status.textContent="El servicio de inicio de sesión no está disponible.";}
