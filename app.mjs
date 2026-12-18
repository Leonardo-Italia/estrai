import {compile,draw,rules} from './random.mjs';
const $=id=>document.getElementById(id), K='estrai-v1', MAX=20;
const defaults=i=>({name:'Gruppo '+i,min:'1',max:'100',count:'1',rule:'all',repeat:false,sort:false});
let state={groups:[defaults(1)],presets:[],saved:[]}, latest=null, deferred=null;
function note(msg){$('notice').textContent=msg;}
try{const p=JSON.parse(localStorage.getItem(K)||'null');if(p?.groups?.length&&Array.isArray(p.presets)&&Array.isArray(p.saved))state=p;}catch{}
function persist(){try{localStorage.setItem(K,JSON.stringify(state));return true;}catch{note('Impossibile salvare nel browser: controlla i permessi o lo spazio disponibile.');return false;}}
function node(tag,text){const e=document.createElement(tag);if(text!=null)e.textContent=text;return e;}
function button(text,fn,cls='sub'){const b=node('button',text);b.type='button';b.className=cls;b.onclick=fn;return b;}
function input(text,val,type,change){const l=node('label',text), e=node('input');e.type=type;if(type==='checkbox')e.checked=val;else e.value=val;e.addEventListener('input',()=>change(type==='checkbox'?e.checked:e.value));l.append(e);return [l,e];}
function renderGroups(){
 $('groups').replaceChildren();$('add').disabled=state.groups.length>=MAX;
 state.groups.forEach((g,i)=>{
  const div=node('div');div.className='group';
  const head=node('div');head.className='grouphead';
  const update=(k,v)=>{g[k]=v;persist();$('error').textContent='';};
  const [,name]=input('',g.name,'text',v=>update('name',v));name.className='name';name.maxLength=50;name.setAttribute('aria-label','Nome gruppo '+(i+1));head.append(name);
  if(state.groups.length>1){const remove=button('Rimuovi',()=>{state.groups.splice(i,1);persist();renderGroups();});remove.setAttribute('aria-label','Rimuovi gruppo '+(i+1));head.append(remove);}
  div.append(head);
  for(const [key,label] of [['min','Min'],['max','Max'],['count','Quantità']]){
    const [l,e]=input(label,g[key],'number',v=>update(key,v));e.step='1';if(key==='count'){e.min='1';e.max='100';}div.append(l);
  }
  const opts=node('div');opts.className='rulebar';
  const l=node('label','Regola'), select=node('select');
  for(const [key,text] of Object.entries(rules)){let o=node('option',text);o.value=key;select.append(o);}
  select.value=g.rule;select.onchange=()=>update('rule',select.value);l.append(select);
  opts.append(l,input('Ripetizioni',g.repeat,'checkbox',v=>update('repeat',v))[0],input('Ordina',g.sort,'checkbox',v=>update('sort',v))[0]);div.append(opts);$('groups').append(div);
 });
}
function snapshot(){return state.groups.map(g=>({...g}));}
function validate(gs){gs.forEach((g,i)=>{try{compile(g)}catch(e){throw Error((g.name.trim()||'Gruppo '+(i+1))+': '+e.message)}});}
function showGroups(parent, results){parent.replaceChildren();for(const g of results){parent.append(node('h3',g.name));const chips=node('div');chips.className='chips';for(const val of g.numbers){const chip=node('span',val);chip.className='chip';chips.append(chip);}parent.append(chips);}}
$('add').onclick=()=>{if(state.groups.length<MAX){state.groups.push(defaults(state.groups.length+1));persist();renderGroups();$('groups').lastElementChild.querySelector('input').focus();}};
$('form').onsubmit=e=>{e.preventDefault();$('error').textContent='';const gs=snapshot();try{validate(gs);latest={at:new Date().toISOString(),groups:gs.map((g,i)=>({...g,name:g.name.trim()||'Gruppo '+(i+1),numbers:draw(g)}))};}catch(err){$('error').textContent=err.message;return}
 showGroups($('values'),latest.groups);$('result').hidden=false;$('saveResult').disabled=false;$('seriesName').value='';$('result').scrollIntoView?.({behavior:'smooth',block:'nearest'});note('Estrazione completata.');
};
const id=()=>globalThis.crypto.randomUUID?.()??String(Date.now())+'-'+String(Math.random());
function copy(series){const text=series.groups.map(g=>g.name+': '+g.numbers.join(', ')).join('\n');if(navigator.clipboard?.writeText){navigator.clipboard.writeText(text).then(()=>note('Risultato copiato.'),()=>window.prompt('Copia i numeri:',text));}else window.prompt('Copia i numeri:',text);}
$('copy').onclick=()=>{if(latest)copy(latest)};
$('saveResult').onclick=()=>{if(!latest)return;const entry={...latest,id:id(),name:$('seriesName').value.trim()||'Serie del '+new Date(latest.at).toLocaleString('it-IT',{dateStyle:'short',timeStyle:'short'})};state.saved.unshift(entry);if(!persist()){state.saved.shift();return;}$('saveResult').disabled=true;renderSaved();note('Serie salvata.');};
$('savePreset').onclick=()=>{const name=$('presetName').value.trim();if(!name){note('Dai un nome alla configurazione.');$('presetName').focus();return}const gs=snapshot();try{validate(gs);}catch(e){note(e.message);return}
 const p={id:id(),name,groups:gs};state.presets.unshift(p);if(!persist()){state.presets.shift();return;}$('presetName').value='';renderPresets();note('Configurazione salvata.');};
function deleteEntry(kind,entry){if(!window.confirm('Eliminare «'+entry.name+'»?'))return;const old=state[kind];state[kind]=old.filter(x=>x.id!==entry.id);if(!persist()){state[kind]=old;return;}renderPresets();renderSaved();note('Eliminato.');}
function renderPresets(){const el=$('presets');el.replaceChildren();for(const p of state.presets){const row=node('div');row.className='savedRow';row.append(node('strong',p.name),node('p',p.groups.length+' gruppi'),button('Carica',()=>{state.groups=p.groups.map(g=>({...g}));persist();renderGroups();note('Configurazione caricata.');$('form').scrollIntoView?.({behavior:'smooth'});}),button('Elimina',()=>deleteEntry('presets',p),'danger'));el.append(row);}}
function renderSaved(){const el=$('saved');el.replaceChildren();$('empty').hidden=state.saved.length>0;$('badge').textContent=state.saved.length;for(const s of state.saved){const row=node('article');row.className='savedRow';const date=node('p',new Date(s.at).toLocaleString('it-IT',{dateStyle:'short',timeStyle:'short'}));date.className='muted';const vals=node('div');showGroups(vals,s.groups);row.append(node('strong',s.name),date,vals,button('Copia',()=>copy(s)),button('Elimina',()=>deleteEntry('saved',s),'danger'));el.append(row);}}
function view(saved){$('drawView').hidden=saved;$('savedView').hidden=!saved;for(const [key,yes] of [['drawTab',!saved],['savedTab',saved]])if(yes)$(key).setAttribute('aria-current','page');else $(key).removeAttribute('aria-current');}
$('drawTab').onclick=()=>view(false);$('savedTab').onclick=()=>view(true);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;});addEventListener('appinstalled',()=>{$('install').hidden=true;});
if(matchMedia('(display-mode: standalone)').matches)$('install').hidden=true;
$('install').onclick=async()=>{if(deferred){const p=deferred;deferred=null;await p.prompt();}else $('installHelp').showModal();};
renderGroups();renderPresets();renderSaved();
