const $=s=>document.querySelector(s),by=id=>$('#'+id);
const icons={
 Inspect:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 Road:'M8 3L3 21M16 3l5 18M12 4v3m0 4v3m0 4v3',
 Homes:'M2 11L12 3l10 8M5 9v12h5v-7h4v7h5V9',
 Jobs:'M3 21h18M5 21V8h6v13M11 21V3h8v18M8 12v1m0 3v1m6-10h2m-2 4h2m-2 4h2',
 Power:'M14 2L4 14h7l-1 8 10-13h-7Z',
 Water:'M12 2C10 6 4.8 10.5 4.8 15a7.2 7.2 0 0 0 14.4 0C19.2 10.5 14 6 12 2ZM9 15q0 2 2 3',
 School:'M2 9l10-5 10 5-10 5ZM6 11v6q6 5 12 0v-6m4-2v7',
 Clinic:'M8.5 3h7v5.5H21v7h-5.5V21h-7v-5.5H3v-7h5.5Z',
 Residential:'M3 3h18v18H3ZM8 17V7h5a3 3 0 0 1 0 6H8m5 0 3 4',
 Commercial:'M3 3h18v18H3ZM16 9Q15 7 12 7a5 5 0 1 0 4 8',
 Remove:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 save:'M4 3h12l4 4v14H4ZM8 3v6h8V3M8 21v-7h8v7',
 load:'M4 12a8 8 0 1 1 2 6M4 5v7h7M12 8v5l3 2',
 calendar:'M3 6h18v15H3ZM3 11h18M8 3v5m8-5v5',
 play:'M7 4L20 12 7 20Z',pause:'M8 5v14m8-14v14',step:'M5 5l11 7-11 7ZM19 5v14',
 center:'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M12 2v5m0 10v5M2 12h5m10 0h5'
};
const ic=(k,s=18)=>'<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="'+(k==='pause'?3:1.85)+'" stroke-linecap="round" stroke-linejoin="round" fill="'+(k==='play'?'currentColor':'none')+'"><path d="'+icons[k]+'"/></svg>';
const tools=Object.keys(icons).slice(0,11);
const colors=['#cce6ed','#bdcfdf','#ff9679','#72cee7','#ffd46d','#65d9f6','#fdba6b','#ff848f','#94ecb3','#a9b9ff','#ffac91'];
const descriptions={Empty:'Choose a tool below to build here.',Road:'Connects adjacent roads to the west gateway. Costs 1 per day.',Homes:'Room for 24 residents. Costs 1 per day.',Jobs:'24 jobs. Each employed household earns 40 per day. Costs 2 per day.',School:'48 student places. Costs 5 per day.',Clinic:'Serves 60 residents. Costs 5 per day.',Power:'Supplies 30 residents. Costs 5 per day.',Water:'Supplies 48 residents. Costs 5 per day.',Residential:'Reserved for housing. Add Homes to develop.',Commercial:'Reserved for jobs. Add Jobs to develop.',Remove:'Clear a parcel. No refund.'};
const labels={Residential:'Zone R',Commercial:'Zone C',Remove:'Clear'};
const money=n=>'$'+n.toLocaleString('en-US'),signed=n=>(n>0?'+':'')+n;
let data,selected=0,mode='Inspect',playing=false,speed=1,timer,toast,queue=Promise.resolve(),lastMap='';
function notify(s,bad=false){
 clearTimeout(toast);let m=by('message');m.textContent=s;m.className=bad?'bad':'';m.hidden=!s;
 toast=setTimeout(()=>m.hidden=true,3800)
}
function send(action,fields={}){
 queue=queue.then(async()=>{
  if(typeof fields==='function')fields=fields();
  const res=await fetch('/city',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...fields})});
  if(!res.ok)throw Error(res.status);
  const previous=data?.state.population;
  data=await res.json();if(!data.result.ok||data.result.reason)notify(data.result.reason,!data.result.ok);
  if(!data.result.ok&&action==='tick')pause();
  if(!document.querySelector('nav button'))buildTools();
  render();
  if(action==='tick'&&previous!==data.state.population&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   by('people').querySelector('b').animate([{color:previous<data.state.population?'#87f3c4':'#ffb280'},{color:'#f6faf6'}],{duration:420})
  }
 }).catch(e=>{console.error(e);pause();notify('Preview unavailable. Restart the local server and refresh.',true)});
 return queue
}
function pause(){playing=false;clearTimeout(timer);by('play').innerHTML=ic('play');by('play').ariaLabel='Play'}
function schedule(){clearTimeout(timer);if(playing)timer=setTimeout(async()=>{await send('tick',{value:1});schedule()},1000/speed)}
function toggle(){if(playing)return pause();playing=true;by('play').innerHTML=ic('pause');by('play').ariaLabel='Pause';schedule()}
function buildTools(){
 for(let [i,k] of tools.entries()){
  let b=document.createElement('button');b.id='tool'+k;b.style.setProperty('--c',colors[i]);
  b.title=(descriptions[k]||'Inspect a parcel')+' ('+'1234567890x'[i]+')';
  b.innerHTML=ic(k,24)+(labels[k]||k)+'<small>'+(data.prices[k]?money(data.prices[k]):k==='Inspect'?'1 · Info':'Free')+'</small>';
  b.onclick=()=>choose(k);$('nav').appendChild(b)
 }
}
function choose(k){mode=k;notify('');render()}
function selectTile(t){
 if(!t){selected=0;render();if(mode!=='Inspect')notify('Outside the island. Choose a land parcel.',true);return}
 selected=t.id;notify('');
 if(mode==='Inspect')render();
 else send(mode==='Remove'?'remove':'place',{q:t.q,r:t.r,tool:mode})
}
function render(){
 if(!data)return;
 const s=data.state,n=s.last.receipts-s.last.upkeep;
 by('date').innerHTML=ic('calendar')+'Day '+s.tick;
 by('money').textContent=money(s.treasury);by('profit').textContent=(n>=0?'+':'−')+money(Math.abs(n))+' last day';
 by('profit').className=n<0?'bad':'good';
 by('tax').textContent=s.tax+'%';by('minus').disabled=s.tax<=0;by('plus').disabled=s.tax>=30;
 by('income').textContent=money(s.last.receipts);by('expense').textContent='−'+money(s.last.upkeep);
 by('forecast').textContent=money(s.projectedReceipts);by('load').disabled=!data.saved;
 by('demand').textContent='Demand '+signed(s.demand);by('demand').className=s.demand<0?'bad':'good';
 by('people').innerHTML='<div class="stat"><small>Residents</small><b>'+s.population+' / '+s.homes+'</b><small>'+s.households+' households</small></div><div class="stat"><small>Jobs filled</small><b>'+s.employed+' / '+s.jobs+'</b><small>'+Math.max(0,s.jobs-s.employed)+' open</small></div>';
 const deficits=s.supplies.filter(u=>u.used>u.capacity);
 by('supply').innerHTML=s.supplies.map(u=>{
  let bad=u.used>u.capacity,c=bad?'var(--warn)':colors[tools.indexOf(u.name)];
  return '<div><div class="row"><label><span style="color:'+c+'">'+ic(u.name,15)+'</span>'+u.name+'</label><b class="'+(bad?'bad':'')+'">'+u.used+' / '+u.capacity+'</b></div><div class="track"><div style="background:'+c+';width:'+Math.min(100,u.used*100/Math.max(u.capacity,1))+'%"></div></div></div>'
 }).join('');
 const alerts=by('alert');alerts.className=deficits.length?'bad':'good';
 const penalty=25*deficits.filter(u=>['Power','Water'].includes(u.name)).length;
 alerts.textContent=deficits.length?deficits.map(u=>u.name+' short by '+(u.used-u.capacity)).join(' · ')+' · Growth stalled'+(penalty?' · −'+penalty+'% receipts':''):'✓  Services covered';
 let t=data.tiles.find(t=>t.id===selected),p=by('selected');
 p.hidden=!t;
 if(t){
  p.innerHTML='<div class="row"><h2>Parcel '+String(t.id).padStart(2,'0')+'</h2><button aria-label="Close parcel" id="dismiss">×</button></div><strong>'+t.kind+'</strong><small>('+t.q+', '+t.r+')'+(t.buildingId?' · Object '+t.buildingId:'')+'</small><span class="'+(t.connected?'good':'bad')+'">'+(t.connected?'✓ Road connected':'No gateway access')+'</span><p>'+descriptions[t.kind]+'</p>';
  if(t.kind!=='Empty'){
   const read=document.createElement('button');read.textContent='Read story ↗';read.onclick=()=>stories(t);p.append(read)
  }
  by('dismiss').onclick=()=>{selected=0;render()}
 }
 for(let k of tools){let b=by('tool'+k);b.classList.toggle('active',mode===k);b.setAttribute('aria-pressed',String(mode===k))}
 by('hint').textContent=mode==='Inspect'?(deficits.length?'Restore '+deficits[0].name.toLowerCase()+' on a connected parcel':s.homes===24?'Build Homes beside a road · Zoom in to street level':'Select a parcel to inspect · Drag to pan · Scroll to zoom'):mode==='Road'?'Extend a road from the west gateway · Esc to inspect':mode==='Remove'?'Click a parcel to clear it · No refund':mode+' · '+descriptions[mode];
 const key=JSON.stringify(data.tiles)+selected+mode;
 if(key!==lastMap){scene.render(data.tiles,selected,mode);lastMap=key}
}
function modal(html){pause();$('article').innerHTML=html;$('dialog').showModal()}
by('history').onclick=()=>modal('<h1>Budget ledger</h1><p>Last 12 entries · Opening + receipts − upkeep − build = closing. Next upkeep '+money(data.state.projectedUpkeep)+'.</p><table><tr><th>Day</th><th>Opening</th><th>Receipts</th><th>Upkeep</th><th>Build</th><th>Closing</th></tr>'+data.entries.map(e=>'<tr>'+[e.tick,e.opening,e.receipts,e.upkeep,e.construction,e.closing].map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table>');
by('help').onclick=()=>{
 modal('<h1>Bracken Bay</h1><p>Grow a coastal town from 24 to 48 residents. Place <b>Homes</b> beside a connected road, then press Play. When power falls short, add a <b>Power</b> turbine. Each power or water shortage costs 25% of tax receipts. School and clinic shortages stall growth.</p><p>One day per second at 1×. Tax is collected before migration. Above 24%, people leave. Extend the road from the west pier. R and C reserve land for housing and jobs. Hover over a parcel to check access.</p><p>Drag to pan, scroll up to descend to street level. Home recenters. Use WASD to walk, Space to follow the road into the forest, E for a story and Esc to return. Use arrows to select, Enter to act, 1–9 and 0 for tools, X to clear, Esc to inspect, Space to play or pause, F for speed and period to step. Tab to reach other controls. Save stores one local slot and a backup. Load replaces the current island.</p><p>Local preview · Original placeholder art. No traffic routing, detailed transit, terrain editing, avatars or mods.</p><button id="reset">Restart island…</button>');
 by('reset').onclick=()=>{if(confirm('Restart this island? Unsaved changes will be lost.')){$('dialog').close();selected=0;mode='Inspect';scene.magnify(0);send('reset')}}
};
by('close').onclick=()=>$('dialog').close();
by('play').onclick=toggle;by('step').innerHTML=ic('step');by('step').onclick=()=>{pause();send('tick',{value:1})};
by('speed').onclick=()=>{speed=speed===4?1:speed*2;by('speed').textContent=speed+'×';schedule()};
for(let [k,delta] of [['minus',-1],['plus',1]])by(k).onclick=()=>send('tax',()=>({value:data.state.tax+delta}));
for(let k of ['load','save']){
 by(k).insertAdjacentHTML('afterbegin',ic(k));
 by(k).onclick=()=>{pause();if(k==='load'){selected=0;mode='Inspect'}send(k)}
}
by('center').innerHTML=ic('center');by('center').onclick=()=>scene.magnify(0);
by('zoomIn').onclick=()=>scene.magnify(1.15);by('zoomOut').onclick=()=>scene.magnify(.87);
document.addEventListener('keydown',e=>{
 if(!data||$('dialog').open||e.ctrlKey||e.metaKey||e.altKey)return;
 let k=e.key.toLowerCase(),t=data.tiles.find(t=>t.id===selected)||data.tiles.find(t=>!t.q&&t.r===1);
 if(k===' '){e.preventDefault();if(!e.repeat)toggle()}
 else if(k==='escape'){selected=0;choose('Inspect')}
 else if(k==='enter'&&e.target.tagName!=='BUTTON')selectTile(t);
 else if(k.startsWith('arrow')){
  e.preventDefault();by('land').focus();
  let [dq,dr]=({arrowup:[0,-1],arrowdown:[0,1],arrowright:[1,0],arrowleft:[-1,0]})[k];
  selected=data.tiles.find(v=>v.q===t.q+dq&&v.r===t.r+dr)?.id||t.id;render()
 }else if('1234567890x'.includes(k))choose(tools['1234567890x'.indexOf(k)]);
 else if(k==='f')by('speed').click();else if(k==='.')by('step').click();else if(k==='?')by('help').click();
 else if(k==='home')by('center').click();else if(k==='+'||k==='=')by('zoomIn').click();else if(k==='-')by('zoomOut').click()
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
pause();send('state');
