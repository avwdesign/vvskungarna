const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];

/* 0. GEMENSAM LAGRING: startsidans bokningar och personalportalen använder samma jobblista.
   Här ligger den i webbläsaren (localStorage). I en riktig lösning är det en databas. */
const store={
 get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},
 del(k){try{localStorage.removeItem(k)}catch(e){}}
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dagen=n=>{const d=new Date();d.setDate(d.getDate()+n);return d};
const lbl=d=>d.toLocaleDateString('sv-SE',{weekday:'long',day:'numeric',month:'long'});
const seedJobs=()=>[
 {id:1,source:'bokning',service:'Filterbyte och service',name:'Anna Berg (Brf Solbacken)',tel:'070-123 45 67',email:'anna@solbacken.example',address:'Solbacksvägen 4',when:lbl(dagen(2))+' kl 10:00',sort:iso(dagen(2))+' 10:00',slot:'',status:'bokad',needs:'',issues:'',notes:[]},
 {id:2,source:'bokning',service:'Injustering',name:'Karl Lindgren (Lindgrens Kontor)',tel:'070-765 43 21',email:'karl@lindgren.example',address:'Verkstadsgatan 12',when:lbl(dagen(0))+' kl 13:00',sort:iso(dagen(0))+' 13:00',slot:'',status:'pagar',needs:'Tillträde efter kl. 16. Behöver mätinstrument och stege.',issues:'Spjäll på plan 2 sitter fast och behöver bytas.',notes:[{by:'Oskar Lind',at:iso(dagen(0)),text:'Mätningen är påbörjad, 6 av 10 rum är klara.'}]},
 {id:3,source:'bokning',service:'OVK-besiktning',name:'Anna Berg (Brf Solbacken)',tel:'070-123 45 67',email:'anna@solbacken.example',address:'Solbacksvägen 4',when:lbl(dagen(-2))+' kl 08:00',sort:iso(dagen(-2))+' 08:00',slot:'',status:'utfort',needs:'Nyckel hos vaktmästaren.',issues:'',notes:[]},
 {id:4,source:'bokning',service:'Kanalrengöring',name:'Sofia Bergström (Bergström Fastigheter)',tel:'070-222 33 44',email:'sofia@bergstrom.example',address:'Parkgatan 9',when:lbl(dagen(-9))+' kl 08:00',sort:iso(dagen(-9))+' 08:00',slot:'',status:'fakturerad',needs:'',issues:'',notes:[],invoice:{no:'2026-001',date:iso(dagen(-5)),due:iso(dagen(25)),rows:[{d:'Kanalrengöring',q:1,p:4500}]}}
];
let jobs=store.get('vvsJobs',null)||seedJobs();
const saveJobs=()=>store.set('vvsJobs',jobs);

/* 1. MOBILMENY */
const menu=$('#menu'),tg=$('.tg');
tg.onclick=()=>tg.setAttribute('aria-expanded',menu.classList.toggle('open'));
$$('#menu a').forEach(a=>a.onclick=()=>{menu.classList.remove('open');tg.setAttribute('aria-expanded','false')});

/* 2. VALIDERING (används av båda formulären) */
const rules={
 req:v=>v?'':'Fyll i det här fältet.',
 email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)?'':'Ange en giltig e-postadress.',
 tel:v=>v.replace(/\D/g,'').length>=7?'':'Ange ett giltigt telefonnummer.',
 msg:v=>v.length>=10?'':'Skriv minst 10 tecken.'
};
function one(el){
 const m=rules[el.dataset.v](el.value.trim());
 el.parentElement.querySelector('.err').textContent=m;
 el.setAttribute('aria-invalid',!!m);
 return !m;
}
function check(form){
 let first=null;
 form.querySelectorAll('[data-v]').forEach(el=>{if(!one(el)&&!first)first=el});
 if(first)first.focus();
 return !first;
}
$$('form').forEach(f=>{
 f.addEventListener('focusout',e=>{if(e.target.dataset.v)one(e.target)});
 f.addEventListener('input',e=>{if(e.target.getAttribute('aria-invalid')==='true')one(e.target)});
});

