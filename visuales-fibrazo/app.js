"use strict";
const $=id=>document.getElementById(id);
const sections=[...document.querySelectorAll(".scenario-block")];
let userKey=null, choices={}, drafts=new Map();
const validEmail=email=>email==="fernandoemacchi@gmail.com" || /^[^@\s]+@fibrazo\.com$/i.test(email||"");
function updateReview(){
  for(const section of sections){
    const selected=choices[section.id];
    section.querySelectorAll("[data-option]").forEach(card=>{
      const isSelected=card.dataset.option===selected;
      card.classList.toggle("selected",isSelected);
      const b=card.querySelector("[data-select]");
      if(b){b.setAttribute("aria-pressed",String(isSelected));b.textContent=isSelected?"Seleccionada":"Elegir propuesta "+card.dataset.option;}
    });
  }
  $("review-count").textContent=Object.keys(choices).length+" de "+sections.length+" seleccionadas";
}
function save(){try{sessionStorage.setItem(userKey,JSON.stringify(choices));}catch{} updateReview();}
function fileImage(file,container){
  const img=document.createElement("img"),url=URL.createObjectURL(file);
  img.src=url;img.alt=file.name;img.addEventListener("load",()=>URL.revokeObjectURL(url),{once:true});container.append(img);
}
function addAlternative(section){
  const grid=section.querySelector(".proposal-grid");
  const count=grid.querySelectorAll("[data-option]").length;
  const letter= count<26?String.fromCharCode(65+count):String(count+1);
  const card=document.createElement("article");card.className="card draft-card";card.dataset.option=letter;
  const head=document.createElement("div");head.className="card-heading";
  const label=document.createElement("p");label.textContent="Alternativa local";
  const title=document.createElement("h3");title.textContent="Propuesta "+letter;
  head.append(label,title);
  const empty=document.createElement("div");empty.className="proposal-empty";
  const info=document.createElement("p");info.textContent="Añade una o varias imágenes para comparar este diseño.";
  const upload=document.createElement("label");upload.className="file-button";upload.textContent="Cargar imágenes";
  const input=document.createElement("input");input.type="file";input.accept="image/png,image/jpeg,image/webp";input.multiple=true;upload.append(input);
  empty.append(info,upload);
  const pics=document.createElement("div");pics.className="variant-stack";pics.hidden=true;
  const actions=document.createElement("div");actions.className="proposal-actions";
  const choose=document.createElement("button");choose.type="button";choose.dataset.select=letter;choose.textContent="Elegir propuesta "+letter;choose.disabled=true;choose.setAttribute("aria-pressed","false");
  actions.append(choose);
  input.addEventListener("change",()=>{
    const files=[...input.files].filter(f=>/^image\/(png|jpeg|webp)$/.test(f.type));
    if(!files.length)return;
    pics.replaceChildren();files.forEach(file=>fileImage(file,pics));pics.hidden=false;choose.disabled=false;
    info.textContent=files.length+" imagen(es) de prueba · solo en este navegador";
    drafts.set(section.id+":"+letter,files.map(f=>f.name));updateReview();
  });
  card.append(head,empty,pics,actions);grid.append(card);
  updateReview();
}
const ASSET_ORIGIN="https://fibrazo-visuales-portal.fe-macchi12.chatgpt.site";
let imageGeneration=0;
function noteText(message){
  const note=$("protected-note");note.textContent=message;note.hidden=!message;
}
function resetImages(){
  imageGeneration++;
  document.querySelectorAll("#workspace img[data-src]").forEach(img=>{
    img.removeAttribute("src");img.hidden=false;
    img.parentElement.querySelectorAll(".asset-link,.asset-missing").forEach(el=>el.remove());
  });
}
function missingImage(img){
  img.hidden=true;
  const note=document.createElement("div");note.className="asset-missing";note.textContent="No se pudo cargar esta imagen. Puedes volver a cargar la página o añadir una copia local.";
  const upload=document.createElement("label");upload.className="file-button";upload.textContent="Cargar copia local";
  const input=document.createElement("input");input.type="file";input.accept="image/png,image/jpeg,image/webp";upload.append(input);note.append(upload);
  img.after(note);
  input.addEventListener("change",()=>{const file=input.files[0];if(!file||!/^image\/(png|jpeg|webp)$/.test(file.type))return;const url=URL.createObjectURL(file);img.onload=()=>{img.hidden=false;note.hidden=true;URL.revokeObjectURL(url);};img.src=url;});
}
async function activateImages(user){
  const generation=++imageGeneration;
  const images=[...document.querySelectorAll("#workspace img[data-src]")];
  noteText("");
  let assets={};
  try{
    const token=await user.getIdToken();
    const result=await fetch(ASSET_ORIGIN+"/growth-assets",{headers:{"X-Fibrazo-Firebase-Token":token},mode:"cors",credentials:"omit",cache:"no-store",redirect:"error",signal:AbortSignal.timeout(20000)});
    if(!result.ok)throw Error("No disponible");
    assets=(await result.json()).assets||{};
  }catch{}
  if(generation!==imageGeneration)return;
  let loaded=0;
  for(const img of images){
    const url=new URL(img.dataset.src), asset=url.origin===ASSET_ORIGIN&&assets[url.pathname];
    if(asset&&/^image\/(png|webp)$/.test(asset.mime)&&typeof asset.data==="string"&&/^[A-Za-z0-9+/]+={0,2}$/.test(asset.data)){
      img.src="data:"+asset.mime+";base64,"+asset.data;
      img.addEventListener("error",()=>{if(generation===imageGeneration)missingImage(img);},{once:true});
      loaded++;
    }else missingImage(img);
  }
  noteText(loaded===images.length?"":"No se pudieron cargar todas las imágenes. Actualiza la página si alguna referencia no aparece.");
}
sections.forEach(section=>{
  section.addEventListener("click",e=>{
    const add=e.target.closest("[data-add]");
    if(add){addAlternative(section);return;}
    const button=e.target.closest("[data-select]");
    if(button&&!button.disabled){if(choices[section.id]===button.dataset.select)delete choices[section.id];else choices[section.id]=button.dataset.select;save();}
  });
  addAlternative(section);addAlternative(section);
});

