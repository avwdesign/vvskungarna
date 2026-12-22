/* =========================================================
   VVS KUNGARNA – FUNKTIONER (samma fil för engelska och svenska)
   0. Språk och texter  1. Lagring och exempeljobb  2. Meny
   3. Validering  4. Bokningskalender  5. Bokningsformulär
   6. Kontaktformulär  7. Personalportal och faktura  8. Sidor  9. Årtal
   ========================================================= */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];

/* 0. SPRÅK: sidans lang-attribut avgör vilka texter som används */
const SV=document.documentElement.lang==='sv';
const LOC=SV?'sv-SE':'en-GB';
const tx=v=>v&&typeof v==='object'?(SV?v.sv:v.en):(v==null?'':String(v));   // {sv,en} eller vanlig text

const T=SV?{
 req:'Fyll i det här fältet.',email:'Skriv en e-postadress, till exempel namn@foretag.se.',tel:'Skriv ett telefonnummer med minst 7 siffror.',msg:'Skriv minst 10 tecken.',
 fix:'Kontrollera de markerade fälten.',thanks:'Tack!',pickTime:'Välj en ledig tid i kalendern först.',noTime:'Ingen tid vald',
 at:' kl ',busy:', upptagen',free:', ledig',week:'Vecka: ',
 booked:(n,d,s)=>`Tack, ${n}! Du valde ${d} (${s}). (Demo: på den riktiga sajten skickas bokningen till VVS KUNGARNA och du får en bekräftelse via e-post.) I demon hamnar bokningen i personalportalen.`,
 contact:n=>`Tack, ${n}! (Demo: på den riktiga sajten skickas meddelandet till VVS KUNGARNA, som svarar inom en arbetsdag.) Inget har skickats från den här demon.`,
 st:{bokad:'Bokad',pagar:'Pågår',utfort:'Utfört',fakturerad:'Fakturerad'},
 stats:['Bokade','Pågår','Att fakturera','Problem'],problem:'Problem',open:'Öppna jobb',tel:'Tel',status:'Status',
 needs:'Vad behövs för jobbet?',issues:'Problem eller avvikelser',newNote:'Ny anteckning',notePh:'Skriv en anteckning',add:'Lägg till',
 desc:'Beskrivning',qty:'Antal',unit:'À-pris inkl. moms',delRow:'Ta bort rad',basis:'Fakturaunderlag',addRow:'+ Lägg till rad',
 total:'Summa inkl. moms:',mkInv:'Skapa faktura',onlyBoss:'Bara chefen kan skapa fakturor.',inv:'Faktura',due:'Förfaller',sumL:'Summa',showInv:'Visa faktura',
 empty:'Inga jobb här.',boss:'Chef',tech:'Tekniker',wrong:'Fel e-post eller lösenord.',
 print:'Skriv ut / spara som PDF',close:'Stäng',no:'Nr',invDate:'Fakturadatum',dueDate:'Förfallodatum',
 orgNo:'Org.nr 556000-0000',fTax:'Innehar F-skattsedel',customer:'Kund',regards:'Avser',
 thDesc:'Beskrivning',thQty:'Antal',thUnit:'À-pris',thSum:'Summa',exVat:'Belopp utan moms',vat:'Moms 25 %',toPay:'Att betala',
 pay:n=>`Betala till bankgiro 123-4567 (exempel). Ange fakturanummer ${n}. Betalningsvillkor 30 dagar.`,
 demoInv:'Exempelfaktura från en demosajt. Alla uppgifter är påhittade.'
}:{
 req:'Please fill in this field.',email:'Please enter an email address, e.g. name@company.com.',tel:'Please enter a phone number with at least 7 digits.',msg:'Please write at least 10 characters.',
 fix:'Please check the highlighted fields.',thanks:'Thanks!',pickTime:'Please pick a free time in the calendar first.',noTime:'No time selected',
 at:' at ',busy:', booked',free:', available',week:'Week: ',
 booked:(n,d,s)=>`Thanks, ${n}! You picked ${d} (${s}). (Demo: on the real site your booking is sent to VVS KUNGARNA and you get a confirmation email.) In this demo the booking shows up in the staff portal.`,
 contact:n=>`Thanks, ${n}! (Demo: on the real site your message is sent to VVS KUNGARNA, who reply within one working day.) Nothing was sent from this demo.`,
 st:{bokad:'Booked',pagar:'In progress',utfort:'Done',fakturerad:'Invoiced'},
 stats:['Booked','In progress','To invoice','Problems'],problem:'Problem',open:'Open job',tel:'Tel.',status:'Status',
 needs:'What does the job need?',issues:'Problems or deviations',newNote:'New note',notePh:'Write a note',add:'Add',
 desc:'Description',qty:'Quantity',unit:'Unit price incl. VAT',delRow:'Remove row',basis:'Invoice draft',addRow:'+ Add row',
 total:'Total incl. VAT:',mkInv:'Create invoice',onlyBoss:'Only the manager can create invoices.',inv:'Invoice',due:'Due',sumL:'Total',showInv:'Show invoice',
 empty:'No jobs here.',boss:'Manager',tech:'Technician',wrong:'Wrong email or password.',
 print:'Print / save as PDF',close:'Close',no:'No.',invDate:'Invoice date',dueDate:'Due date',
 orgNo:'Reg. no. 556000-0000 (Swedish company registration number)',fTax:'Approved for F-tax (registered for Swedish business tax)',customer:'Customer',regards:'For',
 thDesc:'Description',thQty:'Qty',thUnit:'Unit price',thSum:'Amount',exVat:'Amount excl. VAT',vat:'VAT 25 %',toPay:'Total to pay',
 pay:n=>`Pay to bankgiro 123-4567 (a Swedish bank transfer number, example). Use invoice number ${n} as reference. Payment terms: 30 days.`,
 demoInv:'Example invoice from a demo site. All details are made up.'
};