/* 3. BOKNINGSKALENDER (exempeldata: vissa tider är alltid upptagna) */
const times=['08:00','10:00','13:00','15:00'],days=[],booked=new Set(jobs.map(j=>j.slot).filter(Boolean));
let page=0,pick=null;
for(const d=new Date(new Date().setHours(0,0,0,0));days.length<20;){
 d.setDate(d.getDate()+1);
 if(d.getDay()%6)days.push(new Date(d));   // hoppar över lördag och söndag
}
const key=(d,t)=>d.toDateString()+t;
const busy=(d,t,i)=>booked.has(key(d,t))||(d.getDate()*7+d.getMonth()*3+i*5)%7<2;
const fmt=d=>d.toLocaleDateString('sv-SE',{weekday:'long',day:'numeric',month:'long'});

function draw(){
 const cal=$('#cal'),week=days.slice(page*5,page*5+5);
 cal.innerHTML='';
 week.forEach(d=>{
  const col=document.createElement('div');col.className='day';
  col.innerHTML=`<b>${d.toLocaleDateString('sv-SE',{weekday:'short'})}</b><span>${d.toLocaleDateString('sv-SE',{day:'numeric',month:'short'})}</span>`;
  times.forEach((t,i)=>{
   const b=document.createElement('button'),x=busy(d,t,i);
   b.type='button';b.className='slot';b.textContent=t;b.disabled=x;
   b.setAttribute('aria-label',fmt(d)+' kl '+t+(x?', upptagen':', ledig'));
   b.setAttribute('aria-pressed',!!pick&&pick.k===key(d,t));
   if(!x)b.onclick=()=>{pick={d,t,k:key(d,t)};$('#valt').textContent=fmt(d)+' kl '+t;draw()};
   col.append(b);
  });
  cal.append(col);
 });
 $('#range').textContent='Vecka '+week[0].toLocaleDateString('sv-SE',{day:'numeric',month:'short'})+' till '+week[4].toLocaleDateString('sv-SE',{day:'numeric',month:'short'});
 $('#prev').disabled=page===0;$('#next').disabled=page===3;
}
$('#prev').onclick=()=>{page--;draw()};
$('#next').onclick=()=>{page++;draw()};
draw();