// Highlight the current section while scrolling, without changing the URL.
const navLinks=[...document.querySelectorAll(".scenario-nav a")];
let navPending=false;
function updateNavigation(){
  navPending=false;
  if($("workspace").hidden||!sections.length)return;
  const offset=window.matchMedia("(max-width: 820px)").matches?110:55;
  let current=sections[0];
  for(const section of sections){
    if(section.getBoundingClientRect().top<=offset)current=section;else break;
  }
  if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-3)current=sections[sections.length-1];
  for(const link of navLinks){
    if(link.hash==="#"+current.id)link.setAttribute("aria-current","location");
    else link.removeAttribute("aria-current");
  }
}
function queueNavigation(){
  if(!navPending){navPending=true;requestAnimationFrame(updateNavigation);}
}
window.addEventListener("scroll",queueNavigation,{passive:true});
window.addEventListener("resize",queueNavigation);
window.addEventListener("hashchange",queueNavigation);
function setSession(user){
  resetImages();
  const authorized=!!user && user.emailVerified && validEmail((user.email||"").toLowerCase());
  $("gate").hidden=authorized;$("workspace").hidden=!authorized;$("logout").hidden=!user;
  $("account-name").textContent=user?.email||"";
  $("gate-message").textContent=user?"Usa una cuenta autorizada de FIBRAZO.":"Inicia sesión con tu correo corporativo.";
  $("login").disabled=false;
  if(authorized){
    userKey="fibrazo-visuales:review:"+user.uid;
    try{choices=JSON.parse(sessionStorage.getItem(userKey)||"{}");}catch{choices={};}
    // A local image draft does not persist if the page is closed or refreshed.
    for(const [key,value] of Object.entries(choices)){if(value!=="A")delete choices[key];}
    activateImages(user);updateReview();queueNavigation();
  }else{choices={};drafts.clear();updateReview();}
}
try{
  firebase.initializeApp(window.FIBRAZO_FIREBASE_CONFIG);const auth=firebase.auth();
  auth.onAuthStateChanged(setSession,()=>{setSession(null);$("gate-message").textContent="No se pudo comprobar la sesión.";});
  $("login").addEventListener("click",async()=>{
    $("login").disabled=true;
    try{await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());}
    catch{$("gate-message").textContent="No se pudo iniciar sesión. Intenta nuevamente.";}
    finally{$("login").disabled=false;}
  });
  $("logout").addEventListener("click",async()=>{await auth.signOut();location.reload();});
}catch{$("gate-message").textContent="El servicio de acceso no está disponible.";}
