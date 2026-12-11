
const KEY='24diasAna_v3',ZONE='America/Mexico_City',FIRST='2026-12-02';
const $=id=>document.getElementById(id);let currentDay=null;

function today(){
 const p=new Intl.DateTimeFormat('en-CA',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const o=Object.fromEntries(p.map(x=>[x.type,x.value]));
 return `${o.year}-${o.month}-${o.day}`;
}

function dayNo(){
 let p=today().split('-');
 return p[1]==='12'?+p[2]:0;
}

function state(){
 try{return JSON.parse(localStorage.getItem(KEY))||{opened:[],daily:{},answers:{}}}
 catch{return {opened:[],daily:{},answers:{}}}
}

function save(s){localStorage.setItem(KEY,JSON.stringify(s))}

// Sorpresas acumulables desde el 2 hasta el 23 de diciembre.
function allowance(){
 return Math.min(23,Math.max(0,dayNo()));
}

function hint(){
 let s=state();
 let opened=s.opened.filter(n=>n!==24).length;
 let left=Math.max(0,allowance()-opened);

 $('daily-hint').textContent=left
 ?`Tienes ${left} ${left===1?'sorpresa disponible':'sorpresas disponibles'} para ponerte al corriente. Puedes abrirlas cuando quieras. ❤️`
 :'Ya descubriste todas las sorpresas disponibles hasta hoy. Mañana habrá otra. ❤️';
}

function render(){
 let s=state();
 $('grid').innerHTML='';

 window.SURPRISES.forEach(x=>{
  let opened=s.opened.includes(x.day);
  let locked=x.day===24&&dayNo()<24;

  let b=document.createElement('button');
  b.className='door'+(opened?' opened':'')+(x.day===24?' final':'');
  b.disabled=locked;

  b.innerHTML=`<span class="ico">${opened?'✦':locked?'🔒':x.day===24?'🎁':'🎀'}</span><span class="num">${String(x.day).padStart(2,'0')}</span><small>${opened?'Abierto':locked?'Hasta el 24':x.day===24?'Regalo final':'Una sorpresa'}</small>`;

  b.addEventListener('click',()=>open(x.day));
  $('grid').appendChild(b);
 });

 let count=s.opened.filter(x=>x!==24).length;
 $('progress-text').textContent=`${count} de 23 sorpresas descubiertas`;
 $('progress-fill').style.width=`${count/23*100}%`;
 hint();
}

function addText(parent,text,tag='p'){
 let e=document.createElement(tag);
 e.textContent=text;
 parent.appendChild(e);
 return e;
}

function addImage(parent,src,alt='Recuerdo nuestro'){
 let i=document.createElement('img');
 i.src=src;
 i.alt=alt;
 parent.appendChild(i);
}

function contentFor(x){
 let c=$('content');
 c.innerHTML='';
 addText(c,x.body);

 if(x.reasons){
  let ol=document.createElement('ol');
  x.reasons.forEach(t=>addText(ol,t,'li'));
  c.appendChild(ol);
 }

 if(x.image)addImage(c,x.image);

 if(x.images){
  let wrap=document.createElement('div');
  wrap.className='album';
  x.images.forEach((src,i)=>addImage(wrap,src,`Fotografía ${i+1} de nuestro álbum`));
  c.appendChild(wrap);
 }

 if(x.song)addText(c,'♪ '+x.song+' ♪','p').className='song';

 if(x.video){
  let v=document.createElement('video');
  v.src=x.video;
  v.controls=true;
  v.playsInline=true;
  c.appendChild(v);
 }

 if(x.type==='quiz'){
  let s=state(),wrap=document.createElement('div');
  x.questions.forEach((q,i)=>{
   let row=document.createElement('div');
   row.className='q';
   addText(row,`${i+1}. ${q}`,'label');
   let inp=document.createElement('input');
   inp.placeholder='Escribe tu respuesta…';
   inp.value=(s.answers.quiz||{})[i]||'';
   inp.addEventListener('change',()=>{
    let z=state();
    z.answers.quiz=z.answers.quiz||{};
    z.answers.quiz[i]=inp.value;
    save(z);
   });
   row.appendChild(inp);
   wrap.appendChild(row);
  });
  c.appendChild(wrap);
 }

 if(x.type==='sharedlist'){
  let s=state(),wrap=document.createElement('div');
  let ta=document.createElement('textarea');
  ta.placeholder='Escriban aquí sus destinos, uno por línea…';
  ta.value=s.answers.trips||'';
  ta.addEventListener('input',()=>{
   let z=state();
   z.answers.trips=ta.value;
   save(z);
  });
  wrap.appendChild(ta);
  addText(wrap,'La lista se guarda en este navegador. Para editarla desde dos dispositivos necesitaremos activar la sincronización en la nube.','small');
  c.appendChild(wrap);
 }

 if(x.type==='memory'){
  let s=state(),ta=document.createElement('textarea');
  ta.placeholder='Nuestro recuerdo favorito es…';
  ta.value=s.answers.favorite||'';
  ta.addEventListener('input',()=>{
   let z=state();
   z.answers.favorite=ta.value;
   save(z);
  });
  c.appendChild(ta);
  addText(c,'Se guarda automáticamente en este navegador.','small');
 }
}

function open(n){
 let s=state(),x=window.SURPRISES[n-1];

 if(n===24&&dayNo()<24){
  toast('El regalo final te espera el 24 de diciembre. ❤️');
  return;
 }

 if(!s.opened.includes(n)&&n!==24){
  let opened=s.opened.filter(x=>x!==24).length;

  if(opened>=allowance()){
   toast('Ya abriste todas las sorpresas disponibles hasta hoy. Mañana tendrás otra. ❤️');
   return;
  }

  s.opened.push(n);
  save(s);
  render();

 }else if(!s.opened.includes(n)){
  s.opened.push(n);
  save(s);
  render();
 }

 $('category').textContent=x.category;
 $('title').textContent=x.title;
 contentFor(x);
 $('backdrop').hidden=false;
}

function toast(t){
 $('toast').textContent=t;
 $('toast').classList.add('show');
 clearTimeout(toast.t);
 toast.t=setTimeout(()=>$('toast').classList.remove('show'),3000);
}

$('close').addEventListener('click',()=>$('backdrop').hidden=true);
$('backdrop').addEventListener('click',e=>{
 if(e.target===$('backdrop'))$('backdrop').hidden=true;
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')$('backdrop').hidden=true;
});

render();