/* Tjänster: nyckeln sparas i jobben, namnet visas på sidans språk */
const SERVICES={
 ovk:{sv:'OVK-besiktning',en:'OVK ventilation inspection',p:2900},
 filter:{sv:'Filterbyte och service',en:'Filter change and service',p:1490},
 kanal:{sv:'Kanalrengöring',en:'Duct cleaning',p:4500},
 injust:{sv:'Injustering',en:'Airflow balancing',p:3200},
 vvs:{sv:'VVS-service',en:'Plumbing and heating service',p:795},
 avtal:{sv:'Serviceavtal',en:'Service agreement',p:1190}
};
const svc=k=>SERVICES[k]?tx(SERVICES[k]):String(k||'');
const kr=n=>Math.round(n).toLocaleString(LOC)+(SV?' kr':' SEK');

/* 1. GEMENSAM LAGRING: startsidans bokningar och personalportalen använder samma jobblista.
   Här ligger den i webbläsaren (localStorage), samma för båda språken. I en riktig lösning är det en databas. */
const store={
 get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},
 del(k){try{localStorage.removeItem(k)}catch(e){}}
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dagen=n=>{const d=new Date();d.setDate(d.getDate()+n);return d};
const vardag=n=>{const d=dagen(n);while(d.getDay()%6===0)d.setDate(d.getDate()+(n<0?-1:1));return d};   // exempeljobb bara på vardagar
const fmt=d=>d.toLocaleDateString(LOC,{weekday:'long',day:'numeric',month:'long'});
const whenTxt=j=>{const [ds,t]=j.sort.split(' '),[y,m,d]=ds.split('-').map(Number);return fmt(new Date(y,m-1,d))+T.at+t};
const seedJobs=()=>[
 {id:1,service:'filter',name:'Anna Berg (Brf Solbacken)',tel:'070-123 45 67',email:'anna@solbacken.example',address:'Solbacksvägen 4',sort:iso(vardag(2))+' 10:00',slot:'',status:'bokad',needs:'',issues:'',notes:[]},
 {id:2,service:'injust',name:'Karl Lindgren (Lindgrens Kontor)',tel:'070-765 43 21',email:'karl@lindgren.example',address:'Verkstadsgatan 12',sort:iso(vardag(0))+' 13:00',slot:'',status:'pagar',
  needs:{sv:'Tillträde efter kl. 16. Behöver mätinstrument och stege.',en:'Access after 4 pm. Needs measuring instruments and a ladder.'},
  issues:{sv:'Spjäll på plan 2 sitter fast och behöver bytas.',en:'A damper on floor 2 is stuck and needs replacing.'},
  notes:[{by:'Oskar Lind',at:iso(dagen(0)),text:{sv:'Mätningen är påbörjad, 6 av 10 rum är klara.',en:'Measuring has started, 6 of 10 rooms are done.'}}]},
 {id:3,service:'ovk',name:'Anna Berg (Brf Solbacken)',tel:'070-123 45 67',email:'anna@solbacken.example',address:'Solbacksvägen 4',sort:iso(vardag(-2))+' 08:00',slot:'',status:'utfort',
  needs:{sv:'Nyckel hos vaktmästaren.',en:'Key is with the caretaker.'},issues:'',notes:[]},
 {id:4,service:'kanal',name:'Sofia Bergström (Bergström Fastigheter)',tel:'070-222 33 44',email:'sofia@bergstrom.example',address:'Parkgatan 9',sort:iso(vardag(-9))+' 08:00',slot:'',status:'fakturerad',needs:'',issues:'',notes:[],
  invoice:{no:'2026-001',date:iso(dagen(-5)),due:iso(dagen(25)),rows:[{d:{sv:'Kanalrengöring',en:'Duct cleaning'},q:1,p:4500}]}}
];
const JOBKEY='vvsJobs2';   // nytt format (tjänst sparas som nyckel så att båda språken fungerar)
let jobs=store.get(JOBKEY,null)||seedJobs();
const saveJobs=()=>store.set(JOBKEY,jobs);

