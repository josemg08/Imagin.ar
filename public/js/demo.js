// The hero demo: an example automation as draggable nodes.
(function(){
const {$,$$,L}=window.site;
const tools=[['msg','WhatsApp'],['mail',['Correo','Mail']],['table',['Planillas','Spreadsheets']],['doc',['PDF y facturas','PDFs and invoices']],['clock',['Calendario','Calendar']],['code','APIs'],['user',['Tu sistema de gestión','Your management system']],['ai',['Modelos de IA','AI models']]];
const tx=a=>Array.isArray(a)?L(a[0],a[1]):a;
/* node: icon, colour, title, subtitle */
const F=[
[['msg','#5ee6b0',['Llega un mensaje','A message arrives'],'WhatsApp'],['ai','#a67bff',['IA lee el pedido','AI reads the order'],['producto · cantidad','product · quantity']],['table','#ffbd5c',['Mirar stock','Check stock'],['planilla','spreadsheet']],['bolt','#ff5b8d',['Crear pedido','Create order'],['sistema','system']],['msg','#5ee6b0',['Confirmar al cliente','Confirm to customer'],'WhatsApp'],['user','#ffbd5c',['Avisar a ventas','Alert sales'],['si falta stock','if out of stock']]],
[['mail','#5ee6b0',['Entra una factura','An invoice arrives'],['correo · PDF','mail · PDF']],['ai','#a67bff',['IA extrae datos','AI extracts data'],['importe · fecha','amount · date']],['doc','#ffbd5c',['Controlar orden','Match the order'],['compras','purchasing']],['table','#ff5b8d',['Cargar en pagos','Add to payments'],['planilla','spreadsheet']],['clock','#5ee6b0',['Recordar vencimiento','Due reminder'],['2 días antes','2 days before']],['user','#ffbd5c',['Pedir aprobación','Ask approval'],['si no coincide','if it differs']]],
[['msg','#5ee6b0',['Pide un turno','Asks for a slot'],'web · WhatsApp'],['ai','#a67bff',['IA entiende el día','AI reads the date'],['fecha · hora','date · time']],['clock','#ffbd5c',['Buscar hueco','Find a slot'],['agenda','calendar']],['bolt','#ff5b8d',['Reservar','Book it'],['agenda','calendar']],['mail','#5ee6b0',['Mandar recordatorio','Send reminder'],['el día antes','day before']],['user','#ffbd5c',['Derivar a persona','Hand to a person'],['si no hay hueco','if full']]]];
const E=[[0,1],[1,2],[2,3],[3,4],[2,5]];
const wide=[[20,190],[255,100],[490,200],[725,110],[955,210],[725,345]];
const narrow=[[12,20],[138,115],[12,215],[138,310],[12,405],[138,515]];
let flow=0,pos,isNarrow,timers=[];
const world=$('#world'),svg=$('#wires');
function layout(){const n=innerWidth<=900;if(n===isNarrow)return;isNarrow=n;pos=(n?narrow:wide).map(p=>[...p]);build()}
function build(){
 $$('.n',world).forEach(e=>e.remove());timers.forEach(clearTimeout);
 F[flow].forEach((d,i)=>{const e=document.createElement('div');e.className='n';e.style.cssText=`left:${pos[i][0]}px;top:${pos[i][1]}px;--c:${d[1]}`;
 e.innerHTML=`<i><svg class="i"><use href="#${d[0]}"/></svg></i><div><b>${tx(d[2])}</b><small>${tx(d[3])}</small></div><span class="ok">✓</span>`;world.append(e);
 e.onpointerdown=ev=>{e.setPointerCapture(ev.pointerId);const s=Math.min(1,$('#canvas').clientWidth/world.offsetWidth),ox=ev.clientX/s-pos[i][0],oy=ev.clientY/s-pos[i][1];
  e.onpointermove=m=>{pos[i]=[Math.max(4,Math.min(world.offsetWidth-e.offsetWidth-4,m.clientX/s-ox)),Math.max(4,Math.min(world.offsetHeight-e.offsetHeight-4,m.clientY/s-oy))];e.style.left=pos[i][0]+'px';e.style.top=pos[i][1]+'px';wires()};
  e.onpointerup=e.onpointercancel=()=>e.onpointermove=null}});
 fit();wires();$('#log').innerHTML=L('› listo para probar','› ready to test');
}
function fit(){const s=Math.min(1,$('#canvas').clientWidth/world.offsetWidth);world.style.transform=`scale(${s})`}
function wires(){
 const ns=$$('.n',world);
 svg.innerHTML=E.map(([a,b],k)=>{const A=ns[a],B=ns[b];let d;
  const x1=pos[a][0]+A.offsetWidth,y1=pos[a][1]+A.offsetHeight/2,x2=pos[b][0],y2=pos[b][1]+B.offsetHeight/2;
  if(!isNarrow&&x2>=x1-30){const m=Math.max(40,(x2-x1)/2);d=`M${x1} ${y1}C${x1+m} ${y1} ${x2-m} ${y2} ${x2} ${y2}`}
  else if(!isNarrow){d=`M${x1} ${y1}C${x1+90} ${y1} ${x2-90} ${y2} ${x2} ${y2}`}
  else{const ax=pos[a][0]+A.offsetWidth/2,ay=pos[a][1]+A.offsetHeight,bx=pos[b][0]+B.offsetWidth/2,by=pos[b][1];d=`M${ax} ${ay}C${ax} ${ay+45} ${bx} ${by-45} ${bx} ${by}`}
  return `<path class="edge" d="${d}"/><path class="flowline ${k===4?'alt':''}" d="${d}"/>`}).join('');
}
$('#run').onclick=()=>{
 timers.forEach(clearTimeout);const ns=$$('.n',world);ns.forEach(n=>n.classList.remove('lit'));
 [0,1,2,3,4].forEach((i,k)=>timers.push(setTimeout(()=>{ns[i].classList.add('lit');$('#log').innerHTML=`<b>✓</b> ${tx(F[flow][i][2])}${k===4?L(' · circuito completo (ejemplo)',' · circuit complete (example)'):''}`},k*650)));
};
$$('.tab').forEach(t=>t.onclick=()=>{flow=+t.dataset.flow;$$('.tab').forEach(x=>x.setAttribute('aria-selected',x===t));build()});
addEventListener('resize',()=>{layout();fit();wires()});
window.site.onLang(()=>{
 const m=tools.map(t=>`<span><svg class="i" style="color:var(--pink)"><use href="#${t[0]}"/></svg>${tx(t[1])}</span>`).join('');$('#marq').innerHTML=m+m;
 if(pos)build();
});
layout();document.fonts?.ready.then(wires);
})();
