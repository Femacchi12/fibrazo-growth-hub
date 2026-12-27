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
function activateImages(){
  document.querySelectorAll("#workspace img[data-src]").forEach(img=>{
    if(img.getAttribute("src")) return;
    const url=img.dataset.src;
    const link=document.createElement("a");link.href=url;link.textContent="Abrir imagen protegida";link.className="asset-link";link.target="_blank";link.rel="noopener";
    img.addEventListener("error",()=>{
      img.hidden=true;
      const note=document.createElement("div");note.className="asset-missing";note.textContent="Vista protegida. Abre la imagen con tu sesión autorizada o cárgala localmente.";
      const upload=document.createElement("label");upload.className="file-button";upload.textContent="Cargar copia local";
      const input=document.createElement("input");input.type="file";input.accept="image/png,image/jpeg,image/webp";upload.append(input);note.append(upload);img.after(note);
      input.addEventListener("change",()=>{const file=input.files[0];if(!file||!/^image\/(png|jpeg|webp)$/.test(file.type))return;const url=URL.createObjectURL(file);img.onload=()=>{img.hidden=false;note.hidden=true;URL.revokeObjectURL(url);};img.src=url;});
    },{once:true});
    img.after(link);img.src=url;
  });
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
$("export-review").addEventListener("click",()=>{
  const payload=sections.map(s=>({escenario:s.id,titulo:s.querySelector("h2").innerText,preferida:choices[s.id]||null,archivos:drafts.get(s.id+":"+choices[s.id])||[]}));
  const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}));
  const a=document.createElement("a");a.href=url;a.download="seleccion-visuales-fibrazo.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
function setSession(user){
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
    activateImages();updateReview();
  }else{choices={};drafts.clear();updateReview();}
}
try{
  firebase.initializeApp(window.FIBRAZO_FIREBASE_CONFIG);const auth=firebase.auth();
  auth.onAuthStateChanged(setSession,()=>{$("gate-message").textContent="No se pudo comprobar la sesión.";});
  $("login").addEventListener("click",async()=>{
    $("login").disabled=true;
    try{await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());}
    catch{$("gate-message").textContent="No se pudo iniciar sesión. Intenta nuevamente.";}
    finally{$("login").disabled=false;}
  });
  $("logout").addEventListener("click",async()=>{await auth.signOut();location.reload();});
}catch{$("gate-message").textContent="El servicio de acceso no está disponible.";}