/* 2. MENY: mobilmeny, Escape stänger, klick utanför stänger. Skip-länken flyttar fokus utan att byta sida. */
const menu=$('#menu'),tg=$('.tg');
const setMenu=o=>{menu.classList.toggle('open',o);tg.setAttribute('aria-expanded',o)};
tg.onclick=()=>setMenu(!menu.classList.contains('open'));
$$('#menu a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);tg.focus()}});
document.addEventListener('click',e=>{if(menu.classList.contains('open')&&!e.target.closest('header'))setMenu(false)});
$('.skip').addEventListener('click',e=>{e.preventDefault();$('main').focus()});

/* 3. VALIDERING (alla formulär med data-v). Felet kopplas till fältet med aria-describedby. */
const rules={
 req:v=>v?'':T.req,
 email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)?'':T.email,
 tel:v=>v.replace(/\D/g,'').length>=7?'':T.tel,
 msg:v=>v.length>=10?'':T.msg
};
$$('[data-v]').forEach(el=>{const e=el.parentElement.querySelector('.err');if(e){e.id=el.id+'-err';el.setAttribute('aria-describedby',e.id)}});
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
const clean=form=>{form.reset();form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'))};
$$('form').forEach(f=>{
 f.addEventListener('focusout',e=>{if(e.target.dataset.v&&e.target.value)one(e.target)});
 f.addEventListener('input',e=>{if(e.target.getAttribute('aria-invalid')==='true')one(e.target)});
});

/* 4. BOKNINGSKALENDER (exempeldata: vissa tider är alltid upptagna) */
const times=['08:00','10:00','13:00','15:00'],days=[],booked=new Set(jobs.map(j=>j.slot).filter(Boolean));
let page=0,pick=null;
for(const d=new Date(new Date().setHours(0,0,0,0));days.length<20;){
 d.setDate(d.getDate()+1);
 if(d.getDay()%6)days.push(new Date(d));   // hoppar över lördag och söndag
}
const key=(d,t)=>d.toDateString()+t;
const busy=(d,t,i)=>booked.has(key(d,t))||(d.getDate()*7+d.getMonth()*3+i*5)%7<2;
const short=d=>d.toLocaleDateString(LOC,{day:'numeric',month:'short'});

function draw(){
 const cal=$('#cal'),week=days.slice(page*5,page*5+5);
 cal.innerHTML='';
 week.forEach(d=>{
  const col=document.createElement('div');col.className='day';
  col.innerHTML=`<b>${d.toLocaleDateString(LOC,{weekday:'short'})}</b><span>${short(d)}</span>`;
  times.forEach((t,i)=>{
   const b=document.createElement('button'),x=busy(d,t,i);
   b.type='button';b.className='slot';b.textContent=t;b.disabled=x;
   b.setAttribute('aria-label',fmt(d)+T.at+t+(x?T.busy:T.free));
   b.setAttribute('aria-pressed',!!pick&&pick.k===key(d,t));
   if(!x)b.onclick=()=>{pick={d,t,k:key(d,t)};$('#valt').textContent=fmt(d)+T.at+t;draw();cal.querySelector('[aria-pressed=true]').focus()};
   col.append(b);
  });
  cal.append(col);
 });
 $('#range').textContent=T.week+short(week[0])+' – '+short(week[4]);
 $('#prev').disabled=page===0;$('#next').disabled=page===3;
}
$('#prev').onclick=()=>{page--;draw()};
$('#next').onclick=()=>{page++;draw()};
draw();

/* Länkar "Boka den här" på tjänstekorten väljer tjänsten i bokningen */
$$('[data-svc]').forEach(a=>a.addEventListener('click',()=>{$('#bs1').value=a.dataset.svc}));

/* 5. BOKNINGSFORMULÄR (honeypot-fältet "website" ska vara tomt; är det ifyllt låtsas vi lyckas) */
const bf=$('#bf'),bst=$('#bst');
bf.onsubmit=e=>{
 e.preventDefault();
 const v=Object.fromEntries(new FormData(bf));
 if(v.website){bst.className='st good';bst.textContent=T.thanks;clean(bf);return}
 const ok=check(bf);
 if(!pick||!ok){
  bst.className='st bad';
  bst.textContent=!pick?T.pickTime:T.fix;
  if(!pick&&ok)$('#cal .slot:not(:disabled)').focus();
  return;
 }
 booked.add(pick.k);
 jobs.push({id:Date.now(),service:v.service,name:v.name,tel:v.tel,email:v.email,address:v.addr,sort:iso(pick.d)+' '+pick.t,slot:pick.k,status:'bokad',needs:'',issues:'',notes:[]});
 saveJobs();   // jobbet syns nu i personalportalen (på båda språken)
 bst.className='st good';
 bst.textContent=T.booked(v.name,fmt(pick.d)+T.at+pick.t,svc(v.service));
 pick=null;$('#valt').textContent=T.noTime;
 clean(bf);draw();
};

/* 6. KONTAKTFORMULÄR (skickar inget i demon, säger det ärligt) */
const cf=$('#cf'),cst=$('#cst');
cf.onsubmit=e=>{
 e.preventDefault();
 const v=Object.fromEntries(new FormData(cf));
 if(!v.website&&!check(cf)){cst.className='st bad';cst.textContent=T.fix;return}
 cst.className='st good';cst.textContent=T.contact(v.name);
 clean(cf);
};

/* 7. PERSONALPORTAL (bara för anställda): bokade jobb, status, problem och fakturor */
const STAFF={'chef@vvskungarna.example':{pw:'demo123',name:'Maria Holm',role:'chef'},'tekniker@vvskungarna.example':{pw:'demo123',name:'Oskar Lind',role:'tekniker'}};
const ORDER=['bokad','pagar','utfort','fakturerad'];
let staff=STAFF[store.get('vvsStaff','')]||null,sfilter='alla';
const openS=new Set();
const sum=r=>r.reduce((t,x)=>t+x.q*x.p,0);
const rowsFor=j=>j.invoice?j.invoice.rows:(j.draft||[{d:svc(j.service),q:1,p:(SERVICES[j.service]||{}).p||0}]);
const hasProb=j=>!!tx(j.issues)&&j.status!=='fakturerad';
const byId=id=>jobs.find(j=>j.id==id);
const rowsOf=box=>[...box.querySelectorAll('.irow')].map(r=>({d:r.children[0].value,q:+r.children[1].value||0,p:+r.children[2].value||0}));

function rowHtml(x){
 return `<div class="irow"><input value="${esc(tx(x.d))}" aria-label="${T.desc}"><input type="number" min="0" step="0.5" value="${x.q}" aria-label="${T.qty}"><input type="number" min="0" value="${x.p}" aria-label="${T.unit}"><button type="button" data-delrow aria-label="${T.delRow}">×</button></div>`;
}
function invBox(j){
 if(j.status==='bokad'||j.status==='pagar')return '';
 if(j.invoice)return `<div class="inv-box"><h4>${T.inv} ${j.invoice.no}</h4><p class="meta">${T.due} ${j.invoice.due}. ${T.sumL} ${kr(sum(j.invoice.rows))}</p><button class="btn sm" type="button" data-showinv="${j.id}">${T.showInv}</button></div>`;
 const rows=rowsFor(j);
 return `<div class="inv-box" data-inv="${j.id}"><h4>${T.basis}</h4>${rows.map(rowHtml).join('')}
  <button type="button" class="link" data-addrow="${j.id}">${T.addRow}</button>
  <p class="tot">${T.total} <b id="tot-${j.id}">${kr(sum(rows))}</b></p>
  ${staff.role==='chef'?`<button class="btn sm" type="button" data-mkinv="${j.id}">${T.mkInv}</button>`:`<p class="meta">${T.onlyBoss}</p>`}</div>`;
}
function sCard(j){
 const notes=j.notes.map(n=>`<li>${esc(tx(n.text))}<br><small>${esc(n.by)}, ${n.at}</small></li>`).join('');
 return `<article class="job s-${j.status}">
  <div class="top"><div><h3>${esc(svc(j.service))}</h3><p class="meta">${esc(j.name)} · ${esc(j.address)}<br>${esc(whenTxt(j))}</p></div>
  <div class="bs">${hasProb(j)?`<span class="badge hot">${T.problem}</span>`:''}<span class="badge st-${j.status}">${T.st[j.status]}</span></div></div>
  <details data-id="${j.id}"${openS.has(j.id)?' open':''}><summary>${T.open}</summary>
   <p class="meta" style="margin-top:.6rem">${T.tel} ${esc(j.tel||'-')} · ${esc(j.email||'-')}</p>
   <div class="f"><label for="st-${j.id}">${T.status}</label><select id="st-${j.id}" data-st="${j.id}">${ORDER.map(v=>`<option value="${v}"${v===j.status?' selected':''}${v==='fakturerad'?' disabled':''}>${T.st[v]}</option>`).join('')}</select></div>
   <div class="f"><label for="nd-${j.id}">${T.needs}</label><textarea id="nd-${j.id}" rows="3" data-fld="needs" data-id="${j.id}">${esc(tx(j.needs))}</textarea></div>
   <div class="f"><label for="is-${j.id}">${T.issues}</label><textarea id="is-${j.id}" rows="3" data-fld="issues" data-id="${j.id}">${esc(tx(j.issues))}</textarea></div>
   <ul class="notes">${notes}</ul>
   <form class="nf" data-note="${j.id}"><input aria-label="${T.newNote}" placeholder="${T.notePh}" required><button class="btn sm" type="submit">${T.add}</button></form>
   ${invBox(j)}
  </details></article>`;
}
function renderStats(){
 const n=s=>jobs.filter(j=>j.status===s).length,att=jobs.filter(j=>j.status==='utfort');
 $('#stats').innerHTML=[[T.stats[0],n('bokad'),''],[T.stats[1],n('pagar'),''],[T.stats[2],att.length,kr(att.reduce((t,j)=>t+sum(rowsFor(j)),0))],[T.stats[3],jobs.filter(hasProb).length,'']]
  .map(([l,v,s])=>`<div class="stat"><span>${l}</span><b>${v}</b><small>${s}</small></div>`).join('');
}
function renderStaff(){
 renderStats();
 const list=jobs.filter(j=>sfilter==='alla'||(sfilter==='problem'?hasProb(j):j.status===sfilter))
  .sort((a,b)=>ORDER.indexOf(a.status)-ORDER.indexOf(b.status)||a.sort.localeCompare(b.sort));
 $('#slist').innerHTML=list.length?list.map(sCard).join(''):`<p class="empty">${T.empty}</p>`;
}
function visaPersonal(){
 $('#sl').hidden=!!staff;$('#sa').hidden=!staff;
 if(!staff)return;
 $('#swho').textContent=staff.name+' · '+(staff.role==='chef'?T.boss:T.tech);
 renderStaff();
}

/* Faktura: fyller i en utskriftsvänlig sida. "Skriv ut" kan även spara som PDF. Escape stänger. */
let invFrom=null;
function closeInv(){$('#inv').hidden=true;if(invFrom&&document.contains(invFrom))invFrom.focus()}
function showInv(j){
 const iv=j.invoice,t=sum(iv.rows);
 invFrom=document.activeElement;
 $('#inv').innerHTML=`<div class="inv-tools"><button class="btn" type="button" id="invp">${T.print}</button><button class="btn alt" type="button" id="invx">${T.close}</button></div>
 <div class="inv-paper">
  <p class="inv-demo">${T.demoInv}</p>
  <div class="inv-head"><div><h2>${T.inv}</h2><p>${T.no} ${iv.no}<br>${T.invDate} ${iv.date}<br>${T.dueDate} ${iv.due}</p></div>
  <div><b>VVS KUNGARNA AB</b><br>Industrivägen 8<br>111 22 Stockholm<br>${T.orgNo}<br>${T.fTax}</div></div>
  <p><b>${T.customer}</b><br>${esc(j.name)}<br>${esc(j.address)}</p>
  <p>${T.regards}: ${esc(svc(j.service))}, ${esc(whenTxt(j))}.</p>
  <table><thead><tr><th>${T.thDesc}</th><th class="r">${T.thQty}</th><th class="r">${T.thUnit}</th><th class="r">${T.thSum}</th></tr></thead><tbody>
  ${iv.rows.map(r=>`<tr><td>${esc(tx(r.d))}</td><td class="r">${r.q}</td><td class="r">${kr(r.p)}</td><td class="r">${kr(r.q*r.p)}</td></tr>`).join('')}</tbody></table>
  <p class="r">${T.exVat}: ${kr(t*0.8)}<br>${T.vat}: ${kr(t*0.2)}<br><b>${T.toPay}: ${kr(t)}</b></p>
  <p style="margin-top:1.5rem">${T.pay(iv.no)}</p></div>`;
 $('#inv').hidden=false;
 $('#invp').onclick=()=>window.print();
 $('#invx').onclick=closeInv;
 $('#invx').focus();
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#inv').hidden)closeInv()});

/* Inloggning för anställda */
$$('[data-sfill]').forEach(b=>b.onclick=()=>{$('#sle').value=b.dataset.sfill;$('#slp').value='demo123'});
$('#slf').onsubmit=e=>{
 e.preventDefault();
 if(!check($('#slf')))return;
 const em=$('#sle').value.trim().toLowerCase(),u=STAFF[em];
 if(!u||u.pw!==$('#slp').value){$('#sls').textContent=T.wrong;return}
 $('#sls').textContent='';staff=u;store.set('vvsStaff',em);$('#slf').reset();visaPersonal();
 $('#sa h2').focus();
};
$('#sout').onclick=()=>{staff=null;store.del('vvsStaff');visaPersonal();$('#sle').focus()};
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

/* 8. SIDOR: #kontakt och #personal visar egna sidor, alla andra länkar visar startsidan */
const sidor={'#kontakt':'p-kontakt','#personal':'p-personal'};          // lägg till fler sidor här
function visaSida(){
 const h=location.hash,id=sidor[h]||'p-hem';
 $$('.page').forEach(p=>p.hidden=p.id!==id);   // visa en sida, dölj de andra
 if(id==='p-personal')visaPersonal();
 $$('#menu a[href^="#"]').forEach(a=>{if(sidor[a.getAttribute('href')]===id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 const mal=h.length>1&&document.getElementById(h.slice(1));
 if(id==='p-hem'&&mal&&h!=='#top')mal.scrollIntoView();  // hoppa till avsnittet på startsidan
 else window.scrollTo(0,0);                              // annars börja högst upp
}
addEventListener('hashchange',visaSida);
visaSida();

/* 9. ÅRTAL I FOTERN */
$('#y').textContent=new Date().getFullYear();

/* MENYN (2026-12-22): göms när man scrollar nedåt, kommer fram när man scrollar uppåt.
   Göms aldrig när mobilmenyn är öppen eller när man tabbar till den. */
(() => {
  const bar = document.querySelector("header");
  if (!bar) return;
  let last = window.scrollY;
  const pad = () => { document.documentElement.style.scrollPaddingTop = (bar.offsetHeight + 12) + "px"; };
  pad(); window.addEventListener("resize", pad);
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    const open = bar.querySelector('[aria-expanded="true"]');
    if (y > last + 4 && y > bar.offsetHeight + 60 && !open) bar.classList.add("is-hidden");
    else if (y < last - 4 || y < bar.offsetHeight) bar.classList.remove("is-hidden");
    if (Math.abs(y - last) > 4) last = y;
  }, { passive: true });
  bar.addEventListener("focusin", () => bar.classList.remove("is-hidden"));
})();