/* 4. BOKNINGSFORMULÄR */
const bf=$('#bf'),bst=$('#bst');
bf.onsubmit=e=>{
 e.preventDefault();
 const ok=check(bf);
 if(!pick||!ok){
  bst.className='st bad';
  bst.textContent=!pick?'Välj en ledig tid i kalendern.':'Kontrollera de markerade fälten.';
  return;
 }
 const v=Object.fromEntries(new FormData(bf));
 booked.add(pick.k);
 jobs.push({id:Date.now(),source:'bokning',service:v.service,name:v.name,tel:v.tel,email:v.email,address:v.addr,when:fmt(pick.d)+' kl '+pick.t,sort:iso(pick.d)+' '+pick.t,slot:pick.k,status:'bokad',needs:'',issues:'',notes:[]});
 saveJobs();   // jobbet syns nu i personalportalen
 bst.className='st good';
 bst.textContent=`Tack ${v.name}! Din tid är bokad: ${fmt(pick.d)} kl ${pick.t} (${v.service}). En bekräftelse skickas till ${v.email}.`;
 pick=null;$('#valt').textContent='Ingen tid vald';
 bf.reset();$$('#bf [aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
 draw();
};

/* 5. KONTAKTFORMULÄR */
const cf=$('#cf'),cst=$('#cst');
cf.onsubmit=e=>{
 e.preventDefault();
 if(!check(cf)){cst.className='st bad';cst.textContent='Kontrollera de markerade fälten.';return}
 cst.className='st good';cst.textContent='Tack! Vi har tagit emot ditt meddelande och svarar inom en arbetsdag.';
 cf.reset();$$('#cf [aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
};

/* 5b. PERSONALPORTAL (bara för anställda): bokade jobb, status, problem och fakturor */
const STAFF={'chef@vvskungarna.example':{pw:'demo123',name:'Maria Holm',role:'chef'},'tekniker@vvskungarna.example':{pw:'demo123',name:'Oskar Lind',role:'tekniker'}};
const PRIS={'OVK-besiktning':2900,'Filterbyte och service':1490,'Kanalrengöring':4500,'Injustering':3200,'VVS-service':795,'Serviceavtal':1190};
const STATUS=[['bokad','Bokad'],['pagar','Pågår'],['utfort','Utfört'],['fakturerad','Fakturerad']];
let staff=STAFF[store.get('vvsStaff','')]||null,sfilter='alla';
const openS=new Set();
const kr=n=>Math.round(n).toLocaleString('sv-SE')+' kr';
const stName=s=>STATUS.find(x=>x[0]===s)[1];
const sum=r=>r.reduce((t,x)=>t+x.q*x.p,0);
const rowsFor=j=>j.invoice?j.invoice.rows:(j.draft||[{d:j.service,q:1,p:PRIS[j.service]||0}]);
const hasProb=j=>!!j.issues&&j.status!=='fakturerad';
const byId=id=>jobs.find(j=>j.id==id);
const rowsOf=box=>[...box.querySelectorAll('.irow')].map(r=>({d:r.children[0].value,q:+r.children[1].value||0,p:+r.children[2].value||0}));

function rowHtml(x){
 return `<div class="irow"><input value="${esc(x.d)}" aria-label="Beskrivning"><input type="number" min="0" step="0.5" value="${x.q}" aria-label="Antal"><input type="number" min="0" value="${x.p}" aria-label="À-pris inkl. moms"><button type="button" data-delrow aria-label="Ta bort rad">×</button></div>`;
}
function invBox(j){
 if(j.status==='bokad'||j.status==='pagar')return '';
 if(j.invoice)return `<div class="inv-box"><h4>Faktura ${j.invoice.no}</h4><p class="meta">Förfaller ${j.invoice.date<'' ? '' : j.invoice.due}. Summa ${kr(sum(j.invoice.rows))}</p><button class="btn sm" type="button" data-showinv="${j.id}">Visa faktura</button></div>`;
 const rows=rowsFor(j);
 return `<div class="inv-box" data-inv="${j.id}"><h4>Fakturaunderlag</h4>${rows.map(rowHtml).join('')}
  <button type="button" class="link" data-addrow="${j.id}">+ Lägg till rad</button>
  <p class="tot">Summa inkl. moms: <b id="tot-${j.id}">${kr(sum(rows))}</b></p>
  ${staff.role==='chef'?`<button class="btn sm" type="button" data-mkinv="${j.id}">Skapa faktura</button>`:'<p class="meta">Bara chefen kan skapa fakturor.</p>'}</div>`;
}
function sCard(j){
 const notes=j.notes.map(n=>`<li>${esc(n.text)}<br><small>${esc(n.by)}, ${n.at}</small></li>`).join('');
 return `<article class="job s-${j.status}">
  <div class="top"><div><h3>${esc(j.service)}</h3><p class="meta">${esc(j.name)} · ${esc(j.address)}<br>${esc(j.when)}</p></div>
  <div class="bs">${hasProb(j)?'<span class="badge hot">Problem</span>':''}<span class="badge st-${j.status}">${stName(j.status)}</span></div></div>
  <details data-id="${j.id}"${openS.has(j.id)?' open':''}><summary>Öppna jobb</summary>
   <p class="meta" style="margin-top:.6rem">Tel ${esc(j.tel||'-')} · ${esc(j.email||'-')}</p>
   <div class="f"><label>Status</label><select data-st="${j.id}">${STATUS.map(([v,l])=>`<option value="${v}"${v===j.status?' selected':''}${v==='fakturerad'?' disabled':''}>${l}</option>`).join('')}</select></div>
   <div class="f"><label>Vad behövs för jobbet?</label><textarea rows="3" data-fld="needs" data-id="${j.id}">${esc(j.needs)}</textarea></div>
   <div class="f"><label>Problem eller avvikelser</label><textarea rows="3" data-fld="issues" data-id="${j.id}">${esc(j.issues)}</textarea></div>
   <ul class="notes">${notes}</ul>
   <form class="nf" data-note="${j.id}"><input aria-label="Ny anteckning" placeholder="Skriv en anteckning" required><button class="btn sm" type="submit">Lägg till</button></form>
   ${invBox(j)}
  </details></article>`;
}
function renderStats(){
 const n=s=>jobs.filter(j=>j.status===s).length,att=jobs.filter(j=>j.status==='utfort');
 $('#stats').innerHTML=[['Bokade',n('bokad'),''],['Pågår',n('pagar'),''],['Att fakturera',att.length,kr(att.reduce((t,j)=>t+sum(rowsFor(j)),0))],['Problem',jobs.filter(hasProb).length,'']]
  .map(([l,v,s])=>`<div class="stat"><span>${l}</span><b>${v}</b><small>${s}</small></div>`).join('');
}
function renderStaff(){
 renderStats();
 const list=jobs.filter(j=>sfilter==='alla'||(sfilter==='problem'?hasProb(j):j.status===sfilter))
  .sort((a,b)=>STATUS.findIndex(x=>x[0]===a.status)-STATUS.findIndex(x=>x[0]===b.status)||a.sort.localeCompare(b.sort));
 $('#slist').innerHTML=list.length?list.map(sCard).join(''):'<p class="empty">Inga jobb här.</p>';
}
function visaPersonal(){
 $('#sl').hidden=!!staff;$('#sa').hidden=!staff;
 if(!staff)return;
 $('#swho').textContent=staff.name+' · '+(staff.role==='chef'?'Chef':'Tekniker');
 renderStaff();
}

/* Faktura: fyller i en utskriftsvänlig sida. "Skriv ut" kan även spara som PDF. */
function showInv(j){
 const iv=j.invoice,t=sum(iv.rows);
 $('#inv').innerHTML=`<div class="inv-tools"><button class="btn" type="button" id="invp">Skriv ut / spara som PDF</button><button class="btn alt" type="button" id="invx">Stäng</button></div>
 <div class="inv-paper">
  <div class="inv-head"><div><h2>Faktura</h2><p>Nr ${iv.no}<br>Fakturadatum ${iv.date}<br>Förfallodatum ${iv.due}</p></div>
  <div><b>VVS KUNGARNA AB</b><br>Industrivägen 8<br>111 22 Stockholm<br>Org.nr 556000-0000<br>Innehar F-skattsedel</div></div>
  <p><b>Kund</b><br>${esc(j.name)}<br>${esc(j.address)}</p>
  <p>Avser: ${esc(j.service)}, ${esc(j.when)}.</p>
  <table><tr><th>Beskrivning</th><th class="r">Antal</th><th class="r">À-pris</th><th class="r">Summa</th></tr>
  ${iv.rows.map(r=>`<tr><td>${esc(r.d)}</td><td class="r">${r.q}</td><td class="r">${kr(r.p)}</td><td class="r">${kr(r.q*r.p)}</td></tr>`).join('')}</table>
  <p class="r" style="text-align:right">Belopp utan moms: ${kr(t*0.8)}<br>Moms 25 %: ${kr(t*0.2)}<br><b>Att betala: ${kr(t)}</b></p>
  <p style="margin-top:1.5rem">Betala till bankgiro 123-4567 (exempel). Ange fakturanummer ${iv.no}. Betalningsvillkor 30 dagar.</p></div>`;
 $('#inv').hidden=false;
 $('#invp').onclick=()=>window.print();
 $('#invx').onclick=()=>{$('#inv').hidden=true};
}

/* Inloggning för anställda */
$$('[data-sfill]').forEach(b=>b.onclick=()=>{$('#sle').value=b.dataset.sfill;$('#slp').value='demo123'});
$('#slf').onsubmit=e=>{
 e.preventDefault();
 if(!check($('#slf')))return;
 const em=$('#sle').value.trim().toLowerCase(),u=STAFF[em];
 if(!u||u.pw!==$('#slp').value){$('#sls').textContent='Fel e-post eller lösenord.';return}
 $('#sls').textContent='';staff=u;store.set('vvsStaff',em);$('#slf').reset();visaPersonal();
};
$('#sout').onclick=()=>{staff=null;store.del('vvsStaff');visaPersonal()};
$$('[data-sf]').forEach(b=>b.onclick=()=>{
 sfilter=b.dataset.sf;
 $$('[data-sf]').forEach(x=>x.setAttribute('aria-pressed',x===b));
 renderStaff();
});

/* Händelser i jobblistan */
const sl=$('#slist');
sl.addEventListener('change',e=>{
 const t=e.target;
 if(t.dataset.st){byId(t.dataset.st).status=t.value;saveJobs();renderStaff()}
 else if(t.dataset.fld){byId(t.dataset.id)[t.dataset.fld]=t.value.trim();saveJobs();renderStats()}
});
sl.addEventListener('input',e=>{
 const box=e.target.closest('[data-inv]');
 if(!box||!e.target.closest('.irow'))return;
 const j=byId(box.dataset.inv);
 j.draft=rowsOf(box);saveJobs();$('#tot-'+j.id).textContent=kr(sum(j.draft));
});
sl.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const box=b.closest('[data-inv]');
 if(b.dataset.addrow){const j=byId(b.dataset.addrow);j.draft=rowsOf(box).concat({d:'',q:1,p:0});saveJobs();renderStaff()}
 else if('delrow' in b.dataset){const j=byId(box.dataset.inv);b.closest('.irow').remove();j.draft=rowsOf(box);saveJobs();renderStaff()}
 else if(b.dataset.mkinv&&staff.role==='chef'){
  const j=byId(b.dataset.mkinv),rows=rowsOf(box).filter(r=>r.d.trim()&&r.q>0);
  if(!rows.length)return;
  const nr=jobs.filter(x=>x.invoice).length+1;
  j.invoice={no:new Date().getFullYear()+'-'+String(nr).padStart(3,'0'),date:iso(new Date()),due:iso(dagen(30)),rows};
  delete j.draft;j.status='fakturerad';saveJobs();renderStaff();showInv(j);
 }
 else if(b.dataset.showinv)showInv(byId(b.dataset.showinv));
});
sl.addEventListener('submit',e=>{
 e.preventDefault();
 const id=e.target.dataset.note,text=e.target.querySelector('input').value.trim();
 if(!text)return;
 byId(id).notes.push({by:staff.name,at:iso(new Date()),text});
 openS.add(+id);saveJobs();renderStaff();
});
sl.addEventListener('toggle',e=>{const id=+e.target.dataset.id;e.target.open?openS.add(id):openS.delete(id)},true);
$('#sreset').onclick=()=>{jobs=seedJobs();saveJobs();booked.clear();openS.clear();renderStaff();draw()};

/* 6. SIDOR: länken #kontakt visar kontaktsidan, alla andra länkar visar startsidan */
const sidor={'#kontakt':'p-kontakt','#personal':'p-personal'};          // lägg till fler sidor här
function visaSida(){
 const h=location.hash,id=sidor[h]||'p-hem';
 $$('.page').forEach(p=>p.hidden=p.id!==id);   // visa en sida, dölj de andra
 if(id==='p-personal')visaPersonal();
 const mal=document.getElementById(h.slice(1));
 if(id==='p-hem'&&mal&&h!=='#top')mal.scrollIntoView();  // hoppa till avsnittet på startsidan
 else window.scrollTo(0,0);                              // annars börja högst upp
}
addEventListener('hashchange',visaSida);
visaSida();

/* 7. ÅRTAL I FOTERN */
$('#y').textContent=new Date().getFullYear();
