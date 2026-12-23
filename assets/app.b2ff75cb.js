document.documentElement.lang='en';
let DATA=window.__SITE_CORE__||null;/* Site 41 split: DATA loaded from data/ */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const fmtM=m=>m==null||m===''||isNaN(m)?'—':m>0.05?`R+${m.toFixed(1)}`:m<-0.05?`D+${(-m).toFixed(1)}`:'Even';
const pct=p=>p==null||p===''?'—':Math.round(p*100)+'%';
const sgn=(x,d=1)=>x==null?'—':(x>0?'+':x<0?'−':'')+Math.abs(x).toFixed(d);
const RCOL=['#8E1B16','#C0392B','#E07A72','#F2B8B3','#C9CDD2','#B5CDEB','#7FA8DC','#2C6FBB','#1A4480'];
const RATINGS=['Safe R','Likely R','Lean R','Tilt R','Toss-up','Tilt D','Lean D','Likely D','Safe D'];
const ratColor=r=>RCOL[RATINGS.indexOf(r)]??'#999';
const ratInk=r=>['Safe R','Likely R','Safe D','Likely D'].includes(r)?'#fff':'#1B2A41';
const pill=r=>`<span class="pill" style="background:${ratColor(r)};color:${ratInk(r)}">${esc(r)}</span>`;
const mcls=m=>m>0?'mR':'mD';
const rateP=p=>p>=.95?'Safe R':p>=.8?'Likely R':p>=.65?'Lean R':p>=.55?'Tilt R':p>.45?'Toss-up':p>.35?'Tilt D':p>.2?'Lean D':p>.05?'Likely D':'Safe D';
function erf(x){const t=1/(1+.3275911*Math.abs(x));const y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return x>=0?y:-y}
const Phi=z=>.5*(1+erf(z/Math.SQRT2));
function marginColor(m,cap=30){const t=Math.max(-1,Math.min(1,m/cap));const mix=(a,b,f)=>a.map((x,i)=>Math.round(x+(b[i]-x)*f));const W=[236,239,243],R=[172,42,31],B=[26,68,128];return `rgb(${t>0?mix(W,R,Math.pow(t,.7)):mix(W,B,Math.pow(-t,.7))})`}
const tileInk=m=>Math.abs(m)>14?'#fff':'#1B2A41';
const fmtDate=s=>{if(!s)return '';const d=new Date(s+'T12:00:00');return isNaN(d)?s:d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})};
const S=DATA.settings, ST=DATA.status, byCode=Object.fromEntries(DATA.states.map(s=>[s.code,s]));
const REGS=DATA.regions, stRegion=Object.fromEntries(DATA.states.map(s=>[s.code,s.region]));
const slug=c=>'state-'+c.toLowerCase();
const tip=$('tip');
function showTip(e,html){tip.innerHTML=html;tip.classList.toggle('wide',/seatstrip/.test(html));tip.style.display='block';const w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(6,Math.min(e.clientX+14,innerWidth-w-8))+'px';tip.style.top=Math.max(6,Math.min(e.clientY+14,innerHeight-h-8))+'px'}
const hideTip=()=>tip.style.display='none';

/* ---------- masthead, nav, footer ---------- */
function gauge(label,p){
  let arcs='';const B=[0,.05,.2,.35,.45,.55,.65,.8,.95,1];
  for(let s=0;s<9;s++){const a0=Math.PI*(1-B[s]),a1=Math.PI*(1-B[s+1]);
    arcs+=`<path d="M${(110+92*Math.cos(a0)).toFixed(1)} ${(100-92*Math.sin(a0)).toFixed(1)} A92 92 0 0 1 ${(110+92*Math.cos(a1)).toFixed(1)} ${(100-92*Math.sin(a1)).toFixed(1)}" fill="none" stroke="${RCOL[8-s]}" stroke-width="15"/>`}
  const a=Math.PI*(1-p);
  return `<div class="gauge"><div class="t">${label}</div><svg viewBox="0 0 220 108" role="img" aria-label="${label}: Republicans ${pct(p)}, Democrats ${pct(1-p)}">${arcs}
  <g class="needle" style="--r:${(-(p-.5)*180).toFixed(1)}deg"><line x1="110" y1="100" x2="${(110+76*Math.cos(a)).toFixed(1)}" y2="${(100-76*Math.sin(a)).toFixed(1)}" stroke="#f4f6fc" stroke-width="4" stroke-linecap="round"/><circle cx="${(110+76*Math.cos(a)).toFixed(1)}" cy="${(100-76*Math.sin(a)).toFixed(1)}" r="3.2" fill="#ffcc4d"/></g><circle cx="110" cy="100" r="7" fill="#f4f6fc"/><circle cx="110" cy="100" r="2.6" fill="#0f1838"/></svg>
  <div class="pcts"><span class="${p<.5?'lead':''}" style="color:#93BFF5"><small>Dem</small> ${pct(1-p)}</span><span class="${p>=.5?'lead':''}" style="color:#FF8F84"><small>Rep</small> ${pct(p)}</span></div></div>`}
function mastMain(){
  const T=DATA.trifecta;
  $('mast').innerHTML=`<div class="kicker">Garrett's Election Desk · generated from workbook ${esc(DATA.version)} · built ${fmtDate(DATA.site.built)}</div>
  <h1>2028 Election Model</h1>
  <p class="dek">A forecast of the presidency, all 34 Senate seats, all 435 House seats and 14 governorships, rebuilt from the lessons of 2026, backtested on six cycles and graded in public.</p>
  <div class="metaline"><span>As of <b>${fmtDate(S.asof)}</b></span><span><b class="num">${S.days}</b> days to Election Day</span><span>Environment <b class="num">${fmtM(S.env)}</b></span><span>Tipping point <b>${esc(DATA.tipping)}</b></span><span>Middle 80%: <b class="num">${esc(ST['Middle 80% of Republican electoral votes'])} R electoral votes</b></span></div>
  <div class="gauges">${gauge('Who wins the presidency',DATA.needles.pres)}${gauge('Who controls the Senate',DATA.needles.senate)}${gauge('Who controls the House',DATA.needles.house)}</div>
  <div class="tristrip" aria-hidden="true"><div style="background:#2C6FBB;flex:${T.D}">${T.D>=0.12?pct(T.D):''}</div><div style="background:#5c6775;flex:${T.div}">${T.div>=0.12?pct(T.div):''}</div><div style="background:#C0392B;flex:${T.R}">${T.R>=0.12?pct(T.R):''}</div></div>
  <div class="trilegend"><span><i style="background:#2C6FBB"></i>Democratic trifecta ${pct(T.D)}</span><span><i style="background:#5c6775"></i>Divided government ${pct(T.div)}</span><span><i style="background:#C0392B"></i>Republican trifecta ${pct(T.R)}</span></div>`}
$('foot').innerHTML=`<div><b>How to read this site.</b> Margins are Republican minus Democrat: positive is red, negative is blue. The headline odds come from the engine's 40,000 simulated elections, which share national, regional and state error across the presidency, the Senate, the House and the governors and link each state's races. The small Spreadsheet tags show the workbook's own 1,000-run numbers, which move a point or two every rebuild. Race margins and race odds come from the workbook.</div>
<div><b>What it runs on today.</b> Few 2028 horse-race polls exist yet, so the model runs on each state's lean plus a fundamentals prior entered as a placeholder (net approval ${DATA.approval.typed}, latest GDP growth). Treat the odds as a starting position, not a forecast.</div>
<div><b>Source of truth.</b> Every number is read from the workbook (${esc(DATA.site.workbook)}) by a build script. The site is rebuilt from each new workbook version and is never edited by hand. Race details (incumbents, candidates) come from the workbook's Races tab; the primary polling averages are labelled where they appear.</div>
<div class="privacy"><b>Privacy.</b> No trackers, no cookies, self-hosted fonts; preferences stay in your browser.</div>`;

/* ---------- small chart helpers ---------- */
function evHist(){const H=DATA.evhist,max=Math.max(...H.map(b=>b.D+b.R)),W=380,Ht=170,bw=W/H.length;let s=`<svg viewBox="0 0 ${W} ${Ht+24}" role="img" aria-label="Histogram of simulated Republican electoral votes">`;
  H.forEach((b,i)=>{const hd=b.D/max*Ht,hr=b.R/max*Ht;s+=`<rect x="${i*bw+1}" y="${Ht-hd}" width="${bw-2}" height="${hd}" fill="var(--blue)"/><rect x="${i*bw+1}" y="${Ht-hd-hr}" width="${bw-2}" height="${hr}" fill="var(--red)"/>`});
  [0,4,9,13,17].forEach(i=>{s+=`<text x="${i*bw+bw/2}" y="${Ht+15}" text-anchor="middle" font-size="9.5" fill="var(--muted)">${esc(H[i].label)}</text>`});return s+'</svg>'}
function ratBars(key){const R=DATA.ratcounts,max=Math.max(...R.map(r=>r[key]),1),W=380,T=18,Ht=140,bw=W/9;let s=`<svg viewBox="0 0 ${W} ${T+Ht+22}" role="img" aria-label="Seats by rating">`;
  R.forEach((r,i)=>{const h=r[key]/max*Ht;s+=`<rect x="${i*bw+3}" y="${T+Ht-h}" width="${bw-6}" height="${Math.max(h,1)}" fill="${ratColor(r.r)}"/>`;s+=`<text x="${i*bw+bw/2}" y="${T+Ht-h-5}" text-anchor="middle" font-size="11" font-weight="600" fill="var(--fg)">${r[key]}</text>`;s+=`<text x="${i*bw+bw/2}" y="${T+Ht+14}" text-anchor="middle" font-size="8.5" fill="var(--muted)">${r.r}</text>`});return s+'</svg>'}

/* ---------- tile map ---------- */
const GRID={AK:[0,0],ME:[10,0],VT:[9,1],NH:[10,1],WA:[0,2],ID:[1,2],MT:[2,2],ND:[3,2],MN:[4,2],IL:[5,2],WI:[6,2],MI:[7,2],NY:[8,2],RI:[9,2],MA:[10,2],OR:[0,3],NV:[1,3],WY:[2,3],SD:[3,3],IA:[4,3],IN:[5,3],OH:[6,3],PA:[7,3],NJ:[8,3],CT:[9,3],CA:[0,4],UT:[1,4],CO:[2,4],NE:[3,4],MO:[4,4],KY:[5,4],WV:[6,4],VA:[7,4],MD:[8,4],DE:[9,4],AZ:[1,5],NM:[2,5],KS:[3,5],AR:[4,5],TN:[5,5],NC:[6,5],SC:[7,5],DC:[8,5],OK:[3,6],LA:[4,6],MS:[5,6],AL:[6,6],GA:[7,6],HI:[0,7],TX:[3,7],FL:[8,7]};
let GEO=window.__SITE_GEO__||null;/* Site 41 split: GEO loaded from data/ */
/* House seat maps (Dec 3, 2026): the 2026 district lines (Census TIGER/Line 2026, 120th Congress), shown on hover in the
   House maps; a one-seat state is drawn as the whole state. */
let DIST=null;/* Site 41 split: DIST loaded from data/ */
const houseHeld=h=>(h[2]!=null&&h[2]!=='')?(h[2]>0?'R':'D'):(/R$/.test(String(h[3]))?'R':'D');
function seatZoom(st,seatFn){const B=DIST.box[st],redrawn=(DIST.redrawn||[]).includes(st);
  const num=c=>{const n=c.split('-')[1];return n==='AL'?0:parseInt(n,10)};
  const codes=DATA.house.map(h=>h[0]).filter(c=>c.split('-')[0]===st).sort((a,b)=>num(a)-num(b));if(!codes.length)return '';
  const F=Object.fromEntries(codes.map(c=>[c,seatFn(c)]));let o='';
  if(B&&!redrawn){const w=B[2]-B[0],h=B[3]-B[1],z=Math.max(w,h),pad=z*0.04;let p='',fl='';
    codes.forEach(c=>{const d=DIST.seats[c];if(!d)return;p+=`<path d="${d}" fill="${F[c].fill}" stroke="var(--band)" stroke-width="${(z/260).toFixed(2)}"/>`;
      if(F[c].flip)fl+=`<path d="${d}" fill="none" stroke="var(--gold)" stroke-width="${(z/85).toFixed(2)}" stroke-linejoin="round"${F[c].flip==='proj'?` stroke-dasharray="${(z/45).toFixed(1)} ${(z/80).toFixed(1)}"`:''}/>`});
    o+=`<svg class="seatzoom" viewBox="${(B[0]-pad).toFixed(1)} ${(B[1]-pad).toFixed(1)} ${(w+2*pad).toFixed(1)} ${(h+2*pad).toFixed(1)}" aria-hidden="true">${p}${fl}</svg>`}
  o+=`<div class="seatstrip">${codes.map(c=>`<span style="background:${F[c].fill};color:${F[c].ink}"${F[c].flip?` class="sflip${F[c].flip==='proj'?' proj':''}"`:''}>${num(c)||'AL'}</span>`).join('')}</div>`;
  if(Object.values(F).some(f=>f.flip))o+=`<div class="seatnote">Gold outline: changes party${Object.values(F).some(f=>f.flip==='proj')?' (dashed while projected)':''}</div>`;
  if(redrawn)o+=`<div class="seatnote">New lines for 2026; their shapes aren't published yet, so the seats show as squares.</div>`;
  return o}
const SMALL={VT:[898,196],NH:[898,218],MA:[898,240],RI:[898,262],CT:[898,284],NJ:[898,306],DE:[898,328],MD:[898,350],DC:[898,372]};
function tileSVG(fillFn,labelFn,aria){let o=`<svg viewBox="0 0 975 610" role="group" aria-label="${aria}" class="usmap">`,lab='',call='',flips='';
  // a 4th entry in the fill tuple marks a flip: 'called' draws a solid gold outline, 'proj' a dashed one
  const fl=k=>k==='called'?'stroke-dasharray="none"':'stroke-dasharray="7 4"';
  for(const[c,g]of Object.entries(GEO)){const f=fillFn(c);const [bg,fg,l2,flip]=f||['var(--chip)','var(--muted)',''];
    if(flip&&!SMALL[c])flips+=`<path class="flipline" d="${g.d}" ${fl(flip)} pointer-events="none"/>`;
    o+=`<path class="tile${f?'':' off'}" data-code="${c}" ${f?`tabindex="0" role="link" aria-label="${esc(byCode[c]?.name||c)}${l2?', '+esc(String(l2)):''}${flip?(flip==='called'?', flipped':', projected to flip'):''}"`:'aria-hidden="true"'} d="${g.d}" fill="${bg}"/>`;
    if(SMALL[c]){const [x,y]=SMALL[c];
      call+=`<line x1="${g.c[0]}" y1="${g.c[1]}" x2="${x}" y2="${y}" stroke="var(--muted)" stroke-width=".8"/><g class="tile" data-code="${c}" ${f?'tabindex="0" role="link"':''}><rect x="${x}" y="${y-10}" width="75" height="20" rx="3" fill="${bg}" ${flip?`class="fliprect" ${fl(flip)}`:'stroke="var(--surface)" stroke-width="1"'}/><text x="${x+5}" y="${y+4.5}" font-size="12" font-weight="700" fill="${fg}">${c}</text><text x="${x+71}" y="${y+4.5}" font-size="10.5" text-anchor="end" fill="${fg}">${l2}</text></g>`}
    else if(f){const [x,y]=g.c,t=c==='HI'?0:g.a>3300?2:1,cs=[13,11,13][t],ms=[11,9,11.5][t];
      if(c==='HI'){lab+=`<text x="${x}" y="${y}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--fg)" pointer-events="none">HI <tspan font-weight="400">${l2}</tspan></text>`;continue}
      lab+=`<text x="${x}" y="${y-2}" text-anchor="middle" font-size="${cs}" font-weight="700" fill="${fg}" pointer-events="none">${c}</text>${l2?`<text x="${x}" y="${y+11}" text-anchor="middle" font-size="${ms}" fill="${fg}" opacity=".92" pointer-events="none">${l2}</text>`:''}`}}
  return o+flips+lab+call+'</svg>'}
function bindTiles(el,tipFn){el.querySelectorAll('.tile').forEach(t=>{const c=t.dataset.code;
  t.addEventListener('mousemove',e=>showTip(e,tipFn(c)));t.addEventListener('mouseleave',hideTip);
  t.addEventListener('click',()=>{hideTip();location.hash=slug(c)});t.addEventListener('keydown',e=>{if(e.key==='Enter'){location.hash=slug(c)}})})}

/* ---------- scenario engine ---------- */
let scen={mode:'uniform',nat:0,reg:Object.fromEntries(REGS.map(r=>[r,0])),grp:{wnc:0,wcol:0,black:0,hisp:0}};
const GRPS=[['wnc','White non-college'],['wcol','White college'],['black','Black'],['hisp','Hispanic']];
const grpShift=code=>{const d=DATA.demo.states[String(code).split('-')[0]]||DATA.demo.nat;return GRPS.reduce((a,[k])=>a+(d[k]||0)*scen.grp[k]/100,0)};
scen.tg=0;scen.na=DATA.levers.netapp;
const turnShift=g=>{const T=DATA.turnout,r=1+g/200,d=1-g/200;return ((T.Rb*r-T.Db*d)/(T.Rb*r+T.Db*d+T.Ob)-(T.Rb-T.Db)/(T.Rb+T.Db+T.Ob))*100};
const levShift=()=>turnShift(scen.tg)+DATA.levers.appSens*(scen.na-DATA.levers.netapp);
const shiftFor=(region,code)=>scen.nat+levShift()+(scen.mode==='region'?(scen.reg[region]||0):0)+(scen.mode==='group'?grpShift(code):0);
const senRegion=s=>REGS[(s.reg||1)-1];
const houseRegion=d=>stRegion[d.split('-')[0]]||stRegion[d]||'South';
function scenOut(){
  const M=DATA.matchups,mx=muCalc0();
  const adj=s=>mx.adj(s.code), mOf=s=>s.margin+shiftFor(s.region,s.code)+adj(s);
  const rows=DATA.states.map(s=>({...s,mm:mOf(s)}));
  const ev=rows.reduce((a,s)=>a+(s.mm>0?s.ev:0),0);
  const dsen=S.dnotup+DATA.senate.filter(s=>s.margin+shiftFor(senRegion(s),s.code)<0).length;
  const rh=DATA.house.filter(h=>h[5]+shiftFor(houseRegion(h[0]),h[0])>0).length;
  const srt=[...rows].sort((a,b)=>a.mm-b.mm);let acc=0,tip=null;for(const s of srt){acc+=s.ev;if(acc>=270){tip=s;break}}
  const base=[...DATA.states].sort((a,b)=>a.margin-b.margin);acc=0;let tip0=null;for(const s of base){acc+=s.ev;if(acc>=270){tip0=s;break}}
  const anyScen=scen.nat!==0||scen.tg!==0||scen.na!==DATA.levers.netapp||(scen.mode==='region'&&Object.values(scen.reg).some(x=>x!==0))||(scen.mode==='group'&&Object.values(scen.grp).some(x=>x!==0));
  const changed=anyScen||mx.active;
  const dTip=tip&&tip0?tip.mm-tip0.margin:0;
  const NP=mx.active?((DATA.nominees||{}).pairs||[]).find(x=>x.R===mu.r&&x.D===mu.d):null;
  const full=!!NP&&!anyScen&&!mu.dvp&&!mu.rvp;
  const pR=full?NP.pR_pres:changed?cdfN(dTip/S.sigN+invN(M.pR)):M.pR;
  const dw=pR<0.5,dn=mx.active?mu.d:'Democrat',rn=mx.active?mu.r:'Republican';
  $('o-p').textContent=pct(dw?1-pR:pR);$('o-p').style.color=dw?'var(--blue)':'var(--red)';$('o-pwho').textContent=(dw?dn:rn)+' favoured'+(full?' (full engine)':changed?' (approx.)':'');
  $('o-evdr').innerHTML=`<span style="color:var(--blue)">${538-ev}</span>–<span style="color:var(--red)">${ev}</span>`;
  $('o-tip').textContent=tip?`${tip.name} ${fmtM(tip.mm)}`:'—';
  $('o-cong').innerHTML=`<span style="color:${dsen>=51?'var(--blue)':'var(--red)'}">${dsen}</span> · <span style="color:${rh>=218?'var(--red)':'var(--blue)'}">${rh}</span>`;
  const el=$('tilemap');
  el.innerHTML=tileSVG(c=>{const s=rows.find(x=>x.code===c);if(!s)return null;return [marginColor(s.mm),tileInk(s.mm),fmtM(s.mm)]},null,'State map: model margins with the chosen matchup and scenario');
  bindTiles(el,c=>{const s=rows.find(x=>x.code===c),d=s.mm-s.margin;return `<b>${esc(s.name)}</b> · ${s.ev} EV<br>Model: <b>${fmtM(s.margin)}</b>${Math.abs(d)>0.05?` → <b>${fmtM(s.mm)}</b> as shown`:''}<br>P(Republican) ${pct(s.pR)} · ${esc(s.rating)}<br><span style="opacity:.75">Click for the full state page</span>`});
  $('distchips').innerHTML=['ME-1','ME-2','NE-1','NE-2','NE-3'].map(c=>{const s=rows.find(x=>x.code===c);return `<a class="chip" href="#${slug(c)}" style="background:${marginColor(s.mm)};color:${tileInk(s.mm)}">${c} · ${fmtM(s.mm)}</a>`}).join('');
  // spectrum follows the map
  let cum=0,mk=0;$('specbar').innerHTML=srt.map(s=>`<a href="#${slug(s.code)}" title="${esc(s.name)} ${fmtM(s.mm)} · ${s.ev} EV" aria-label="${esc(s.name)}" style="flex:${s.ev};background:${marginColor(s.mm)}"></a>`).join('');
  for(const s of srt){cum+=s.ev;if(cum>=270){mk=(cum-s.ev/2)/538*100;break}}
  $('specaxis').innerHTML=`<span class="mk" style="left:${mk.toFixed(1)}%">270th electoral vote</span>`;
  $('specnote').innerHTML=`Sorted from most Democratic to most Republican, width proportional to electoral votes. The marker is the 270th electoral vote, which falls in <b>${esc(tip?tip.name:'')}</b> on the map as shown. That is not the same as the headline tipping point (${esc(DATA.tipping)}), the state that most often casts the deciding vote across the simulations. Click a segment to open that state.`;
  const gN=GRPS.reduce((a,[k])=>a+DATA.demo.nat[k]*scen.grp[k]/100,0);
  const parts=[];
  if(mx.active)parts.push(mx.n?`${mu.r} v ${mu.d}: ${mx.n} poll${mx.n>1?'s':''} at ${fmtM(mx.p.m)} against a field of ${fmtM(M.field)}, which moves the model ${fmtM(mx.eff)}`:`${mu.r} v ${mu.d}: no head-to-head polls yet, so only home states move`);
  if(mx.active&&mx.dh!==mx.rh)parts.push(`home states add ${M.hsP} in ${mx.dh} and ${mx.rh}${mu.dvp||mu.rvp?', running mates '+M.hsVP+' in theirs':''}`);
  if(mx.active&&mx.dh===mx.rh)parts.push(`both nominees are from ${mx.dh}, so home edges cancel`);
  if(full)parts.push(`the full engine for this pair (40,000 runs): Senate ${pct(NP.pD_sen)} Democratic, House ${pct(NP.pR_house)} Republican, Democratic trifecta ${pct(NP.pD_tri)}`);
  else if(NP&&mx.active)parts.push('the chance is approximate once you move the race or pick running mates; the full engine run is for the pair alone');
  if(scen.nat)parts.push(`national shift ${fmtM(scen.nat)}`);
  if(scen.mode==='region'&&Object.values(scen.reg).some(x=>x!==0))parts.push('regional moves as set');
  if(scen.mode==='group'&&Object.values(scen.grp).some(x=>x!==0))parts.push(`group swings worth ${fmtM(gN)} nationally`);
  if(scen.tg!==0||scen.na!==DATA.levers.netapp)parts.push(`turnout and approval add ${fmtM(levShift())}`);
  $('scenlabel').textContent=parts.length?parts.join('; ')+'.':`The model as it stands: national environment ${fmtM(S.env)}.`;
  document.querySelectorAll('#mutable tr[data-k]').forEach(tr=>tr.classList.toggle('on',mx.active&&tr.dataset.k===mu.r+'|'+mu.d));
}
function scenUI(){
  const regs=REGS.map((r,i)=>`<div class="sl"><label for="rg${i}"><span>${r}</span><span class="num" id="rgv${i}">${fmtM(scen.reg[r])}</span></label><input type="range" id="rg${i}" min="-12" max="12" step="0.5" value="${scen.reg[r]}"></div>`).join('');
  $('scenctl').innerHTML=`<div class="tabs" role="tablist"><button role="tab" id="t-uni" class="${scen.mode==='uniform'?'on':''}">Uniform shift</button><button role="tab" id="t-reg" class="${scen.mode==='region'?'on':''}">By region</button><button role="tab" id="t-grp" class="${scen.mode==='group'?'on':''}">By group</button></div>
  <div class="sl"><label for="natsl"><span>National shift</span><span class="num" id="natv">${fmtM(scen.nat)}</span></label><input type="range" id="natsl" min="-12" max="12" step="0.5" value="${scen.nat}"></div>
  <div class="slidergrid" style="margin-top:10px">
   <div class="sl"><label for="tgsl"><span>Turnout gap (R minus D share of 2024 vote kept)</span><span class="num" id="tgv">${scen.tg>0?'R +'+scen.tg:scen.tg<0?'D +'+(-scen.tg):'Even'}</span></label><input type="range" id="tgsl" min="-15" max="15" step="1" value="${scen.tg}"></div>
   <div class="sl"><label for="nasl"><span>Trump net approval (today ${DATA.levers.netapp>0?'+':''}${DATA.levers.netapp})</span><span class="num" id="nav">${scen.na>0?'+':''}${scen.na}</span></label><input type="range" id="nasl" min="-45" max="10" step="1" value="${Math.round(scen.na)}"></div>
  </div>
  <p class="note" style="margin-top:2px">Turnout: each party keeps a different share of its 2024 vote (2024 itself was about R +12; 2020 D +5). Approval: each point of net approval moves the environment ${DATA.levers.appSens.toFixed(2)} points through the fundamentals prior, which carries ${Math.round((1-DATA.levers.wpoll)*100)}% of the weight this far out.</p>
  <div id="regbox" ${scen.mode==='region'?'':'hidden'} style="margin-top:12px"><div class="slidergrid">${regs}</div>
   <div class="toolbar" style="margin-top:12px"><button class="btn" id="p26">Replay the 2026 pattern</button><button class="btn" id="preset">Reset</button></div>
   <p class="note" id="p26note"></p></div>
  <div id="grpbox" ${scen.mode==='group'?'':'hidden'} style="margin-top:12px"><div class="slidergrid">${GRPS.map(([k,l])=>`<div class="sl"><label for="g-${k}"><span>${l} (${DATA.demo.nat[k].toFixed(0)}%)</span><span class="num" id="gv-${k}">${fmtM(scen.grp[k])}</span></label><input type="range" id="g-${k}" min="-20" max="20" step="1" value="${scen.grp[k]}"></div>`).join('')}</div>
   <div class="toolbar" style="margin-top:12px"><button class="btn" id="g26">Hispanic voters back to 2024</button><button class="btn" id="greset">Reset</button></div>
   <p class="note">Each slider is the swing among that group, in points. A state moves by its own share of each group (Census population shares, so Hispanic effects run large), which is why a Hispanic swing moves Texas and Nevada far more than Maine. The national total is in the line below the map.</p></div>`;
  $('t-uni').onclick=()=>{scen.mode='uniform';scenUI();scenOut()};$('t-grp').onclick=()=>{scen.mode='group';scenUI();scenOut()};
  GRPS.forEach(([k])=>{const el=$('g-'+k);if(el)el.oninput=e=>{scen.grp[k]=+e.target.value;$('gv-'+k).textContent=fmtM(scen.grp[k]);scenOut()}});
  if($('g26'))$('g26').onclick=()=>{const h=DATA.coal.groups.find(g=>/Hispanic/.test(g.g));scen.grp.hisp=h?Math.round(h.m24-h.m26):9;scenUI();scenOut()};
  if($('greset'))$('greset').onclick=()=>{GRPS.forEach(([k])=>scen.grp[k]=0);scen.nat=0;scenUI();scenOut()};$('t-reg').onclick=()=>{scen.mode='region';scenUI();scenOut()};
  $('natsl').oninput=e=>{scen.nat=+e.target.value;$('natv').textContent=fmtM(scen.nat);scenOut()};
  $('tgsl').oninput=e=>{scen.tg=+e.target.value;$('tgv').textContent=scen.tg>0?'R +'+scen.tg:scen.tg<0?'D +'+(-scen.tg):'Even';scenOut()};
  $('nasl').oninput=e=>{scen.na=+e.target.value;$('nav').textContent=(scen.na>0?'+':'')+scen.na;scenOut()};
  REGS.forEach((r,i)=>{const el=$('rg'+i);if(el)el.oninput=e=>{scen.reg[r]=+e.target.value;$('rgv'+i).textContent=fmtM(scen.reg[r]);scenOut()}});
  if($('p26'))$('p26').onclick=()=>{REGS.forEach(r=>scen.reg[r]=Math.max(-12,Math.min(12,Math.round(DATA.pattern26.rel[r].rel*2)/2)));scenUI();scenOut()};
  if($('preset'))$('preset').onclick=()=>{REGS.forEach(r=>scen.reg[r]=0);scen.nat=0;scen.tg=0;scen.na=DATA.levers.netapp;scenUI();scenOut()};
  if($('p26note'))$('p26note').textContent=`"Replay the 2026 pattern" moves each region by how much its 2026 Senate races swung relative to the national average swing (${DATA.pattern26.mean.toFixed(1)} points from 2024), computed from the ${DATA.turnout.states.length} two-party Senate races on the Turnout tab: `+REGS.map(r=>{const x=DATA.pattern26.rel[r];return `${r} ${x.n>=3?fmtM(x.rel):'left at zero'} (${x.n} race${x.n===1?'':'s'})`}).join(', ')+'. It replays the shape of 2026, not its size; use the national slider for size.';
}

/* ---------- views ---------- */
function vMainParts(){
  const B=DATA.briefs[0],live0=DATA.live,snaps=DATA.snapshots,last=snaps[snaps.length-1];
  /* 'Now' is the headline run (the engine's 40,000 simulations), the same numbers as the gauges. DATA.live is the workbook's own 1,000-run recalculation, which is what the frozen snapshots store; it stays in the data (archive, fingerprints) untouched. */
  const EH=ENG.top||{},live=EH.pR_pres==null?live0:Object.assign({},live0,{pRpres:EH.pR_pres,pDsen:EH.pD_sen,eDsen:EH.eD_sen,pRhouse:EH.pR_house,eRhouse:EH.eR_house,triR:EH.pR_tri,triD:EH.pD_tri});
  /* what changed */
  const dEnv=live.env-last.env;
  const moved=DATA.states.map((s,i)=>({s,a:last.states[i],b:live.states[i]})).filter(x=>x.a!=null&&x.b!=null&&(Math.abs(x.b-x.a)>=0.3||Math.sign(x.a)!==Math.sign(x.b)));
  const inputsSame=Math.abs(dEnv)<0.05&&moved.length===0;
  const drow=(k,a,b,f)=>`<span class="k">${k}</span><span class="a num">${f(a)}</span><span class="b num">${f(b)}</span>`;
  const series=[...snaps,live];
  const lineChart=()=>{const W=420,H=200,pl=34,pr=104,pt=10,n=series.length;
    const X=i=>pl+(n===1?0:i*(W-pl-pr)/(n-1)),Y=v=>pt+(1-v)*(H-pt-34);
    let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Democratic odds for each contest across snapshots">`;
    [0,.25,.5,.75,1].forEach(v=>{s+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)" ${v===.5?'stroke-dasharray="4 3"':''}/><text x="${pl-5}" y="${Y(v)+3}" text-anchor="end" font-size="9.5" fill="var(--muted)">${v*100}%</text>`});
    const L=[['Presidency','var(--ink)',x=>1-x.pRpres],['Senate','var(--gold-ink)',x=>x.pDsen],['House','var(--teal)',x=>1-x.pRhouse]];
    const ends=[];
    L.forEach(([nm,c,f])=>{const pts=series.map((x,i)=>`${X(i).toFixed(1)},${Y(f(x)).toFixed(1)}`).join(' ');
      s+=`<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="2.5"/>`;series.forEach((x,i)=>{s+=`<circle cx="${X(i)}" cy="${Y(f(x))}" r="${i===n-1?4.5:3}" fill="${c}"/>`});
      ends.push({nm,c,v:f(series[n-1]),y:Y(f(series[n-1]))})});
    ends.sort((a,b)=>a.y-b.y);for(let k=1;k<ends.length;k++)if(ends[k].y-ends[k-1].y<14)ends[k].y=ends[k-1].y+14;
    ends.forEach(e=>{s+=`<text x="${X(n-1)+9}" y="${e.y+4}" font-size="11" font-weight="600" fill="${e.c}">${e.nm} ${pct(e.v)}</text>`});
    const short=x=>{const w=String(x.label||'').split(/[(,]/)[0].replace(/^v[\d.]+:?\s*/,'').replace(/^Nov \d+\s*/,'').trim().split(' ');let o='';for(const p of w){if((o+' '+p).trim().length>20)break;o=(o+' '+p).trim()}return o};
    const keep=[];series.forEach((x,i)=>{if(i===n-1){while(keep.length&&X(i)-X(keep[keep.length-1])<44)keep.pop();keep.push(i)}else if(!keep.length||X(i)-X(keep[keep.length-1])>=44)keep.push(i)});
    keep.forEach(i=>{const x=series[i];const a=i===0?'start':i===n-1?'end':'middle';s+=`<text x="${X(i)}" y="${H-16}" text-anchor="${a}" font-size="9.5" fill="var(--fg)">${esc(fmtDate(x.date).replace(/, 20\d\d/,''))}</text>${n<=4?`<text x="${X(i)}" y="${H-4}" text-anchor="${a}" font-size="8.5" fill="var(--muted)">${esc(i===n-1?'live build':short(x))}</text>`:''}`});
    if(n>4)s+=`<text x="${W-pr}" y="${H-4}" text-anchor="end" font-size="8.5" fill="var(--muted)">last point = headline run</text>`;
    return s+'</svg>'};
  const tipM=ST['Tipping-point margin (R+)'];
  return {overview:`<section id="overview"><div class="sechead"><h2>Overview</h2><div class="sub">Democratic odds in each contest, and what moved since the last frozen snapshot</div></div>
 <div class="row2">
  <div class="card pad chart"><h4>The forecast over time</h4><div class="cap">Chance Democrats win each contest, at every frozen snapshot plus today's build. A point is added each month. Earlier points are the workbook's own 1,000-run snapshots; the last point is the headline run (the engine's 40,000 simulations), the same numbers as the gauges.</div>${lineChart()}
   <p class="note">The jump between the first two points is the fundamentals prior going in on Nov 14. Snapshots: ${series.map(x=>esc(x.label)).join(' · ')}.</p></div>
  <div class="card pad"><h4 style="margin:0 0 2px;font-size:13px;color:var(--ink)">Since the last snapshot</h4><div class="cap" style="font-size:11.5px;color:var(--muted);margin-bottom:10px">${esc(last.label)} (${fmtDate(last.date)}) → this build</div>
   <div class="delta"><span class="k" style="font-size:10.5px;color:var(--muted);text-transform:uppercase;letter-spacing:.07em">Measure</span><span class="a" style="font-size:10.5px;text-transform:uppercase;letter-spacing:.07em">Then</span><span class="b" style="font-size:10.5px;color:var(--muted);text-transform:uppercase;letter-spacing:.07em">Now</span>
   ${drow('National environment',last.env,live.env,fmtM)}${drow('P(Democrat wins presidency)',1-last.pRpres,1-live.pRpres,pct)}${drow('Median R electoral votes',last.medEV,live.medEV,x=>Math.round(x))}${drow('P(Democrats hold Senate)',last.pDsen,live.pDsen,pct)}${drow('Expected D Senate seats',last.eDsen,live.eDsen,x=>x.toFixed(1))}${drow('P(Democrats win House)',1-last.pRhouse,1-live.pRhouse,pct)}${drow('Expected R House seats',last.eRhouse,live.eRhouse,x=>x.toFixed(0))}</div>
   <p class="note" style="margin-top:12px"><b>Now</b> is the headline run (the engine's 40,000 simulations), matching the gauges above. <b>Then</b> is what the frozen snapshot stored, the workbook's own 1,000-run numbers, so small gaps between the columns are simulation noise. ${inputsSame?'<b>No inputs changed.</b> The environment and every state margin are where they were; the odds differ only by simulation noise, which runs about ±2 points between recalculations.':`<b>${moved.length} state${moved.length===1?'':'s'} moved.</b> `+moved.slice(0,8).map(x=>`${x.s.code} ${fmtM(x.a)} → ${fmtM(x.b)}`).join(', ')}</p></div>
 </div>
 <div class="stats" style="margin-top:14px">
  ${[['Tipping-point state',esc(DATA.tipping),`${fmtM(tipM)} in the model · most often decisive`],['Electoral College edge',fmtM(ST['Electoral College edge (tipping margin minus national)']),'tipping margin minus national'],['Shift Republicans need',sgn(DATA.breakeven.ec),'for a coin-flip Electoral College'],['…for the House',sgn(DATA.breakeven.house),'to reach 218 seats'],['…for the Senate',sgn(DATA.breakeven.senate),'to reach 51 seats'],['Approval for a coin flip',sgn(DATA.breakeven.appr,0),`net approval in use: ${DATA.breakeven.apprUsed}`]].map(([k,v,s])=>`<div class="stat"><div class="k">${k}</div><div class="v num">${v}</div><div class="s">${s}</div></div>`).join('')}
 </div>
 ${tipNote()}
</section>`,
 presidency:`<section id="presidency"><div class="sechead"><h2>The Presidency</h2><div class="sub">Pick the nominees, move the race, watch one map · click any state for its full page</div></div>
 <div class="card pad" id="racepanel">
  <div class="panelhead"><h4>The matchup</h4><span class="cap">Generic means no nominees yet: the model as it stands</span></div>
  <div id="muctl"></div>
  <details id="scenbox" style="margin-top:12px"><summary><b>Move the race</b> <span class="cap">· national, regional and group shifts, turnout and approval</span></summary><div id="scenctl" style="margin-top:10px"></div></details>
  <div class="raceout">
   <div class="o"><div class="k">Chance</div><div class="v num" id="o-p">—</div><div class="s" id="o-pwho"></div></div>
   <div class="o"><div class="k">Electoral votes, D–R</div><div class="v num" id="o-evdr">—</div><div class="s">every state as shown</div></div>
   <div class="o"><div class="k">270th electoral vote</div><div class="v" id="o-tip" style="font-size:19px">—</div><div class="s">falls in this state on the map as shown</div></div>
   <div class="o"><div class="k">Congress, same shift</div><div class="v" id="o-cong" style="font-size:19px">—</div><div class="s">D Senate seats · R House seats</div></div>
  </div>
  <p class="note" id="scenlabel" style="margin-bottom:0"></p>
  <div style="margin-top:10px"><a class="btn primary" href="#election-night" id="to-night" style="text-decoration:none;display:inline-block">Play this race on Election Night →</a></div>
 </div>
 <div class="row2 maprow" style="margin-top:14px">
  <div><div id="tilemap"></div><div class="chips" id="distchips"></div></div>
  <div class="card pad chart"><h4>Electoral College outcomes</h4><div class="cap">The model as it stands · 1,000 simulations · Republican electoral votes</div>${evHist()}<div class="legend"><span><i style="background:var(--blue)"></i>Democrat wins</span><span><i style="background:var(--red)"></i>Republican wins</span></div>
   <div class="stats" style="margin-top:10px;grid-template-columns:minmax(0,1fr) minmax(0,1fr)">${[['P(R) generic',pct(ST['P(Republican wins)'])],['269–269 tie',(ST['P(269-269 tie)']*100).toFixed(1)+'%'],['R wins EC, loses popular vote',pct(ST['P(Republican wins the Electoral College, loses the popular vote)'])],['D wins EC, loses popular vote',pct(ST['P(Democrat wins the Electoral College, loses the popular vote)'])]].map(([k,v])=>`<div class="stat"><div class="k">${k}</div><div class="v num" style="font-size:20px">${v}</div></div>`).join('')}</div></div>
 </div>
 <h3 class="block">Every state on one line</h3>
 <div class="specbar" id="specbar"></div><div class="specaxis" id="specaxis"></div>
 <p class="note" id="specnote"></p>${tipNote()}
 <details style="margin-top:14px"><summary><b>Every polled pairing</b> <span class="cap">· ${DATA.matchups.pairs.length} head-to-heads · click one to load it</span></summary>
  <div class="scrollx card" style="margin-top:10px"><table id="mutable"><thead><tr><th>Republican</th><th>Democrat</th><th class="r">Polls</th><th class="r">Poll margin</th><th class="r">Against the field</th><th class="r">Moves the model</th><th>Favourite, presidency</th></tr></thead><tbody>${muRows()}</tbody></table></div>
  <p class="note">A pairing adds only how far its own polls sit from the field average (${fmtM(DATA.matchups.field)}), kept in proportion n/(n+${DATA.matchups.kM}). Home states add ${DATA.matchups.hsP} points for a nominee and ${DATA.matchups.hsVP} for a running mate. Polls: ${esc(DATA.matchups.src)}.</p></details>
 <p class="note">The map, counts and chance follow everything above. The chance is the model's own (1,000 simulations) until you change something, then today's odds slid along the national error curve by the national part of your changes; region and group moves count through how they shift the tipping state. Senate and House counts take the scenario shifts but not the matchup, since nominees' effects down-ballot are not modelled.</p>
</section>`,
 record:`<section id="record" style="padding-top:26px"><div class="sechead"><h2>Model versions</h2><div class="sub">Every version of the 2028 model, newest first: what changed, why, and where it stood</div></div>
 <div class="scrollx card"><table><thead><tr><th>Version</th><th>Date</th><th>What changed</th><th>Where the model stood</th></tr></thead><tbody>
 ${DATA.changelog.map(c=>`<tr><td style="font-family:var(--serif);font-weight:700;color:var(--ink);white-space:nowrap">${esc(c.v)}</td><td class="num" style="white-space:nowrap">${esc(c.date)}</td><td style="min-width:300px">${esc(c.what)}</td><td style="color:var(--muted);font-size:12px;min-width:200px">${esc(c.stood)}</td></tr>`).join('')}</tbody></table></div>
 <p class="note">The 2026 midterm model's full history, v1.1 to v1.25, is on the workbook's Changelog tab.</p>
 <h3 class="block">Site builds</h3>
 <div class="scrollx card"><table><tbody>${DATA.site.log.map(([v,d,w])=>`<tr><td style="font-weight:700;white-space:nowrap">${esc(v)}</td><td class="num" style="white-space:nowrap">${esc(d)}</td><td>${esc(w)}</td></tr>`).join('')}</tbody></table></div>
</section>`}}

function briefHTML(story){return String(story||'').split('\n\n').map((p,i)=>{const m=p.match(/^([A-Z][A-Z .]+\.)\s*([\s\S]*)$/);return `<p${i===0?' class="lede"':''}>${m?`<b class="lab">${esc(m[1])}</b> ${esc(m[2])}`:esc(p)}</p>`}).join('')}

function vPrimaries(){
  const R=DATA.reported.primaries,sig=S.sigP||10.8;
  const board=(p,col,party)=>{const c=R[p].cands,max=c[0][1];const lead=c[0][1]-c[1][1],pw=Phi(lead/sig);
    return `<div class="card pad"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap"><h3 style="font-size:19px">${party} primary</h3><span class="tag warn">Reported · feeds the primary model</span></div>
    <div class="cap" style="font-size:11.5px;color:var(--muted);margin:2px 0 10px">${esc(R[p].source)}, ${fmtDate(R[p].asof)}</div>
    ${c.map(([n,v],i)=>`<div class="barrow"><div class="lab" style="${i===0?'font-weight:700;color:var(--ink)':''}">${esc(n)}</div><div class="track"><div class="fill" style="width:${(v/max*100).toFixed(0)}%;background:${col};opacity:${i===0?1:.55}"></div></div><div class="num" style="color:var(--muted)">${v.toFixed(1)}%</div></div>`).join('')}
    <p class="note">${esc(c[0][0])} leads ${esc(c[1][0])} by ${lead.toFixed(1)} points. Under the model's primary error (${sig} points on the leader's margin, from 82 contests in 2016 and 2020), a lead that size wins a given contest about <b>${pct(pw)}</b> of the time. National leads this early are a weak guide: early-state results move them more than anything else.</p></div>`};
  const D=DATA.primD,Rr=DATA.primR;
  const early=D.contests.filter(c=>c.date).slice(0,8);
  const rDated=Rr.contests.filter(c=>c.date).length;
  const fund=DATA.fund;
  return `<section id="primaries"><div class="sechead"><h2>The Primaries</h2><div class="sub">Both nominations are open · the first contest is ${early[0]?fmtDate(early[0].date):'not yet scheduled'}</div></div>
  ${vPrimModel()}
  <h3 class="block">The polls behind it</h3>
  <div class="twocol">${board('D','var(--blue)','Democratic')}${board('R','var(--red)','Republican')}</div>
  <p class="note">These are PollCheck's full candidate lists from an earlier read; the model above uses PollCheck's decided-voter averages of ${fmtDate(DATA.primary?.asof)} for the six leading candidates in each party. The workbook's Primary tabs still have placeholder candidates for the delegate tracker.</p>
  <h3 class="block">Democratic early-state calendar</h3>
  <div class="card pad"><div class="timeline">${early.map(c=>`<div class="tl"><div class="d">${fmtDate(c.date).replace(', 2028','')}</div><div class="c">${esc(c.contest)}</div><div style="font-size:11.5px;color:var(--muted)">${esc(c.rule||'')}${c.thr?` · ${Math.round(c.thr*100)}% threshold`:''}</div></div>`).join('')}</div>
   <p class="note">The DNC Rules and Bylaws Committee's proposed early window (July 2026). ${D.contests.length} Democratic and ${Rr.contests.length} Republican contests are loaded; ${rDated?rDated+' Republican contests have dates.':'the Republican calendar has no dates yet.'} Delegate counts per contest are not yet entered.</p></div>
  <div class="twocol" style="margin-top:4px">
   <div><h3 class="block">Money</h3><div class="scrollx card"><table><thead><tr><th>Candidate</th><th>Committee</th><th class="r">Cash on hand</th><th>Period</th></tr></thead><tbody>
   ${fund.map(f=>`<tr><td><b>${esc(f.cand)}</b></td><td>${esc(f.cmte)}</td><td class="r num">${f.cash!=null?'$'+(+f.cash).toFixed(1)+'M':'—'}</td><td>${esc(f.period)}</td></tr>`).join('')||'<tr><td colspan="4">No filings logged.</td></tr>'}</tbody></table></div>
   <p class="note">Leadership-PAC figures from mid-2025 and stale. Year-end FEC reports land in January; Republican figures have not been found yet.</p></div>
   <div><h3 class="block">Candidate moves</h3><div class="card pad" style="font-size:13px">${DATA.cands.map(c=>`<div style="padding:7px 0;border-bottom:1px solid var(--line)"><span class="tag">${esc(c.event)}</span> <b>${esc(c.name)}</b> <span style="color:var(--muted)">· ${esc(c.contest)} · ${fmtDate(c.date)}</span><div style="color:var(--fg);margin-top:2px">${esc(c.detail)}</div><div style="color:var(--muted);font-size:11.5px">${esc(c.src)}</div></div>`).join('')||'Nothing logged yet.'}</div></div>
  </div></section>`}

function vWatch(){
  const MK=DATA.markets,SP=DATA.specials,RD=DATA.redist,T=DATA.turnout;
  const stColor={'Likely':'#c8961a','Possible':'#e0b85c','Result to confirm':'#9aa6b8','Unlikely':'#d6dce4','Blocked':'#5c6775'};
  const nameToCode=Object.fromEntries(DATA.states.map(s=>[s.name,s.code]));
  const rdBy=Object.fromEntries(RD.rows.map(r=>[nameToCode[r.state],r]));
  return `<section id="watch"><div class="sechead"><h2>The Watch List</h2><div class="sub">Things that inform the forecast without moving it, until they earn a place</div></div>
  <div class="watchgrid">
   <div class="card pad"><h3>Betting markets</h3><div class="cap" style="font-size:11.5px;color:var(--muted);margin-bottom:8px">A cross-check, never an input</div>
    <table><thead><tr><th>Contract</th><th class="r">Model</th><th>Market</th></tr></thead><tbody>${MK.rows.map((r,i)=>`<tr><td>${esc(r.k)}</td><td class="r num"><b>${pct(r.model)}</b></td><td>${kalshiLink(kalshiUrl(['presidency','senate','house'][i]),'Kalshi')}</td></tr>`).join('')}</tbody></table>
    <p class="note">Market prices are not shown on this site; each link opens that market on Kalshi in a new tab.</p>
    <details><summary>2026 market scorecard</summary><p class="note" style="margin-top:6px">In 2026, Kalshi's closing prices on ten Senate races scored a Brier of <b>${(+MK.brier).toFixed(3)}</b>, level with race polls and well ahead of the raters and the old model. Markets got the direction right and the size of the wave no better than polls did.</p><div class="scrollx"><table style="margin-top:6px"><tbody>${MK.score.map(s=>`<tr><td>${esc(s.k)}</td><td>${s.hit==='Yes'?'Called':'<b class="mR">Missed</b>'}</td></tr>`).join('')}</tbody></table></div></details></div>
   <div class="card pad"><h3>Special elections</h3><div class="cap" style="font-size:11.5px;color:var(--muted);margin-bottom:8px">Swing from the 2024 presidential margin, as a live read on the environment</div>
    <div class="stats" style="grid-template-columns:repeat(3,1fr)"><div class="stat"><div class="k">Logged</div><div class="v num">${SP.n||0} <span style="font-size:13px;color:var(--muted)">of ${SP.need}</span></div><div class="s">needed to count</div></div><div class="stat"><div class="k">Average swing</div><div class="v num">${SP.avg!=null&&SP.avg!==''?fmtM(SP.avg):'—'}</div><div class="s">weighted by type</div></div><div class="stat"><div class="k">Reading</div><div class="v num">${SP.reading!=null&&SP.reading!==''?fmtM(SP.reading):'—'}</div><div class="s">${Math.round(SP.disc*100)}% of the swing</div></div></div>
    <table style="margin-top:10px"><thead><tr><th>Date</th><th>Contest</th><th class="r">2024</th><th class="r">Result</th></tr></thead><tbody>${SP.rows.map(r=>`<tr><td class="num" style="white-space:nowrap">${r.date?fmtDate(r.date):'TBD'}</td><td>${esc(r.contest)}${r.w===0||/Governor/.test(r.typ)?' <span class="tag">context</span>':''}</td><td class="r num ${mcls(r.m24)}">${fmtM(r.m24)}</td><td class="r num">${r.res!=null&&r.res!==''?fmtM(r.res):'—'}</td></tr>`).join('')}</tbody></table>
    <p class="note">Specials run hotter than Novembers, so the swing is discounted before it reaches the prior. Governor races are logged for context at zero weight.</p></div>
   <div class="card pad"><h3>Redistricting</h3><div class="cap" style="font-size:11.5px;color:var(--muted);margin-bottom:8px"><b class="num">${RD.atrisk}</b> House seats sit on maps that may change before 2028</div>
    <div id="rdmap">${tileSVG(c=>{const r=rdBy[c];if(!byCode[c]||c.includes('-'))return null;if(!r)return ['var(--chip)','var(--muted)',''];const col=stColor[r.status]||'#ccc';return [col,['Likely','Blocked'].includes(r.status)?'#fff':'#1B2A41',r.status==='Result to confirm'?'confirm':r.status]},null,'Redistricting status by state')}</div>
    <div class="legend">${Object.entries(stColor).map(([k,c])=>`<span><i style="background:${c}"></i>${k}${RD.odds[k]!=null?` (${pct(RD.odds[k])})`:''}</span>`).join('')}</div>
    <details><summary>All ${RD.rows.length} states</summary><div class="scrollx"><table style="margin-top:6px"><thead><tr><th>State</th><th>Status</th><th>Favours</th><th>What is happening</th></tr></thead><tbody>${RD.rows.map(r=>`<tr><td><b>${esc(r.state)}</b><div style="font-size:11px;color:var(--muted)">${r.seats} seats</div></td><td>${esc(r.status)}</td><td class="h${r.fav}">${esc(r.fav)}</td><td style="font-size:12px">${esc(r.what)}</td></tr>`).join('')}</tbody></table></div></details>
    <p class="note">Nothing here moves a seat until a map is enacted. Expected net change where seat counts are known: ${fmtM(RD.exp)}.</p></div>
   <div class="card pad"><h3>Turnout calculator</h3><div class="cap" style="font-size:11.5px;color:var(--muted);margin-bottom:8px">Each party's turnout as a share of its 2024 presidential vote</div>
    <div class="slidergrid" style="grid-template-columns:1fr 1fr"><div class="sl"><label for="tr"><span>Republican turnout</span><span class="num" id="trv"></span></label><input type="range" id="tr" min="50" max="115" step="1" value="100"></div><div class="sl"><label for="td"><span>Democratic turnout</span><span class="num" id="tdv"></span></label><input type="range" id="td" min="50" max="115" step="1" value="100"></div></div>
    <div class="toolbar" style="margin-top:10px"><button class="btn" id="t26">Load 2026</button><button class="btn" id="t24">Equal turnout</button></div>
    <div class="outs"><div class="o"><div class="v num" id="tm">—</div><div class="k">National margin</div></div><div class="o"><div class="v num" id="ts">—</div><div class="k">Shift from 2024</div></div><div class="o"><div class="v num" id="ta">—</div><div class="k">Model adjustment</div></div></div>
    <p class="note">Base: ${T.Rb.toFixed(1)}M Trump and ${T.Db.toFixed(1)}M Harris votes. In 2026 Republicans got ${pct(T.R26)} of that and Democrats ${pct(T.D26)}. The model takes ${Math.round(T.strength*100)}% of any shift, capped at ${T.cap} points, because likely-voter polls already carry part of it. The workbook's scenario is set to equal turnout, so its adjustment is ${fmtM(T.adj)}. This calculator does not change it.</p></div>
  </div></section>`}


function vTurnout(){
  const TS=DATA.tscen,TSo=DATA.tsources,C=DATA.coal,DL=DATA.dial;
  const pb=(p,favR)=>{const r=Math.round(p*100);return `<div class="pbar"><b class="num" style="color:${favR?'var(--red)':'var(--blue)'}">${favR?r:100-r}%</b><div class="split" aria-hidden="true"><i style="width:${100-r}%;background:var(--blue)"></i><i style="width:${r}%;background:var(--red)"></i></div></div>`};
  const pbD=(p)=>{const d=Math.round(p*100);return `<div class="pbar"><b class="num" style="color:${d>=50?'var(--blue)':'var(--red)'}">${d>=50?d:100-d}%</b><div class="split" aria-hidden="true"><i style="width:${d}%;background:var(--blue)"></i><i style="width:${100-d}%;background:var(--red)"></i></div></div>`};
  const who=(p,party)=>p>=0.5?party:(party==='R'?'D':'R');
  const rows=TS.map(t=>`<tr class="${t.gap===0?'base':''}"><td style="min-width:190px"><b style="${t.gap===0?'':'font-weight:600'}">${esc(t.label)}</b><div style="font-size:11px;color:var(--muted)">${esc(t.note)}</div></td><td class="r num ${mcls(t.shift)}" style="white-space:nowrap"><b>${t.gap===0?'—':fmtM(t.shift)}</b></td>
     <td style="min-width:120px"><div style="font-size:10.5px;color:var(--muted)">${who(t.pres,'R')==='R'?'Republican':'Democrat'}</div>${pbD(1-t.pres)}</td><td style="min-width:120px"><div style="font-size:10.5px;color:var(--muted)">${t.sen>=0.5?'Democrats':'Republicans'}</div>${pbD(t.sen)}</td><td style="min-width:120px"><div style="font-size:10.5px;color:var(--muted)">${t.house>=0.5?'Republicans':'Democrats'}</div>${pbD(1-t.house)}</td></tr>`).join('');
  const share=x=>{const m=String(x||'').match(/(\d+)%/);return m?+m[1]:null};
  const src=TSo.slice(0,2).map(t=>{const sh=share(t.share);return `<div class="card pad"><div style="font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:600">${esc(t.src.split(',')[0].split('(')[0])}</div>
     <div class="stat" style="border:0;padding:4px 0"><div class="v num">${sh}%</div><div class="s">of the 2026 swing was who showed up</div></div>
     <div class="split" role="img" aria-label="${sh}% turnout, ${100-sh}% switching"><i style="width:${sh}%;background:var(--slate)"></i><i style="width:${100-sh}%;background:var(--gold)"></i></div>
     <div class="legend" style="margin-top:4px"><span><i style="background:var(--slate)"></i>Turnout</span><span><i style="background:var(--gold)"></i>Switching sides</span></div>
     <p class="note" style="margin-top:6px">${esc(t.how)}</p></div>`}).join('');
  const chk=TSo[3];
  // dumbbell: groups with both margins
  const G2=C.groups.filter(g=>g.m24!=null&&g.m24!==''&&g.m26!=null&&g.m26!==''),G1=C.groups.filter(g=>!(g.m24!=null&&g.m24!=='')&&g.m26!=null&&g.m26!=='');
  const dumb=()=>{const W=420,rowH=34,top=22,H=top+G2.length*rowH+18,X=m=>40+(m+60)/(120)*(W-80);let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Group margins in 2024 and 2026">`;
    [-60,-40,-20,0,20,40,60].forEach(m=>{s+=`<line x1="${X(m)}" x2="${X(m)}" y1="${top-6}" y2="${H-14}" stroke="var(--line)" ${m===0?'stroke-width="1.5" stroke="var(--muted)"':''}/><text x="${X(m)}" y="${H-2}" text-anchor="middle" font-size="9" fill="var(--muted)">${m===0?'Even':(m>0?'R+':'D+')+Math.abs(m)}</text>`});
    G2.forEach((g,i)=>{const y=top+i*rowH+10;s+=`<text x="${X(-60)}" y="${y-8}" font-size="11" font-weight="600" fill="var(--fg)">${esc(g.g)}</text><line x1="${X(g.m24)}" x2="${X(g.m26)}" y1="${y}" y2="${y}" stroke="var(--blue)" stroke-width="2"/><circle cx="${X(g.m24)}" cy="${y}" r="5" fill="var(--surface)" stroke="var(--muted)" stroke-width="2"/><circle cx="${X(g.m26)}" cy="${y}" r="6" fill="${g.m26>0?'var(--red)':'var(--blue)'}"/><text x="${X(g.m26)+(g.m26<g.m24?-10:10)}" y="${y+4}" text-anchor="${g.m26<g.m24?'end':'start'}" font-size="10.5" font-weight="600" fill="var(--fg)">${fmtM(g.m26)}</text>`});
    return s+'</svg>'};
  const flowBar=f=>`<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;font-size:12.5px"><b>${esc(f.g)}</b><span style="color:var(--muted)">${pct(f.R)} R · ${pct(f.D)} D · ${pct(f.home)} stayed home</span></div><div class="split" style="height:20px" role="img" aria-label="${esc(f.g)}: ${pct(f.R)} Republican, ${pct(f.D)} Democratic, ${pct(f.home)} stayed home"><i style="width:${f.R*100}%;background:var(--red)"></i><i style="width:${f.D*100}%;background:var(--blue)"></i><i style="width:${f.home*100}%;background:var(--muted);opacity:.45"></i></div></div>`;
  const hmax=Math.max(...C.home.map(h=>h.v));
  const dialTxt=(v,y26)=>v==null||v===''?`<div class="v num" style="color:var(--muted)">—</div><div class="s">no 2028 polls yet · 2026: ${esc(y26)}</div>`:`<div class="v num ${mcls(v)}">${fmtM(v)}</div><div class="s">${Math.abs(v)>=3?'<b>CHECK</b> · ':''}2026: ${esc(y26)}</div>`;
  return `<section id="turnout"><div class="sechead"><h2>Turnout &amp; Coalitions</h2><div class="sub">What the 2026 post-mortems found, and what turnout could do to 2028</div></div>
  <h3 class="block" style="margin-top:0">If turnout breaks one way</h3>
  <p class="note" style="margin-top:0;margin-bottom:10px">Each row asks: what if one party keeps more of its 2024 vote than the other, by as much as happened in a real presidential year? The bars show the favourite in each contest and its odds.</p>
  <div class="scrollx card"><table class="scen"><thead><tr><th>Scenario</th><th class="r">Shift</th><th>Presidency</th><th>Senate</th><th>House</th></tr></thead><tbody>${rows}</tbody></table></div>
  <p class="note">Gaps are each party's votes as a share of its previous presidential total. They include people switching sides, so they overstate pure turnout. Odds are today's odds slid along the national error curve rather than a fresh simulation: read them for direction and size. Display only; the model's own turnout input stays at equal turnout.</p>
  <h3 class="block">How much of 2026 was turnout? Two answers</h3>
  <div class="vs">${src}</div>
  <div class="card pad" style="margin-top:12px"><b>Our check.</b> ${esc(chk.how)}<p class="note" style="margin-top:8px"><b>Decision.</b> ${esc(String(DATA.tdecision).replace(/^Decision \(Nov 17, 2026\): recorded/,'Recorded').replace('The bible schedules','The 2028 model plan schedules'))}</p></div>
  <div class="twocol" style="margin-top:18px">
   <div><h3 class="block" style="margin-top:0">How groups moved, 2024 to 2026</h3><div class="card pad chart"><div class="cap">Margin in 2024 (hollow) and 2026 (filled)</div>${dumb()}
     <table style="margin-top:6px"><tbody>${G1.map(g=>`<tr><td>${esc(g.g)}</td><td class="r num ${mcls(g.m26)}"><b>${fmtM(g.m26)}</b></td><td style="font-size:11px;color:var(--muted)">${esc(g.src)}</td></tr>`).join('')}</tbody></table>
     <p class="note">Rounded as published ("about 7 in 10" entered as 70–30). Sources: ${[...new Set(C.groups.map(g=>g.src))].map(esc).join('; ')}.</p></div></div>
   <div><h3 class="block" style="margin-top:0">Where the 2024 voters went</h3><div class="card pad">${C.flows.map(flowBar).join('')}
     <div class="legend"><span><i style="background:var(--red)"></i>Voted Republican</span><span><i style="background:var(--blue)"></i>Voted Democratic</span><span><i style="background:var(--muted);opacity:.45"></i>Stayed home</span></div>
     <h4 style="margin:14px 0 4px;font-size:13px">Who stayed home</h4>${C.home.map(h=>`<div class="barrow"><div class="lab" title="${esc(h.g)}">${esc(h.g.replace('Georgia: ','GA: ').replace(' 2024 voters (all parties)',' voters'))}</div><div class="track"><div class="fill" style="width:${(h.v/hmax*100).toFixed(0)}%;background:${/Trump|Non-college|65|Rural/.test(h.g)?'var(--red)':'var(--slate)'};opacity:.8"></div></div><div class="num" style="color:var(--muted)">${pct(h.v)}</div></div>`).join('')}
     <p class="note">Trump-voter rows: JL Partners. Georgia rows (all 2024 voters, by race): Brennan Center. The Harris row mixes JL's stay-home rate with the exit polls' 2% switching.</p></div></div></div>
  <h3 class="block">Why they voted</h3>
  <div class="stats">${C.why.map(w=>`<div class="stat"><div class="k">${esc(w.src.split(' (')[0])}</div><div class="v num">${pct(w.v)}</div><div class="s">${esc(w.g)}</div></div>`).join('')}</div>
  <p class="note">${esc(C.sowhat)}</p>
  <h3 class="block">Dials to watch in 2028 polls</h3>
  <div class="stats"><div class="stat"><div class="k">Electorate lean in polls</div>${dialTxt(DL.elect,'recalled Harris +5 vs Trump +1.5 actual')}<div class="s">Recalled 2024 vote of poll samples minus the real result</div></div>
   <div class="stat"><div class="k">Likely minus registered voters</div>${dialTxt(DL.lvrv,'LV more Republican in 25 of 32 races')}<div class="s">National polls; flagged at 3 points</div></div>
   <div class="stat"><div class="k">Screen blend</div><div class="v num">${Math.round(DATA.screens.rvw*100)}/${100-Math.round(DATA.screens.rvw*100)}</div><div class="s">RV/LV weight when one poll publishes both · see Evidence</div></div></div>
  </section>`}


function invN(p){p=Math.min(0.995,Math.max(0.005,p));const a=[-39.6968302866538,220.946098424521,-275.928510446969,138.357751867269,-30.6647980661472,2.50662827745924],b=[-54.4760987982241,161.585836858041,-155.698979859887,66.8013118877197,-13.2806815528857],c=[-0.00778489400243029,-0.322396458041136,-2.40075827716184,-2.54973253934373,4.37466414146497,2.93816398269878],d=[0.00778469570904146,0.32246712907004,2.445134137143,3.75440866190742];const pl=0.02425;let q,r;
 if(p<pl){q=Math.sqrt(-2*Math.log(p));return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1)}
 if(p>1-pl){q=Math.sqrt(-2*Math.log(1-p));return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1)}
 q=p-0.5;r=q*q;return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1)}
function cdfN(x){const t=1/(1+0.2316419*Math.abs(x)),y=0.3989423*Math.exp(-x*x/2)*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return x>0?1-y:y}
let mu={d:'Generic',r:'Generic',dvp:'',rvp:''};
function muCalc0(){const M=DATA.matchups,active=mu.d!=='Generic'&&mu.r!=='Generic';
  if(!active)return {active:false,adj:()=>0,n:0,eff:0};
  const p=M.pairs.find(x=>x.d===mu.d&&x.r===mu.r),n=p?p.n:0,eff=p?(p.m-M.field)*n/(n+M.kM):0;
  const home=k=>(M.cands.find(c=>c.short===k)||{}).home,dh=home(mu.d),rh=home(mu.r);
  const adj=code=>eff+(code===rh?M.hsP:0)-(code===dh?M.hsP:0)+(code===mu.rvp?M.hsVP:0)-(code===mu.dvp?M.hsVP:0);
  return {active,p,n,eff,dh,rh,adj}}
function muRows(){const M=DATA.matchups;return [...M.pairs].map(p=>{const eff=(p.m-M.field)*p.n/(p.n+M.kM),pr=cdfN(eff/S.sigN+invN(M.pR));return {...p,eff,pr}}).sort((a,b)=>a.pr-b.pr)
  .map(p=>`<tr class="link" data-k="${esc(p.r+'|'+p.d)}"><td><b>${esc(p.r)}</b></td><td><b>${esc(p.d)}</b></td><td class="r num">${p.n}</td><td class="r num ${mcls(p.m)}">${fmtM(p.m)}</td><td class="r num ${mcls(p.m-M.field)}">${fmtM(p.m-M.field)}</td><td class="r num ${mcls(p.eff)}"><b>${fmtM(p.eff)}</b></td><td style="min-width:130px"><div class="pbar"><b class="num" style="color:${p.pr<0.5?'var(--blue)':'var(--red)'}">${Math.round((p.pr<0.5?1-p.pr:p.pr)*100)}%</b><div class="split" aria-hidden="true"><i style="width:${(1-p.pr)*100}%;background:var(--blue)"></i><i style="width:${p.pr*100}%;background:var(--red)"></i></div></div></td></tr>`).join('')}
function muUI(){const M=DATA.matchups,Dc=M.cands.filter(c=>c.party==='D'),Rc=M.cands.filter(c=>c.party==='R');
  const opt=(L,v,g)=>`<option value="Generic" ${v==='Generic'?'selected':''}>${g}</option>`+L.map(c=>`<option value="${esc(c.short)}" ${c.short===v?'selected':''}>${esc(c.name)} (${c.home})</option>`).join('');
  const stOpt=v=>'<option value="">None</option>'+DATA.states.filter(s=>!s.code.includes('-')).map(s=>`<option ${s.code===v?'selected':''}>${s.code}</option>`).join('');
  $('muctl').innerHTML=`<div class="slidergrid">
    <label class="sl"><span style="font-weight:600">Democrat</span><select id="mu-d">${opt(Dc,mu.d,'Generic Democrat')}</select></label>
    <label class="sl"><span style="font-weight:600">Republican</span><select id="mu-r">${opt(Rc,mu.r,'Generic Republican')}</select></label>
    <label class="sl"><span>Democratic running mate's state</span><select id="mu-dvp">${stOpt(mu.dvp)}</select></label>
    <label class="sl"><span>Republican running mate's state</span><select id="mu-rvp">${stOpt(mu.rvp)}</select></label></div>`}
function bindMatchups(){muUI();const go=()=>{mu.d=$('mu-d').value;mu.r=$('mu-r').value;mu.dvp=$('mu-dvp').value;mu.rvp=$('mu-rvp').value;scenOut()};
  ['mu-d','mu-r','mu-dvp','mu-rvp'].forEach(id=>{const e=$(id);if(e)e.onchange=go});
  document.querySelectorAll('#mutable tr[data-k]').forEach(tr=>tr.onclick=()=>{const [r,d]=tr.dataset.k.split('|');$('mu-r').value=r;$('mu-d').value=d;go();$('racepanel').scrollIntoView({behavior:'smooth'})})}
function vNext(){const R=DATA.roadmap;
  return `<section id="next"><div class="sechead"><h2>What's next</h2><div class="sub">The roadmap from here to Election Night 2028</div></div>
  <div class="watchgrid">${R.map(x=>`<div class="card pad"><div style="font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:600">${esc(x.when)}</div><h4 style="margin:4px 0 6px;font-size:15px">${esc(x.title)}</h4><p style="margin:0;font-size:13.5px">${esc(x.what)}</p><div style="margin-top:8px"><span class="chip" style="font-size:11px">${esc(x.status)}</span></div></div>`).join('')}</div>
  </section>`}

function vEvidence(){
  const G=DATA.gas.filter(g=>g.price!=null);
  const gasSVG=()=>{const W=400,Ht=160,pad=30,X=i=>pad+i*(W-pad-24)/(G.length-1),Y=v=>Ht-(v+32)/22*Ht;let s=`<svg viewBox="0 0 ${W} ${Ht+30}" role="img" aria-label="Net approval against gas-implied approval">`;
    [-30,-25,-20,-15,-10].forEach(v=>{s+=`<line x1="${pad}" x2="${W-8}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${pad-4}" y="${Y(v)+3}" text-anchor="end" font-size="9" fill="var(--muted)">${v}</text>`});
    const line=(k,c,d)=>{s+=`<polyline points="${G.map((g,i)=>g[k]!=null?`${X(i).toFixed(1)},${Y(g[k]).toFixed(1)}`:null).filter(Boolean).join(' ')}" fill="none" stroke="${c}" stroke-width="2.5" ${d?'stroke-dasharray="5 4"':''}/>`;G.forEach((g,i)=>{if(g[k]!=null)s+=`<circle cx="${X(i)}" cy="${Y(g[k])}" r="3" fill="${c}"/>`})};
    line('implied','var(--red)',1);line('appr','var(--ink)',0);
    G.forEach((g,i)=>{if(i%2===0)s+=`<text x="${X(i)}" y="${Ht+13}" text-anchor="middle" font-size="8.5" fill="var(--muted)">${g.m.slice(2).replace('-','/')}</text><text x="${X(i)}" y="${Ht+25}" text-anchor="middle" font-size="8.5" fill="var(--muted)">$${g.price.toFixed(2)}</text>`});return s+'</svg>'};
  const C=DATA.cal;const calSVG=()=>{const W=400,Ht=160,bw=W/C.length;let s=`<svg viewBox="0 0 ${W} ${Ht+32}" role="img" aria-label="Calibration of replayed forecasts">`;
    C.forEach((c,i)=>{s+=`<rect x="${i*bw+4}" y="${Ht-c.said*Ht}" width="${bw/2-5}" height="${c.said*Ht}" fill="var(--muted)" opacity=".5"/><rect x="${i*bw+bw/2}" y="${Ht-c.hap*Ht}" width="${bw/2-5}" height="${c.hap*Ht}" fill="var(--ink)"/><text x="${i*bw+bw/2}" y="${Ht+12}" text-anchor="middle" font-size="8.5" fill="var(--muted)">${esc(String(c.b).replace(' to ','–'))}</text><text x="${i*bw+bw/2}" y="${Ht+24}" text-anchor="middle" font-size="8.5" fill="var(--muted)">n=${c.n}</text>`});return s+'</svg>'};
  const srcs=[...DATA.sources].filter(s=>s.wt>0).sort((a,b)=>b.wt-a.wt),smax=Math.max(...srcs.map(s=>s.wt));
  return `<section id="evidence"><div class="sechead"><h2>The Evidence</h2><div class="sub">Why believe any of this, and how wrong it has been before</div></div>
  <h3 class="block" style="margin-top:0">Backtests: how final polls did, 2016–2026</h3>
  <div class="scrollx card"><table><thead><tr><th>Cycle</th><th>Type</th><th class="r">Races</th><th class="r">Shared miss</th><th class="r">Miss per race</th><th class="r">Winners called</th><th class="r">Weight</th></tr></thead><tbody>
  ${DATA.backtests.map(b=>`<tr><td><b>${esc(b.cycle)}</b></td><td>${esc(b.typ)}</td><td class="r num">${b.n}</td><td class="r num ${mcls(b.shared)}"><b>${fmtM(b.shared)}</b></td><td class="r num">${b.mae!=null?(+b.mae).toFixed(1):'—'}</td><td class="r num">${b.winners!=null?pct(b.winners):'—'}</td><td class="r num">${b.w}</td></tr>`).join('')}</tbody></table></div>
  <p class="note">The model's Election Day national error, ${S.sigb} points, is the weighted size of the shared miss here with a ${S.cush}× small-sample cushion. Polls understated Republicans in all three Trump-ballot years and were neutral or understated Democrats in the midterms; 2028 is neither, so no directional correction is applied.</p>
  <h3 class="block">The whole model, replayed on past elections</h3>
  <div class="stats">${DATA.replay_pres.map(r=>`<div class="stat"><div class="k">${esc(r[0])} replay</div><div class="v num">${pct(r[3])}</div><div class="s">to the actual winner · ${esc(r[8])} states called</div></div>`).join('')}<div class="stat"><div class="k">All 265 forecasts</div><div class="v num">0.052</div><div class="s">Brier score · slightly underconfident</div></div></div>
  <div class="twocol" style="margin-top:12px"><div class="card pad chart"><h4>Calibration</h4><div class="cap">What the model said vs what happened, by confidence in the favourite</div>${calSVG()}<div class="legend"><span><i style="background:var(--muted);opacity:.5"></i>Said</span><span><i style="background:var(--ink)"></i>Happened</span></div></div>
   <div class="card pad chart"><h4>Gas prices and approval</h4><div class="cap">Net approval vs what gas alone predicts. Prices fell after September; approval did not recover.</div>${gasSVG()}<div class="legend"><span><i style="background:var(--ink)"></i>Actual</span><span><i style="background:var(--red)"></i>Gas-implied</span></div></div></div>
  <div class="twocol" style="margin-top:12px"><div><h3 class="block">Sources, weighted by their record</h3><div class="card pad">${srcs.map(s=>`<div class="barrow"><div class="lab">${esc(String(s.name).replace(/ ratings| \(.*\)/g,''))}</div><div class="track"><div class="fill" style="width:${(s.wt/smax*100).toFixed(0)}%;background:${s.wt===smax?'var(--gold)':'var(--slate)'}"></div></div><div class="num" style="color:var(--muted)">${pct(s.wt)}</div></div>`).join('')}</div>
    <p class="note">A source's weight is how far its graded Brier score beats a coin flip, scaled by how many races it has been graded on. In 2026 one analyst set 96% of the environment; the largest share now is ${pct(smax)}.</p></div>
   <div><h3 class="block">The economy, as voters feel it</h3><div class="scrollx card"><table><tbody>${DATA.econ.filter(e=>e.v!=null&&e.v!=='').map(e=>`<tr><td>${esc(e.k)}</td><td class="r num"><b>${typeof e.v==='number'?e.v.toFixed(/\$/.test(e.k)?2:1):esc(e.v)}</b></td><td style="color:var(--muted);white-space:nowrap">${esc(e.asof||'')}</td></tr>`).join('')}</tbody></table></div></div></div>
  <h3 class="block">Likely voters or registered voters?</h3>
  <div class="scrollx card"><table><thead><tr><th>Test</th><th class="r">Sample</th><th class="r">LV miss</th><th class="r">RV miss</th><th class="r">50/50 blend</th><th>Closest</th></tr></thead><tbody>${DATA.screens.rows.map(r=>{const vals=[r.lv,r.rv,r.blend].filter(x=>typeof x==='number'),mn=Math.min(...vals);const c=x=>typeof x==='number'?`<td class="r num">${x===mn?'<b>':''}${x.toFixed(1)}${x===mn?'</b>':''}</td>`:'<td class="r num">—</td>';return `<tr><td>${esc(r.test)}</td><td class="r num" style="white-space:nowrap">${esc(r.n)}</td>${c(r.lv)}${c(r.rv)}${c(r.blend)}<td>${esc(r.best)}</td></tr>`}).join('')}</tbody></table></div>
  <p class="note">${esc(DATA.screens.note)}</p>
  <h3 class="block">Do governors of trifecta states run behind?</h3>
  <div class="stats">${DATA.govtest.rows.map(r=>`<div class="stat"><div class="k">${esc(r.k)}</div><div class="v num">${sgn(r.eff)}</div><div class="s">± ${(+r.se).toFixed(1)} · ${r.n} races · ${esc(r.read)}</div></div>`).join('')}</div>
  <p class="note">${esc(DATA.govtest.note)}</p>
  <h3 class="block">The rules this model is built on</h3>
  <div class="lessons">${DATA.lessons.map(l=>`<div class="lesson"><b>${esc(l.t)}</b><div class="d">${esc(l.d)}</div></div>`).join('')}</div></section>`}

function vState(code){
  const s=byCode[code];if(!s)return null;
  const sorted=[...DATA.states].sort((a,b)=>b.margin-a.margin),rank=sorted.findIndex(x=>x.code===code)+1;
  const i=DATA.states.findIndex(x=>x.code===code),prev=DATA.states[(i+55)%56],next=DATA.states[(i+1)%56];
  const c24=S.w24*(s.m24-S.nat24),c20=S.w20*(s.m20-S.nat20),c26=S.w26*(s.m26-S.nat26);
  const lo=s.margin-1.2816*s.sd,hi=s.margin+1.2816*s.sd;
  const base=code.split('-')[0],isDist=code.includes('-');
  const sen=DATA.senate.find(x=>x.code===code&&!/special/.test(x.state)),gov=DATA.governors.filter(g=>g.code===code);
  const hs=DATA.house.filter(h=>isDist?h[0]===code:h[0].split('-')[0]===code);
  const rd=DATA.redist.rows.find(r=>r.state===s.name);
  const to=DATA.turnout.states.find(t=>t.st===code);
  const snapRows=[...DATA.snapshots,DATA.live].map(x=>({d:x.date,l:x.label,m:x.states[i]}));
  const hist=[['2020 president',s.m20],['2024 president',s.m24],[`2026 ${s.race26||'statewide'}`,s.m26],['2028 model',s.margin]];
  const hmax=Math.max(30,...hist.map(h=>Math.abs(h[1]||0)));
  const histSVG=()=>{const W=440,rowH=34,LW=128,mid=LW+(W-LW)/2;let o=`<svg viewBox="0 0 ${W} ${hist.length*rowH+18}" role="img" aria-label="Results history">`;
    o+=`<line x1="${mid}" x2="${mid}" y1="0" y2="${hist.length*rowH}" stroke="var(--muted)"/>`;
    hist.forEach(([l,m],k)=>{if(m==null)return;const w=Math.abs(m)/hmax*((W-LW)/2-46),y=k*rowH+6;
      o+=`<text x="0" y="${y+16}" font-size="11.5" fill="var(--fg)" ${k===3?'font-weight="700"':''}>${l}</text>`;
      o+=`<rect x="${m>0?mid:mid-w}" y="${y+2}" width="${Math.max(w,1)}" height="20" rx="2" fill="${m>0?'var(--red)':'var(--blue)'}" ${k===3?'':'opacity=".7"'}/>`;
      o+=`<text x="${m>0?mid+w+5:mid-w-5}" y="${y+16}" font-size="11.5" font-weight="600" text-anchor="${m>0?'start':'end'}" fill="var(--fg)">${fmtM(m)}</text>`});
    o+=`<text x="${mid-6}" y="${hist.length*rowH+14}" text-anchor="end" font-size="9.5" fill="var(--muted)">← Democratic</text><text x="${mid+6}" y="${hist.length*rowH+14}" font-size="9.5" fill="var(--muted)">Republican →</text>`;
    return o+'</svg>'};
  $('mast').innerHTML=`<div class="mtop"><a class="back" href="#president">← The presidency</a>${searchHTML()}</div>
   <div class="stateHead" style="margin-top:10px"><div><div class="kicker">${esc(s.region)} · ${s.ev} electoral vote${s.ev===1?'':'s'} · ${rank}${['th','st','nd','rd'][(rank%10<4&&(rank%100<11||rank%100>13))?rank%10:0]} most Republican of 56</div><h1>${esc(s.name)}</h1></div>
   <div style="text-align:right"><div class="bigm num" style="color:${s.margin>0?'#EE8C83':'#8DB4E4'}">${fmtM(s.margin)}</div><div style="margin-top:6px">${pill(s.rating)} <span style="color:var(--band-muted);font-size:13px;margin-left:6px">Republican ${pct(s.pR)} · Democrat ${pct(1-s.pR)}</span></div></div></div>`;
  return `<section style="padding-top:26px">
   <div class="stats">${[['Model margin',fmtM(s.margin),'no state polls yet'],['80% range',`${fmtM(lo)} to ${fmtM(hi)}`,`total error ±${s.sd.toFixed(1)} pts (1 sd)`],['Shift to flip it',sgn(-s.margin),s.margin>0?'toward Democrats':'toward Republicans'],s.name===DATA.tipping?['Tipping point','This state','most often casts the deciding vote in the simulations']:['Versus the tipping point',sgn(s.margin-ST['Tipping-point margin (R+)']),`${s.margin-ST['Tipping-point margin (R+)']>0?'redder':'bluer'} than ${esc(DATA.tipping)}`]].map(([k,v,t])=>`<div class="stat"><div class="k">${k}</div><div class="v num" style="font-size:19px">${v}</div><div class="s">${t}</div></div>`).join('')}</div>
   <div class="twocol" style="margin-top:14px">
    <div class="card pad chart"><h4>Results history</h4><div class="cap">Margins, Republican minus Democrat</div>${histSVG()}</div>
    <div class="card pad"><h4 style="margin:0 0 6px;font-size:13px;color:var(--ink)">How the estimate is built</h4>
     <table><tbody>
      <tr><td>2024 president, relative to the nation (${fmtM(s.m24)} vs ${fmtM(S.nat24)})</td><td class="r num" style="white-space:nowrap">× ${S.w24}</td><td class="r num"><b>${sgn(c24)}</b></td></tr>
      <tr><td>2020 president, relative to the nation (${fmtM(s.m20)} vs ${fmtM(S.nat20)})</td><td class="r num" style="white-space:nowrap">× ${S.w20}</td><td class="r num"><b>${sgn(c20)}</b></td></tr>
      <tr><td>2026 ${esc(s.race26||'statewide')} result, relative to the House vote (${fmtM(s.m26)} vs ${fmtM(S.nat26)})</td><td class="r num" style="white-space:nowrap">× ${S.w26}</td><td class="r num"><b>${sgn(c26)}</b></td></tr>
      <tr><td><b>State lean</b></td><td></td><td class="r num"><b>${fmtM(s.lean)}</b></td></tr>
      <tr><td>National environment</td><td></td><td class="r num">${sgn(S.env)}</td></tr>
      <tr><td>State polls (${s.polls?(+s.polls).toFixed(1)+' effective':'none logged'}; ${pct(s.pshare)} of the estimate)</td><td></td><td class="r num">${s.pshare?'blended':'—'}</td></tr>
      <tr><td><b>Model margin</b></td><td></td><td class="r num ${mcls(s.margin)}"><b>${fmtM(s.margin)}</b></td></tr></tbody></table>
     <p class="note">Weights come from the backtest of 157 state results: the last presidential result predicts best, and midterm results add little.</p></div>
   </div>
   <div class="twocol" style="margin-top:4px">
    <div><h3 class="block">Races here</h3><div class="card pad" style="font-size:13.5px">
     ${sen?`<div style="padding:6px 0;border-bottom:1px solid var(--line)"><a href="#senate-${dlow(sen.code)}"><b>Senate race →</b></a> · held by <span class="h${sen.held}">${sen.held}</span>${sen.inc==='Y'?', incumbent running':''}<div style="margin-top:3px"><span class="num ${mcls(sen.margin)}"><b>${fmtM(sen.margin)}</b></span> · R ${pct(sen.pR)} · ${pill(sen.rating)}</div></div>`:`<div style="padding:6px 0;border-bottom:1px solid var(--line);color:var(--muted)">No Senate race in 2028.</div>`}
     ${gov.length?gov.map(g=>`<div style="padding:6px 0;border-bottom:1px solid var(--line)"><a href="#gov-${dlow(g.code)}"><b>Governor ${g.year} →</b></a> · held by <span class="h${g.held}">${g.held}</span><div style="margin-top:3px"><span class="num ${mcls(g.margin)}"><b>${fmtM(g.margin)}</b></span> · R ${pct(g.pR)} · ${pill(g.rating)}</div><div style="font-size:12px;color:var(--muted)">${esc(g.note)}</div></div>`).join(''):`<div style="padding:6px 0;border-bottom:1px solid var(--line);color:var(--muted)">No governor race in 2027 or 2028.</div>`}
     ${rd?`<div style="padding:6px 0"><b>Redistricting:</b> ${esc(rd.status)}, favours <span class="h${rd.fav}">${esc(rd.fav)}</span><div style="font-size:12.5px;margin-top:2px">${esc(rd.what)}</div><div style="font-size:11.5px;color:var(--muted)">${esc(rd.who)} · ${esc(rd.src)}</div></div>`:''}
     ${DATA.demo.states[base]?`<div style="padding:6px 0;border-top:1px solid var(--line)"><b>Make-up:</b> ${DATA.demo.states[base].wnc.toFixed(0)}% white non-college (nation ${DATA.demo.nat.wnc.toFixed(0)}%), ${DATA.demo.states[base].wcol.toFixed(0)}% white college, ${DATA.demo.states[base].black.toFixed(0)}% Black, ${DATA.demo.states[base].hisp.toFixed(0)}% Hispanic. ${Math.abs(DATA.demo.states[base].wnc-DATA.demo.nat.wnc)>10?`Its large ${DATA.demo.states[base].wnc>DATA.demo.nat.wnc?'over':'under'}-weight in white non-college voters ties its polling error to states like ${DATA.demo.twins[base].map(esc).join(', ')}.`:''}</div>`:''}${to?`<div style="padding:6px 0;border-top:1px solid var(--line)"><b>2026 turnout:</b> Republicans got ${pct(to.rret)} of Trump's 2024 vote, Democrats ${pct(to.dret)} of Harris's. The Senate race swung ${fmtM(to.sw)} from 2024.</div>`:''}
    </div></div>
    <div><h3 class="block">House seats (${hs.length})</h3><div class="scrollx card"><table><thead><tr><th>District</th><th class="r">2024</th><th class="r">2026</th><th class="r">Model</th><th>Rating</th></tr></thead><tbody>
     ${hs.map(h=>`<tr class="link" data-go="house-${dlow(h[0])}"><td><b>${esc(h[0])}</b>${h[8]==='Y'?' <span class="tag">open</span>':''}</td><td class="r num">${fmtM(h[1])}</td><td class="r num">${fmtM(h[2])}</td><td class="r num ${mcls(h[5])}"><b>${fmtM(h[5])}</b></td><td>${pill(h[7])}</td></tr>`).join('')}</tbody></table></div>
     ${isDist?'':'<p class="note">Blank 2024 or 2026 margins mean the seat was uncontested or its lines changed for 2026.</p>'}</div>
   </div>
   ${vStateDeep(code)}
   <h3 class="block">This state across snapshots</h3>
   <div class="scrollx card"><table><tbody>${snapRows.map(x=>`<tr><td class="num" style="white-space:nowrap">${fmtDate(x.d)}</td><td>${esc(x.l)}</td><td class="r num ${mcls(x.m)}"><b>${fmtM(x.m)}</b></td></tr>`).join('')}</tbody></table></div>
   <div class="pager"><a href="#${slug(prev.code)}">← ${esc(prev.name)}</a><a href="#${slug(next.code)}">${esc(next.name)} →</a></div>
  </section>`}

function vMethod(){
  const sh=S;
  return `<section class="prose" style="padding-top:26px"><div class="sechead"><h2>How it works</h2><div class="sub">What the model does, in order, with the settings it uses today</div></div>
  <div class="flow"><div class="st"><b>1. National environment</b>Polls, blended with a prior</div><div class="ar">→</div><div class="st"><b>2. State lean</b>How each state votes relative to the nation</div><div class="ar">→</div><div class="st"><b>3. Blend in polls</b>State and race polls, capped</div><div class="ar">→</div><div class="st"><b>4. Uncertainty</b>National, regional and state error</div><div class="ar">→</div><div class="st"><b>5. Simulate</b>1,000 elections, all three contests at once</div></div>
  <h3>1. The national environment</h3>
  <p>Everything starts from one number: how far ahead the leading party is nationally. Today it is <b>${fmtM(sh.env)}</b>.</p>
  <p>It is a blend of the national polling average and a prior. Before there are polls, the prior is all there is. It averages an even race with any readings that exist: the fundamentals model (approval and growth, reading ${fmtM(sh.fund)} today) and special elections (${sh.spec!=null&&sh.spec!==''?fmtM(sh.spec):'not enough contests yet'}). Today the prior is <b>${fmtM(sh.prior)}</b>. As Election Day approaches, polls take over: their weight rises from ${pct(sh.wmin)} at ${sh.wdays} days out toward almost all of it at the end.</p>
  <p>This is the first lesson of 2026. That model backed its environment out of one analyst's forecasts while the polls said something very different. Now the environment comes from polls and a neutral prior, and no single source can dominate it.</p>
  <h3>2. Each state's lean</h3>
  <p>A state's lean is how it votes relative to the country. It is built from past results, each measured against that year's national margin:</p>
  <p><span class="eq">lean = ${sh.w24} × (2024 margin − ${fmtM(sh.nat24)}) + ${sh.w20} × (2020 margin − ${fmtM(sh.nat20)}) + ${sh.w26} × (2026 result − ${fmtM(sh.nat26)})</span></p>
  <p>The weights come from a backtest of 157 state results: the most recent presidential election predicts best, and mixing in older or midterm results mostly adds noise. Add the environment to the lean and you have the fundamentals estimate for every state. Each state page shows this sum line by line.</p>
  <h3>3. Polls, and how far to trust them</h3>
  <p>Polls are averaged with a ${sh.half}-day half-life, weighted by sample size and by each pollster's graded record. Before averaging, each poll is corrected for its pollster's measured lean against the field. Polls paid for by a party or campaign are corrected instead by ${sh.spR} points (Republican sponsors) or ${sh.spD} (Democratic), because in 2016–2022 they ran that far from nonpartisan polls in every cycle.</p>
  <p>When one poll publishes both likely-voter and registered-voter numbers, the two count as one poll, ${Math.round(DATA.screens.rvw*100)}/${100-Math.round(DATA.screens.rvw*100)}. Likely-voter screens hid the 2026 wave but beat registered voters in 2018 and 2022; across seven tests the blend matched the best option on average and was never the worst. Polls that publish their sample's recalled 2024 vote feed a dial that shows whether pollsters expect a different electorate from 2024, the turnout signal that 2026's polls missed.</p>
  <p>Polls then blend with the fundamentals. The share the polls get is:</p><p><span class="eq">poll share = effective polls ÷ (effective polls + ${sh.kpoll}), capped at ${pct(sh.pmax)} (president) or ${pct(sh.pmaxS)} (Senate)</span></p><p>Three fresh polls give the polls half the weight. The cap exists because in the backtests a blend beat polls alone in every cycle.</p>
  <h3>4. Senate, House and governors</h3>
  <p>Senate races add an incumbency bonus of ${sh.incb} points (the median edge of 96 incumbents in 2016–2022) and a ${sh.qual}-point candidate-experience bonus where it applies. House seats use their own lean from 2024 and 2026 results, lose a ${sh.incH}-point cushion when the incumbent retires, and carry a ${sh.sigH}-point seat error. Governor races lean half on presidential results and half on the state's last governor race, with wide error. A 2018–2026 backtest backs the half-and-half lean (governor races keep about half of a state's presidential lean) and found no penalty for the party holding a state trifecta. The same test sets the governor incumbency bonus (13 points) and race error (11.6).</p>
  <h3>5. Uncertainty</h3>
  <p>This is the part that failed worst in 2026, when the model assumed a 3-point national error and the miss was 8.5. Now the error has layers, each set by backtest:</p>
  <ul><li><b>National:</b> ${sh.sigb} points on Election Day, the weighted size of the shared poll miss in 2016–2026 with a ${sh.cush}× cushion. Two years out, ${sh.sigd} points per day of drift is added (backtested on 2018–2026: the national miss grows from about 3.3 points on Election Day to about 5 a year or more out), so today it is <b>${(+sh.sigN).toFixed(1)}</b>.</li><li><b>Fat tails:</b> a ${pct(sh.pfat)} chance in any simulated year that the national error is ${sh.mfat}× larger.</li><li><b>Regional:</b> ${sh.sigR} points, shared by states in the same region.</li><li><b>Demographic link:</b> one shared error, ${sh.sigF} points per point of difference in white non-college share, so states like West Virginia, Iowa and Kentucky miss together, as they did in 2016 and 2026. It is a fifth of the measured size, the strength that best predicted held-out elections, and it is taken out of the state error, so no state's total uncertainty changes.</li><li><b>State:</b> ${sh.sigS} points, plus up to ${sh.sigX} more where there are no polls. Swingy states do not get extra error: in 2016–2022 they missed by no more than steady ones.</li></ul>
  <h3>6. Simulation</h3>
  <p>The model draws 1,000 elections. In each, one national error, six regional errors and a state error for every state are drawn and added to the margins. The same national and regional draws apply to the presidency, all 34 Senate races and the House, so a good year for one party is a good year everywhere. That is what makes trifecta odds possible. Each probability on this site is the share of those 1,000 elections in which something happened.</p>
  <h3>7. How we know it works</h3>
  <p>Replayed with today's settings on 2016, 2020 and 2024, the model gave the eventual winner 24%, 89% and 63%. Across 265 replayed forecasts it was slightly underconfident: favourites it put at 80–90% won 93% of the time. Its worst single call was West Virginia's 2018 Senate race, where four polls disagreed with the fundamentals by 40 points and the model sided with the fundamentals. The Evidence section has the details.</p>
  <h3>What does not move the model</h3>
  <p>Betting markets, gas prices, fundraising, the economy panel, redistricting news, shocks and commentary from either side are tracked and shown, but none of them changes a margin until it has been tested and earns weight. Gas, for example, moves approval, and approval is already in the prior, so adding gas too would count it twice.</p>
  <p>Turnout is handled the same way. The turnout scenarios on this site show what a turnout edge would be worth, but the model's own turnout input stays at equal turnout. The post-election studies disagree on how much of 2026 was turnout (about 40% by the exit polls, about 67% by JL Partners), and that decision waits for the 2027 voter-file studies.</p>
  <h3>Matchups and levers</h3>
  <p>The matchup picker at the top of the Presidency section asks what changes once the nominees are known. The model's environment already holds approval, the economy and the generic polls, so a pairing adds only how far its own head-to-head polls sit from the average pairing, kept in proportion n/(n+${DATA.matchups.kM}) so a single odd poll cannot decide it. Nominees get a ${DATA.matchups.hsP}-point edge at home and running mates ${DATA.matchups.hsVP}, sized from 2008–2024 (Arizona for McCain and Massachusetts for Romney moved five to eight points toward them; Illinois for Obama barely moved). National polls logged in the model are adjusted the same way, so a poll that only tested one candidate does not stand in for the whole field. The turnout and approval sliders in the scenario builder use the model's own arithmetic: turnout through each party's 2024 vote totals, approval through the fundamentals prior, which carries ${Math.round((1-DATA.levers.wpoll)*100)}% of the weight two years out.</p>
  <h3>Known limits</h3>
  <p>States are linked through national and regional error and one demographic factor; other ties (Hispanic, Black and religious voters) were tested and are too weak to measure yet. Primary polling is not yet in the workbook. With only a handful of 2028 polls, every number here is a starting position.</p>
  </section>`}

/* ---------- The Engine: a second opinion from 40,000 simulated elections ---------- */
function vEngine(){
  const E=DATA.engine;if(!E)return '';
  const T=E.top,Sh=E.sheet,BT=DATA.engineBT;
  const row=(k,a,b,f,d)=>{const diff=(a!=null&&b!=null&&d)?d(b,a):'';return `<tr><td>${k}</td><td class="r num">${a==null?'—':f(a)}</td><td class="r num"><b>${b==null?'—':f(b)}</b></td><td class="r num" style="color:var(--muted)">${diff}</td></tr>`};
  const dp=(b,a)=>{const x=(b-a)*100;return Math.abs(x)<0.5?'same':(x>0?'+':'−')+Math.abs(x).toFixed(0)+' pts'};
  const dn=(b,a)=>{const x=b-a;return Math.abs(x)<0.5?'same':(x>0?'+':'−')+Math.abs(x).toFixed(0)};
  const tips=[...E.states].sort((a,b)=>b.tip-a.tip).slice(0,10),tmax=tips[0].tip;
  const sev=(h,lo,hi,col,lab,bin=1)=>{const xs=[];for(let i=lo;i<=hi;i+=bin){let v=0;for(let j=i;j<i+bin;j++)v+=h[j]||0;xs.push([i,v])}const mx=Math.max(...xs.map(x=>x[1])),W=380,H=120,bw=W/xs.length;
    let s=`<svg viewBox="0 0 ${W} ${H+20}" role="img" aria-label="${lab}">`;xs.forEach(([i,v],j)=>{const hh=v/mx*H;s+=`<rect x="${j*bw+.5}" y="${H-hh}" width="${Math.max(bw-1,1)}" height="${hh}" fill="${col(i)}"><title>${bin>1?i+'–'+(i+bin-1):i}: ${(v/E.engine.n*100).toFixed(1)}%</title></rect>`});
    const step=Math.ceil(xs.length/8);xs.forEach(([i],j)=>{if(j%step===0)s+=`<text x="${j*bw+bw/2}" y="${H+14}" text-anchor="middle" font-size="9.5" fill="var(--muted)">${i}</text>`});return s+'</svg>'};
  const hm=E.corr,cell=v=>`rgba(61,90,128,${(0.15+0.85*Math.max(0,(v-0.5)/0.5)).toFixed(2)})`;
  const cs=E.conditional;
  const C=BT?BT.C:[];
  return `<section id="engine"><div class="sechead"><h2>The Engine</h2><div class="sub">The headline odds since v0.13.5: ${E.engine.n.toLocaleString()} simulated elections in Python, run on the workbook's margins</div></div>
  <div class="row2">
   <div class="scrollx card"><table><thead><tr><th>Measure</th><th class="r">Spreadsheet</th><th class="r">Engine</th><th class="r">Gap</th></tr></thead><tbody>
    ${row('P(Democrat wins presidency)',Sh.pR_pres==null?null:1-Sh.pR_pres,T.pD_pres,pct,dp)}
    ${row('Median Republican electoral votes',Sh.medEV_R,T.medEV_R,x=>Math.round(x),dn)}
    ${row('P(Democrats control Senate)',Sh.pD_sen,T.pD_sen,pct,dp)}
    ${row('Expected Democratic Senate seats',Sh.eD_sen,T.eD_sen,x=>(+x).toFixed(1),dn)}
    ${row('P(Republicans win House)',Sh.pR_house,T.pR_house,pct,dp)}
    ${row('Expected Republican House seats',Sh.eR_house,T.eR_house,x=>Math.round(x),dn)}
    ${row('P(Democratic trifecta)',Sh.pD_tri,T.pD_tri,pct,dp)}
    ${row('P(Republican trifecta)',Sh.pR_tri,T.pR_tri,pct,dp)}
    <tr><td>Tipping state</td><td class="r">${esc(Sh.tipping)}<div class="cap" style="font-size:10.5px;color:var(--muted)">on the average map</div></td><td class="r"><b>${esc(T.tipping)}</b><div class="cap" style="font-size:10.5px;color:var(--muted)">most often decisive</div></td><td></td></tr>
   </tbody></table></div>
   <div class="card pad"><h4>Why run both</h4>
    <p class="note" style="margin-top:4px;font-size:13px;color:var(--fg)">Race by race, the engine uses exactly the spreadsheet's margins and uncertainty, so the two agree within a point or two on every state. What the engine adds:</p>
    <p class="note" style="font-size:13px;color:var(--fg)"><b>Precision.</b> The spreadsheet's 1,000 random runs move by about ±${E.precision.se_sheet_points} points every time it recalculates, with nothing changed. The engine's ${E.engine.n.toLocaleString()} fixed runs move by ±${E.precision.se_pres_points}.</p>
    <p class="note" style="font-size:13px;color:var(--fg)"><b>Races in a state move together.</b> When polls miss a state's presidential race, they tend to miss its Senate race the same way (a link of ${E.engine.rho_same_state} in 2016 and 2020, beyond region and demographics), and ${Math.round(E.engine.house_state_share*100)}% of a House seat's swing is shared statewide (2024 to 2026). The spreadsheet can't carry either.</p>
    <p class="note" style="font-size:13px;color:var(--fg)"><b>Which is official?</b> The spreadsheet, for now. Once the engine has a few monthly runs beside it, the plan is to decide which one leads.</p></div>
  </div>
  <div class="twocol" style="margin-top:14px">
   <div class="card pad chart"><h4>Which state decides it</h4><div class="cap">How often each state casts the deciding vote in the simulations</div>
    ${tips.map(s=>`<div class="barrow"><div class="lab"><a href="#${slug(s.code)}">${esc(s.code)}</a></div><div class="track"><div class="fill" style="width:${(s.tip/tmax*100).toFixed(0)}%;background:var(--slate)"></div></div><div class="num" style="color:var(--muted)">${(s.tip*100).toFixed(1)}%</div></div>`).join('')}</div>
   <div class="card pad chart"><h4>If a state goes one way</h4><div class="cap">Chance Democrats win the presidency, given who carries the state</div>
    <div class="scrollx"><table><thead><tr><th>State</th><th class="r">D carries it</th><th class="r">If D wins it</th><th class="r">If R wins it</th></tr></thead><tbody>
    ${cs.map(c=>`<tr><td><b>${esc(c.code)}</b></td><td class="r num">${pct(c.pD_state)}</td><td class="r num mD">${pct(c.pD_if_D)}</td><td class="r num mR">${pct(c.pD_if_R)}</td></tr>`).join('')}</tbody></table></div></div>
  </div>
  <div class="twocol" style="margin-top:14px">
   <div class="card pad chart"><h4>The seven battlegrounds: most common splits</h4><div class="cap">Who carries each, how often that split happens, and who wins the presidency when it does</div>
    <div class="scrollx"><table><thead><tr><th>Democrats carry</th><th class="r">How often</th><th class="r">P(D wins)</th></tr></thead><tbody>
    ${E.paths.rows.slice(0,9).map(p=>`<tr><td>${p.D.length===7?'<b>All seven</b>':p.D.length===0?'<b>None</b>':esc(p.D.join(', '))}${p.D.length&&p.D.length<7?` <span style="color:var(--muted);font-size:11.5px">(R: ${esc(p.R.join(', '))})</span>`:''}</td><td class="r num">${(p.share*100).toFixed(1)}%</td><td class="r num ${p.pD_pres>.5?'mD':'mR'}">${pct(p.pD_pres)}</td></tr>`).join('')}</tbody></table></div>
    <p class="note">One side sweeps all seven in ${pct(E.paths.sweep_D+E.paths.sweep_R)} of simulated elections, because the battlegrounds share most of their surprises.</p></div>
   <div class="card pad chart"><h4>How closely the battlegrounds move</h4><div class="cap">Correlation of their simulated margins (1 = always move together)</div>
    <div class="scrollx"><table class="heat"><thead><tr><th></th>${hm.states.map(s=>`<th class="r">${s}</th>`).join('')}</tr></thead><tbody>
    ${hm.matrix.map((r,i)=>`<tr><th>${hm.states[i]}</th>${r.map((v,j)=>`<td class="r num" style="background:${i===j?'var(--chip)':cell(v)};color:${v>0.8&&i!==j?'#fff':'var(--fg)'}">${i===j?'':v.toFixed(2)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="note">States in the same region move together most closely. Even the least-linked pair correlates at ${Math.min(...hm.matrix.flat()).toFixed(2)}, through the national and demographic surprises they share.</p></div>
  </div>
  <div class="twocol" style="margin-top:14px">
   <div class="card pad chart"><h4>Senate seats</h4><div class="cap">Democratic seats after 2028 across simulated elections; 51 for control, or 50 with the vice president</div>${sev(E.hist.sen_D,40,62,i=>i>=51?'var(--blue)':i===50?'#7FA8DC':'var(--red)','Democratic Senate seats histogram')}</div>
   <div class="card pad chart"><h4>House seats</h4><div class="cap">Republican seats; 218 for a majority. 80% of runs fall between ${E.top.house_R_10} and ${E.top.house_R_90}</div>${sev(E.hist.house_R,138,297,i=>i>=218?'var(--red)':i+4>=218?'#9aa6b8':'var(--blue)','Republican House seats histogram',4)}</div>
  </div>
  ${E.matchups?`<details style="margin-top:14px"><summary><b>Every polled matchup through the engine</b> <span class="cap">· same random numbers for each, so the differences are the candidates</span></summary>
   <div class="scrollx card" style="margin-top:10px"><table><thead><tr><th>Republican</th><th>Democrat</th><th class="r">Candidate effect</th><th class="r">P(R) spreadsheet</th><th class="r">P(R) engine</th><th class="r">Median R EVs</th></tr></thead><tbody>
   ${E.matchups.map(m=>`<tr><td>${esc(m.R)}</td><td>${esc(m.D)}</td><td class="r num">${fmtM(m.effect)}</td><td class="r num">${pct(m.pR_sheet)}</td><td class="r num"><b>${pct(m.pR)}</b></td><td class="r num">${Math.round(m.medEV_R)}</td></tr>`).join('')}</tbody></table></div></details>`:''}
  ${C.length?`<details style="margin-top:10px"><summary><b>The engine's backtest</b> <span class="cap">· election-eve replays with today's settings</span></summary>
   <div class="scrollx card" style="margin-top:10px"><table><thead><tr><th>Year</th><th class="r">Chance for the actual winner</th><th class="r">Middle 80% of R electoral votes</th><th class="r">Actual</th><th class="r">Joint presidency + Senate score, sheet</th><th class="r">…engine</th></tr></thead><tbody>
   ${C.map(c=>`<tr><td class="num">${c.year}</td><td class="r num">${pct(c.engine.p_actual_pres_winner)}</td><td class="r num">${c.engine.ev80[0]}–${c.engine.ev80[1]}</td><td class="r num">${c.actual_R_ev}</td><td class="r num">${c.spreadsheet.log_joint??'—'}</td><td class="r num">${c.engine.log_joint??'—'}</td></tr>`).join('')}</tbody></table></div>
   <p class="note">The actual electoral-vote total landed inside the engine's middle 80% in all three years. Linking races within a state scored slightly better on the joint presidential and Senate result in both years with Senate data (higher is better); the gain is small, so the main evidence for the link is the measured ${E.engine.rho_same_state} itself (n=${BT.A.n}, ± ${BT.A.approx_se}).</p></details>`:''}
  <p class="note">Run on ${esc(E.workbook)} · ${E.engine.n.toLocaleString()} elections · seed ${E.engine.seed}. The code is in the engine folder of the build; <code>python -m engine.run</code> reruns it.</p>
  </section>`}

/* ---------- primary model block for the Primaries section ---------- */
function vPrimModel(){const P=DATA.primary;if(!P)return '';
  const card=(x,col,party)=>{const mx=Math.max(...x.candidates.map(c=>c.p_nominee));
    const early=Object.entries(x.early).slice(0,4).map(([n,v])=>{const best=Object.entries(v.P).sort((a,b)=>b[1]-a[1])[0];return `<span class="tag" style="margin:2px 4px 2px 0">${esc(n)} ${fmtDate(v.date).replace(', 2028','')}: ${esc(best[0])} ${pct(best[1])}</span>`}).join('');
    return `<div class="card pad"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap"><h3 style="font-size:19px">${party} nomination</h3><span class="tag warn">Model · placeholder rules</span></div>
    <div class="cap" style="font-size:11.5px;color:var(--muted);margin:2px 0 10px">${x.sims.toLocaleString()} simulated primary seasons · ${x.total.toLocaleString()} delegates, ${x.need.toLocaleString()} to win · polls of ${fmtDate(P.asof)} (decided voters)</div>
    ${x.candidates.map((c,i)=>`<div class="barrow"><div class="lab" style="${i===0?'font-weight:700;color:var(--ink)':''}">${esc(c.name)}</div><div class="track"><div class="fill" style="width:${(c.p_nominee/mx*100).toFixed(0)}%;background:${col};opacity:${i===0?1:.55}"></div></div><div class="num" style="color:var(--muted)">${pct(c.p_nominee)}</div></div>`).join('')}
    <p class="note">Settled by the voting alone in <b>${pct(x.p_clinch_in_primaries)}</b> of seasons; otherwise it takes the delegates of candidates who dropped out. Typical clinch date: ${fmtDate(x.clinch_median)}.</p>
    <div style="margin-top:8px">${early}</div><div class="cap" style="font-size:11px;color:var(--muted);margin-top:4px">Favourite to win each of the first contests</div></div>`};
  return `<h3 class="block">Who wins the nomination</h3><div class="twocol">${card(P.D,'var(--blue)','Democratic')}${card(P.R,'var(--red)','Republican')}</div>
  <p class="note">The primary model plays out each calendar contest by contest: today's polls plus a large long-range surprise, home-state boosts, momentum out of the early states, dropouts, and each party's delegate rules. Calendars and delegates are 2024's moved to 2028, with the DNC's proposed early window; Republican rules follow the RNC's March 15 line. All are placeholders until the parties set 2028's rules in 2027. A year out, early leaders have won open nominations only about half the time, and the model is built to say so.</p>`}

/* ---------- Election Night mode ----------
   A playback of election night. Pick a night: one of the engine's simulated 2028 elections, or a replay of
   the real 2020 or 2024 county results. Counties report on a simulated schedule (poll-closing time, each
   state's counting speed and count-order drift); the needle starts from the forecast and learns from each
   county's swing against the previous election, correcting for which votes usually report first.
   The whole night is worked out up front in 5-minute steps, so scrubbing and replaying are instant. */
let NIGHT=null;/* Site 41 split: NIGHT loaded from data/ */
function rng32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gaussF(r){return()=>{let u=0,v=0;while(!u)u=r();while(!v)v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}}
const NT={scenOpen:true,r27:'KY',kind:'2028',seed:1,steps:null,i:0,timer:null,speed:250,start:'model',surprise:true,contest:'pres',mode:'margin',hview:'states',prof:false,reveal:false};
// Election Night's own shift sliders (your scenario): each moves a group's margin, in points (R minus D), and lands
// county by county using each county's demographic shares (county_demo.json) or its region.
const NSG=[['Education',[['wcol','White college graduates'],['wnc','White non-college']]],['Race and ethnicity',[['black','Black'],['hisp','Hispanic'],['asian','Asian American']]],['Age',[['u30','Under 30'],['o65','65 and over']]],['Where people live',[['urban','Urban core'],['suburb','Suburban'],['rural','Rural']]]];
const NSK=['wcol','wnc','black','hisp','asian','u30','o65','urban','suburb','rural'];
const NS={reg:Object.fromEntries(REGS.map(r=>[r,0])),g:Object.fromEntries(NSK.map(k=>[k,0]))};
const nsAny=()=>Object.values(NS.reg).some(x=>x)||Object.values(NS.g).some(x=>x);
const nsCounty=(st,dem)=>(NS.reg[stRegion[st]]||0)+(dem?NSK.reduce((a,k,i)=>a+(dem[i]||0)*NS.g[k]/100,0):0);
// "Your scenario" nights use the same matchup and scenario settings as the Presidency section (shared, both ways)
const nightShift=c=>shiftFor(stRegion[c]||stRegion[String(c).split('-')[0]]||'South',c)+muCalc0().adj(c);
function scenSummary(){const mx=muCalc0(),M=DATA.matchups,parts=[];
  parts.push(mx.active?`${mu.r} v ${mu.d}${mx.n?` (${mx.n} poll${mx.n>1?'s':''}, moves the race ${fmtM(mx.eff)})`:' (no head-to-head polls yet)'}`:'Generic nominees');
  if(mx.active&&mx.dh!==mx.rh)parts.push(`home states ${mx.dh} and ${mx.rh}${mu.dvp||mu.rvp?`, running mates ${[mu.dvp,mu.rvp].filter(Boolean).join(' and ')}`:''}`);
  if(scen.nat)parts.push(`national shift ${fmtM(scen.nat)}`);
  if(scen.tg)parts.push(`turnout gap ${scen.tg>0?'R':'D'} +${Math.abs(scen.tg)}`);
  if(scen.na!==DATA.levers.netapp)parts.push(`net approval ${scen.na>0?'+':''}${scen.na}`);
  if(scen.mode==='group'&&Object.values(scen.grp).some(x=>x))parts.push('group swings: '+GRPS.filter(([k])=>scen.grp[k]).map(([k,l])=>`${l} ${fmtM(scen.grp[k])}`).join(', '));
  if(scen.mode==='region'&&Object.values(scen.reg).some(x=>x))parts.push('regional moves from the Presidency section');
  const nsl=[...REGS.filter(r=>NS.reg[r]).map(r=>`${r} ${fmtM(NS.reg[r])}`),...NSG.flatMap(([,L])=>L).filter(([k])=>NS.g[k]).map(([k,l])=>`${l} ${fmtM(NS.g[k])}`)];
  if(nsl.length)parts.push('Election Night shifts: '+nsl.join(', '));
  const nat=S.env+scen.nat+levShift()+(scen.mode==='group'?GRPS.reduce((a,[k])=>a+DATA.demo.nat[k]*scen.grp[k]/100,0):0)+(mx.active?mx.eff:0);
  return parts.join(' · ')+`. National environment ${fmtM(nat)} (model ${fmtM(S.env)}).`}
/* ---------- Candidate profiles (Site 34, Garrett, Dec 13, 2026) ----------
   On a "Your scenario" night with profiles switched on, each named nominee brings (m28/profiles.json): a smaller edge across
   the home region (or a named region, e.g. Vance's Rust Belt), any named counties, group persuasion and group turnout. The
   expected parts are re-centred so the nation nets to zero (the head-to-head polls already measure each pairing's strength);
   with "Add a surprise" on, each item is also drawn around its centre, and that surprise part does move the national result.
   This is on top of the engine's own surprise, never instead of it. Nothing here feeds the headline odds. */
const pfName=k=>(DATA.matchups.cands.find(x=>x.short===k)||{}).name||k;
function profSetup(units,seed,withSur){
  const P=DATA.profiles||{},CC=P.cands||{};if(!NT.prof)return null;
  const rr=rng32(seed*104729+17),g0=gaussF(rr),gg=()=>Math.max(-2,Math.min(2,g0())),mx=muCalc0(),GN=P.groups||{};  // draws capped at 2 sd, so a profile never flips sign
  const side=[];
  [['R',mu.r],['D',mu.d]].forEach(([p,k])=>{if(!k||k==='Generic')return;const c=CC[k]||{pers:{},turn:{},basis:'none'},sg=p==='R'?1:-1;
    const home=(DATA.matchups.cands.find(x=>x.short===k)||{}).home;
    const regSt=c.region?((P.regions||{})[c.region]||[]):DATA.states.filter(s=>!s.code.includes('-')&&s.region===stRegion[home]).map(s=>s.code);
    const pers=Object.entries(c.pers||{}).map(([g,v])=>({g,c:v,d:withSur?v+Math.abs(v)*(P.persSd??0.5)*gg():v}));
    const turn=Object.entries(c.turn||{}).map(([g,[m,s]])=>({g,c:m,d:withSur?m+s*gg():m}));
    const places=Object.entries(c.places||{}).map(([key,v])=>{const [st,n]=key.split('|');return {st,n:n.toLowerCase(),v}});
    side.push({p,k,sg,home,regSt:new Set(regSt.filter(s=>s!==home)),regLabel:c.region||stRegion[home],pers,turn,places,c,
      // the matchup panel only adds home-state edges when both nominees are named; a profile carries its own otherwise
      hs:mx.active?0:(DATA.matchups.hsP||3)})});
  if(!side.length)return null;
  const gi=Object.fromEntries(NSK.map((k,i)=>[k,i])),CM=DATA.coalM||{},RE=P.regionEdge??1;
  const cnt={};let wE=0,wU=0,W=0;
  for(const s in units){cnt[s]=units[s].map(x=>{const dem=x[5],m=x[2],nm=String(x[0]).toLowerCase();let F=0,E=0,U=0,tm=1;
    side.forEach(o=>{if(s===o.home)F+=o.sg*o.hs;if(o.regSt.has(s))F+=o.sg*RE;o.places.forEach(pl=>{if(pl.st===s&&nm===pl.n)F+=o.sg*pl.v});
      if(!dem)return;
      o.pers.forEach(q=>{const sh=(dem[gi[q.g]]||0)/100;E+=o.sg*sh*q.c;U+=o.sg*sh*(q.d-q.c)});
      o.turn.forEach(q=>{const sh=(dem[gi[q.g]]||0)/100,gm=(CM.states?.[s]?.[q.g])??(CM.nat?.[q.g])??0,f=t=>sh*t*(gm-m)/(1+sh*t);
        E+=f(q.c);U+=f(q.d)-f(q.c);tm*=1+sh*q.d})});
    W+=x[1];wE+=x[1]*E;wU+=x[1]*U;return {F,E,U,tm}})}
  const nE=W?wE/W:0,nU=W?wU/W:0,stE={},stU={};
  for(const s in units){let a=0,b=0,t=0;units[s].forEach((x,i)=>{const z=cnt[s][i];z.E-=nE;a+=x[1]*(z.F+z.E);b+=x[1]*z.U;t+=x[1]});stE[s]=t?a/t:0;stU[s]=t?b/t:0}
  return {side,cnt,stE,stU,nU,withSur,GN}}
// what each profile item came in at tonight, for the story
function profStory(PF){if(!PF||!PF.withSur)return [];const out=[];
  PF.side.forEach(o=>{const nm=pfName(o.k),lean=o.p==='R'?'R':'D';
    o.pers.forEach(q=>{const diff=q.d-q.c,L=v=>`${v>=0?'R':'D'} +${Math.abs(v).toFixed(1)}`;out.push({w:Math.abs(diff)*0.3,txt:`${nm}'s pull with ${PF.GN[q.g]||q.g}: ${L(o.sg*q.d)} within the group (profile: ${L(o.sg*q.c)})${Math.abs(diff)>=0.5?`, ${diff*Math.sign(q.c||1)>0?'stronger':'weaker'} than expected`:''}`})});
    o.turn.forEach(q=>{const pc=v=>(v>=0?'+':'')+(v*100).toFixed(1)+'%';out.push({w:Math.abs(q.d-q.c)*40,txt:`${PF.GN[q.g]||q.g}: turnout ${pc(q.d)} against 2024 with ${nm} on the ballot (profile: ${pc(q.c)})`})})});
  out.sort((a,b)=>b.w-a.w);
  if(Math.abs(PF.nU)>=0.05)out.unshift({w:99,txt:`Altogether the candidates' own surprises moved the national margin ${fmtM(PF.nU)}.`});
  return out.map(x=>x.txt)}
/* ---------- Tonight's surprise, in words (Site 34) ----------
   On a simulated night the true map is one of the engine's simulated elections, which the engine builds from named parts:
   a national miss, six regional misses, a white non-college swing, a Hispanic swing and each state's own miss. The engine
   exports those parts with every Election Night draw, so the headline names exactly what moved tonight's race. Replays
   compare the real result with the forecast the needle starts from. */
function nightStory(kind,seed,prior,truthM,units,PF){
  const out={head:'',items:[],flips:[]};if(kind==='2027')return null;
  const nm=c=>byCode[c]?.name||stName(c)||c, st2=c=>c.length===2;
  const fl=Object.keys(truthM).filter(c=>st2(c)&&prior[c]&&Math.sign(truthM[c])!==Math.sign(prior[c][0])&&Math.abs(truthM[c]-prior[c][0])>0.05)
    .sort((a,b)=>(NIGHT.engine.ev?.[b]||0)-(NIGHT.engine.ev?.[a]||0));
  out.flips=fl.map(c=>`${nm(c)} (forecast ${fmtM(prior[c][0])}, ends ${fmtM(truthM[c])})`);
  const side=x=>x>0?'Republicans':'Democrats', lean=x=>x>0?'redder':'bluer';
  const E=NIGHT.engine,useEng=(kind==='2028'||(kind==='custom'&&NT.surprise))&&E.comps&&E.units;
  if(useEng){const i=seed%E.draws.length,cp=E.comps[i],d=E.draws[i],nat=cp[0],fat=cp[1],reg=cp.slice(2,8),fac=cp[8],hfac=cp[9],U=E.units;
    const parts=[];
    const natTxt=Math.abs(nat)<0.5?'The polls land close to the mark nationally':`${side(nat)} beat the polls by ${Math.abs(nat).toFixed(1)} points nationally`;
    out.items.push(natTxt+(fat?` (a big-miss year: the kind the model allows for about one year in ${Math.round(1/(DATA.settings.pfat||0.1))})`:'')+'.');
    reg.forEach((v,j)=>{if(Math.abs(v)>=1)parts.push({w:Math.abs(v),txt:`The ${DATA.regions[j]} runs ${Math.abs(v).toFixed(1)} points ${lean(v)} on top of that`})});
    const ext=(key,f)=>{const L=Object.entries(U).filter(([c])=>st2(c)&&c!=='DC').map(([c,u])=>[c,u[key]]).sort((a,b)=>b[1]-a[1]);return [L[0],L[L.length-1]]};
    if(fac){const [hi,lo]=ext(1),eh=fac*hi[1],el=fac*lo[1];if(Math.abs(eh)>=0.8)parts.push({w:Math.abs(eh),txt:`States with more white non-college voters swing ${eh>0?'toward Republicans':'toward Democrats'}: ${fmtM(eh)} extra in ${nm(hi[0])}, ${fmtM(el)} in ${nm(lo[0])}`})}
    if(hfac){const [hi]=ext(2),eh=hfac*hi[1];if(Math.abs(eh)>=0.8)parts.push({w:Math.abs(eh),txt:`Heavily Hispanic states swing ${eh>0?'toward Republicans':'toward Democrats'}: ${fmtM(eh)} extra in ${nm(hi[0])}`})}
    E.codes.forEach((c,j)=>{if(!st2(c)||!U[c])return;const u=U[c],res=d[j]-E.mean[j]-nat-(reg[u[0]-1]||0)-fac*u[1]-hfac*u[2];
      if(Math.abs(res)>=3&&(E.ev?.[c]||0)>=6)parts.push({w:Math.abs(res)*0.6,txt:`${nm(c)} has its own surprise: ${fmtM(res)} beyond its region and demographics`})});
    parts.sort((a,b)=>b.w-a.w);parts.slice(0,4).forEach(p=>out.items.push(p.txt+'.'));
    const top=parts[0];
    const lc=t=>/^(The|States|Heavily)\b/.test(t)?t.charAt(0).toLowerCase()+t.slice(1):t;
    out.head=(Math.abs(nat)<0.5?'Tonight the polls are close nationally':`Tonight ${side(nat)} beat their polls by ${Math.abs(nat).toFixed(1)} points`)
      +(top&&top.w>=1.5?`, and ${lc(top.txt).replace(' on top of that','')}`:'')+'.';
    if(kind==='custom')out.items.unshift('Your scenario sets the starting point; this is the surprise on top of it.')}
  else if(kind==='custom'){out.head='No engine surprise tonight: the night plays out exactly as your scenario is set'+(PF&&PF.withSur?', apart from the candidates’ own surprises':'')+'.'}
  else{// replays: the real result against the forecast the needle starts from
    const dev={},w={};for(const s in units){if(!prior[s]||truthM[s]==null)continue;dev[s]=truthM[s]-prior[s][0];w[s]=units[s].reduce((a,x)=>a+x[1],0)}
    const W=Object.values(w).reduce((a,b)=>a+b,0),nat=Object.keys(dev).reduce((a,s)=>a+w[s]*dev[s],0)/(W||1);
    out.items.push(`${Math.abs(nat)<0.5?'The forecast was close nationally':`${side(nat)} beat the forecast by ${Math.abs(nat).toFixed(1)} points nationally`}.`);
    const parts=[];REGS.forEach(r=>{const L=Object.keys(dev).filter(s=>stRegion[s]===r);const ww=L.reduce((a,s)=>a+w[s],0);if(!ww)return;const v=L.reduce((a,s)=>a+w[s]*(dev[s]-nat),0)/ww;if(Math.abs(v)>=1)parts.push({w:Math.abs(v),txt:`The ${r} ran ${Math.abs(v).toFixed(1)} points ${lean(v)} than that`})});
    Object.keys(dev).forEach(s=>{const v=dev[s]-nat;if(Math.abs(v)>=4&&(NIGHT[`ev${kind}`]?.[s]||0)>=6)parts.push({w:Math.abs(v)*0.5,txt:`${nm(s)} missed by ${fmtM(v)} beyond that`})});
    parts.sort((a,b)=>b.w-a.w);parts.slice(0,4).forEach(p=>out.items.push(p.txt+'.'));
    const lc=t=>/^The\b/.test(t)?t.charAt(0).toLowerCase()+t.slice(1):t;
    out.head=`In the real ${kind} election, ${Math.abs(nat)<0.5?'the forecast was close nationally':`${side(nat)} beat the forecast by ${Math.abs(nat).toFixed(1)} points`}${parts[0]&&parts[0].w>=1.5?`, and ${lc(parts[0].txt)}`:''}.`}
  out.cand=profStory(PF);
  return out}
const NSTEP=5/60, T0=18, T1=32;                      // 6:00 PM to 8:00 AM Eastern, 5-minute steps
const clock=t=>{const h=Math.floor(t+1e-9),m=Math.round((t-h)*60);const hh=((h+11)%12)+1;return `${hh}:${String(m).padStart(2,'0')} ${h%24<12?'AM':'PM'}`};
const DISTS=['ME-1','ME-2','NE-1','NE-2','NE-3'];
const S_DNOTUP=()=>S.dnotup;
// the November 2027 preview: the first real tests of the model, a year early
const RACE27=()=>{const g=c=>DATA.governors.find(x=>x.code===c&&String(x.year)==='2027'),m=DATA.senate.find(x=>x.code==='MN');
  const sdOf=x=>{const p=Math.min(.999,Math.max(.001,x.pR));let lo=0.5,hi=60;for(let i=0;i<40;i++){const md=(lo+hi)/2;(Phi(Math.abs(x.margin)/md)>Math.max(p,1-p))?lo=md:hi=md}return (lo+hi)/2};
  return [['KY','Kentucky governor',g('KY')],['MS','Mississippi governor',g('MS')],['MN','Minnesota Senate special',m]].filter(r=>r[2]).map(([c,n,x])=>({code:c,name:n,margin:x.margin,sd:x.sd||sdOf(x),pR:x.pR}))};

function nightSetup(kind,seed){
  const sim=kind==='2028'||kind==='custom'||kind==='2027',k27=kind==='2027',R27=k27?RACE27():null;
  const r=rng32(seed*7919+(kind==='2028'?1:kind==='2024'?2:kind==='2020'?3:kind==='2027'?5:4)),g=gaussF(r);
  const units=kind==='2020'?NIGHT.c2020:k27?Object.fromEntries(R27.map(x=>[x.code,NIGHT.c2024[x.code]])):NIGHT.c2024;
  const EVm=k27?Object.fromEntries(R27.map(x=>[x.code,1])):sim?NIGHT.engine.ev:kind==='2024'?NIGHT.ev2024:NIGHT.ev2020;
  // ---- the forecast the needle starts from, and (for a simulated night) the true final map
  const prior={},truthM={};let label;
  // your scenario: each state's vote-weighted demographic and regional shift, from its counties
  const nsSt={};if(kind==='custom'&&nsAny())for(const s in units){let a=0,b=0;units[s].forEach(x=>{a+=x[1]*nsCounty(s,x[5]);b+=x[1]});nsSt[s]=b?a/b:0}
  // candidate profiles (Site 34): expected part goes into the scenario, the night's own draw only into the truth
  const PF=kind==='custom'?profSetup(units,seed,NT.surprise):null,pfE=s=>PF?PF.stE[s]||0:0,pfU=s=>PF?PF.stU[s]||0:0;
  if(k27){R27.forEach(x=>{prior[x.code]=[x.margin,x.sd];truthM[x.code]=x.margin+x.sd*g()});label=`November 2, 2027 preview, simulated night #${seed}: the model's Kentucky and Mississippi governor and Minnesota Senate forecasts, counted on 2024's counties`}
  else if(kind==='2028'){const E=NIGHT.engine,d=E.draws[seed%E.draws.length];E.codes.forEach((c,i)=>{prior[c]=[E.mean[i],E.sd[i]];truthM[c]=d[i]});label=`Simulated 2028 night #${seed%E.draws.length+1} of ${E.draws.length}`}
  else if(kind==='custom'){const E=NIGHT.engine,d=E.draws[seed%E.draws.length];
    // the true final map = your scenario, plus (if chosen) one of the engine's simulated surprises on top of it
    E.codes.forEach((c,i)=>{const model=byCode[c]?.margin??E.mean[i],sc=model+nightShift(c)+(nsSt[c.slice(0,2)]||0)+pfE(c.slice(0,2));
      truthM[c]=sc+(NT.surprise?d[i]-E.mean[i]:0)+pfU(c.slice(0,2));prior[c]=[NT.start==='scenario'?sc:model,E.sd[i]]});
    label=`Your scenario${NT.surprise?` with surprise #${seed%E.draws.length+1}`:', exactly as set'}${PF?' · candidate profiles on':''} · needle starts from ${NT.start==='scenario'?'your scenario':"today's model"}`}
  else{const P=NIGHT.replay[kind];for(const c in P){prior[c]=[P[c][0],P[c][1]];truthM[c]=P[c][3]}label=`Replay of ${kind}: real county results, simulated count`}
  // ---- counties: final result, the earlier-election baseline, and their counting schedule
  const S={};
  for(const s in units){const cfg=NIGHT.states[s];if(!cfg)continue;const rows=units[s];
    const growth=1+0.05*g();
    // in your scenario, a turnout gap also changes how many votes each county casts (redder counties turn out more when it favours R)
    const tgk=kind==='custom'?scen.tg/100*0.5:0;
    // ms: the county's result in the previous presidential election, for the shift map (2024 on a simulated night;
    // for a replay, the election before it). mb is the needle's own baseline and is not always that year.
    let C=rows.map((x,i)=>({n:x[0],Tb:x[3],mb:x[4],ms:sim?x[2]:x[4],T:sim?x[1]*growth*(1+0.04*g())*(1+tgk*x[2]/100)*(PF&&PF.cnt[s]?PF.cnt[s][i].tm:1):x[1],m:x[2]}));
    if(sim){ // move every county by the state's swing plus noise, then re-centre on the simulated state margin
      const base=C.reduce((a,c)=>a+c.T*c.m,0)/C.reduce((a,c)=>a+c.T,0),tgt=truthM[s]??base;
      const dm=kind==='custom'&&(nsAny()||PF)?rows.map((x,i)=>(nsAny()?nsCounty(s,x[5])-(nsSt[s]||0):0)+(PF&&PF.cnt[s]?(()=>{const z=PF.cnt[s][i];return z.F+z.E+z.U-pfE(s)-pfU(s)})():0)):null;
      C.forEach((c,i)=>{c.m=c.m+(tgt-base)+(dm?dm[i]:0)+(k27?5:3)*g()});const now=C.reduce((a,c)=>a+c.T*c.m,0)/C.reduce((a,c)=>a+c.T,0);C.forEach(c=>{c.m=Math.max(-99,Math.min(99,c.m+tgt-now))})}
    const Bs=cfg.drift*(1+0.4*g())+1.0*g();
    C.forEach(c=>{c.t0=cfg.close[0]+0.08+0.45*r();c.tau=cfg.speed*Math.exp(0.35*g());c.cap=Math.min(1,cfg.done/(1-Math.exp(-(T1-c.t0)/c.tau)));c.B=Bs*(1+0.3*g())});
    const E=C.reduce((a,c)=>a+c.Tb,0);
    {const ref=sim?rows.map(x=>[x[1],x[2]]):rows.map(x=>[x[3],x[4]]),RT=ref.reduce((a,x)=>a+x[0],0),Rm=ref.reduce((a,x)=>a+x[0]*x[1],0)/(RT||1);C.forEach((c,i)=>c.tie=ref[i][1]-Rm)}
    S[s]={C,E,base:C.reduce((a,c)=>a+c.Tb*c.mb,0)/E,cfg,truth:C.reduce((a,c)=>a+c.T*c.m,0)/C.reduce((a,c)=>a+c.T,0)}}
  // districts: forecast and truth as offsets from their state
  const dOff={};DISTS.forEach(d=>{const st=d.slice(0,2);if(!S[st])return;
    if(sim){dOff[d]=(prior[d]?.[0]??0)-(prior[st]?.[0]??0);truthM[d]=truthM[d]??(S[st].truth+dOff[d])}
    else{const D=NIGHT.dist[d],yr=kind==='2024'?'r2020':'r2024',stBase=kind==='2024'?S[st].base:(NIGHT.replay['2024'][st]?.[3]??S[st].base);
      dOff[d]=(D[yr]??0)-stBase;prior[d]=[(prior[st]?.[0]??0)+dOff[d],(prior[st]?.[1]??6)+1];truthM[d]=D[kind==='2024'?'r2024':'r2020']}});
  const codes=[...Object.keys(S),...DISTS].filter(c=>EVm[c]);
  // fixed random numbers for the needle's electoral-vote simulation, so it doesn't flicker
  const ND=1000,Z=Array.from({length:ND},()=>g()),Ee=Array.from({length:ND},()=>codes.map(()=>g()));
  // ---- step through the night
  const steps=[],called={},events=[],lastLead={};let presCalled=null;
  // Senate and House ride on the presidential count: each race keeps its own offset from its state's presidential
  // margin (ticket-splitting for the Senate, the district's lean for the House), learned as the state counts.
  const CON=sim&&!k27?(()=>{const presM=c=>byCode[c]?.margin??prior[c]?.[0]??0,sh=c=>kind==='custom'?nightShift(c)+(nsSt[c]||0):0;
    // a race held before Election Night (Minnesota's Nov 2027 special) is not drawn from this night's count: until it is held it
    // keeps its own forecast and is never called; once the real result is in the scorecard (m28/scorecard.json), that result stands
    const actual=c=>{const r=((DATA.scorecard||{}).results||{})[c+'-SEN-2027'];return r&&typeof r.margin_R==='number'?r.margin_R:null};
    const sen=DATA.senate.map(x=>{const pre=/2027/.test(x.state),o=x.margin-presM(x.code);
      return {code:x.code,name:x.state.replace(/ \(special.*\)/,m=>m.includes('2027')?' (2027 special)':' (special)'),pre,act:pre?actual(x.code):null,psd:x.sd||8,o0:o+(kind==='custom'&&NT.start==='scenario'?0:0),
        oT:o+4.5*g(),rsd:Math.max(3,Math.sqrt(Math.max(1,x.sd*x.sd-(prior[x.code]?.[1]||6)**2))),m0:x.margin}});
    // each seat's total error is the workbook's (House race error and national error, as on the House tab); the part not
    // shared with its state's presidential count is the seat's own. (Before Site 30 this read the seat's lean by mistake.)
    const hsd=Math.hypot(DATA.settings?.sigH||8,DATA.settings?.sigN||6.6);
    const house=DATA.house.map(h=>{const s=h[0].slice(0,2),o=h[5]-presM(s),rsd=Math.max(3,Math.sqrt(Math.max(1,hsd*hsd-(prior[s]?.[1]||6)**2)));return {held:(h[2]!=null&&h[2]!=='')?(h[2]>0?'R':'D'):(/R$/.test(String(h[3]))?'R':'D'),code:h[0],s,o,oT:o+rsd*0.85*g(),rsd,m0:h[5]}});
    const watchH=[...house].sort((a,b)=>Math.abs(a.m0)-Math.abs(b.m0)).slice(0,18).map(x=>x.code);
    const NS2=400,NH=250,Zs=Array.from({length:NS2},()=>g()),Es=Array.from({length:NS2},()=>sen.map(()=>g())),Pt=Array.from({length:NS2},()=>r());
    const hs=[...new Set(house.map(x=>x.s))],Zh=Array.from({length:NH},()=>g()),Zhs=Array.from({length:NH},()=>Object.fromEntries(hs.map(s=>[s,g()]))),Eh=Array.from({length:NH},()=>house.map(()=>g()));
    return {sen,house,watchH,NS2,NH,Zs,Es,Pt,Zh,Zhs,Eh,calledS:{},calledH:{},senDone:null,houseDone:null,notR:100-S_DNOTUP()-sen.length}})():null;
  const WATCH=['PA','MI','WI','GA','NC','AZ','NV','NH','MN','VA','TX','FL','OH','IA'];
  const closes=[...new Set(Object.values(S).map(x=>x.cfg.close[1]))].sort((a,b)=>a-b);
  const nSteps=Math.round((T1-T0)/NSTEP)+1;
  for(let k=0;k<=nSteps;k++){
    const final=k===nSteps,t=final?99:T0+k*NSTEP,st={};
    // 1. each state's count and its projection
    let W=0,Wd=0;
    for(const s in S){const X=S[s];let V=0,Vm=0,Vw=0,Vs=0,Vb=0,full=true;const est=[];
      for(const c of X.C){const f=final?1:t<=c.t0?0:c.cap*(1-Math.exp(-(t-c.t0)/c.tau));if(f<0.999)full=false;if(f<=0){est.push(null);continue}
        const v=f*c.T,mc=c.m+c.B*(1-f);V+=v;Vm+=v*mc;
        const fh=Math.min(1,v/c.Tb),corr=mc-X.cfg.drift*(1-fh);Vs+=v*(corr-c.mb);Vb+=v*(corr-c.tie);Vw+=v;est.push([Math.max(v,c.Tb),corr,fh])}
      const frac=final?1:Math.min(1,V/X.E),counted=V?Vm/V:null,swing=Vw?Vs/Vw:0;
      // projected final: a county that has reported is its own best guess (its count, corrected for what usually comes
      // late), blended toward the state swing while little of it is in; a county with nothing yet gets the state swing.
      let PT=0,PM=0;X.C.forEach((c,i)=>{const e=est[i];if(e){const w=Math.min(1,e[2]*1.5),m=w*e[1]+(1-w)*(c.mb+swing);PT+=e[0];PM+=e[0]*m}else{PT+=c.Tb;PM+=c.Tb*(c.mb+swing)}});
      const proj=Vw?PM/PT:null;
      st[s]={frac,counted,proj,full:full&&V>0,V,bench:Vw?Vb/Vw:null};
      if(frac>=0.2&&prior[s]){const w=frac;W+=w;Wd+=w*(proj-prior[s][0])}}
    // 2. the national read: what the counted states say about the rest
    const shift=W?0.75*(Wd/W)*W/(W+1.5):0,shrink=1-0.4*W/(W+2);
    const mean={},sd={};
    for(const c of codes){const s=c.length>2?c.slice(0,2):c,x=st[s],p=prior[c]||[0,8];
      if(c.length>2){mean[c]=mean[s]+dOff[c];sd[c]=sd[s]+1;continue}
      let mu=p[0]+shift,sg=Math.max(3,p[1]*shrink);
      if(x&&x.full){mu=x.counted;sg=0.05}
      else if(x&&x.proj!=null){const so=0.3+9*Math.pow(1-x.frac,1.5)+2.5/Math.sqrt(1+40*x.frac)+0.4*Math.abs(S[s].cfg.drift)*(1-x.frac),a=1/(sg*sg),b=1/(so*so);mu=(a*mu+b*x.proj)/(a+b);sg=Math.sqrt(1/(a+b))}
      mean[c]=mu;sd[c]=sg}
    // DC and districts handled; order: states first so districts can read them
    // 3. electoral votes, with the states moving together a little
    let winR=0,evs=[];for(let d=0;d<ND;d++){let ev=0;for(let j=0;j<codes.length;j++){const c=codes[j];if(mean[c]+sd[c]*(0.59*Z[d]+0.81*Ee[d][j])>0)ev+=EVm[c]}evs.push(ev);if(ev>=270)winR++}
    evs.sort((a,b)=>a-b);
    // 4. calls, like a news desk: after the last polls close, once a state is beyond doubt
    for(const c of codes){if(called[c])continue;const s=c.length>2?c.slice(0,2):c,cl=S[s].cfg.close[1],pR=Phi(mean[c]/sd[c]),x=st[s];
      if(t>=cl&&(pR>0.995||pR<0.005)&&((x&&x.frac>=0.25)||Math.abs(prior[c][0])/prior[c][1]>2.8)){called[c]={who:pR>0.5?'R':'D',t};events.push({t,txt:`${pR>0.5?'Republican':'Democrat'} wins ${k27?R27.find(x=>x.code===c).name:byCode[c]?.name||c}${x&&x.frac<0.05?' (called at poll close)':''}`,k:pR>0.5?'R':'D'})}}
    // poll closings and leader changes in the counted vote
    if(!final){const prevT=t-NSTEP;closes.forEach(h=>{if(h>prevT+1e-9&&h<=t+1e-9){const list=Object.keys(S).filter(s=>S[s].cfg.close[1]===h);events.push({t,txt:`Polls close in ${list.length} state${list.length>1?'s':''}: ${list.join(', ')}`,k:'c'})}})}
    for(const s of WATCH){const x=st[s];if(!x||x.counted==null||x.frac<0.1)continue;const lead=x.counted>0?'R':'D';
      if(lastLead[s]&&lastLead[s]!==lead&&!called[s])events.push({t,txt:`${s}: ${lead==='R'?'Republican':'Democrat'} takes the lead in the count (${Math.round(x.frac*100)}% in)`,k:lead});lastLead[s]=lead}
    const pR=winR/ND,evR=codes.reduce((a,c)=>a+(called[c]?.who==='R'?EVm[c]:0),0),evD=codes.reduce((a,c)=>a+(called[c]?.who==='D'?EVm[c]:0),0);
    if(!presCalled&&(evR>=270||evD>=270)){presCalled={who:evR>=270?'R':'D',t};events.push({t,txt:`PROJECTED: ${evR>=270?'Republican':'Democrat'} wins the presidency`,k:evR>=270?'R':'D',big:true})}
    let senStep=null,houseStep=null;
    if(CON){// ---- Senate
      const truthP=c=>truthM[c]??S[c]?.truth??0, races={};let cD=0,cR=0;
      CON.sen.forEach((x,j)=>{const s=x.code,ps=st[s],w=ps?Math.pow(ps.frac,0.7):0,full=!x.pre&&ps&&ps.full;
        const off=(1-w)*x.o0+w*x.oT;
        const mu=x.pre?(x.act!=null?x.act:x.m0):full?truthP(s)+x.oT:mean[s]+off,sg=x.pre?(x.act!=null?0.05:x.psd):full?0.05:Math.sqrt(sd[s]*sd[s]+(x.rsd*(1-w))**2);
        if(x.pre&&k===0&&!CON.preNote){CON.preNote=1;const pD=1-Phi(mu/sg);
          events.push(x.act!=null?{t,txt:`Minnesota's November 2027 Senate special went ${x.act>0?'Republican':'Democratic'} (the actual result)`,k:x.act>0?'R':'D',c:'sen'}
            :{t,txt:`Minnesota's Senate special is held Nov 2, 2027, before this night; until then it counts at the model's forecast (Democrats ${Math.round(pD*100)}%) and is not called`,k:pD>=0.5?'D':'R',c:'sen'})}
        if(!CON.calledS[s]){const pR=Phi(mu/sg),cl=S[s]?.cfg.close[1]??20;if((x.pre&&x.act!=null)||(!x.pre&&t>=cl&&(pR>0.995||pR<0.005)&&((ps&&ps.frac>=0.25)||Math.abs(x.m0)/x.rsd>2.6))){CON.calledS[s]={who:pR>0.5?'R':'D',t};
          if(!x.pre)events.push({t,txt:`Senate: ${pR>0.5?'Republican':'Democrat'} wins ${x.name}`,k:pR>0.5?'R':'D',c:'sen'})}}
        const cc=CON.calledS[s];if(cc){cc.who==='D'?cD++:cR++}
        races[s]={mean:mu,sd:sg,call:cc?.who||null,frac:x.pre?(x.act!=null?1:0):ps?ps.frac:0,counted:!x.pre&&ps&&ps.counted!=null?ps.counted+x.oT:null,closed:x.pre||t>=(S[s]?.cfg.close[1]??20),pre:x.pre}});
      const seats=[];let ctl=0;for(let d=0;d<CON.NS2;d++){let n=0;CON.sen.forEach((x,j)=>{const z=races[x.code];if(z.mean+z.sd*(0.45*CON.Zs[d]+0.89*CON.Es[d][j])<0)n++});n+=S_DNOTUP();seats.push(n);if(n>=51||(n===50&&CON.Pt[d]>pR))ctl++}
      seats.sort((a,b)=>a-b);const pDs=ctl/CON.NS2;
      if(!CON.senDone&&(S_DNOTUP()+cD>=51||CON.notR+cR>=50)){const who=S_DNOTUP()+cD>=51?'D':'R';CON.senDone=who;events.push({t,txt:`PROJECTED: ${who==='D'?'Democrats keep':'Republicans win'} the Senate${who==='R'?' (50 seats or more)':''}`,k:who,big:true,c:'sen'})}
      senStep={pR:1-pDs,d50:seats[CON.NS2>>1],d10:seats[Math.floor(CON.NS2*.1)],d90:seats[Math.floor(CON.NS2*.9)],cD:S_DNOTUP()+cD,cR:CON.notR+cR,nC:cD+cR,races};
      // ---- House
      const byS={},dist={},hs={};let hD=0,hR=0;const dm={},dsd={},fl={cD:0,cR:0,pD:0,pR:0},flS={};
      CON.house.forEach(x=>{const ps=st[x.s],w=ps?Math.pow(ps.frac,0.8):0,full=ps&&ps.full;
        const mu=full?truthP(x.s)+x.oT:(mean[x.s]??0)+(1-w)*x.o+w*x.oT,sg=full?0.05:Math.sqrt((sd[x.s]??6)**2+(x.rsd*(1-w))**2);dm[x.code]=mu;dsd[x.code]=sg;
        if(!CON.calledH[x.code]){const pR=Phi(mu/sg),cl=S[x.s]?.cfg.close[1]??20;if(t>=cl&&(pR>0.995||pR<0.005)&&((ps&&ps.frac>=0.4)||Math.abs(x.m0)/x.rsd>2.6)){CON.calledH[x.code]={who:pR>0.5?'R':'D',t};
          if(Math.abs(x.m0)<8)events.push({t,txt:`House: ${pR>0.5?'Republican':'Democrat'} wins ${x.code}`,k:pR>0.5?'R':'D',c:'house'})}}
        const cc=CON.calledH[x.code],b=byS[x.s]||(byS[x.s]=[0,0,0,0]);b[2]++;b[3]+=Phi(mu/sg);if(cc){if(cc.who==='D'){hD++;b[0]++}else{hR++;b[1]++}}
        {const side=cc?cc.who:(mu>0?'R':'D');if(side!==x.held){fl[side==='D'?'pD':'pR']++;const f=flS[x.s]||(flS[x.s]={c:[],p:[]});(cc?f.c:f.p).push(x.code);if(cc)fl[side==='D'?'cD':'cR']++}}
        hs[x.code]=[Math.round(mu*10)/10,cc?cc.who:''];
        if(CON.watchH.includes(x.code))dist[x.code]={mean:mu,sd:sg,call:cc?.who||null,frac:ps?ps.frac:0,closed:t>=(S[x.s]?.cfg.close[1]??20)}});
      const hseats=[];let hctl=0;for(let d=0;d<CON.NH;d++){let n=0;CON.house.forEach((x,j)=>{if(dm[x.code]+dsd[x.code]*(0.3*CON.Zh[d]+0.45*CON.Zhs[d][x.s]+0.84*CON.Eh[d][j])>0)n++});hseats.push(n);if(n>=218)hctl++}
      hseats.sort((a,b)=>a-b);
      if(!CON.houseDone&&(hR>=218||hD>=218)){CON.houseDone=hR>=218?'R':'D';events.push({t,txt:`PROJECTED: ${hR>=218?'Republicans win':'Democrats win'} the House`,k:CON.houseDone,big:true,c:'house'})}
      houseStep={pR:hctl/CON.NH,r50:hseats[CON.NH>>1],r10:hseats[Math.floor(CON.NH*.1)],r90:hseats[Math.floor(CON.NH*.9)],cD:hD,cR:hR,byS,dist,fl,flS,hs}}
    let natN=0,natD=0;for(const s in S){natN+=S[s].E*(mean[s]??0);natD+=S[s].E}
    const inAll=Object.values(st).reduce((a,x)=>a+x.V,0)/Object.values(S).reduce((a,x)=>a+x.C.reduce((b,c)=>b+c.T,0),0);
    steps.push({t,final,pR,ev50:evs[ND>>1],ev10:evs[Math.floor(ND*.1)],ev90:evs[Math.floor(ND*.9)],evR,evD,nat:natN/natD,inAll,
      st:Object.fromEntries(codes.map(c=>{const s=c.length>2?c.slice(0,2):c,x=st[s];return [c,{frac:x?x.frac:0,counted:x&&c.length===2?x.counted:null,bench:x&&c.length===2?x.bench:null,mean:mean[c],sd:sd[c],call:called[c]?.who||null,closed:t>=S[s].cfg.close[1]}]})),
      nEv:events.length,sen:senStep,house:houseStep})}
  const truthEV=codes.reduce((a,c)=>a+((truthM[c]??0)>0?EVm[c]:0),0);
  const truthSen=CON?S_DNOTUP()+CON.sen.filter(x=>(truthM[x.code]??S[x.code]?.truth??0)+x.oT<0).length:null;
  const truthHouse=CON?CON.house.filter(x=>(truthM[x.s]??S[x.s]?.truth??0)+x.oT>0).length:null;
  // presidential events carry no contest tag except calls of the presidency itself
  events.forEach(e=>{if(!e.c&&e.k!=='c')e.c='pres'});
  const story=nightStory(kind,seed,prior,truthM,units,PF);
  if(story&&story.head&&steps.length){events.push({t:99,txt:'The story of the night: '+story.head,k:'c',big:true});steps[steps.length-1].nEv=events.length}
  return {kind,label,steps,events,codes,EV:EVm,prior,truthM,truthEV,truthSen,truthHouse,S,con:!!CON,watchH:CON?CON.watchH:[],R27,story,PF}
}

function nightNeedle(p){return gauge('Who wins the presidency',p)}
const statH=([a,b,c])=>`<div class="stat"><div class="k">${a}</div><div class="v num">${b}</div><div class="s">${c}</div></div>`;
const callPill=w=>`<span class="pill" style="background:${w==='R'?'#C0392B':'#2C6FBB'};color:#fff">${w} ✓</span>`;
const nStat=(x,p)=>x.call?callPill(x.call):!x.closed?'<span class="tag">polls open</span>':x.frac===0?'<span class="tag">no votes yet</span>':pill(rateP(p));
/* county view: every county shaded by its count so far (lighter = less counted), recoloured each step */
function nightCounties(N,s){const el=$('nt-map');
  if(!el.querySelector('svg.cmap-us:not(.shiftmap)')){el.innerHTML=countySVG('US',()=>'var(--chip)','Election night: the count in every county');
    bindCounties(el,i=>{const [st,nm]=CGEO.c[i],v=NT.cval?NT.cval(i):null,x=NT.cst?.[st];
      return `<b>${C_WHOLE[st]?esc(stName(st)):esc(nm)+', '+st}</b><br>${v&&v[0]!=null?`Counted: ${Math.round(v[1]*100)}% · ${fmtM(v[0])}`:x&&x.closed?'Polls closed, nothing counted yet':'Polls still open'}${x?`<br>State projected: ${fmtM(x.mean)}`:''}`},i=>{NT.cview='states';nightRender()})}
  nightCM(N);
  const t=s.t,fin=s.final;
  const val=i=>{const m=N.cm[i];if(!m)return null;const [st,j]=m;
    if(j<0){const x=s.st[st];return x&&x.frac>0?[x.counted,x.frac]:[null,0]}
    const c=N.S[st].C[j],f=fin?1:t<=c.t0?0:c.cap*(1-Math.exp(-(t-c.t0)/c.tau));return f<=0?[null,0]:[c.m+c.B*(1-f),Math.min(1,f)]};
  NT.cval=val;NT.cst=s.st;
  el.querySelectorAll('path[data-k]').forEach(p=>{const v=val(+p.dataset.k),on=v&&v[0]!=null;p.setAttribute('fill',on?marginColor(v[0],50):'var(--chip)');p.setAttribute('fill-opacity',on?(0.3+0.7*v[1]).toFixed(2):'1')})}
// the map's view switch: States/Counties for the presidency (and the 2027 preview), States/Seats for the House
function nightViewToggle(show,house){const t=$('nt-view');if(!t)return;t.hidden=!show;if(!show)NT.cview='states';
  const opts=house?[['states','States'],['seats','Seats']]:[['states','States'],['counties','Counties']],cur=house?(NT.hview||'states'):(NT.cview||'states');
  if(t.dataset.set!==(house?'h':'p')){t.dataset.set=house?'h':'p';t.innerHTML=opts.map(([v,l])=>`<button type="button" data-v="${v}">${l}</button>`).join('')}
  t.querySelectorAll('button').forEach(b=>{const on=b.dataset.v===cur;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.onclick=()=>{if(house)NT.hview=b.dataset.v;else NT.cview=b.dataset.v;nightRender()}});
  const cty=!house&&NT.cview==='counties',seat=!!house&&cur==='seats';
  const lg=$('nt-legend');if(lg)lg.hidden=cty||seat;const lc=$('nt-clegend');if(lc)lc.hidden=!cty;const ls=$('nt-seatleg');if(ls)ls.hidden=!seat}
/* House seat map (Site 31, Garrett, Dec 9, 2026): every district on one national map, coloured by who won it (solid once
   called, shaded by the projected margin until then). No flip outlines here: the States view's hover keeps those. */
function nightSeats(N,s){const el=$('nt-map'),Z=s.house;let svg=el.querySelector('svg.seatmap');
  if(!svg){el.innerHTML=`<svg viewBox="0 0 975 610" class="usmap seatmap" role="img" aria-label="House seat map: who wins each district"><g class="dz">${Object.entries(DIST.seats).map(([c,d])=>`<path d="${d}" data-seat="${c}"/>`).join('')}</g><g class="sto" pointer-events="none">${Object.values(GEO).map(g=>`<path d="${g.d}"/>`).join('')}</g></svg>`;
    svg=el.querySelector('svg.seatmap');svg.addEventListener('mousemove',e=>{const p=e.target.closest('path[data-seat]');if(!p){hideTip();return}showTip(e,NT.seatTip?NT.seatTip(p.dataset.seat):'')});svg.addEventListener('mouseleave',hideTip)}
  const HB=NT._hb||(NT._hb=Object.fromEntries(DATA.house.map(h=>[h[0],h])));
  svg.querySelectorAll('path[data-seat]').forEach(p=>{const v=Z.hs?.[p.dataset.seat];p.setAttribute('fill',!v?'var(--chip)':v[1]?(v[1]==='R'?'#C0392B':'#2C6FBB'):marginColor(Math.max(-8,Math.min(8,v[0])),20))  /* uncalled stays paler than any called seat */});
  NT.seatTip=c=>{const v=Z.hs?.[c],h=HB[c],x=s.st[c.slice(0,2)];if(!v)return esc(c);const [mu,call]=v,held=h?houseHeld(h):null,side=call||(mu>0?'R':'D');
    return `<b>${esc(c)}</b><br>${call?`Called: <b>${call==='R'?'Republican':'Democrat'}</b>`:'Not called yet'}<br>Projected: ${fmtM(mu)}${held?`<br>Held after 2026: ${held==='R'?'Republican':'Democrat'}${side!==held?` · ${call?'flipped':'projected to flip'}`:''}`:''}<br>${x&&x.frac>0?`State counted: ${Math.round(x.frac*100)}%`:x&&x.closed?'Polls closed, nothing counted yet':'Polls still open'}`};
  const ls=$('nt-seatleg');if(ls){const nc=435-Z.cD-Z.cR;ls.innerHTML=`<span><i style="background:#2C6FBB"></i>Called D (${Z.cD})</span><span><i style="background:#C0392B"></i>Called R (${Z.cR})</span><span><i style="background:linear-gradient(90deg,#7FA8DC,#ECEFF3,#E07A72)"></i>Not called (${nc}): shaded by projected margin</span><span>Small city seats: use the States view.</span>`}}
/* flips: who carried each state last time (2024 for a 2028 night; the previous election for a replay) */
function nightBase(N){if(N._base)return N._base;const B={};
  if(N.kind==='2020'){for(const s in NIGHT.c2020){let T=0,M=0;NIGHT.c2020[s].forEach(r=>{T+=r[3];M+=r[3]*r[4]});if(T)B[s]=M/T}}
  else if(N.kind==='2024')DATA.states.forEach(s=>{B[s.code]=s.m20});
  else if(N.kind!=='2027')DATA.states.forEach(s=>{B[s.code]=s.m24});
  return N._base=B}
const nightBaseYear=N=>N.kind==='2020'?'2016':N.kind==='2024'?'2020':'2024';
// 'called' / 'proj' / null for a unit whose winner (called, else projected) differs from its baseline side
function flipOf(x,baseSide){if(!x||!baseSide)return null;const side=x.call||(x.mean>0?'R':'D');return side===baseSide?null:(x.call?'called':'proj')}
function flipLine(items,what){const c=items.filter(i=>i.k==='called'),p=items.filter(i=>i.k==='proj');
  const fmt=L=>['D','R'].map(w=>{const z=L.filter(i=>i.to===w).map(i=>i.code);return z.length?`${z.join(', ')} to ${w==='D'?'Democrats':'Republicans'}`:''}).filter(Boolean).join('; ');
  if(!c.length&&!p.length)return `<b class="fk"></b>No ${what} flips${what==='state'?'':''} so far.`;
  return `${c.length?`<div><b class="fk"></b><b>Flipped:</b> ${fmt(c)}.</div>`:''}${p.length?`<div><b class="fk d"></b><b>Projected to flip:</b> ${fmt(p)}.</div>`:''}`}
function nightFlips(N,s,con){const el=$('nt-flips');if(!el)return;
  if(N.R27){el.innerHTML='';return}
  if(con==='house'){const F=s.house.fl;if(!F){el.innerHTML='';return}
    el.innerHTML=`<div><b>House seats changing hands:</b> ${F.cD+F.cR?`${F.cD} called for Democrats and ${F.cR} for Republicans`:'none called yet'}; projected ${F.pD} to Democrats and ${F.pR} to Republicans (net ${F.pD===F.pR?'even':(F.pD>F.pR?'D +':'R +')+Math.abs(F.pD-F.pR)}), against the party holding each seat after 2026. ${NT.hview==='seats'?'In the States view, hover a state to see its seats with the flips outlined.':'Hover a state for its seats.'}</div>`;return}
  const items=[];
  if(con==='sen'){const Z=s.sen;DATA.senate.forEach(r=>{const x=Z.races[r.code];const k=flipOf(x,r.held);if(k)items.push({code:r.code,k,to:x.call||(x.mean>0?'R':'D')})});
    el.innerHTML=`<div class="cap" style="margin-bottom:2px">Gold outline: the seat changes party (solid once called, dashed while projected).</div>`+flipLine(items,'seat');return}
  const B=nightBase(N);Object.keys(s.st).forEach(c=>{const b=B[c];if(b==null)return;const x=s.st[c],k=flipOf(x,b>0?'R':'D');if(k)items.push({code:c,k,to:x.call||(x.mean>0?'R':'D')})});
  el.innerHTML=`<div class="cap" style="margin-bottom:2px">Gold outline = flips from ${nightBaseYear(N)} (dashed while projected).</div>`+flipLine(items,'state')}
/* ---------- Shift maps (Site 30, Garrett, Dec 9, 2026) ----------
   Like the NYT's shift maps: an arrow at each state, county or House seat, tilted left for a move toward Democrats
   and right for a move toward Republicans, longer for a bigger move. President: against the previous presidential
   election (2024 on a 2028 night). Senate: against the last race for that seat (m28/senate_last.json). House: against
   the 2026 result in the district (same lines). Faint arrows are early; solid ones are called or nearly all counted. */
const SH_ANG=35*Math.PI/180,SH_C=Math.cos(SH_ANG),SH_S=Math.sin(SH_ANG);
const fmtS=v=>v==null||isNaN(v)?'—':Math.abs(v)<0.05?'no change':`${v>0?'R':'D'} +${Math.abs(v).toFixed(1)}`;
const SH_SCALE={st:{k:2.6,max:52,head:6,sw:2.6},cty:{k:1.3,max:30,head:3,sw:1.1},dist:{k:1.4,max:30,head:3.2,sw:1.3}};
function shArrow(x,y,v,P){const L=Math.min(P.max,Math.abs(v)*P.k);if(L<0.6)return '';
  const x2=x+(v>0?1:-1)*L*SH_C,y2=y-L*SH_S,a=Math.atan2(y2-y,x2-x),h=Math.min(P.head,L*0.6),f=n=>n.toFixed(1);
  return `M${f(x)},${f(y)}L${f(x2)},${f(y2)}M${f(x2+h*Math.cos(a+Math.PI-0.5))},${f(y2+h*Math.sin(a+Math.PI-0.5))}L${f(x2)},${f(y2)}L${f(x2+h*Math.cos(a+Math.PI+0.5))},${f(y2+h*Math.sin(a+Math.PI+0.5))}`}
// items: [x, y, shift (R minus D), tier 0-2]; one path per side and tier keeps thousands of arrows cheap to redraw
function shLayer(items,P){const B={};items.forEach(([x,y,v,t])=>{const d=shArrow(x,y,v,P);if(d){const k=(v>0?'R':'D')+t;B[k]=(B[k]||'')+d}});
  return Object.entries(B).map(([k,d])=>`<path d="${d}" fill="none" stroke="var(--${k[0]==='R'?'red':'blue'})" stroke-width="${P.sw}" stroke-linecap="round" stroke-linejoin="round" opacity="${[0.35,0.65,1][+k[1]]}"/>`).join('')}
const shTier=(frac,call)=>call||frac>=0.95?2:frac>=0.5?1:0;
const shYear=(N,con)=>con==='sen'?'the last race for each seat':con==='house'?'2026':nightBaseYear(N);
function nightCM(N){return N.cm||(N.cm=CGEO.c.map(([st,nm])=>{const X=N.S[st];if(!X)return null;if(C_WHOLE[st])return [st,-1];const j=X.C.findIndex(c=>c.n===nm);return j<0?null:[st,j]}))}
// the base map for each kind of shift map, built once and kept while only the arrows change
function shBase(el,kind){const have=el.querySelector('svg.shiftmap');if(have&&have.dataset.sv===kind)return have;let h;
  if(kind==='cty')h=countySVG('US',()=>'var(--chip)','Shift map: every county').replace('class="cmap cmap-us"',`class="cmap cmap-us shiftmap" data-sv="cty"`).replace(/<\/svg>$/,'<g class="arr" pointer-events="none"></g></svg>');
  else if(kind==='dist'){h=`<svg viewBox="0 0 975 610" class="usmap shiftmap" data-sv="dist" role="img" aria-label="Shift map: every House seat"><g class="dz">${Object.entries(DIST.seats).map(([c,d])=>`<path d="${d}" data-seat="${c}"/>`).join('')}</g><g class="sto" pointer-events="none">${Object.values(GEO).map(g=>`<path d="${g.d}"/>`).join('')}</g><g class="arr" pointer-events="none"></g></svg>`}
  else{const off=c=>kind==='sen'&&!DATA.senate.some(r=>r.code===c);h=`<svg viewBox="0 0 975 610" class="usmap shiftmap" data-sv="${kind}" role="group" aria-label="Shift map by state">${Object.entries(GEO).map(([c,g])=>`<path class="tile${off(c)?' off':''}" data-code="${c}" tabindex="0" role="link" aria-label="${esc(byCode[c]?.name||stName(c))}" d="${g.d}"/>`).join('')}<g class="arr" pointer-events="none"></g></svg>`}
  el.innerHTML=h;const svg=el.querySelector('svg.shiftmap');
  if(kind==='cty')bindCounties(el,i=>NT.shTip?NT.shTip('c',i):'');
  else if(kind==='dist'){svg.addEventListener('mousemove',e=>{const p=e.target.closest('path[data-seat]');if(!p){hideTip();return}showTip(e,NT.shTip?NT.shTip('d',p.dataset.seat):'')});svg.addEventListener('mouseleave',hideTip)}
  else bindTiles(el,c=>NT.shTip?NT.shTip('s',c):'');
  return svg}
function shLegend(P,txt){const L=Math.min(P.max,10*P.k),dx=L*SH_C,dy=L*SH_S,pad=P.head+2,z=Math.min(1,(($('nt-map')?.clientWidth)||975)/975),
    ar=v=>`<svg width="${((dx+2*pad)*z).toFixed(0)}" height="${((dy+2*pad)*z).toFixed(0)}" viewBox="${(v>0?-pad:-dx-pad).toFixed(1)} ${(-dy-pad).toFixed(1)} ${(dx+2*pad).toFixed(1)} ${(dy+2*pad).toFixed(1)}" aria-hidden="true"><path d="${shArrow(0,0,v*10,P)}" fill="none" stroke="var(--${v>0?'red':'blue'})" stroke-width="${P.sw}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return `<div class="shkey"><span>${ar(-1)} 10 points toward Democrats</span><span>${ar(1)} 10 points toward Republicans</span><span>Faint = early; solid = called.</span></div><div class="shsum">${txt}</div>`}
function nightShiftMap(N,s,con,cv){const el=$('nt-map'),lg=$('nt-slegend'),yr=shYear(N,con),V={},items=[];let kind,tip,sum;
  const tally=(L,what,since)=>{const r=L.filter(v=>v>0.05).length,d=L.filter(v=>v<-0.05).length;if(!L.length)return `No ${what} to compare yet: arrows appear as the vote comes in.`;
    const md=[...L].sort((a,b)=>a-b)[L.length>>1];return `Of the ${L.length} ${what} so far, <b>${r}</b> moved toward Republicans since ${since} and <b>${d}</b> toward Democrats (median ${fmtS(md)}).`};
  const biggest=(E,n=3)=>{const z=[...E].sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,n);return z.length?` Biggest moves: ${z.map(([c,v])=>`${esc(c)} ${fmtS(v)}`).join(', ')}.`:''};
  if(con==='house'){kind='dist';const Z=s.house;
    DATA.house.forEach(h=>{const c=h[0],v=Z.hs?.[c],p=DIST.lp?.[c],st=c.slice(0,2),fr=s.st[st]?.frac||0;
      const b=typeof h[2]==='number'?h[2]:null;V[c]={b,mu:v?v[0]:null,call:v?v[1]:'',fr,st:h[3]};
      if(b==null||!v||!p||!(fr>0||v[1]))return;const sh=v[0]-b;V[c].sh=sh;items.push([p[0],p[1],sh,shTier(fr,v[1])])});
    const E=Object.entries(V).filter(([,x])=>x.sh!=null);
    sum=tally(E.map(([,x])=>x.sh),'seats counting','the 2026 election, on the same lines')+biggest(E.map(([c,x])=>[c,x.sh]))+` Uncontested 2026 seats have no arrow.`;
    tip=(t,c)=>{const x=V[c];if(!x)return esc(c);return `<b>${esc(c)}</b><br>2026: ${x.b==null?esc(x.st||'no two-party result'):fmtM(x.b)}<br>${x.mu==null?'':`Projected now: ${fmtM(x.mu)}${x.call?` (called ${x.call})`:''}<br>`}${x.sh!=null?`Shift since 2026: <b>${fmtS(x.sh)}</b><br>`:''}${x.fr>0?`State counted: ${Math.round(x.fr*100)}%`:'Nothing counted in the state yet'}`}}
  else if(con==='sen'){kind='sen';const Z=s.sen,SL=DATA.senLast||{};
    DATA.senate.forEach(r=>{const c=r.code,x=Z.races[c],L=SL[c],g=GEO[c];if(!x)return;V[c]={x,L,name:r.state};
      if(!L||L[1]==null||!g||!(x.frac>0||x.call))return;const sh=x.mean-L[1];V[c].sh=sh;items.push([g.c[0],g.c[1],sh,shTier(x.frac,x.call)])});
    const E=Object.entries(V).filter(([,v])=>v.sh!=null);
    sum=tally(E.map(([,v])=>v.sh),'races counting',"each seat's last race")+biggest(E.map(([c,v])=>[c,v.sh]))+(SL.AK&&SL.AK[1]==null?' Alaska has no arrow: its 2022 race ended Republican against Republican.':'');
    tip=(t,c)=>{const v=V[c];if(!v)return `<b>${esc(stName(c))}</b><br>No Senate race`;const L=v.L,x=v.x;
      return `<b>Senate: ${esc(stName(c))}</b><br>Last race for this seat${L?` (${L[0]})`:''}: ${L&&L[1]!=null?fmtM(L[1]):'no two-party result'}${L&&L[2]?`<br><span class="cap">${esc(L[2])}</span>`:''}<br>Projected now: ${fmtM(x.mean)}${x.call?` (called ${x.call})`:''}${v.sh!=null?`<br>Shift: <b>${fmtS(v.sh)}</b>`:x.pre?'<br>Held Nov 2, 2027: shown once the result is in':'<br>No votes counted yet'}`}}
  else if(cv){kind='cty';const CM=nightCM(N),t=s.t,fin=s.final,B=nightBase(N),done={};
    CM.forEach((m,i)=>{if(!m)return;const [st,j]=m;let f,cur,b;
      if(j<0){const x=s.st[st];if(!x||done[st])return;f=x.frac;cur=x.counted;b=B[st];const g=GEO[st];V[i]={st,f,cur,b,whole:1};if(f<0.5||cur==null||b==null||!g)return;done[st]=1;V[i].sh=cur-b;items.push([g.c[0],g.c[1],cur-b,shTier(f,x.call)]);return}
      const c=N.S[st].C[j];f=fin?1:t<=c.t0?0:Math.min(1,c.cap*(1-Math.exp(-(t-c.t0)/c.tau)));cur=f>0?c.m+c.B*(1-f):null;b=c.ms;V[i]={st,f,cur,b};
      if(f<0.5||b==null)return;const p=CGEO.lp?.[i];if(!p)return;V[i].sh=cur-b;items.push([p[0],p[1],cur-b,shTier(f,fin)])});
    // whole-state units (Alaska, Connecticut, DC) share one value across their shapes
    CM.forEach((m,i)=>{if(m&&m[1]<0&&!V[i]?.sh&&done[m[0]]){const k=Object.keys(V).find(z=>V[z].whole&&V[z].st===m[0]&&V[z].sh!=null);if(k)V[i]=V[k]}});
    const L=Object.entries(V).filter(([,v])=>v.sh!=null&&!v.whole).map(([,v])=>v.sh);
    sum=tally(L,'counties with at least half their vote counted',yr)+' Counties show once half counted.';
    tip=(t,i)=>{const [st,nm]=CGEO.c[i],v=V[i];const name=C_WHOLE[st]?esc(stName(st)):`${esc(nm)}, ${st}`;if(!v)return `<b>${name}</b><br>No results on file`;
      return `<b>${name}</b><br>${yr}: ${fmtM(v.b)}<br>${v.cur==null?(s.st[st]?.closed?'Polls closed, nothing counted yet':'Polls still open'):`Counted: ${Math.round(v.f*100)}% · ${fmtM(v.cur)}`}${v.sh!=null?`<br>Shift since ${yr}: <b>${fmtS(v.sh)}</b>`:v.cur!=null?'<br>Arrow appears at 50% counted':''}`}}
  else{kind='st';const B=nightBase(N);
    Object.keys(GEO).forEach(c=>{const x=s.st[c],b=B[c],g=GEO[c];if(!x)return;V[c]={x,b};if(b==null||!(x.frac>0||x.call))return;const sh=x.mean-b;V[c].sh=sh;items.push([g.c[0],g.c[1],sh,shTier(x.frac,x.call)])});
    const E=Object.entries(V).filter(([,v])=>v.sh!=null);
    sum=tally(E.map(([,v])=>v.sh),'states counting',yr)+biggest(E.map(([c,v])=>[c,v.sh]))+'';
    tip=(t,c)=>{const v=V[c];if(!v)return esc(stName(c));const x=v.x;return `<b>${esc(byCode[c]?.name||c)}</b><br>${yr}: ${fmtM(v.b)}<br>${x.call?`Called: ${x.call==='R'?'Republican':'Democrat'}<br>`:''}${x.frac>0?`Counted: ${Math.round(x.frac*100)}% · projected ${fmtM(x.mean)}`:'Nothing counted yet'}${v.sh!=null?`<br>Shift since ${yr}: <b>${fmtS(v.sh)}</b>`:''}`}}
  const P=SH_SCALE[kind==='sen'?'st':kind],svg=shBase(el,kind);NT.shTip=tip;
  svg.querySelector('g.arr').innerHTML=shLayer(items,P);
  if(lg)lg.innerHTML=shLegend(P,sum)}
// the Margins / Shift switch: hidden for the November 2027 preview, which has no earlier race to compare with
function nightModeToggle(N,con){const t=$('nt-mode');if(!t)return false;const ok=!N.R27;t.hidden=!ok;const on=ok&&NT.mode==='shift';
  const sb=t.querySelector('[data-m="shift"]');if(sb)sb.textContent=con==='sen'?'Shift from last race':con==='house'?'Shift from 2026':`Shift from ${nightBaseYear(N)}`;
  t.querySelectorAll('button').forEach(b=>{const o=b.dataset.m===(on?'shift':'margin');b.classList.toggle('on',o);b.setAttribute('aria-pressed',o);b.onclick=()=>{NT.mode=b.dataset.m;nightRender()}});
  const sl=$('nt-slegend');if(sl)sl.hidden=!on;if(on){['nt-legend','nt-clegend','nt-seatleg'].forEach(id=>{const e=$(id);if(e)e.hidden=true});if(con==='house'){const v=$('nt-view');if(v)v.hidden=true}}
  const fl=$('nt-flips');if(fl)fl.hidden=on;return on}
// the story panel: hidden behind a button while the night plays (it would give the ending away), shown at the end
function nightStoryUI(N,ended){const el=$('nt-story');if(!el)return;const S=N.story;if(!S||!S.head){el.hidden=true;return}el.hidden=false;
  if(!ended&&!NT.reveal){el.innerHTML=`<button class="btn" id="nt-reveal" title="Shows what tonight's surprise is, which gives away how the night ends">What's tonight's surprise? (spoiler)</button>`;$('nt-reveal').onclick=()=>{NT.reveal=true;nightRender()};return}
  const li=L=>L.map(t=>`<li>${esc(t)}</li>`).join('');
  el.innerHTML=`<div class="ntstory-h">${esc(S.head)}</div><ul>${li(S.items)}</ul>`
    +(S.cand&&S.cand.length?`<div class="ntstory-s">Candidate surprises</div><ul>${li(S.cand)}</ul>`:'')
    +(S.flips.length?`<div class="ntstory-s">States that end up going the other way from the forecast</div><ul>${li(S.flips.slice(0,8))}</ul>`:'<p class="cap">No state ends up going the other way from the forecast.</p>')}
function nightRender(){
  const N=NT.n,k=Math.min(NT.i,N.steps.length-1),s=N.steps[k];if(!s)return;
  nightStoryUI(N,!!s.final);
  const con=N.con&&NT.contest!=='pres'?NT.contest:'pres';
  const hv=con==='house';nightViewToggle(con==='pres'||!!N.R27||hv,hv);const cv=NT.cview==='counties'&&(con==='pres'||!!N.R27),seats=hv&&NT.hview==='seats';
  nightFlips(N,s,con);
  const SH=nightModeToggle(N,con);if(SH)nightShiftMap(N,s,con,cv);
  $('nt-clock').textContent=s.final?'Final count':clock(s.t)+' ET';{const c2=$('nt-clock2');if(c2)c2.textContent=s.final?'Final':clock(s.t)}
  $('nt-slider').value=k;
  const feed=N.events.slice(0,s.nEv).filter(e=>!e.c||e.c===con||e.k==='c').slice(-14).reverse();
  $('nt-feed').innerHTML=feed.map(e=>`<div class="nev ${e.k}${e.big?' big':''}"><span class="num">${e.t>=99?'Final':clock(e.t)}</span>${esc(e.txt)}</div>`).join('')||'<div class="nev c">Polls have not closed yet.</div>';
  const atT=h=>N.steps[Math.round((h-T0)/NSTEP)];
  const ended=s.final||k>=N.steps.length-2;
  if(N.R27){const R=N.R27,sel=R.find(x=>x.code===NT.r27)||R[0],x=s.st[sel.code],p=Phi(x.mean/x.sd);
    $('nt-needle').innerHTML=gauge(sel.name,p);
    $('nt-stats').innerHTML=[['Counted',x.frac>0?Math.round(x.frac*100)+'%':'—','of the final vote'],['Count so far',x.counted==null?'—':fmtM(x.counted),'R minus D'],['Projected',fmtM(x.mean),'± '+x.sd.toFixed(1)],['Status',x.call?(x.call==='R'?'Republican':'Democrat')+' wins':!x.closed?'Polls open':'Counting','model said '+fmtM(sel.margin)]].map(statH).join('');
    if(cv)nightCounties(N,s);else{
    $('nt-map').innerHTML=tileSVG(c=>{const y=s.st[c];if(!y)return ['var(--chip)','var(--muted)',''];if(y.call)return [y.call==='R'?'#C0392B':'#2C6FBB','#fff','✓'];if(y.frac>0)return [marginColor(y.mean,40),tileInk(y.mean*0.6),Math.round(y.frac*100)+'%'];return ['var(--chip)','var(--fg)',y.closed?'closed':'']},()=>'','November 2027 preview map');
    bindTiles($('nt-map'),c=>{const r=R.find(z=>z.code===c),y=s.st[c];return r?`<b>${esc(r.name)}</b><br>Counted: ${y.frac>0?Math.round(y.frac*100)+'%':'nothing yet'}<br>Projected: ${fmtM(y.mean)} ± ${y.sd.toFixed(1)}`:`<b>${esc(stName(c))}</b><br>No race on Nov 2, 2027`});}
    $('nt-thead').innerHTML='<tr><th>Race</th><th class="r">Counted</th><th class="r">Count so far</th><th class="r">Projected</th><th class="r">P(R)</th><th>Status</th></tr>';
    $('nt-table').innerHTML=R.map(r=>{const y=s.st[r.code],q=Phi(y.mean/y.sd);return `<tr class="link" data-r27="${r.code}"><td><b>${esc(r.name)}</b></td><td class="r num">${y.frac>0?Math.round(y.frac*100)+'%':'—'}</td><td class="r num ${y.counted==null?'':mcls(y.counted)}">${y.counted==null?'—':fmtM(y.counted)}</td><td class="r num ${mcls(y.mean)}"><b>${fmtM(y.mean)}</b></td><td class="r num">${pct(q)}</td><td>${nStat(y,q)}</td></tr>`}).join('');
    document.querySelectorAll('[data-r27]').forEach(tr=>tr.onclick=()=>{NT.r27=tr.dataset.r27;nightRender()});
    $('nt-truth').innerHTML=ended?`<b>How it ended:</b> ${R.map(r=>`${esc(r.name)} ${fmtM(N.truthM[r.code])} (model ${fmtM(r.margin)})`).join(' · ')}. Click a race in the table to follow it.`:`<b>${esc(N.label)}.</b> Louisiana votes earlier, on October 9, in an open primary, so it isn't in this preview. Click a race in the table to follow it.`;
    return}
  if(con==='sen'){const Z=s.sen,nR=100-S.dnotup-DATA.senate.length;
    $('nt-needle').innerHTML=gauge('Who controls the Senate',Z.pR);
    $('nt-stats').innerHTML=[['Called seats, D–R',`${Z.cD}–${Z.cR}`,`incl. ${S.dnotup} D and ${nR} R not up`],['Projected Democratic seats',Z.d50,`middle 80%: ${Z.d10}–${Z.d90}`],['Races called',`${Z.nC} of ${DATA.senate.length}`,'51 for control, 50 with the vice president'],['Vote counted',Math.round(s.inAll*100)+'%','of the final total']].map(statH).join('');
    if(!SH){$('nt-map').innerHTML=tileSVG(c=>{const x=Z.races[c];if(!x)return ['var(--chip)','var(--muted)',''];const f=flipOf(x,DATA.senate.find(r=>r.code===c)?.held);
      if(x.call)return [x.call==='R'?'#C0392B':'#2C6FBB','#fff','✓',f];if(x.pre)return [marginColor(x.mean,40),tileInk(x.mean*0.6),'2027',f];if(x.frac>0)return [marginColor(x.mean,40),tileInk(x.mean*0.6),Math.round(x.frac*100)+'%',f];
      return ['var(--chip)','var(--fg)',x.closed?'closed':'',f]},()=>'','Election night Senate map');
    bindTiles($('nt-map'),c=>{const x=Z.races[c];if(!x)return `<b>${esc(stName(c))}</b><br>No Senate race`;return `<b>Senate: ${esc(stName(c))}</b><br>${x.pre&&!x.call?'Special election Nov 2, 2027, before this night: shown at the model\'s forecast, not called<br>':''}${x.call?`Called: ${x.call==='R'?'Republican':'Democrat'}${x.pre?' (Nov 2027 result)':''}<br>`:''}${x.pre?'':`Counted: ${x.frac>0?Math.round(x.frac*100)+'%':'nothing yet'}<br>`}Projected: ${fmtM(x.mean)} ± ${x.sd.toFixed(1)}<br>P(Republican): ${pct(Phi(x.mean/x.sd))}`})}
    $('nt-thead').innerHTML='<tr><th>Senate race</th><th class="r">Counted</th><th class="r">Count so far</th><th class="r">Projected</th><th class="r">P(R)</th><th>Status</th></tr>';
    const W=[...DATA.senate].sort((a,b)=>Math.abs(a.margin)-Math.abs(b.margin)).slice(0,14).map(x=>x.code);
    $('nt-table').innerHTML=W.map(c=>{const x=Z.races[c],p=Phi(x.mean/x.sd);
      return `<tr><td><b>${esc(c)}</b></td><td class="r num">${x.frac>0?Math.round(x.frac*100)+'%':'—'}</td><td class="r num ${x.counted==null?'':mcls(x.counted)}">${x.counted==null?'—':fmtM(x.counted)}</td><td class="r num ${mcls(x.mean)}"><b>${fmtM(x.mean)}</b></td><td class="r num">${pct(p)}</td><td>${nStat(x,p)}</td></tr>`}).join('');
    $('nt-truth').innerHTML=ended?`<b>How it ended:</b> Democrats finished with ${N.truthSen} Senate seats: ${N.truthSen>=51?'a Democratic majority':N.truthSen===50?'a 50–50 split, decided by the vice president':'a Republican majority'}. At 11 PM Eastern the needle gave Republicans ${pct(atT(23).sen.pR)}; at midnight, ${pct(atT(24).sen.pR)}.`:`<b>${esc(N.label)}.</b> The Senate needle started at ${pct(N.steps[0].sen.pR)} for Republican control.`;
    return}
  if(con==='house'){const Z=s.house;
    $('nt-needle').innerHTML=gauge('Who controls the House',Z.pR);
    $('nt-stats').innerHTML=[['Called seats, D–R',`${Z.cD}–${Z.cR}`,'218 for a majority'],['Projected Republican seats',Z.r50,`middle 80%: ${Z.r10}–${Z.r90}`],['Seats called',`${Z.cD+Z.cR} of 435`,'safe seats are called at poll close'],['Vote counted',Math.round(s.inAll*100)+'%','of the final total']].map(statH).join('');
    if(!SH&&seats)nightSeats(N,s);else if(!SH){$('nt-map').innerHTML=tileSVG(c=>{const b=Z.byS[c];if(!b)return null;const exp=b[3]/b[2];
      if(b[0]+b[1]===b[2])return [b[1]>b[0]?'#C0392B':b[0]>b[1]?'#2C6FBB':'#5c6775','#fff',`${b[0]}–${b[1]}`];
      return [marginColor((exp-0.5)*60,30),tileInk((exp-0.5)*40),b[0]+b[1]?`${b[0]}–${b[1]}`:'']},()=>'','Election night House map');
    bindTiles($('nt-map'),c=>{const b=Z.byS[c];if(!b)return esc(c);const F=Z.flS?.[c];return `<b>House: ${esc(stName(c))}</b> · ${b[2]} seat${b[2]>1?'s':''}<br>Called: ${b[0]} D, ${b[1]} R · expected Republican: ${b[3].toFixed(1)}${F?`<br>Changing hands: ${F.c.length?F.c.join(', ')+' (called)':''}${F.c.length&&F.p.length?', ':''}${F.p.length?F.p.join(', ')+' (projected)':''}`:''}`+
      seatZoom(c,code=>{const v=Z.hs?.[code];if(!v)return {fill:'var(--chip)',ink:'var(--fg)',flip:null};const [mu,call]=v,h=DATA.house.find(r=>r[0]===code),side=call||(mu>0?'R':'D');
        return {fill:call?(call==='R'?'#C0392B':'#2C6FBB'):marginColor(mu,30),ink:call?'#fff':tileInk(mu),flip:h&&side!==houseHeld(h)?(call?'called':'proj'):null}})})}
    $('nt-thead').innerHTML='<tr><th>Close seat</th><th class="r">State counted</th><th class="r">Projected</th><th class="r">P(R)</th><th>Status</th></tr>';
    $('nt-table').innerHTML=N.watchH.map(c=>{const x=Z.dist[c],p=Phi(x.mean/x.sd);
      return `<tr><td><b>${esc(c)}</b></td><td class="r num">${x.frac>0?Math.round(x.frac*100)+'%':'—'}</td><td class="r num ${mcls(x.mean)}"><b>${fmtM(x.mean)}</b></td><td class="r num">${pct(p)}</td><td>${nStat(x,p)}</td></tr>`}).join('');
    $('nt-truth').innerHTML=ended?`<b>How it ended:</b> Republicans finished with ${N.truthHouse} House seats, ${N.truthHouse>=218?'a majority':'short of a majority'}. At 11 PM Eastern the needle gave Republicans ${pct(atT(23).house.pR)}; at midnight, ${pct(atT(24).house.pR)}.`:`<b>${esc(N.label)}.</b> The House needle started at ${pct(N.steps[0].house.pR)} for Republican control.`;
    return}
  $('nt-needle').innerHTML=nightNeedle(s.pR);
  $('nt-stats').innerHTML=[['Called, D–R',`${s.evD}–${s.evR}`,'electoral votes'],['Projected R electoral votes',s.ev50,`middle 80%: ${s.ev10}–${s.ev90}`],['Popular vote, projected',fmtM(s.nat),'R minus D'],['Vote counted',Math.round(s.inAll*100)+'%','of the final total']].map(statH).join('');
  if(SH){}else if(cv)nightCounties(N,s);else{
  {const B=nightBase(N);const fk=c=>B[c]==null?null:flipOf(s.st[c],B[c]>0?'R':'D');
  $('nt-map').innerHTML=tileSVG(c=>{const x=s.st[c];if(!x)return null;const f=fk(c);
    if(x.call)return [x.call==='R'?'#C0392B':'#2C6FBB','#fff','✓',f];
    if(x.frac>0)return [marginColor(x.mean,40),tileInk(x.mean*0.6),Math.round(x.frac*100)+'%',f];
    if(x.closed)return ['var(--chip)','var(--fg)','closed',f];return ['var(--chip)','var(--muted)','',f]},()=>'' ,'Election night map');}
  bindTiles($('nt-map'),c=>{const x=s.st[c];if(!x)return esc(c);return `<b>${esc(byCode[c]?.name||c)}</b><br>${x.call?`Called: ${x.call==='R'?'Republican':'Democrat'}<br>`:''}Counted: ${x.frac>0?Math.round(x.frac*100)+'% · '+fmtM(x.counted):'nothing yet'}<br>Projected final: ${fmtM(x.mean)} ± ${x.sd.toFixed(1)}<br>P(Republican): ${pct(Phi(x.mean/x.sd))}`});}
  $('nt-thead').innerHTML='<tr><th>State</th><th class="r">Counted</th><th class="r">Count so far</th><th class="r" title="How far the counted counties run from the margin they would show in a tied state (county benchmarks, President page)">vs. tie mark</th><th class="r">Projected</th><th class="r">P(R)</th><th>Status</th></tr>';
  const W=['PA','MI','WI','GA','NC','AZ','NV','NH','MN','VA','TX','FL','OH','IA','ME-2','NE-2'].filter(c=>s.st[c]);
  $('nt-table').innerHTML=W.map(c=>{const x=s.st[c],p=Phi(x.mean/x.sd);
    return `<tr><td><b>${esc(c)}</b></td><td class="r num">${x.frac>0?Math.round(x.frac*100)+'%':'—'}</td><td class="r num ${x.counted==null?'':mcls(x.counted)}">${x.counted==null?'—':fmtM(x.counted)}</td><td class="r num ${x.bench==null?'':mcls(x.bench)}">${x.bench==null?'—':(x.bench>0?'R':'D')+' ahead '+Math.abs(x.bench).toFixed(1)}</td><td class="r num ${mcls(x.mean)}"><b>${fmtM(x.mean)}</b></td><td class="r num">${pct(p)}</td><td>${nStat(x,p)}</td></tr>`}).join('');
  $('nt-truth').innerHTML=ended?`<b>How it ended:</b> ${N.kind==='2028'?'this simulated election':N.kind==='custom'?'your scenario':'the real '+N.kind+' result'} was ${N.truthEV>=270?'a Republican':'a Democratic'} win with ${N.truthEV} Republican electoral votes. At 11 PM Eastern the needle had the Republican at ${pct(atT(23).pR)}; at midnight, ${pct(atT(24).pR)}.`:`<b>${esc(N.label)}.</b> The needle started at ${pct(N.steps[0].pR)} Republican, the forecast before any votes.`;
}
function nightStop(){if(NT.timer){clearInterval(NT.timer);NT.timer=null}['nt-play','nt-play2'].forEach(id=>{const b=$(id);if(b)b.textContent='Play'})}
function nightPlay(){if(NT.timer){nightStop();return}scenFold();if(NT.i>=NT.n.steps.length-1)NT.i=0;['nt-play','nt-play2'].forEach(id=>{const b=$(id);if(b)b.textContent='Pause'});
  NT.timer=setInterval(()=>{NT.i++;if(NT.i>=NT.n.steps.length-1){NT.i=NT.n.steps.length-1;nightStop()}nightRender()},NT.speed)}
function nightLoad(){nightStop();NT.reveal=false;NT.n=nightSetup(NT.kind,NT.seed);NT.i=0;$('nt-slider').max=NT.n.steps.length-1;$('nt-label').textContent=NT.n.label;
  const box=$('nt-scen');if(box){box.hidden=NT.kind!=='custom';if(NT.kind==='custom'){$('nt-sum').textContent=scenSummary();const sl=$('ns-sumline');if(sl)sl.textContent=scenShort()}}nightRender()}
// one card per named nominee: what the profile does and why (shown whether or not profiles are on, so you can decide)
function profCards(){const P=DATA.profiles||{},CC=P.cands||{},GN=P.groups||{};
  const L=[['R',mu.r],['D',mu.d]].filter(([,k])=>k&&k!=='Generic');if(!L.length)return '';
  const pc=v=>(v>=0?'+':'')+(v*100).toFixed(0)+'%';
  return `<div class="pcards">${L.map(([p,k])=>{const c=CC[k]||{pers:{},turn:{},basis:'none',why:'No profile yet: home state and region only.',sources:[]},home=(DATA.matchups.cands.find(x=>x.short===k)||{}).home;
    const reg=c.region?`${c.region} (${((P.regions||{})[c.region]||[]).join(', ')})`:`the ${stRegion[home]||'home region'}`;
    const items=[`Home state ${home}: ${p} +${DATA.matchups.hsP||3}`,`${reg}: ${p} +${P.regionEdge??1}`,
      ...Object.entries(c.pers||{}).map(([g,v])=>`${GN[g]||g}: ${v>=0?p:(p==='R'?'D':'R')} +${Math.abs(v)} within the group${NT.surprise?`, give or take ${(Math.abs(v)*(P.persSd??0.5)).toFixed(1)}`:''}`),
      ...Object.entries(c.turn||{}).map(([g,[m,sd]])=>`${GN[g]||g} turnout ${pc(m)} against 2024${NT.surprise?`, give or take ${(sd*100).toFixed(0)}%`:''}`),
      ...Object.entries(c.places||{}).map(([key,v])=>`${key.split('|')[1].replace(/^./,x=>x.toUpperCase())} County, ${key.split('|')[0]}: ${p} +${v}`)];
    return `<div class="pcard ${p==='R'?'r':'d'}"><div class="pcard-h">${esc(pfName(k))}${c.basis==='Garrett'?' <span class="cap">· Garrett\u2019s call</span>':c.basis==='none'?' <span class="cap">· no evidence yet</span>':''}</div>
      <ul>${items.map(t=>`<li>${esc(t.charAt(0).toUpperCase()+t.slice(1))}</li>`).join('')}</ul><details><summary class="cap">Why</summary><p class="cap">${esc(c.why||'')}</p>
      ${(c.sources||[]).length?`<p class="cap">Sources: ${c.sources.map(x=>/^https:\/\//.test(x.url)?`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.what)}</a>`:esc(x.what)).join(' · ')}</p>`:''}</details></div>`}).join('')}</div>
    <p class="note">${NT.prof?'Profiles on.':'Profiles off: tick \u201cUse candidate profiles\u201d to apply.'} They change where the votes come from, not the overall race; with a surprise on, each can land above or below its centre.</p>`}
const scenShort=()=>`${mu.r==='Generic'?'Generic R':pfName(mu.r)} v ${mu.d==='Generic'?'Generic D':pfName(mu.d)}${NT.prof?' · profiles on':''}${NT.surprise?' · surprise on':''}`;
function scenFold(){NT.scenOpen=false;const b=$('ns-box');if(b)b.open=false}
/* the "Your scenario" controls: the same settings as the Presidency section */
function nightScenUI(){const M=DATA.matchups,Dc=M.cands.filter(c=>c.party==='D'),Rc=M.cands.filter(c=>c.party==='R');
  const opt=(L,v,gname)=>`<option value="Generic" ${v==='Generic'?'selected':''}>${gname}</option>`+L.map(c=>`<option value="${esc(c.short)}" ${c.short===v?'selected':''}>${esc(c.name)} (${c.home})</option>`).join('');
  const stOpt=v=>'<option value="">None</option>'+DATA.states.filter(x=>!x.code.includes('-')).map(x=>`<option ${x.code===v?'selected':''}>${x.code}</option>`).join('');
  const sl=(id,lab,min,max,step,val,show)=>`<div class="sl"><label for="${id}"><span>${lab}</span><span class="num" id="${id}-v">${show}</span></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></div>`;
  const tgS=x=>x>0?'R +'+x:x<0?'D +'+(-x):'Even';
  $('nt-scen').innerHTML=`<details id="ns-box" ${NT.scenOpen?'open':''}><summary class="ns-sumrow"><b>Your scenario</b> <span class="cap" id="ns-sumline">${esc(scenShort())}</span></summary>
   <div class="slidergrid" style="margin-top:8px">
    <label class="sl"><span style="font-weight:600">Democrat</span><select id="ns-d">${opt(Dc,mu.d,'Generic Democrat')}</select></label>
    <label class="sl"><span style="font-weight:600">Republican</span><select id="ns-r">${opt(Rc,mu.r,'Generic Republican')}</select></label>
    <label class="sl"><span>Democratic running mate's state</span><select id="ns-dvp">${stOpt(mu.dvp)}</select></label>
    <label class="sl"><span>Republican running mate's state</span><select id="ns-rvp">${stOpt(mu.rvp)}</select></label></div>
   <div class="slidergrid" style="margin-top:8px">
    ${sl('ns-nat','National shift (environment)',-12,12,0.5,scen.nat,fmtM(scen.nat))}
    ${sl('ns-tg','Turnout gap (R minus D share of 2024 vote kept)',-15,15,1,scen.tg,tgS(scen.tg))}
    ${sl('ns-na',`Trump net approval (today ${DATA.levers.netapp>0?'+':''}${DATA.levers.netapp})`,-45,10,1,Math.round(scen.na),(scen.na>0?'+':'')+scen.na)}</div>
   <details class="nshift" style="margin-top:10px" ${nsAny()?'open':''}><summary><b>Shift the vote</b> <span class="cap">· by region, education, race and ethnicity, age, and where people live</span></summary>
    <p class="note" style="margin-top:6px">Each slider moves that group's margin (+ is toward Republicans), county by county.</p>
    <div class="nsgroup"><h5>Region</h5><div class="slidergrid">${REGS.map(r=>sl('ns-r-'+r.replace(/\W/g,''),r,-15,15,0.5,NS.reg[r],fmtM(NS.reg[r]))).join('')}</div></div>
    ${NSG.map(([h,L])=>`<div class="nsgroup"><h5>${h}</h5><div class="slidergrid">${L.map(([k,l])=>sl('ns-x-'+k,l,-25,25,1,NS.g[k],fmtM(NS.g[k]))).join('')}</div></div>`).join('')}
    <button class="btn" id="ns-clear" style="margin-top:8px">Clear these shifts</button></details>
   <div class="toolbar" style="margin-top:10px;align-items:center">
    <label class="sl" style="flex-direction:row;gap:8px;align-items:center"><span>Needle starts from</span><select id="ns-start"><option value="model" ${NT.start==='model'?'selected':''}>today's model (watch it discover your race)</option><option value="scenario" ${NT.start==='scenario'?'selected':''}>your scenario (it knows what you set)</option></select></label>
    <label style="display:flex;gap:6px;align-items:center;font-size:13px"><input type="checkbox" id="ns-sur" ${NT.surprise?'checked':''}> Add a surprise (one of the engine's simulated polling misses)</label>
    <label style="display:flex;gap:6px;align-items:center;font-size:13px" title="Home region, group pull and turnout for the nominees you pick (see the cards below)"><input type="checkbox" id="ns-prof" ${NT.prof?'checked':''}> Use candidate profiles</label>
    <button class="btn" id="ns-reset">Reset to the model</button></div>
   <p class="note" id="nt-sum" style="color:var(--fg)"></p>
   <div id="ns-pcards">${profCards()}</div>
   <p class="note">Nominees, national shift, turnout and approval are shared with the President page.</p></details>`;
  const reload=()=>{NT.seed=NT.seed||1;nightLoad()};
  $('ns-box').ontoggle=e=>{NT.scenOpen=e.target.open};
  [['ns-d','d'],['ns-r','r'],['ns-dvp','dvp'],['ns-rvp','rvp']].forEach(([id,k])=>$(id).onchange=e=>{mu[k]=e.target.value;if(id==='ns-d'||id==='ns-r')$('ns-pcards').innerHTML=profCards();reload()});
  const bindSl=(id,set,show)=>{const el=$(id);el.oninput=e=>{set(+e.target.value);$(id+'-v').textContent=show()};el.onchange=reload};
  bindSl('ns-nat',v=>scen.nat=v,()=>fmtM(scen.nat));bindSl('ns-tg',v=>scen.tg=v,()=>tgS(scen.tg));bindSl('ns-na',v=>scen.na=v,()=>(scen.na>0?'+':'')+scen.na);
  REGS.forEach(r=>bindSl('ns-r-'+r.replace(/\W/g,''),v=>NS.reg[r]=v,()=>fmtM(NS.reg[r])));
  NSK.forEach(k=>bindSl('ns-x-'+k,v=>NS.g[k]=v,()=>fmtM(NS.g[k])));
  $('ns-clear').onclick=()=>{REGS.forEach(r=>NS.reg[r]=0);NSK.forEach(k=>NS.g[k]=0);nightScenUI();reload()};
  $('ns-start').onchange=e=>{NT.start=e.target.value;reload()};$('ns-sur').onchange=e=>{NT.surprise=e.target.checked;reload()};
  $('ns-prof').onchange=e=>{NT.prof=e.target.checked;nightScenUI();reload()};
  $('ns-reset').onclick=()=>{mu.d=mu.r='Generic';mu.dvp=mu.rvp='';scen.nat=0;scen.tg=0;scen.na=DATA.levers.netapp;GRPS.forEach(([k])=>scen.grp[k]=0);Object.keys(scen.reg).forEach(k=>scen.reg[k]=0);scen.mode='uniform';REGS.forEach(r=>NS.reg[r]=0);NSK.forEach(k=>NS.g[k]=0);nightScenUI();reload()};
}
function vNight(){
  return `<section style="padding-top:26px"><div class="sechead"><h2>Election Night</h2><div class="sub">Play out a night, minute by minute, and watch the needle learn</div></div>
  <div class="card pad" id="nt-ctl">
   <div class="toolbar" style="align-items:center;margin-bottom:6px">
    <div class="tabs" role="group" aria-label="Which night">${[['2028','A simulated 2028 night'],['custom','Your scenario'],['2027','Nov 2027 preview'],['2024','Replay 2024'],['2020','Replay 2020']].map(([k,l])=>`<button data-k="${k}" class="${NT.kind===k?'on':''}">${l}</button>`).join('')}</div>
    <button class="btn" id="nt-new" title="Draw another of the engine's simulated elections">New night</button>
    <span style="flex:1"></span>
    <button class="btn primary" id="nt-play">Play</button>
    <select id="nt-speed" aria-label="Speed"><option value="600">Slow</option><option value="250" selected>Normal</option><option value="80">Fast</option></select>
    <button class="btn" id="nt-end">Count every vote</button>
   </div>
   <div style="display:flex;gap:12px;align-items:center"><span class="num" id="nt-clock" style="font-weight:700;min-width:96px;color:var(--ink)">6:00 PM ET</span><input type="range" id="nt-slider" min="0" max="168" value="0" style="flex:1" aria-label="Time of night"></div>
   <div class="cap" id="nt-label" style="font-size:12px;color:var(--muted);margin-top:4px"></div><div id="nt-story" class="ntstory" aria-live="polite" hidden></div>
   <div id="nt-scen" hidden style="margin-top:12px;padding-top:12px;border-top:1px solid var(--line)"></div>
  </div>
  <div class="row2 maprow" style="margin-top:14px">
   <div><div class="mapsw"><div class="ntmini"><button type="button" class="btn primary" id="nt-play2">Play</button><span class="num" id="nt-clock2"></span></div><div class="seg" id="nt-contest" role="group" aria-label="Which contest">${[['pres','President'],['sen','Senate'],['house','House']].map(([k,l])=>`<button type="button" data-c="${k}" class="${NT.contest===k?'on':''}">${l}</button>`).join('')}</div><div class="seg" id="nt-view" role="group" aria-label="Map view"><button type="button" data-v="states">States</button><button type="button" data-v="counties">Counties</button></div><div class="seg" id="nt-mode" role="group" aria-label="What the map shows"><button type="button" data-m="margin">Margins</button><button type="button" data-m="shift" title="Arrows: how far each place moved since the last election">Shift</button></div></div><div id="nt-map"></div><div id="nt-slegend" class="shleg" hidden aria-live="polite"></div><div id="nt-seatleg" class="legend" hidden style="margin-top:4px"></div><div id="nt-clegend" class="legend" hidden style="margin-top:4px"><span><i style="background:linear-gradient(90deg,#1A4480,#ECEFF3,#AC2A1F)"></i>Each county's count so far; paler = less of it counted, grey = nothing yet. Click to go back to states.</span></div><div id="nt-legend" class="legend" style="margin-top:4px"><span><i style="background:#2C6FBB"></i>Called D</span><span><i style="background:#C0392B"></i>Called R</span><span><i style="background:linear-gradient(90deg,#7FA8DC,#ECEFF3,#E07A72)"></i>Counting: shaded by projected margin, label = share counted</span></div><div id="nt-flips" class="fliptxt" aria-live="polite"></div></div>
   <div><div class="nightband" id="nt-needle"></div><div class="stats" id="nt-stats" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr);margin-top:10px"></div></div>
  </div>
  <div class="twocol" style="margin-top:14px">
   <div><h3 class="block" style="margin-top:0" id="nt-tabtitle">Battlegrounds</h3><div class="scrollx card"><table><thead id="nt-thead"></thead><tbody id="nt-table"></tbody></table></div></div>
   <div><h3 class="block" style="margin-top:0">The desk</h3><div class="card pad" id="nt-feed" style="max-height:360px;overflow:auto"></div></div>
  </div>
  <p class="note" id="nt-truth" style="font-size:13.5px;color:var(--fg)"></p>
  <details style="margin-top:10px"><summary><b>How the needle works, and what's simulated</b></summary>
   <div class="prose" style="font-size:13.5px">
   <p><b>What's real.</b> In the 2020 and 2024 replays, every county's final result is the real one. In a 2028 night, the final map is one of the engine's simulated elections, and each county moves with its state plus a little county-level noise. In your scenario, the final map is the model moved by what you set (nominees and home states, national shift, turnout, approval, group swings), optionally with one of the engine's simulated polling misses on top. Choose whether the needle starts from today's model, so you can watch it discover your race, or from your scenario.</p>
   <p><b>What's simulated.</b> We don't have minute-by-minute returns, so the order and timing of the count are made up from three things about each state: when its polls close, how fast it counts, and its count-order pattern (which votes report first). Pennsylvania, Michigan and Wisconsin count mail late, so early returns run red and drift blue; North Carolina and Ohio count early votes first, so it goes the other way. Every night draws its own version of those patterns. Closing times and patterns are from memory and the 2026 notes, so check them before 2028.</p>
   <p><b>How the needle learns.</b> It starts at the forecast. As each county reports, it compares the count with that county's result last time, after taking out how far that county's count usually drifts. That gives a swing, and the swing projects the state's final margin. Once a few states have counted a fifth of their vote, their swing moves the forecast for the states still waiting (75% of the average miss, shrinking the uncertainty as more states report). States are called after their last polls close, once they're beyond doubt.</p>
   <p><b>Senate and House.</b> On a simulated 2028 night or your scenario, switch the contest to follow the Senate or the House on the same night. Each race keeps its own distance from its state's presidential margin: ticket-splitting in a Senate race, the district's lean in a House seat. Its projection rides on the presidential count and learns that distance as the state counts. Minnesota's Senate special is held in November 2027, so it is already decided when the night begins. The replays cover the presidency only: we don't have a forecast made before 2020 or 2024 for every race to start the needle from.</p>
   <p><b>Shift maps.</b> Switch the map from Margins to Shift to see which way each place moved, the way the New York Times draws it: an arrow tilted left for a move toward Democrats, right for a move toward Republicans, longer for a bigger move (a 10-point move is shown in the key). On the President map the comparison is with the previous presidential election (2024 on a 2028 night, 2020 for the 2024 replay, 2016 for the 2020 replay), by state or, with Counties on, by county. On the Senate map it is the last race for each seat: 2022 for most, the 2026 specials in Ohio and Florida, and 2024 for the Tennessee and Minnesota seats. Alaska has no arrow because its 2022 race was Republican against Republican. The House map's Seats view shows every district coloured by who wins it, solid once called. On the House shift map it is the 2026 result in each district, on the same lines, drawn seat by seat; seats that were uncontested in 2026 have no arrow. States show the projected final margin while they count. Counties appear once half their vote is in, so early mirages mostly stay off the map. Faint arrows are early; solid ones are called or nearly done.</p>
   <p><b>The November 2027 preview.</b> Kentucky and Mississippi elect governors and Minnesota fills its Senate seat on November 2, 2027: the model's first real tests. The preview plays those races on 2024's counties from the model's current forecasts. On the night itself the plan is to load the real county results as they come in, so this page becomes a live test of the needle a year before 2028.</p>
   <p><b>Replays aren't a test.</b> The replay forecasts are built the way the engine backtest builds them, and the needle's settings were not tuned on these nights, but the count schedule is invented, so a replay shows how the needle reasons, not how fast the real 2024 night resolved.</p></div></details>
  </section>`}
function bindNight(){
  nightScenUI();$('nt-new').disabled=!(NT.kind==='2028'||NT.kind==='custom'||NT.kind==='2027');
  document.querySelectorAll('#nt-ctl .tabs button').forEach(b=>b.onclick=()=>{NT.kind=b.dataset.k;document.querySelectorAll('#nt-ctl .tabs button').forEach(x=>x.classList.toggle('on',x===b));$('nt-new').disabled=!(NT.kind==='2028'||NT.kind==='custom'||NT.kind==='2027');NT.ctab();nightLoad()});
  $('nt-new').onclick=()=>{NT.seed=1+Math.floor(Math.random()*100000);nightLoad()};
  const ctab=()=>{const ok=NT.kind==='2028'||NT.kind==='custom';$('nt-contest').hidden=NT.kind==='2027';if(!ok)NT.contest='pres';document.querySelectorAll('#nt-contest button').forEach(b=>{b.classList.toggle('on',b.dataset.c===NT.contest);b.disabled=!ok&&b.dataset.c!=='pres';b.title=!ok&&b.dataset.c!=='pres'?'Replays cover the presidency only':''});$('nt-tabtitle').textContent=NT.contest==='sen'?'Senate battlegrounds':NT.contest==='house'?'Closest House seats':'Battlegrounds'};
  document.querySelectorAll('#nt-contest button').forEach(b=>b.onclick=()=>{if(b.disabled)return;NT.contest=b.dataset.c;ctab();nightRender()});
  NT.ctab=ctab;
  $('nt-play').onclick=nightPlay;$('nt-play2').onclick=nightPlay;$('nt-speed').onchange=e=>{NT.speed=+e.target.value;if(NT.timer){nightStop();nightPlay()}};
  $('nt-end').onclick=()=>{nightStop();scenFold();NT.i=NT.n.steps.length-1;nightRender()};
  $('nt-slider').oninput=e=>{nightStop();NT.i=+e.target.value;nightRender()};
  ctab();nightLoad();
}

/* ---------- County maps: shapes from the Census Bureau via us-atlas (Albers USA, simplified) ---------- */
let CGEO=null;/* Site 41 split: CGEO loaded from data/ */
const CDEMO_KEYS=['wcol','wnc','black','hisp','asian','u30','o65','urban','suburb','rural'];
// Alaska reports by state House district and Connecticut by planning region, neither of which matches the county shapes,
// and DC by ward: those three are drawn at their statewide result.
const C_WHOLE={AK:'reports by state House district, not borough',CT:'reports by planning region, not the old counties',DC:'reports by ward'};
let _CI=null;
function cIndex(){if(_CI)return _CI;_CI={byState:{},res:{}};
  CGEO.c.forEach((x,i)=>{(_CI.byState[x[0]]=_CI.byState[x[0]]||[]).push(i)});
  // results by state and county name: [votes24, m24, votes20, m20, demo]
  for(const st in NIGHT.c2024){const m={};NIGHT.c2024[st].forEach(r=>m[r[0]]=r);_CI.res[st]=m}
  return _CI}
function stTotals(st){const rows=NIGHT.c2024[st]||[];let T=0,M=0,T0=0,M0=0;rows.forEach(r=>{T+=r[1];M+=r[1]*r[2];T0+=r[3];M0+=r[3]*r[4]});return {T,m24:T?M/T:null,T20:T0,m20:T0?M0/T0:null}}
// one county's numbers, or the statewide numbers where the shapes and the results don't line up
function cRow(i){const [st,nm]=CGEO.c[i],I=cIndex();
  if(C_WHOLE[st]){const t=stTotals(st);return {st,nm,whole:true,T:t.T,m24:t.m24,T20:t.T20,m20:t.m20,demo:null}}
  const r=I.res[st]?.[nm];if(!r)return {st,nm,none:true};
  return {st,nm,T:r[1],m24:r[2],T20:r[3],m20:r[4],demo:r[5]}}
// 2028 projection: each county keeps its 2024 margin relative to its state, and the state moves to the model's margin
function cProj(x){const s=byCode[x.st];if(!s||x.m24==null)return null;const t=stTotals(x.st);return Math.max(-99,Math.min(99,x.m24+(s.margin-(t.m24??s.m24))))}
const CMODES=[['m24','2024 result'],['swing','Swing, 2020 to 2024'],['proj','2028 model']];
function cValue(x,mode){if(x.none||x.m24==null)return null;return mode==='m24'?x.m24:mode==='swing'?(x.m20==null?null:x.m24-x.m20):cProj(x)}
function cFill(v,mode){return v==null?'var(--chip)':mode==='swing'?marginColor(v,12):marginColor(v,50)}
function countySVG(st,fillFn,aria){const I=cIndex(),all=st==='US',idx=all?CGEO.c.map((_,i)=>i):(I.byState[st]||[]);if(!idx.length)return '';
  let vb='0 0 975 610';
  if(!all){const b=CGEO.bb[st],w=b[2]-b[0],h=b[3]-b[1],p=Math.max(w,h)*0.03;vb=`${(b[0]-p).toFixed(1)} ${(b[1]-p).toFixed(1)} ${(w+2*p).toFixed(1)} ${(h+2*p).toFixed(1)}`}
  let o=`<svg viewBox="${vb}" role="img" aria-label="${esc(aria)}" class="cmap${all?' cmap-us':''}"><g class="cty">`;
  idx.forEach(i=>{o+=`<path d="${CGEO.c[i][2]}" data-k="${i}" fill="${fillFn(i)}"/>`});
  o+='</g>';
  if(all)o+=`<g class="cst" pointer-events="none">${Object.values(GEO).map(g=>`<path d="${g.d}"/>`).join('')}</g>`;
  else if(GEO[st])o+=`<path class="cout" d="${GEO[st].d}" pointer-events="none"/>`;
  return o+'</svg>'}
function recolorCounties(el,fillFn){el.querySelectorAll('path[data-k]').forEach(p=>p.setAttribute('fill',fillFn(+p.dataset.k)))}
function bindCounties(el,tipFn,clickFn){const svg=el.querySelector('svg');if(!svg)return;
  svg.addEventListener('mousemove',e=>{const p=e.target.closest('path[data-k]');if(!p){hideTip();return}showTip(e,tipFn(+p.dataset.k))});
  svg.addEventListener('mouseleave',hideTip);
  if(clickFn)svg.addEventListener('click',e=>{const p=e.target.closest('path[data-k]');if(p){hideTip();clickFn(+p.dataset.k)}})}
function cTip(i){const x=cRow(i);const nm=x.whole?stName(x.st):`${esc(x.nm)}${/city$|City$/.test(x.nm)?'':(x.st==='LA'?' Parish':'')}, ${x.st}`;
  if(x.none)return `<b>${nm}</b><br>No results on file`;
  const sw=x.m20==null?null:x.m24-x.m20,p=cProj(x);
  return `<b>${nm}</b>${x.whole?`<br><span class="cap">${C_WHOLE[x.st]}: statewide figures</span>`:''}<br>2024: ${fmtM(x.m24)} · ${Math.round(x.T).toLocaleString()} votes<br>2020: ${fmtM(x.m20)}${sw!=null?` · swing ${sw>0?'R':'D'} ${Math.abs(sw).toFixed(1)}`:''}<br>2028 model: <b>${fmtM(p)}</b>`}
function cLegend(mode){const stops=mode==='swing'?[-12,-6,0,6,12]:[-50,-25,0,25,50];
  return `<div class="clegend" aria-hidden="true"><span>${mode==='swing'?'Toward D':'D'}</span>${stops.map(v=>`<i style="background:${cFill(v,mode)}"></i>`).join('')}<span>${mode==='swing'?'Toward R':'R'}</span><em>${mode==='swing'?'12+ pts':'50+ pts'} at the ends</em></div>`}
// a county map card with its mode buttons; id must be unique on the page
function vCountyMap(id,st,title,note){const st0=st==='US'?'the country':stName(st);
  return `<div class="card pad cmapcard"><div class="cmaphd"><h4>${title}</h4><div class="seg" role="group" aria-label="What the map shows">${CMODES.map(([k,l],j)=>`<button type="button" data-cm="${k}" class="${j===2?'on':''}" aria-pressed="${j===2}">${l}</button>`).join('')}</div></div>
   <div id="${id}">${countySVG(st,i=>cFill(cValue(cRow(i),'proj'),'proj'),'County map of '+st0)}</div><div id="${id}-lg">${cLegend('proj')}</div>
   ${note?`<p class="note nofold">${note}</p>`:''}</div>`}
function bindCountyMap(id,st){const el=$(id);if(!el)return;let mode='proj';const card=el.closest('.cmapcard');
  bindCounties(el,cTip,st==='US'?(i=>{location.hash=slug(CGEO.c[i][0])}):null);
  card.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>{mode=b.dataset.cm;card.querySelectorAll('[data-cm]').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});
    recolorCounties(el,i=>cFill(cValue(cRow(i),mode),mode));$(id+'-lg').innerHTML=cLegend(mode)})}

/* ---------- State deep dive: counties, who lives here, polls, registration, and what the state means for the whole map ---------- */
function stDemo(st){const rows=NIGHT.c2024[st];if(!rows)return null;const o=Object.fromEntries(CDEMO_KEYS.map(k=>[k,0]));let T=0;
  rows.forEach(r=>{if(!r[5])return;T+=r[1];CDEMO_KEYS.forEach((k,j)=>o[k]+=r[1]*(r[5][j]||0))});if(!T)return null;CDEMO_KEYS.forEach(k=>o[k]/=T);return o}
let _NATD=null;function natDemo(){if(_NATD)return _NATD;const o=Object.fromEntries(CDEMO_KEYS.map(k=>[k,0]));let T=0;
  for(const st in NIGHT.c2024)NIGHT.c2024[st].forEach(r=>{if(!r[5])return;T+=r[1];CDEMO_KEYS.forEach((k,j)=>o[k]+=r[1]*(r[5][j]||0))});CDEMO_KEYS.forEach(k=>o[k]/=T);return _NATD=o}
function vStateDeep(code){const base=code.split('-')[0];if(code.includes('-'))return '';const s=byCode[base];if(!s)return '';
  const rows=(NIGHT.c2024[base]||[]).map(r=>({nm:r[0],T:r[1],m24:r[2],m20:r[4]})),tot=stTotals(base);
  const big=[...rows].sort((a,b)=>b.T-a.T).slice(0,12);
  const swing=rows.filter(r=>r.m20!=null&&r.T>5000).map(r=>({...r,sw:r.m24-r.m20})).sort((a,b)=>a.sw-b.sw);
  const dem=stDemo(base),nat=natDemo();
  const DG=[['Education',[['wnc','White, no college degree'],['wcol','White, college degree']]],['Race and ethnicity',[['black','Black'],['hisp','Hispanic'],['asian','Asian American']]],['Age',[['u30','Under 30'],['o65','65 and older']]],['Where people live',[['urban','Urban'],['suburb','Suburban'],['rural','Rural']]]];
  const bar=(v,n)=>{const mx=Math.max(60,v,n);return `<div class="dbar"><i style="width:${(v/mx*100).toFixed(1)}%"></i><b style="left:${(n/mx*100).toFixed(1)}%" title="Nation: ${n.toFixed(0)}%"></b></div>`};
  const vp=ENG.math?.voterpower?.[base],cond=(ENG.conditional||[]).find(x=>x.code===base),es=(ENG.states||[]).find(x=>x.code===base);
  const polls=(DATA.polls||[]).filter(p=>p.geo===base);
  const reg=DATA.registration?.states?.[base];const rl=reg?reg[reg.length-1]:null;
  const share=x=>tot.T?(x/tot.T*100):0;
  const wholeNote=C_WHOLE[base]?` ${stName(base)} ${C_WHOLE[base]}, so its counties are shaded at the statewide figure.`:'';
  return `<h3 class="block" id="counties">County by county</h3>
   ${vCountyMap('st-cmap',base,`${esc(s.name)}'s ${rows.length} ${base==='LA'?'parishes':base==='AK'?'districts':'counties'}`,`The 2028 view keeps each county's 2024 margin relative to the state and moves the whole state to the model's ${fmtM(s.margin)} (it was ${fmtM(tot.m24)} in 2024). That is a uniform swing inside the state: real elections move some counties more than others, which is what the swing view shows happened between 2020 and 2024.${wholeNote}`)}
   ${C_WHOLE[base]?'':`<div class="twocol" style="margin-top:12px">
    <div><h4 class="h4b">Where the votes are</h4><div class="card scrollx"><table><thead><tr><th>County</th><th class="r">Share of vote</th><th class="r">2020</th><th class="r">2024</th><th class="r">2028 model</th></tr></thead><tbody>
     ${big.map(r=>{const p=cProj({st:base,m24:r.m24});return `<tr><td><b>${esc(r.nm)}</b></td><td class="r num">${share(r.T).toFixed(1)}%</td><td class="r num ${mcls(r.m20)}">${fmtM(r.m20)}</td><td class="r num ${mcls(r.m24)}">${fmtM(r.m24)}</td><td class="r num ${mcls(p)}"><b>${fmtM(p)}</b></td></tr>`}).join('')}</tbody></table></div>
     <p class="note nofold">The ${big.length} biggest counties cast ${share(big.reduce((a,r)=>a+r.T,0)).toFixed(0)}% of ${esc(s.name)}'s 2024 vote.</p></div>
    <div><h4 class="h4b">Biggest swings, 2020 to 2024</h4><div class="card scrollx"><table><thead><tr><th>County</th><th class="r">Swing</th><th class="r">Votes</th></tr></thead><tbody>
     ${[...swing.slice(0,5),...swing.slice(-5).reverse()].filter((r,j,a)=>a.findIndex(z=>z.nm===r.nm)===j).map(r=>`<tr><td><b>${esc(r.nm)}</b></td><td class="r num ${mcls(r.sw)}">${r.sw>0?'R':'D'} +${Math.abs(r.sw).toFixed(1)}</td><td class="r num">${Math.round(r.T).toLocaleString()}</td></tr>`).join('')}</tbody></table></div>
     <p class="note nofold">Counties with more than 5,000 votes. The state as a whole swung ${tot.m20!=null?((tot.m24-tot.m20)>0?'R':'D')+' +'+Math.abs(tot.m24-tot.m20).toFixed(1):'—'}.</p></div></div>`}
   ${dem?`<h3 class="block">Who votes here</h3><div class="card pad"><div class="demogrid">${DG.map(([g,ks])=>`<div><h4 class="h4b">${g}</h4>${ks.map(([k,l])=>`<div class="drow"><span>${l}</span><span class="num">${dem[k].toFixed(0)}%</span>${bar(dem[k],nat[k])}</div>`).join('')}</div>`).join('')}</div>
    <p class="note nofold">Shares of adults, weighted by where 2024's votes were cast. The tick on each bar is the national figure. Sources: Census ACS county estimates via the MIT Election Lab and county-level compilations.</p></div>`:''}
   <h3 class="block">What ${esc(s.name)} means for the whole map</h3>
   <div class="stats">${[
     es?['Chance the Republican carries it',pct(es.pR),`engine, 40,000 runs · spreadsheet ${pct(es.pR_sheet)}`]:null,
     es?['Chance it decides the election',es.tip>=0.0005?pct(es.tip):'under 0.1%','how often this state casts the deciding vote in the simulations']:null,
     cond?['If Democrats win it',pct(cond.pD_if_D),`their odds nationally (${pct(1-(ENG.top?.pR_pres??0.5))} overall)`]:null,
     cond?['If Republicans win it',pct(cond.pD_if_R),'Democrats\' national odds']:null,
     vp&&vp.piv&&tot.T?['One vote here',(p=>p>0?'1 in '+(1/p>=1e9?((1/p)/1e9).toFixed(1)+' billion':(1/p)>=1e6?((1/p)/1e6).toFixed(1)+' million':Math.round(1/p).toLocaleString()):'effectively zero')(vp.piv*vp.f0*200/tot.T),'chance a single vote decides the presidency (<a href="#model-math">how</a>)']:null].filter(Boolean).map(([k,v,x])=>statBox(k,v,x)).join('')}</div>
   ${rl?`<h3 class="block">Party registration</h3><div class="card pad"><p style="margin:0">As of ${fmtDate(rl.date)}: ${rl.D!=null?`<b class="hD">${rl.D.toLocaleString()}</b> Democrats, <b class="hR">${rl.R.toLocaleString()}</b> Republicans`:''}${rl.other!=null?`, ${rl.other.toLocaleString()} neither`:''}${(rl.edge??(rl.R!=null&&rl.D!=null?rl.R-rl.D:null))!=null?`. Edge: <b>${(()=>{const e=rl.edge??(rl.R-rl.D);return (e>0?'R +':'D +')+Math.abs(e).toLocaleString()})()}</b>`:''}.</p><p class="cap" style="margin:6px 0 0">${esc(rl.source||'')}. <a href="#polls">All states on the Polls page</a></p></div>`:''}
   <h3 class="block">Polls here</h3><div class="card pad">${polls.length?`<p style="margin:0">${polls.length} general-election poll${polls.length===1?'':'s'} logged. <a href="#polls">See them on the Polls page</a></p>`:`<p style="margin:0">No 2028 polls of ${esc(s.name)} yet. Until they come, the estimate is the state's lean plus the national environment; state polls start to count once they arrive, at ${pct(DATA.levers?.wpoll??0)} weight for a full average.</p>`}</div>`}
/* ---------- pages (v0.13): one page per race type, plus Briefing, Behind the model and Changelog ---------- */
const PAGES=[['home','Home'],['president','President'],['primaries','Primaries'],['map','Make a Map'],['senate','Senate'],['house','House'],['governors','Governors'],['polls','Polls'],['election-night','Election Night'],['briefing','Briefing'],['model','Behind the Model'],['changelog','Change Log']];
const OLD={overview:'home',presidency:'president',engine:'model-engine',pundits:'model-scoreboard',math:'model-math',paths:'president',congress:'senate',watch:'model-watch',turnout:'model-turnout',evidence:'model-evidence','how-it-works':'model-how',record:'changelog',next:'model-next'};
const MTABS=[['how','How it works'],['math','The Math'],['scoreboard','Scoreboard'],['evidence','Evidence'],['engine','Engine'],['turnout','Turnout & coalitions'],['watch','Watch list'],['next',"What's next"]];
const ENG=DATA.engine||{top:{},senate:[],governors:[],house:{close:[]},hist:{}};
const engSen=Object.fromEntries((ENG.senate||[]).map(x=>[x.code,x.pR])), engGov=Object.fromEntries((ENG.governors||[]).map(x=>[x.code+x.year,x.pR])), engHouse=Object.fromEntries(((ENG.house||{}).close||[]).map(x=>[x.code,x.pR]));
const CQ=(DATA.candq||{}),RACES=DATA.races||[], raceOf=(office,code)=>RACES.find(r=>r.office===office&&r.contest===code);
const stName=c=>(byCode[c]?.name||c).replace(' (statewide)','');
const dlow=c=>String(c).toLowerCase();
const nextUpdate=()=>{const d=new Date((S.asof||'2026-12-01')+'T12:00:00');return new Date(d.getFullYear(),d.getMonth()+1,1).toLocaleDateString('en-US',{month:'short',day:'numeric'})};
const SH=DATA.sheetTop||{};
const echip=(txt,title)=>`<span class="echip" title="${esc(title||"The workbook's own 1,000 simulations, shown beside the engine's 40,000 (the headline). The spreadsheet's number moves a point or two every rebuild.")}">Spreadsheet ${txt}</span>`;
const fav=(pR,dLab='Democrats',rLab='Republicans')=>pR>=0.5?`<b class="mR">${rLab} ${pct(pR)}</b>`:`<b class="mD">${dLab} ${pct(1-pR)}</b>`;
const SEN=DATA.senate, GOV=DATA.governors;
const chartW=max=>Math.max(340,Math.min(max,Math.round((document.getElementById('view')?.clientWidth||max)-28))); // Site 37: charts drawn at the screen's width so their labels stay readable on phones
const P_SEN_D=ST['P(Democrats control the Senate)'], E_SEN_D=+ST['Expected Democratic Senate seats'], P_HOU_R=ST['P(Republican House majority)'], E_HOU_R=+ST['Expected Republican House seats'];

/* search: any state, Senate race, governor race or House seat */
let SRCH=null;
function srchIndex(){if(SRCH)return SRCH;SRCH=[];
  DATA.states.forEach(s=>SRCH.push([s.name.replace(' (statewide)',''),'state-'+dlow(s.code)]));
  SEN.forEach(s=>SRCH.push([`Senate: ${s.state}`,'senate-'+dlow(s.code)]));
  GOV.forEach(g=>SRCH.push([`Governor: ${g.state} (${g.year})`,'gov-'+dlow(g.code)]));
  DATA.house.forEach(h=>SRCH.push([`House: ${h[0]}`,'house-'+dlow(h[0])]));
  return SRCH}
const searchHTML=()=>`<div class="srch"><input id="srch" list="srchlist" type="search" placeholder="Find a state, seat or race" aria-label="Find a state, Senate race, governor race or House seat" autocomplete="off"><datalist id="srchlist"></datalist></div>`;
function bindSearch(){const el=$('srch');if(!el)return;const dl=$('srchlist');
  el.onfocus=()=>{if(!dl.children.length)dl.innerHTML=srchIndex().map(([l])=>`<option value="${esc(l)}">`).join('')};
  const go=()=>{const v=el.value.trim().toLowerCase();if(!v)return;const hit=srchIndex().find(([l])=>l.toLowerCase()===v)||(/^[a-z]{2}-\d+$|^[a-z]{2}-al$/.test(v)?['', 'house-'+v]:null)||(/^[a-z]{2}$/.test(v)&&byCode[v.toUpperCase()]?['','state-'+v]:null);if(hit){el.value='';el.blur();location.hash=hit[1]}};
  el.onchange=go;el.onkeydown=e=>{if(e.key==='Enter')go()}}

/* masthead */
function gaugeK(label,short,p,eng){return gauge(label,p).replace('<div class="t">'+label+'</div>',`<div class="t"><span class="lg">${label}</span><span class="sm">${short}</span></div>`).replace(/<\/div>$/,eng?`<div class="eng">${eng}</div></div>`:'</div>')}
const howRead=`<details class="howread"><summary>How to read this</summary><div>Margins are <b>Republican minus Democrat</b>: R+3 means the Republican leads by 3 points, D+3 the Democrat. Probabilities are the share of simulated elections a side wins. The headline odds come from the engine's 40,000 simulated elections, which hold steady to a quarter of a point; the small <b>Spreadsheet</b> tags show the workbook's own 1,000-run numbers beside them (since v0.13.5). Race margins and race odds come from the workbook. Every number is read from the workbook and the engine's run on it; the site is rebuilt with each new version.</div></details>`;
const brand=()=>`<a class="brand" href="#home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l2.95 6.4 7 .75-5.23 4.73 1.47 6.9L12 17.06 5.81 20.58l1.47-6.9L2.05 8.95l7-.75z" fill="currentColor"/></svg><span>Garrett's Election Desk</span></a>`;
const metaChips=()=>`<div class="mchips"><span>Model ${esc(DATA.version)}</span><span>Data as of ${fmtDate(S.asof)}</span><span>Next update ${nextUpdate()}</span></div>`;
function tipNote(){const T=DATA.tipping,G=(ENG.sheet||{}).tipping;if(!T||!G||T===G)return '';
  const sh=n=>{const s=DATA.states.find(x=>x.name===n),e=s&&(ENG.states||[]).find(x=>x.code===s.code);return e&&e.tip!=null?Math.round(e.tip*100)+'%':null};
  const a=sh(T),b=sh(G);
  return '<p class="note nofold tipnote"><b>Two ways to name the tipping state.</b> <i>The 270th electoral vote:</i> line the states up from most Democratic to most Republican on their average margins and count electoral votes; the 270th falls in <b>'+esc(G)+'</b>. <i>The state most often decisive:</i> in the 40,000 simulated elections, the state that casts the deciding vote most often is <b>'+esc(T)+'</b>'+(a?' ('+a+' of them'+(b?', against '+b+' for '+esc(G):'')+')':'')+', because states move together and the order reshuffles in every simulation. The headline tipping point is '+esc(T)+'.</p>'}
function ribbon(){const st=[...DATA.states].sort((a,b)=>a.margin-b.margin),n=st.length,tip=DATA.tipping;
  const blocks=st.map((s,i)=>{const nm=s.name.replace(' (statewide)',''),isTip=nm===tip,d=Math.min(i,n-1-i);
    return `<a href="#state-${dlow(s.code)}" class="rb${isTip?' tipst':''}${s.ev>=12?' lab':''}${s.ev>=20?' labm':''}" style="flex:${s.ev} 1 0;background:${ratColor(s.rating)};color:${ratInk(s.rating)};--d:${d*24}ms" data-tip="<b>${esc(nm)}</b> · ${s.ev} electoral vote${s.ev>1?'s':''}<br>Model ${fmtM(s.margin)} · ${esc(s.rating)}${isTip?'<br>The tipping point (most often decisive)':''}${nm===(ENG.sheet||{}).tipping&&nm!==tip?'<br>Holds the 270th electoral vote on the average map':''}" aria-label="${esc(nm)}: ${s.ev} electoral votes, ${esc(s.rating)}"><span>${s.code}</span></a>`}).join('');
  return `<div class="road"><div class="roadhead"><h2>The road to 270</h2><p>Every state and district sized by its electoral votes, from the safest Democratic on the left to the safest Republican on the right. ${esc(tip)}, outlined in yellow, is the tipping point: the state that most often casts the deciding vote in the simulations.${(()=>{const G=(ENG.sheet||{}).tipping;return G&&G!==tip?` The dashed <b>270</b> line is where the average map reaches 270 electoral votes: ${esc(G)}.`:''})()}</p></div>
  <div class="ribbon"><div class="rbar">${blocks}</div><div class="r270" style="left:${(270/538*100).toFixed(2)}%"><span>270</span></div></div>
  <div class="rends"><span>Safest Democratic</span><span>Safest Republican</span></div></div>`}
function bindRibbon(){document.querySelectorAll('[data-tip]').forEach(a=>{if(a.dataset.tb)return;a.dataset.tb=1;a.addEventListener('mousemove',e=>showTip(e,a.dataset.tip));a.addEventListener('mouseleave',hideTip);a.addEventListener('focus',()=>{const r=a.getBoundingClientRect();showTip({clientX:r.left,clientY:r.bottom},a.dataset.tip)});a.addEventListener('blur',hideTip)})}
let INTRO_DONE=false;
function intro(){const m=document.querySelector('header.mast');if(INTRO_DONE||!m)return;INTRO_DONE=true;m.classList.add('intro');setTimeout(()=>m.classList.remove('intro'),2600)}
function mastHome(){
  const T=DATA.trifecta,E=ENG.top||{};
  $('mast').innerHTML=`<div class="mtop">${brand()}${searchHTML()}</div>
  <div class="hero"><div class="herot"><h1>2028 Election Model</h1>
  <p class="dek">The presidency, 36 Senate races, all 435 House seats and 14 governorships, rebuilt from the lessons of 2026, backtested on six cycles and graded in public.</p>${metaChips()}</div>
  <div class="countdown"><b class="num">${S.days}</b><span>days until<br>Election Day,<br>Nov 7, 2028</span></div></div>
  <div class="metaline"><span>Environment <b class="num">${fmtM(S.env)}</b></span><span>Tipping point <b>${esc(DATA.tipping)}</b></span><span>Middle 80% of outcomes <b class="num">${esc(ST['Middle 80% of Republican electoral votes'])} R electoral votes</b></span>${howRead}</div>
  <div class="gauges">${gaugeK('Who wins the presidency','President',DATA.needles.pres,SH.pD_pres!=null?echip('D '+pct(SH.pD_pres)):'')}${gaugeK('Who controls the Senate','Senate',DATA.needles.senate,SH.pD_sen!=null?echip('D '+pct(SH.pD_sen)):'')}${gaugeK('Who controls the House','House',DATA.needles.house,SH.pR_house!=null?echip('R '+pct(SH.pR_house)):'')}</div>
  ${ribbon()}
  <div class="trihead">Who runs Washington in 2029</div>
  <div class="tristrip" aria-hidden="true"><div style="background:#2C6FBB;flex:${T.D}">${T.D>=0.12?pct(T.D):''}</div><div style="background:#5c6775;flex:${T.div}">${T.div>=0.12?pct(T.div):''}</div><div style="background:#C0392B;flex:${T.R}">${T.R>=0.12?pct(T.R):''}</div></div>
  <div class="trilegend"><span><i style="background:#2C6FBB"></i>Democratic trifecta ${pct(T.D)}</span><span><i style="background:#5c6775"></i>Divided government ${pct(T.div)}</span><span><i style="background:#C0392B"></i>Republican trifecta ${pct(T.R)}</span></div>`;
  intro()}
function mastPage(title,dek,g){
  $('mast').innerHTML=`<div class="mtop">${brand()}${searchHTML()}</div>
  <div class="phead"><div><h1>${title}</h1><p class="dek">${dek}</p>${metaChips()}</div>${g?`<div class="gauges one">${g}</div>`:''}</div>`;intro()}
function mastRace(back,backLabel,kicker,title,margin,rating,line){
  $('mast').innerHTML=`<div class="mtop"><div class="mleft">${brand()}<a class="back" href="#${back}">← ${backLabel}</a></div>${searchHTML()}</div>
   <div class="stateHead" style="margin-top:10px"><div><div class="kicker">${kicker}</div><h1>${title}</h1></div>
   <div style="text-align:right"><div class="bigm num" style="color:${margin>0?'#FF8F84':'#93BFF5'}">${fmtM(margin)}</div><div style="margin-top:6px">${rating?pill(rating):''} <span style="color:var(--band-muted);font-size:13px;margin-left:6px">${line}</span></div></div></div>`}

/* shared chart helpers */
function histBars(h,lo,hi,colFn,label,bin=1,n){const xs=[];for(let i=lo;i<=hi;i+=bin){let v=0;for(let j=i;j<i+bin;j++)v+=h[j]||0;xs.push([i,v])}
  const mx=Math.max(...xs.map(x=>x[1]),1),W=380,H=120,bw=W/xs.length,N=n||xs.reduce((a,x)=>a+x[1],0);
  let s=`<svg viewBox="0 0 ${W} ${H+20}" role="img" aria-label="${esc(label)}">`;
  xs.forEach(([i,v],j)=>{const hh=v/mx*H;s+=`<rect x="${j*bw+.5}" y="${H-hh}" width="${Math.max(bw-1,1)}" height="${hh}" fill="${colFn(i)}"><title>${bin>1?i+'–'+(i+bin-1):i}: ${(v/N*100).toFixed(1)}%</title></rect>`});
  const step=Math.ceil(xs.length/8);xs.forEach(([i],j)=>{if(j%step===0)s+=`<text x="${j*bw+bw/2}" y="${H+14}" text-anchor="middle" font-size="9.5" fill="var(--muted)">${i}</text>`});return s+'</svg>'}
function bindTilesTo(el,tipFn,hrefFn){el.querySelectorAll('.tile').forEach(t=>{const c=t.dataset.code,go=()=>{hideTip();const h=hrefFn(c);if(h)location.hash=h};
  t.addEventListener('mousemove',e=>showTip(e,tipFn(c)));t.addEventListener('mouseleave',hideTip);t.addEventListener('click',go);t.addEventListener('keydown',e=>{if(e.key==='Enter')go()})})}
/* chamber hemicycle: seats [{c:colour,o:opacity,t:tooltip,h:href}] in order, left (Democratic) to right (Republican) */
function hemicycle(seats,rows,dot,need,label){const N=seats.length,r0=.4,R=[];for(let i=0;i<rows;i++)R.push(r0+(1-r0)*i/(rows-1));
  const sum=R.reduce((a,b)=>a+b,0);let cnt=R.map(r=>Math.round(N*r/sum));cnt[rows-1]+=N-cnt.reduce((a,b)=>a+b,0);
  const pos=[];R.forEach((r,i)=>{const n=cnt[i];for(let k=0;k<n;k++){const ang=Math.PI*(1-(n===1?.5:k/(n-1)));pos.push({ang,r})}});
  pos.sort((a,b)=>b.ang-a.ang||a.r-b.r);
  const S=200,cx=212,cy=208;let s=`<svg viewBox="0 0 424 226" class="hemi" role="group" aria-label="${esc(label)}">`;
  s+=`<line x1="${cx}" y1="${cy-S-6}" x2="${cx}" y2="${cy-S*r0+12}" stroke="var(--star)" stroke-width="2" stroke-dasharray="4 4"/>`;
  pos.forEach((q,i)=>{const z=seats[i];if(!z)return;const x=cx+S*q.r*Math.cos(q.ang),y=cy-S*q.r*Math.sin(q.ang);
    const c=z.ring?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${dot-1.2}" style="fill:var(--surface);stroke:${z.c};stroke-width:2.4" data-tip="${z.t}"/>`:`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${dot}" fill="${z.c}" data-tip="${z.t}"/>`;
    s+=z.h?`<a href="#${z.h}" aria-label="${z.a||''}">${c}</a>`:c});
  s+=`<text x="${cx}" y="${cy-8}" text-anchor="middle" font-family="var(--display)" font-weight="900" font-size="40" fill="var(--ink)">${need}</text><text x="${cx}" y="${cy+12}" text-anchor="middle" font-size="12" fill="var(--muted)">for a majority</text>`;
  return s+'</svg>'}
function senHemi(){const notR=100-S.dnotup-SEN.length,rows=[...SEN].sort((a,b)=>a.margin-b.margin),seats=[];
  for(let i=0;i<S.dnotup;i++)seats.push({c:'#2C6FBB',ring:1,t:'Democratic seat not up in 2028'});
  rows.forEach(s=>seats.push({c:ratColor(s.rating),t:`<b>${esc(s.state)}</b><br>Model ${fmtM(s.margin)} · ${esc(s.rating)}`,h:'senate-'+dlow(s.code),a:`${esc(s.state)}: ${esc(s.rating)}`}));
  for(let i=0;i<notR;i++)seats.push({c:'#C0392B',ring:1,t:'Republican seat not up in 2028'});
  return `<div class="card pad chamber"><div class="chamberhd"><h4>The Senate in 2029, seat by seat</h4><p class="cap">Hollow seats are not up in 2028 (${S.dnotup} Democratic, ${notR} Republican). The ${SEN.length} races are coloured by rating, safest Democratic on the left; click one for its page.</p></div>${hemicycle(seats,5,8.6,51,'Senate seats by rating')}<div class="hlegend"><span><i style="background:var(--surface);box-shadow:inset 0 0 0 2px var(--muted)"></i>Not up</span>${['Safe D','Likely D','Lean D','Tilt D','Toss-up','Tilt R','Lean R','Likely R','Safe R'].map(r=>`<span><i style="background:${ratColor(r)}"></i>${r}</span>`).join('')}</div></div>`}
function houseHemi(){const seats=[...DATA.house].sort((a,b)=>a[5]-b[5]).map(h=>({c:ratColor(h[7]),t:`<b>${esc(h[0])}</b><br>Model ${fmtM(h[5])} · ${esc(h[7])}`}));
  return `<div class="card pad chamber"><div class="chamberhd"><h4>The House, seat by seat</h4><p class="cap">All 435 seats coloured by rating, from the safest Democratic seat on the left to the safest Republican on the right. Hover a seat for its margin.</p></div>${hemicycle(seats,11,4.3,218,'House seats by rating')}<div class="hlegend">${['Safe D','Likely D','Lean D','Tilt D','Toss-up','Tilt R','Lean R','Likely R','Safe R'].map(r=>`<span><i style="background:${ratColor(r)}"></i>${r}</span>`).join('')}</div></div>`}
const statBox=(k,v,s)=>`<div class="stat"><div class="k">${k}</div><div class="v num">${v}</div><div class="s">${s||''}</div></div>`;
const shortStatus=t=>{t=String(t||'');return t.length>46?t.slice(0,44).replace(/[ ,;:]+\S*$/,'')+'…':t};

/* ---------- Home ---------- */
function vHome(){
  const P=vMainParts(),B=DATA.briefs[0],E=ENG.top||{};
  const lede0=String(B.story||'').split('\n\n')[0].replace(/^[A-Z][A-Z .]+\.\s*/,'');
  const lede=(()=>{const ss=lede0.split(/(?<=[.!?])\s+(?=[A-Z\u201c"])/);let o='';for(const x of ss){if(o&&(o+' '+x).length>340)break;o=(o+' '+x).trim();if(o.length>160)break}return o.trim()+(o.trim().length<lede0.trim().length?' …':'')})();
  const gClose=[...GOV].sort((a,b)=>Math.abs(a.margin)-Math.abs(b.margin)).slice(0,3);
  const sClose=[...SEN].sort((a,b)=>Math.abs(a.margin)-Math.abs(b.margin)).slice(0,3);
  const card=(href,title,big,lines,eng,pR,extra)=>`<a class="rc card ${pR==null?'':pR>=.5?'favR':'favD'}" href="#${href}"><div class="rck">${title}</div><div class="rcv">${big}</div>${pR!=null?`<div class="rcbar" aria-hidden="true"><i class="d" style="width:${((1-pR)*100).toFixed(1)}%"></i><i class="r" style="width:${(pR*100).toFixed(1)}%"></i></div>`:''}${extra||''}${lines.map(l=>`<div class="rcl">${l}</div>`).join('')}${eng?`<div style="margin-top:8px">${eng}</div>`:''}<div class="rcgo">Open the ${title.toLowerCase()} page →</div></a>`;
  const gdots=`<div class="gdots" aria-hidden="true">${[...GOV].sort((a,b)=>a.margin-b.margin).map(g=>`<i style="background:${ratColor(g.rating)}" title="${esc(g.state)} ${g.year}"></i>`).join('')}</div>`;
  return `<section style="padding-top:26px"><div class="racecards">
   ${card('president','President',fav(DATA.needles.pres),[`Median ${Math.round(DATA.live.medEV)} Republican electoral votes`,`Tipping point: ${esc(DATA.tipping)}`],SH.pD_pres!=null?echip('D '+pct(SH.pD_pres)):'',DATA.needles.pres)}
   ${card('senate','Senate',fav(1-P_SEN_D),[`Expected ${E_SEN_D.toFixed(1)} Democratic seats; 51 for control`,`Closest: ${sClose.map(s=>`${s.code} ${fmtM(s.margin)}`).join(', ')}`],SH.pD_sen!=null?echip('D '+pct(SH.pD_sen)):'',1-P_SEN_D)}
   ${card('house','House',fav(P_HOU_R),[`Expected ${Math.round(E_HOU_R)} Republican seats; 218 for a majority`,`${DATA.house.filter(h=>Math.abs(h[5])<5).length} seats within 5 points`],SH.pR_house!=null?echip('R '+pct(SH.pR_house)):'',P_HOU_R)}
   ${card('governors','Governors',`<b>${GOV.length} races</b>`,[`${GOV.filter(g=>g.year==2027||g.year=='2027').length} in 2027, ${GOV.filter(g=>g.year==2028||g.year=='2028').length} in 2028`,`Closest: ${gClose.map(g=>`${g.code} ${fmtM(g.margin)}`).join(', ')}`],'',null,gdots)}
  </div>
  ${vBlendStrip()}${vMoved()}
  ${ENG.today?`<div class="todaybar card pad"><div class="tb-t"><b>If the election were held today</b><span>Election Day is ${S.days} days away, so the forecast carries extra national uncertainty for the time left (±${(+ENG.today.sigN_official).toFixed(1)} points, against ±${(+ENG.today.sigN).toFixed(1)} on the night itself). The engine's odds with the uncertainty cut to Election Day size:</span></div><div class="tb-v">${[['President','D',ENG.today.pD_pres,ENG.top.pD_pres],['Senate','D',ENG.today.pD_sen,ENG.top.pD_sen],['House','R',ENG.today.pR_house,ENG.top.pR_house]].map(([l,w,v,o])=>`<div><small>${l}</small><b class="${w==='D'?'mD':'mR'}">${w} ${pct(v)}</b><span>with time left: ${w} ${pct(o)}</span></div>`).join('')}</div></div>`:''}
  <a class="nightpromo" href="#election-night"><span class="np-t">Election Night</span><span class="np-d">Play a simulated 2028 night, build your own scenario, or replay 2020 and 2024 county by county.</span><span class="np-go">Start the night</span></a></section>
  <section id="latest"><div class="sechead"><h2>The Briefing</h2><div class="sub">${fmtDate(B.date)} · a new story with each monthly update</div></div>
   <h3 class="block" style="font-size:22px;max-width:70ch;margin-top:0">${esc(B.head)}</h3>
   <div class="brief"><p class="lede">${esc(lede)}</p></div>
   <p style="margin-top:6px"><a href="#briefing"><b>Read the full briefing and every earlier one →</b></a></p></section>
  ${P.overview}`}

/* ---------- President ---------- */
function vPresident(){const P=vMainParts();return P.presidency+vNominees()+vTiePaths()+`<section id="counties"><div class="sechead"><h2>Every county</h2><div class="sub">All 3,142 counties: how they voted, how they swung, and where the model has them in 2028</div></div>${vCountyMap('us-cmap','US','The country, county by county','The 2028 view moves each state to the model\'s margin and keeps every county\'s 2024 margin relative to its state. Click a county to open its state. Alaska, Connecticut and DC report in units that don\'t match county lines, so they\'re shaded at the statewide figure.')}</section>`+vBench()+`<section><a class="nightpromo" href="#primaries"><span class="np-t">The primaries</span><span class="np-d">Who wins each party's nomination: the delegate race, every contest on the calendar, and a page for every contender.</span><span class="np-go">Open the war room</span></a></section>`+`<p class="note" style="margin-top:18px">The engine's view of the presidency (tipping states, if-this-state-then odds, battleground splits) is under <a href="#model-engine">Behind the model → Engine</a>.</p>`}
function bindPresident(){bindMatchups();bindNominees();scenUI();scenOut();bindBench();bindCountyMap('us-cmap','US');const b=$('to-night');if(b)b.onclick=()=>{NT.kind='custom';NT.start='model'}}

/* ---------- Senate ---------- */
function vSenate(){
  const rows=[...SEN].sort((a,b)=>Math.abs(a.margin)-Math.abs(b.margin));
  const h=(ENG.hist||{}).sen_D||[];
  const n27=SEN.filter(s=>/2027/.test(s.state)).length;
  return `<section style="padding-top:26px">
  <div class="stats">${statBox('Democrats keep control',pct(P_SEN_D),SH.pD_sen!=null?echip(pct(SH.pD_sen)):'')}${statBox('Expected Democratic seats',E_SEN_D.toFixed(1),`51 for control, or 50 with the vice president`)}${statBox('Democratic seats not up',S.dnotup,`Republicans: ${100-S.dnotup-SEN.length} not up`)}${statBox('Shift Republicans need',sgn(DATA.breakeven.senate),'for 51 seats')}</div>
  ${senHemi()}
  <div class="row2 maprow" style="margin-top:14px">
   <div><div id="senmap"></div><div class="legend"><span><i style="background:var(--chip)"></i>No race</span><span>Shaded by model margin; click a state for its race</span></div></div>
   <div><div class="card pad chart"><h4>How many seats Democrats end with</h4><div class="cap">Share of the engine's 40,000 simulated elections</div>${histBars(h,42,64,i=>i>=51?'var(--blue)':i===50?'#7FA8DC':'var(--red)','Democratic Senate seats',1)}<div class="legend"><span><i style="background:var(--blue)"></i>Democratic control</span><span><i style="background:#7FA8DC"></i>50–50 (vice president decides)</span><span><i style="background:var(--red)"></i>Republican control</span></div></div>
    <div class="card pad chart" style="margin-top:12px"><h4>Races by rating</h4>${ratBars('senate')}</div></div>
  </div>
  <h3 class="block">All ${SEN.length} races, closest first</h3>
  <div class="scrollx card"><table><thead><tr><th>Race</th><th>Held</th><th class="hs">Incumbent</th><th class="hs">Status</th><th class="r">Model</th><th class="r">P(R)</th><th>Rating</th><th class="r hs">Engine P(R)</th></tr></thead><tbody>
  ${rows.map(s=>{const r=raceOf('Senate',s.code);return `<tr class="link" data-go="senate-${dlow(s.code)}"><td><b>${esc(s.state)}</b></td><td class="h${s.held}">${s.held}</td><td class="hs">${esc(r?.inc||'')}</td><td class="hs" style="font-size:12px;color:var(--muted)">${esc(shortStatus(r?.status))}</td><td class="r num ${mcls(s.margin)}"><b>${fmtM(s.margin)}</b></td><td class="r num">${pct(s.pR)}</td><td>${pill(s.rating)}</td><td class="r num hs" style="color:var(--muted)">${pct(engSen[s.code])}</td></tr>`}).join('')}</tbody></table></div>
  <p class="note">Tennessee's special (Nov 7, 2028) fills the rest of Marsha Blackburn's term; Minnesota's (Nov 2, 2027) fills Amy Klobuchar's. Both won governorships in 2026. Minnesota votes a year early, on the same national environment as the 2027 governor races. Outside raters (Cook, Sabato, Inside Elections) have not published 2028 Senate ratings yet.</p>
  </section>`}
function bindSenate(){const el=$('senmap'),by=Object.fromEntries(SEN.map(s=>[s.code,s]));
  el.innerHTML=tileSVG(c=>{const s=by[c];if(!byCode[c]||c.includes('-'))return null;if(!s)return ['var(--chip)','var(--muted)',''];return [marginColor(s.margin),tileInk(s.margin),fmtM(s.margin)]},null,'Senate races by model margin');
  bindTilesTo(el,c=>{const s=by[c],r=raceOf('Senate',c);return s?`<b>${esc(s.state)}</b>${r?` · ${esc(r.inc)} (${r.party})`:''}<br>Model ${fmtM(s.margin)} · R ${pct(s.pR)} · ${esc(s.rating)}`:`<b>${esc(stName(c))}</b><br>No Senate race in 2028`},c=>by[c]?'senate-'+dlow(c):null)}
function vSenateRace(code){
  const s=SEN.find(x=>x.code===code);if(!s)return null;const st=byCode[code],r=raceOf('Senate',code);
  const lo=s.margin-1.2816*s.sd,hi=s.margin+1.2816*s.sd,other=s.margin-(s.lean+S.env+(s.incadj||0));
  const list=[...SEN].sort((a,b)=>a.state.localeCompare(b.state)),i=list.findIndex(x=>x.code===code),prev=list[(i+list.length-1)%list.length],next=list[(i+1)%list.length];
  const gov=GOV.find(g=>g.code===code);
  mastRace('senate','All Senate races',`Senate · ${/2027/.test(s.state)?'special, Nov 2, 2027':/special/.test(s.state)?'special, Nov 7, 2028':'2028'} · held by ${s.held==='R'?'Republicans':'Democrats'}`,esc(st?.name.replace(' (statewide)','')||s.state),s.margin,s.rating,`Republican ${pct(s.pR)} · Democrat ${pct(1-s.pR)}`);
  return `<section style="padding-top:26px">
   <div class="stats">${statBox('Model margin',fmtM(s.margin),s.poll!=null&&s.poll!==''?'with race polls':'no race polls yet')}${statBox('80% range',`${fmtM(lo)} to ${fmtM(hi)}`,`error ±${(+s.sd).toFixed(1)} pts (1 sd)`)}${statBox('Shift to flip it',sgn(-s.margin),s.margin>0?'toward Democrats':'toward Republicans')}${statBox('Engine',pct(engSen[code]),'P(Republican), 40,000 runs')}</div>
   <div class="twocol" style="margin-top:14px">
    <div class="card pad"><h4 style="margin:0 0 8px;font-size:13px;color:var(--ink)">The race</h4>${raceCard(r)}</div>
    <div class="card pad"><h4 style="margin:0 0 6px;font-size:13px;color:var(--ink)">How the estimate is built</h4><table><tbody>
     <tr><td>State lean (how ${esc(stName(code))} votes relative to the nation)</td><td class="r num"><b>${fmtM(s.lean)}</b></td></tr>
     <tr><td>National environment</td><td class="r num">${sgn(S.env)}</td></tr>
     <tr><td>Incumbency (${s.inc==='Y'?'incumbent running':s.inc==='N'?'open seat':'not yet known'})</td><td class="r num">${sgn(s.incadj||0)}</td></tr>
     ${s.inc==='Y'&&s.cand?`<tr><td>Incumbent's track record${CQ[code]?` (${esc(CQ[code].who)} ran ${Math.abs(CQ[code].vs_year).toFixed(1)} points ${(CQ[code].vs_year>0)===(s.held==='R')?'ahead of':'behind'} the average ${s.held==='R'?'Republican':'Democrat'} in the ${CQ[code].race}; half counts)`:''}</td><td class="r num">${sgn(s.cand)}</td></tr>`:''}
     ${Math.abs(other-(s.inc==='Y'?(s.cand||0):0))>0.05&&(s.poll==null||s.poll==='')?`<tr><td>Other candidate adjustments</td><td class="r num">${sgn(other-(s.inc==='Y'?(s.cand||0):0))}</td></tr>`:''}
     <tr><td>Race polls</td><td class="r num">${s.poll!=null&&s.poll!==''?fmtM(s.poll):'none yet'}</td></tr>
     <tr><td><b>Model margin</b></td><td class="r num ${mcls(s.margin)}"><b>${fmtM(s.margin)}</b></td></tr></tbody></table>
     <p class="note">Senate races carry a ${S.sigSen}-point race error on top of the national, regional and same-state errors. Incumbency is worth ${S.incb} points when the incumbent runs.</p></div>
   </div>
   <div class="card pad" style="margin-top:14px;font-size:13.5px">Also here: <a href="#state-${dlow(code)}">${esc(stName(code))} in the presidential race (${fmtM(st?.margin)})</a>${gov?` · <a href="#gov-${dlow(code)}">Governor ${gov.year} (${fmtM(gov.margin)})</a>`:''} · <a href="#house" data-hq="${code}">${DATA.house.filter(h=>h[0].split('-')[0]===code).length} House seats</a></div>
   <div class="pager"><a href="#senate-${dlow(prev.code)}">← ${esc(prev.state)}</a><a href="#senate-${dlow(next.code)}">${esc(next.state)} →</a></div></section>`}
function raceCard(r){if(!r)return '<p class="note" style="margin:0">No race details logged yet.</p>';
  const line=(k,v)=>v?`<div class="rline"><span>${k}</span><div>${esc(v)}</div></div>`:'';
  return `${line('Incumbent',r.inc?`${r.inc}${r.party?' ('+r.party+')':''}`:'')}${line('Status',r.status)}${line('Declared Democrats',r.dem)}${line('Declared Republicans',r.rep)}${line('Mentioned or possible',r.ment)}${line('Notes',r.notes)}<div class="rsrc">Source: ${esc(r.src||'')} · as of ${fmtDate(DATA.racesAsof)}</div>`}

/* ---------- House ---------- */
function vHouse(){
  const h=(ENG.hist||{}).house_R||[],open=DATA.house.filter(x=>x[8]==='Y'),notable=RACES.filter(r=>r.office==='House');
  return `<section style="padding-top:26px">
  <div class="stats">${statBox('Republicans win the House',pct(P_HOU_R),SH.pR_house!=null?echip(pct(SH.pR_house)):'')}${statBox('Expected Republican seats',Math.round(E_HOU_R),ENG.top?.house_R_10!=null?`middle 80%: ${ENG.top.house_R_10}–${ENG.top.house_R_90}`:'')}${statBox('Shift Republicans need',sgn(DATA.breakeven.house),'for 218 seats')}${statBox('Open seats flagged',open.length,open.map(x=>x[0]).join(', ')||'none yet')}</div>
  ${houseHemi()}
  <div class="row2 maprow" style="margin-top:14px">
   <div><div id="hmap"></div><div class="legend"><span>Each state shaded by the share of its seats the model expects Republicans to win; label = seats within 5 points. Click to list its seats.</span></div></div>
   <div><div class="card pad chart"><h4>How many seats Republicans end with</h4><div class="cap">Engine, 40,000 simulated elections; seats in a state move together</div>${histBars(h,140,296,i=>i>=218?'var(--red)':i+4>=218?'#9aa6b8':'var(--blue)','Republican House seats',4)}</div>
    <div class="card pad chart" style="margin-top:12px"><h4>Seats by rating</h4>${ratBars('house')}</div></div>
  </div>
  <h3 class="block" id="hlist">Every seat</h3>
  <div class="toolbar"><input type="search" id="hq" placeholder="Search a district or state, e.g. TX-34 or PA" aria-label="Search House districts" style="flex:1 1 200px"><select id="hr" aria-label="Filter by rating"><option value="">All ratings</option>${RATINGS.map(r=>`<option>${r}</option>`).join('')}<option value="comp">Toss-up to Lean</option></select></div>
  <div class="scrollx card"><table><thead><tr><th>District</th><th class="r hs">2024</th><th class="r hs">2026</th><th class="r">Model</th><th class="r">P(R)</th><th>Rating</th></tr></thead><tbody id="hbody"></tbody></table></div>
  <p class="note" id="hmeta"></p>
  ${notable.length?`<h3 class="block">Seats to watch</h3><div class="watchgrid">${notable.map(r=>{const x=DATA.house.find(h=>h[0]===r.contest);return `<a class="card pad rc" href="#house-${dlow(r.contest)}"><div class="rck">${esc(r.contest)} · ${esc(r.inc)} (${esc(r.party)})</div><div style="font-size:13px;margin:4px 0">${esc(r.status)}</div><div style="font-size:12.5px;color:var(--muted)">${esc(r.notes)}</div>${x?`<div style="margin-top:6px">${pill(x[7])} <span class="num ${mcls(x[5])}">${fmtM(x[5])}</span></div>`:''}</a>`}).join('')}</div>`:''}
  <p class="note">${DATA.redist.atrisk} seats sit on maps that may change before 2028: see the redistricting tracker under <a href="#model-watch">Behind the model → Watch list</a>. Seat-level results come from the NBC News results API; seat lean averages 2024 and 2026 where the lines did not change.</p>
  </section>`}
function bindHouse(pre){
  const by={};DATA.house.forEach(h=>{const s=h[0].split('-')[0];(by[s]=by[s]||[]).push(h)});const eR=(ENG.house||{}).seats_R_by_state||{};
  const el=$('hmap');el.innerHTML=tileSVG(c=>{const L=by[c];if(!L||c.includes('-'))return null;const share=(eR[c]!=null?eR[c]:L.reduce((a,h)=>a+h[6],0))/L.length,m=(share-.5)*100,comp=L.filter(h=>Math.abs(h[5])<5).length;return [marginColor(m,50),tileInk(m*0.6),comp?String(comp):'']},null,'House seats by state');
  bindTilesTo(el,c=>{const L=by[c]||[];const nf=L.filter(h=>(h[6]>0.5?'R':'D')!==houseHeld(h)).length;
    return `<b>${esc(stName(c))}</b> · ${L.length} seat${L.length===1?'':'s'}<br>Expected Republican: ${(eR[c]!=null?eR[c]:L.reduce((a,h)=>a+h[6],0)).toFixed(1)} · within 5 points: ${L.filter(h=>Math.abs(h[5])<5).length}${nf?` · ${nf} projected to change party`:''}`+
      seatZoom(c,code=>{const h=L.find(x=>x[0]===code);const side=h[6]>0.5?'R':'D';return {fill:marginColor(h[5],30),ink:tileInk(h[5]),flip:side!==houseHeld(h)?'proj':null}})},c=>{$('hq').value=c;$('hq').dispatchEvent(new Event('input'));$('hlist').scrollIntoView({behavior:'smooth'});return null});
  const hq=$('hq'),hr=$('hr');const drawH=()=>{const q=hq.value.trim().toUpperCase(),r=hr.value;
    let rows=DATA.house.filter(h=>(!q||h[0].toUpperCase().includes(q))&&(!r||(r==='comp'?['Toss-up','Tilt R','Tilt D','Lean R','Lean D'].includes(h[7]):h[7]===r)));
    rows.sort((a,b)=>Math.abs(a[5])-Math.abs(b[5]));const shown=rows.slice(0,q||r?200:25);
    $('hbody').innerHTML=shown.map(h=>`<tr class="link" data-go="house-${dlow(h[0])}"><td><b>${esc(h[0])}</b>${h[8]==='Y'?' <span class="tag">open</span>':''}</td><td class="r num hs">${fmtM(h[1])}</td><td class="r num hs">${fmtM(h[2])}</td><td class="r num ${mcls(h[5])}"><b>${fmtM(h[5])}</b></td><td class="r num">${pct(h[6])}</td><td>${pill(h[7])}</td></tr>`).join('')||'<tr><td colspan="6">No seats match.</td></tr>';
    $('hmeta').textContent=`${rows.length} seat${rows.length===1?'':'s'} match${q||r?'':' (showing the 25 closest; search or filter to see more)'}. Click a row for the seat's page.`};
  hq.oninput=drawH;hr.onchange=drawH;if(pre){hq.value=pre}drawH()}
function vHouseRace(d){
  const h=DATA.house.find(x=>x[0]===d);if(!h)return null;const sc=d.split('-')[0],st=byCode[sc],r=raceOf('House',d);
  const L=DATA.house.filter(x=>x[0].split('-')[0]===sc),i=L.findIndex(x=>x[0]===d),prev=L[(i+L.length-1)%L.length],next=L[(i+1)%L.length];
  const sd=Math.sqrt(S.sigH**2+S.sigN**2),lo=h[5]-1.2816*sd,hi=h[5]+1.2816*sd;
  mastRace('house','All House seats',`House · ${esc(stName(sc))} · ${L.length} seat${L.length===1?'':'s'} in the state`,esc(d),h[5],h[7],`Republican ${pct(h[6])} · Democrat ${pct(1-h[6])}`);
  return `<section style="padding-top:26px">
   <div class="stats">${statBox('Model margin',fmtM(h[5]),h[8]==='Y'?'open seat':'incumbent assumed running')}${statBox('80% range',`${fmtM(lo)} to ${fmtM(hi)}`,`error ±${sd.toFixed(1)} pts (1 sd)`)}${statBox('Shift to flip it',sgn(-h[5]),h[5]>0?'toward Democrats':'toward Republicans')}${statBox('Engine',engHouse[d]!=null?pct(engHouse[d]):(h[6]>0.9?'>90%':h[6]<0.1?'<10%':'—'),'P(Republican)')}</div>
   <div class="twocol" style="margin-top:14px">
    <div class="card pad"><h4 style="margin:0 0 6px;font-size:13px;color:var(--ink)">Results and the estimate</h4><table><tbody>
     <tr><td>2024 House result</td><td class="r num">${fmtM(h[1])}</td></tr><tr><td>2026 House result</td><td class="r num">${fmtM(h[2])}</td></tr>
     <tr><td>2026 status</td><td class="r" style="font-size:12.5px">${esc(h[3])}</td></tr>
     <tr><td>Seat lean (relative to the national House vote)</td><td class="r num"><b>${fmtM(h[4])}</b></td></tr>
     <tr><td>National environment</td><td class="r num">${sgn(S.env)}</td></tr>
     ${h[8]==='Y'?`<tr><td>Open seat: incumbency cushion removed</td><td class="r num">${sgn(-(Math.sign(h[2]||h[4])*S.incH))}</td></tr>`:''}
     <tr><td><b>Model margin</b></td><td class="r num ${mcls(h[5])}"><b>${fmtM(h[5])}</b></td></tr></tbody></table>
     <p class="note">Blank results mean the seat was uncontested or its lines changed for 2026. Seats carry an ${S.sigH}-point seat error on top of the national error.</p>
     ${(()=>{const pv=DATA.housepv?.seats?.[d],Q=DATA.housepv?.summary;if(!pv||!Q)return '';const side=pv.gap>0?'Republican':'Democratic',nom=pv.gap>0?'Trump':'Harris',mp=pv.party==='republican'?'Republican':'Democratic',typ=Math.abs(pv.party==='republican'?Q.R_mean:Q.D_mean),own=(pv.party==='republican')===(pv.gap>0);
       return `<div class="pvbox"><b>Ticket-splitting in 2024.</b> ${Math.abs(pv.gap)<0.5?`The House race here ran level with the top of the ticket`:`The ${side} House candidate here ran <b>${Math.abs(pv.gap).toFixed(1)} points</b> better than ${nom}`} (House ${fmtM(pv.house24)}, president ${fmtM(pv.pres24)}). The average ${mp} member ran ${typ.toFixed(1)} points ahead of their nominee${Math.abs(pv.gap)<0.5?'':own?'; the seat\'s 2024 winner, a '+(mp==='Democratic'?'Democrat':'Republican')+', did too':'; the seat\'s 2024 winner, a '+(mp==='Democratic'?'Democrat':'Republican')+', ran behind'}. About ${Math.round(Q.carry_slope*100)}% of a seat's gap carried into 2026, but some of that is the district's habit of splitting tickets rather than the member, so it isn't used to move the seat.</div>`})()}
     ${(()=>{const DD=DATA.distdemo,x=DD?.seats?.[d];if(!x)return '';const N=DD.nation;
       const G=[['wnc','White, no college degree','adults 25+'],['wcol','White, college degree','adults 25+'],['hisp','Hispanic','all residents'],['black','Black','all residents'],['asian','Asian American','all residents'],['u30','Under 30','adults'],['o65','65 and older','adults']];
       const bar=(v,n)=>{const mx=Math.max(60,v,n);return `<div class="dbar"><i style="width:${(v/mx*100).toFixed(1)}%"></i><b style="left:${(n/mx*100).toFixed(1)}%" title="Nation: ${n.toFixed(0)}%"></b></div>`};
       return `<div class="ddemo"><h4 class="h4b" style="margin-top:14px">Who lives here</h4>${G.map(([k,l,u])=>`<div class="drow"><span>${l} <span style="font-size:11.5px;color:var(--muted)">· share of ${u}</span></span><span class="num">${x[k].toFixed(0)}%</span>${bar(x[k],N[k])}</div>`).join('')}
       <p style="margin:4px 0 0;font-size:12px;color:var(--muted)">The tick is the nation. Census Bureau, 2024 American Community Survey, on the district's 119th Congress lines.${x.lines_changed?` <b>${esc(stName(sc))} drew a new map for 2026, so these describe the seat's old lines.</b>`:''}</p></div>`})()}</div>
    <div class="card pad"><h4 style="margin:0 0 8px;font-size:13px;color:var(--ink)">The seat</h4>${r?raceCard(r):`<p class="note" style="margin:0">No member or candidate news logged for this seat. Retirements logged on the workbook's Candidates tab flag the seat as open.</p>`}
     <div style="margin-top:10px;font-size:13px"><a href="#state-${dlow(sc)}">${esc(stName(sc))}: presidential race ${fmtM(st?.margin)}</a>${SEN.find(x=>x.code===sc)?` · <a href="#senate-${dlow(sc)}">Senate race</a>`:''}</div></div>
   </div>
   <h3 class="block">Every seat in ${esc(stName(sc))}</h3>
   <div class="scrollx card"><table><tbody>${L.map(x=>`<tr class="link" data-go="house-${dlow(x[0])}"${x[0]===d?' style="background:var(--chip)"':''}><td><b>${esc(x[0])}</b>${x[8]==='Y'?' <span class="tag">open</span>':''}</td><td class="r num ${mcls(x[5])}">${fmtM(x[5])}</td><td>${pill(x[7])}</td></tr>`).join('')}</tbody></table></div>
   <div class="pager"><a href="#house-${dlow(prev[0])}">← ${esc(prev[0])}</a><a href="#house-${dlow(next[0])}">${esc(next[0])} →</a></div></section>`}

/* ---------- Governors ---------- */
function vGovernors(){
  const rows=[...GOV].sort((a,b)=>Math.abs(a.margin)-Math.abs(b.margin)),eR=GOV.reduce((a,g)=>a+g.pR,0),heldR=GOV.filter(g=>g.held==='R').length;
  return `<section style="padding-top:26px">
  <div class="stats">${statBox('Races',GOV.length,`${GOV.filter(g=>g.year==2027).length} in Nov 2027, ${GOV.filter(g=>g.year==2028).length} in Nov 2028`)}${statBox('Held by Republicans now',heldR,`Democrats ${GOV.length-heldR}`)}${statBox('Expected Republican wins',eR.toFixed(1),'sum of the race odds')}${statBox('Open seats',RACES.filter(r=>r.office==='Governor'&&/open seat/i.test(r.status)).length,'term-limited or not running')}</div>
  <div class="row2 maprow" style="margin-top:14px">
   <div><div id="govmap"></div><div class="legend"><span><i style="background:var(--chip)"></i>No race</span><span>Label = model margin ('27 marks the 2027 races); click a state for its race</span></div></div>
   <div class="card pad chart"><h4>Chance Republicans win each race</h4><div class="cap">Closest first</div>${rows.map(g=>`<div class="barrow"><div class="lab"><a href="#gov-${dlow(g.code)}">${esc(g.state)} ${g.year==2027?"'27":''}</a></div><div class="split" style="height:14px"><i style="width:${(1-g.pR)*100}%;background:var(--blue)"></i><i style="width:${g.pR*100}%;background:var(--red)"></i></div><div class="num" style="color:var(--muted)">${pct(g.pR)}</div></div>`).join('')}</div>
  </div>
  <h3 class="block">All ${GOV.length} races</h3>
  <div class="scrollx card"><table><thead><tr><th>Year</th><th>State</th><th>Held</th><th class="hs">Incumbent</th><th class="hs">Status</th><th class="r">Model</th><th class="r">P(R)</th><th>Rating</th><th class="r hs">Engine P(R)</th></tr></thead><tbody>
  ${rows.map(g=>{const r=raceOf('Governor',g.code);return `<tr class="link" data-go="gov-${dlow(g.code)}"><td class="num">${g.year}</td><td><b>${esc(g.state)}</b></td><td class="h${g.held}">${g.held}</td><td class="hs">${esc(r?.inc||'')}</td><td class="hs" style="font-size:12px;color:var(--muted)">${esc(shortStatus(r?.status))}</td><td class="r num ${mcls(g.margin)}"><b>${fmtM(g.margin)}</b></td><td class="r num">${pct(g.pR)}</td><td>${pill(g.rating)}</td><td class="r num hs" style="color:var(--muted)">${pct(engGov[g.code+g.year])}</td></tr>`}).join('')}</tbody></table></div>
  <p class="note">Governor races run far from a state's presidential lean (Kentucky elected a Democrat twice in a state Trump won by 30), so each state's lean is half presidential and half its own last governor race, with an ${S.govErr||11.6}-point race error and a 13-point incumbency edge, both set by a 2018–2026 backtest. New Hampshire and Vermont elect governors every two years.</p>
  </section>`}
function bindGovernors(){const el=$('govmap'),by=Object.fromEntries(GOV.map(g=>[g.code,g]));
  el.innerHTML=tileSVG(c=>{const g=by[c];if(!byCode[c]||c.includes('-'))return null;if(!g)return ['var(--chip)','var(--muted)',''];return [marginColor(g.margin),tileInk(g.margin),fmtM(g.margin)+(g.year==2027?" '27":'')]},null,'Governor races by model margin');
  bindTilesTo(el,c=>{const g=by[c],r=raceOf('Governor',c);return g?`<b>${esc(g.state)} ${g.year}</b>${r?` · ${esc(r.inc)} (${r.party})`:''}<br>${r?esc(r.status)+'<br>':''}Model ${fmtM(g.margin)} · R ${pct(g.pR)}`:`<b>${esc(stName(c))}</b><br>No governor race in 2027 or 2028`},c=>by[c]?'gov-'+dlow(c):null)}
function vGovRace(code){
  const g=GOV.find(x=>x.code===code);if(!g)return null;const st=byCode[code],r=raceOf('Governor',code);
  const sd=Math.sqrt(S.sigN**2+(g.poll!=null&&g.poll!==''?0.5:1)*(S.govErr||11.6)**2),lo=g.margin-1.2816*sd,hi=g.margin+1.2816*sd;
  const list=[...GOV].sort((a,b)=>a.state.localeCompare(b.state)),i=list.findIndex(x=>x.code===code),prev=list[(i+list.length-1)%list.length],next=list[(i+1)%list.length];
  mastRace('governors','All governor races',`Governor · ${g.year} · held by ${g.held==='R'?'Republicans':'Democrats'}`,esc(g.state),g.margin,g.rating,`Republican ${pct(g.pR)} · Democrat ${pct(1-g.pR)}`);
  return `<section style="padding-top:26px">
   <div class="stats">${statBox('Model margin',fmtM(g.margin),g.poll!=null&&g.poll!==''?'with polls':'no polls yet')}${statBox('80% range',`${fmtM(lo)} to ${fmtM(hi)}`,`error ±${sd.toFixed(1)} pts (1 sd)`)}${statBox('Shift to flip it',sgn(-g.margin),g.margin>0?'toward Democrats':'toward Republicans')}${statBox('Engine',pct(engGov[g.code+g.year]),'P(Republican), 40,000 runs')}</div>
   <div class="twocol" style="margin-top:14px">
    <div class="card pad"><h4 style="margin:0 0 8px;font-size:13px;color:var(--ink)">The race</h4>${raceCard(r)}</div>
    <div class="card pad"><h4 style="margin:0 0 6px;font-size:13px;color:var(--ink)">How the estimate is built</h4><table><tbody>
     <tr><td>Presidential lean</td><td class="r num">${fmtM(g.plean)}</td></tr>
     ${g.last!=null&&g.last!==''?`<tr><td>Last governor race (${fmtM(g.last)}) against that year's environment (${fmtM(g.envy)})</td><td class="r num">${fmtM(g.last-g.envy)}</td></tr>`:`<tr><td>Last governor race</td><td class="r num" style="color:var(--muted)">not entered</td></tr>`}
     <tr><td><b>Governor lean</b> (half and half where both exist)</td><td class="r num"><b>${fmtM(g.lean)}</b></td></tr>
     <tr><td>National environment</td><td class="r num">${sgn(S.env)}</td></tr>
     <tr><td>Incumbency (${g.inc==='Y'?'incumbent running':g.inc==='N'?'open seat':'not yet known'})</td><td class="r num">${sgn(g.incadj||0)}</td></tr>
     ${g.cand?`<tr><td>Candidate adjustment</td><td class="r num">${sgn(g.cand)}</td></tr>`:''}
     <tr><td>Polls</td><td class="r num">${g.poll!=null&&g.poll!==''?fmtM(g.poll):'none yet'}</td></tr>
     <tr><td><b>Model margin</b></td><td class="r num ${mcls(g.margin)}"><b>${fmtM(g.margin)}</b></td></tr></tbody></table>
     <p class="note">${esc(g.note||'')}</p></div>
   </div>
   <div class="card pad" style="margin-top:14px;font-size:13.5px">Also here: <a href="#state-${dlow(code)}">${esc(stName(code))} in the presidential race (${fmtM(st?.margin)})</a>${SEN.find(x=>x.code===code)?` · <a href="#senate-${dlow(code)}">Senate race</a>`:''}</div>
   <div class="pager"><a href="#gov-${dlow(prev.code)}">← ${esc(prev.state)}</a><a href="#gov-${dlow(next.code)}">${esc(next.state)} →</a></div></section>`}

/* ---------- Briefing, Behind the model, Changelog ---------- */
function vBriefing(){return `<section style="padding-top:26px">${DATA.briefs.map((b,i)=>`<article class="${i?'oldbrief':''}"><div class="kicker" style="color:var(--muted)">${fmtDate(b.date)}${i===0?' · latest':''}</div><h3 class="block" style="font-size:${i?'26px':'clamp(24px,4.4vw,42px)'};max-width:34ch;margin-top:6px;line-height:1.02">${esc(b.head)}</h3><div class="brief">${briefHTML(b.story)}</div>${b.watch?`<div class="watch"><b>Watching:</b> ${esc(b.watch)}</div>`:''}</article>`).join('')}</section>`}
function vModel(tab){
  const bar=`<div class="mtabs" role="tablist">${MTABS.map(([k,l])=>`<a role="tab" href="#model-${k}" class="${k===tab?'on':''}">${l}</a>`).join('')}</div>`;
  const body=tab==='math'?vMath()+vDepth()+vDepth2():tab==='scoreboard'?vCalls()+vScore():tab==='how'?vMethod():tab==='evidence'?vEvidence():tab==='engine'?vEngine():tab==='turnout'?vTurnout()+vCoalBuilder():tab==='watch'?vWatch():vNext();
  return `<section style="padding-top:20px;padding-bottom:0">${bar}</section>${body}`}
function bindWatch(){const T=DATA.turnout,tr=$('tr'),td=$('td');if(!tr)return;const drawT=()=>{const rs=tr.value/100,ds=td.value/100,R=T.Rb*rs,Dv=T.Db*ds,O=T.Ob;const m=(R-Dv)/(R+Dv+O)*100,m0=(T.Rb-T.Db)/(T.Rb+T.Db+T.Ob)*100,sh=m-m0,adj=Math.max(-T.cap,Math.min(T.cap,T.strength*sh));
    $('trv').textContent=tr.value+'%';$('tdv').textContent=td.value+'%';$('tm').textContent=fmtM(m);$('tm').style.color=m>0?'var(--red)':'var(--blue)';$('ts').textContent=fmtM(sh);$('ta').textContent=fmtM(adj)};
  tr.oninput=drawT;td.oninput=drawT;$('t26').onclick=()=>{tr.value=Math.round(T.R26*100);td.value=Math.round(T.D26*100);drawT()};$('t24').onclick=()=>{tr.value=100;td.value=100;drawT()};drawT()}
function vChangelog(){return `<div class="card pad archlink"><b>Forecast archive.</b> Every frozen forecast with its SHA-256 fingerprint, and a diff of any two, state by state. <a href="#archive">Open the archive</a></div>`+vMainParts().record}

/* ---------- Make your own map: the engine's simulated elections, filtered by your picks ---------- */
let MD=null;const PICK={};
function mdLoad(){if(MD)return MD;const M=DATA.mapdraws;if(!M)return null;const bin=atob(M.b64),a=new Int8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=(bin.charCodeAt(i)<<24)>>24;
  MD={a,n:M.n,k:M.codes.length,codes:M.codes,idx:Object.fromEntries(M.codes.map((c,i)=>[c,i])),ev:M.codes.map(c=>byCode[c]?.ev||0)};MD.base=mapCalc(true);return MD}
function mapCalc(none){const D=MD,L=none?[]:Object.entries(PICK);let m=0;const cR=new Float64Array(D.k),evs=[];
  for(let r=0;r<D.n;r++){const o=r*D.k;let ok=true;for(const [c,w] of L){const v=D.a[o+D.idx[c]];if(w==='R'?v<=0:v>=0){ok=false;break}}if(!ok)continue;
    m++;let ev=0;for(let j=0;j<D.k;j++)if(D.a[o+j]>0){cR[j]++;ev+=D.ev[j]}evs.push(ev)}
  evs.sort((a,b)=>a-b);const pS={};D.codes.forEach((c,j)=>pS[c]=m?cR[j]/m:null);
  return {m,pS,pR:m?evs.filter(e=>e>=270).length/m:null,tie:m?evs.filter(e=>e===269).length/m:0,ev50:m?evs[m>>1]:null,ev10:m?evs[Math.floor(m*.1)]:null,ev90:m?evs[Math.floor(m*.9)]:null}}
const MPRESETS=[['Blue wall holds',{PA:'D',MI:'D',WI:'D'}],['Sun Belt goes red',{GA:'R',NC:'R',AZ:'R',NV:'R'}],['Pennsylvania flips',{PA:'R'}],['Democrats win Texas',{TX:'D'}],['Rust Belt red, Sun Belt blue',{PA:'R',MI:'R',WI:'R',GA:'D',NC:'D',AZ:'D',NV:'D'}]];
function vMap(){if(!mdLoad())return '<section><p>The map maker needs the engine run.</p></section>';
  return `<section style="padding-top:26px">
  <div class="toolbar mmtools"><span class="cap" style="align-self:center">Try one:</span>${MPRESETS.map(([l],i)=>`<button class="btn" data-pre="${i}">${l}</button>`).join('')}<button class="btn" id="mm-clear">Clear the map</button></div>
  <div class="row2 maprow" style="margin-top:6px">
   <div><div id="mm-map"></div><div class="legend"><span>Click a state once for the Republican, twice for the Democrat, a third time to clear it. Unpicked states show the chance the Republican carries them, given your picks.</span></div><div id="mm-flips" class="fliptxt" aria-live="polite"></div></div>
   <div><div class="nightband" id="mm-needle"></div><div class="stats" id="mm-stats" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr);margin-top:10px"></div><div id="mm-picks" class="mmpicks"></div><div id="mm-share" class="mmshare"></div></div>
  </div>
  <h3 class="block">What your picks do to the rest of the map</h3>
  <div class="card scrollx"><table><thead><tr><th>State</th><th class="r">Before your picks</th><th class="r">Now</th><th class="r">Change</th><th></th></tr></thead><tbody id="mm-move"></tbody></table></div>
  <p class="note">How it works: the engine simulated 40,000 elections in which states move together (neighbours and look-alike states share their surprises). This page carries 4,000 of them. Your picks keep only the simulations where those states went your way, and every other number on the page is counted from what's left: if Pennsylvania goes Republican in a simulation, Michigan and Wisconsin usually did too. When very few simulations match, the model thinks your map is very unlikely, and the odds get rough.</p></section>`}
function bindMap(){const draw=()=>{const R=mapCalc(),B=MD.base;
    $('mm-needle').innerHTML=R.m?gauge('Who wins the presidency',R.pR):`<div class="gauge"><div class="t">No match</div><p style="color:var(--band-muted);font-size:13px;margin:10px">None of the 4,000 simulated elections went this way. Try removing a pick.</p></div>`;
    $('mm-stats').innerHTML=[['Simulations that match',R.m.toLocaleString(),`of ${MD.n.toLocaleString()}${R.m&&R.m<60?' · rough odds':''}`],['Republican electoral votes',R.m?R.ev50:'—',R.m?`middle 80%: ${R.ev10}–${R.ev90}`:''],['Republican wins',R.m?pct(R.pR):'—',R.m?`a 269–269 tie ${pct(R.tie)}`:''],['States picked',Object.keys(PICK).length,`${Object.entries(PICK).reduce((a,[c,w])=>a+(w==='R'?byCode[c].ev:0),0)} R / ${Object.entries(PICK).reduce((a,[c,w])=>a+(w==='D'?byCode[c].ev:0),0)} D electoral votes locked`]].map(([a,b,c])=>statBox(a,b,c)).join('');
    const side=c=>PICK[c]||(R.pS[c]==null?null:(R.pS[c]>0.5?'R':R.pS[c]<0.5?'D':null)),was=c=>byCode[c]?.m24==null?null:(byCode[c].m24>0?'R':'D'),fk=c=>{const s=side(c),b=was(c);return s&&b&&s!==b?(PICK[c]?'called':'proj'):null};
    $('mm-map').innerHTML=tileSVG(c=>{const w=PICK[c];if(w)return [w==='R'?'#C0392B':'#2C6FBB','#fff',w+' ✓',fk(c)];const p=R.pS[c];if(p==null)return ['var(--chip)','var(--muted)',''];
      return [marginColor((p-0.5)*60,30),tileInk((p-0.5)*40),p>=0.5?'R '+Math.round(p*100)+'%':'D '+Math.round((1-p)*100)+'%',fk(c)]},()=>'','Your Map');
    {const items=MD.codes.map(c=>({c,k:fk(c),to:side(c)})).filter(x=>x.k),ev=w=>items.filter(x=>x.to===w).reduce((a,x)=>a+(byCode[x.c]?.ev||0),0);
     const fmt=k=>['D','R'].map(w=>{const z=items.filter(x=>x.k===k&&x.to===w).map(x=>x.c);return z.length?`${z.join(', ')} to ${w==='D'?'Democrats':'Republicans'}`:''}).filter(Boolean).join('; ');
     $('mm-flips').innerHTML=`<div class="cap" style="margin-bottom:2px">Gold outline: the state goes the other way from 2024 (solid for your picks, dashed where the simulations lean that way).</div>`+(items.length?`${items.some(x=>x.k==='called')?`<div><b class="fk"></b><b>Your flips:</b> ${fmt('called')}.</div>`:''}${items.some(x=>x.k==='proj')?`<div><b class="fk d"></b><b>Leaning to flip:</b> ${fmt('proj')}.</div>`:''}<div>Flipped electoral votes: ${ev('D')} to Democrats, ${ev('R')} to Republicans.</div>`:'<b class="fk"></b>Every state goes the way it did in 2024.')}
    bindTilesTo($('mm-map'),c=>{const p=R.pS[c],b=B.pS[c];return `<b>${esc(stName(c))}</b> · ${byCode[c]?.ev||0} electoral votes<br>${PICK[c]?`Your pick: ${PICK[c]==='R'?'Republican':'Democrat'}`:`Republican ${p==null?'—':pct(p)} (was ${pct(b)})`}<br><i>Click to ${!PICK[c]?'pick the Republican':PICK[c]==='R'?'pick the Democrat':'clear'}</i>`},c=>{if(!byCode[c])return null;PICK[c]=!PICK[c]?'R':PICK[c]==='R'?'D':undefined;if(!PICK[c])delete PICK[c];hideTip();draw();return null});
    $('mm-picks').innerHTML=Object.keys(PICK).length?Object.entries(PICK).map(([c,w])=>`<button class="chip mmchip ${w}" data-c="${c}" title="Remove">${c} ${w} ✕</button>`).join(''):'';
    document.querySelectorAll('.mmchip').forEach(b=>b.onclick=()=>{delete PICK[b.dataset.c];draw()});
    {const url='https://gcswain918-blip.github.io/2028-election-model-site/#'+mapHash();$('mm-share').innerHTML=Object.keys(PICK).length?`<div class="cap" style="font-weight:600;margin-bottom:4px">Share this map</div><div class="sharerow"><input readonly value="${url}" aria-label="Link to this map" onclick="this.select()"><button class="btn" id="mm-copy">Copy link</button></div>`:'';
     const cb=$('mm-copy');if(cb)cb.onclick=()=>{const inp=$('mm-share').querySelector('input');(navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(()=>{cb.textContent='Copied'},()=>{inp.select()})}}
    const mv=MD.codes.filter(c=>!PICK[c]&&R.pS[c]!=null).map(c=>[c,B.pS[c],R.pS[c]]).filter(x=>Math.abs(x[2]-x[1])>=0.02).sort((a,b)=>Math.abs(b[2]-b[1])-Math.abs(a[2]-a[1])).slice(0,12);
    $('mm-move').innerHTML=Object.keys(PICK).length?(mv.map(([c,b,p])=>`<tr><td><b>${esc(stName(c))}</b></td><td class="r num">R ${pct(b)}</td><td class="r num"><b>R ${pct(p)}</b></td><td class="r num ${p>b?'mR':'mD'}">${p>b?'+':'−'}${Math.abs(Math.round((p-b)*100))} pts</td><td style="width:30%"><div class="split" style="height:10px"><i style="width:${(1-p)*100}%;background:var(--blue)"></i><i style="width:${p*100}%;background:var(--red)"></i></div></td></tr>`).join('')||'<tr><td colspan="5">Nothing else moves by more than 2 points.</td></tr>'):'<tr><td colspan="5">Pick a state on the map, or try one of the ready-made maps above.</td></tr>'};
  document.querySelectorAll('[data-pre]').forEach(b=>b.onclick=()=>{Object.keys(PICK).forEach(k=>delete PICK[k]);Object.assign(PICK,MPRESETS[+b.dataset.pre][1]);draw()});
  $('mm-clear').onclick=()=>{Object.keys(PICK).forEach(k=>delete PICK[k]);draw()};draw()}

/* ---------- County benchmarks: what a tied state looks like, county by county ---------- */
function benchRows(s){const U=NIGHT.c2024[s]||[],T=U.reduce((a,x)=>a+x[1],0),st24=U.reduce((a,x)=>a+x[1]*x[2],0)/(T||1),model=byCode[s]?.margin??st24;
  return {st24,model,T,rows:U.map(x=>({n:x[0],sh:x[1]/T,m24:x[2],tie:x[2]-st24,mod:x[2]+(model-st24)})).sort((a,b)=>b.sh-a.sh)}}
function vBench(){const opts=Object.keys(NIGHT.c2024).filter(s=>byCode[s]&&s!=='DC').sort((a,b)=>stName(a).localeCompare(stName(b)));
  return `<section id="benchmarks"><div class="sechead"><h2>County benchmarks</h2><div class="sub">What each side needs, county by county, to win a state: the targets to check on Election Night</div></div>
  <div class="card pad"><div class="toolbar" style="align-items:center"><label class="sl" style="flex-direction:row;gap:8px;align-items:center"><span style="font-weight:600">State</span><select id="bm-st">${opts.map(s=>`<option value="${s}" ${s==='PA'?'selected':''}>${esc(stName(s))}</option>`).join('')}</select></label><input type="search" id="bm-q" placeholder="Find a county" aria-label="Find a county"><label style="display:flex;gap:6px;align-items:center;font-size:13px"><input type="checkbox" id="bm-all"> Every county</label></div>
  <div class="stats" id="bm-head" style="margin:8px 0 12px"></div>
  <div class="scrollx"><table><thead><tr><th>County</th><th class="r">Share of the state's vote</th><th class="r">2024 result</th><th class="r">Tie mark</th><th class="r">Democrat needs</th><th class="r">Model 2028</th></tr></thead><tbody id="bm-body"></tbody></table></div>
  <p class="note">The <b>tie mark</b> is the county's margin in a state that splits exactly 50–50, if every county moves the same amount from 2024. A candidate running ahead of the tie mark in the counties that have reported is on pace to win. <b>Democrat needs</b> is the Democratic share of the two-party vote at the tie mark. <b>Model 2028</b> is the county moved by the model's statewide forecast. Real counties don't all move together (2024's shift was bigger in Hispanic and urban counties), so read a single county as a clue and many counties as evidence. Election Night's battleground table shows how far the counted counties run from their tie marks.</p></div></section>`}
function bindBench(){const sel=$('bm-st');if(!sel)return;const draw=()=>{const s=sel.value,B=benchRows(s),q=$('bm-q').value.trim().toLowerCase(),all=$('bm-all').checked;
    const need=-B.st24;
    $('bm-head').innerHTML=[['2024 result',fmtM(B.st24),`${(B.T/1e6).toFixed(2)} million votes`],['Model 2028',fmtM(B.model),'statewide forecast'],['Swing for a tie',Math.abs(need)<0.05?'Even':fmtM(need),'every county, from 2024'],['Counties',B.rows.length,`the 10 biggest cast ${Math.round(B.rows.slice(0,10).reduce((a,r)=>a+r.sh,0)*100)}% of the vote`]].map(([a,b,c])=>statBox(a,b,c)).join('');
    const L=B.rows.filter(r=>!q||r.n.toLowerCase().includes(q)),show=all||q?L:L.slice(0,20);
    $('bm-body').innerHTML=show.map(r=>`<tr><td><b>${esc(r.n)}</b></td><td class="r num">${(r.sh*100).toFixed(1)}%</td><td class="r num ${mcls(r.m24)}">${fmtM(r.m24)}</td><td class="r num ${mcls(r.tie)}"><b>${fmtM(r.tie)}</b></td><td class="r num">${Math.max(0,Math.min(100,50-r.tie/2)).toFixed(1)}%</td><td class="r num ${mcls(r.mod)}">${fmtM(r.mod)}</td></tr>`).join('')+(show.length<L.length?`<tr><td colspan="6" class="cap">${L.length-show.length} smaller counties hidden: tick "Every county" or search.</td></tr>`:'')};
  sel.onchange=draw;$('bm-q').oninput=draw;$('bm-all').onchange=draw;draw()}

/* ---------- Scoreboard: the model next to the markets and the outside raters, and its graded record ---------- */
function vScore(){const MR=(DATA.markets||{}).rows||[],M={presR:MR[0]?.price,senD:MR[1]?.price,houseR:MR[2]?.price},E=ENG.top||{},RT=DATA.ratings||{},G=DATA.graded||[];
  const mk=(v)=>v==null||v===''?'—':pct(+v);
  const ctl=[['Presidency (Republican)',DATA.needles.pres,SH.pR_pres,M.presR],['Senate (Democrats control)',P_SEN_D,SH.pD_sen,M.senD],['House (Republican majority)',P_HOU_R,SH.pR_house,M.houseR]];
  const rowsR=[...DATA.senate.map(s=>['Senate',s.code,s.state,s.rating,s.pR]),...DATA.governors.map(g=>['Governor',g.code,`${g.state} ${g.year}`,g.rating,g.pR])].sort((a,b)=>Math.abs(a[4]-.5)-Math.abs(b[4]-.5)).slice(0,24);
  const raters=['Cook','Sabato','Inside Elections'],anyR=Object.keys(RT).length>0;
  const upcoming=[...DATA.governors.filter(g=>g.year==2027||g.year=='2027').map(g=>[`${g.state} governor`,g.state==='Louisiana'?'Oct 9, 2027':'Nov 2, 2027',g.margin,g.pR,g.rating]),...DATA.senate.filter(s=>/2027/.test(s.state)).map(s=>['Minnesota Senate special','Nov 2, 2027',s.margin,s.pR,s.rating])];
  return `<section><div class="sechead"><h2>Scoreboard</h2><div class="sub">The model on the record: with links to the betting markets, next to the professional raters, and graded race by race</div></div>
  <h3 class="block" style="margin-top:0">Control: model and spreadsheet</h3>
  <div class="card scrollx"><table><thead><tr><th>Who wins</th><th class="r">This model (engine)</th><th class="r">Spreadsheet</th><th>Market</th></tr></thead><tbody>
  ${ctl.map(([l,a,b,c],i)=>`<tr><td><b>${l}</b></td><td class="r num"><b>${pct(a)}</b></td><td class="r num">${b==null?'—':pct(b)}</td><td>${kalshiLink(kalshiUrl(['presidency','senate','house'][i]),'Kalshi')}</td></tr>`).join('')}</tbody></table></div>
  <p class="note">Market prices are not shown on this site. Each link opens that contest's market on Kalshi in a new tab. Betting markets are a cross-check, never an input to the model.</p>
  <h3 class="block">Race ratings next to the professionals</h3>
  ${anyR?'':`<p class="note nofold" style="margin-top:0">Cook, Sabato's Crystal Ball and Inside Elections haven't published 2028 ratings yet (checked ${fmtDate(DATA.racesAsof)}). The monthly update looks for them and fills these columns when they do.</p>`}
  <div class="card scrollx"><table><thead><tr><th>Race</th><th>This model</th><th class="r">P(R)</th>${raters.map(r=>`<th>${r}</th>`).join('')}</tr></thead><tbody>
  ${rowsR.map(([o,c,n,r,p])=>{const k=o+'-'+c,x=RT[k]||{};return `<tr class="link" data-go="${o==='Senate'?'senate':'gov'}-${dlow(c)}"><td><b>${esc(n)}</b> <span class="cap">${o}</span></td><td>${pill(r)}</td><td class="r num">${pct(p)}</td>${raters.map(q=>`<td>${x[q]?pill(x[q]):'<span class="cap">—</span>'}</td>`).join('')}</tr>`}).join('')}</tbody></table></div>
  <h3 class="block">On the record for 2027</h3>
  <p class="note nofold" style="margin-top:0">The first real tests come a year early. These are the model's calls today; each is frozen in a snapshot and graded the night it's decided.</p>
  <div class="card scrollx"><table><thead><tr><th>Race</th><th>Election</th><th class="r">Model margin</th><th class="r">P(R)</th><th>Rating</th><th>Result</th></tr></thead><tbody>
  ${upcoming.map(([n,d,m,p,r])=>{const g=G.find(x=>x.race===n);return `<tr><td><b>${esc(n)}</b></td><td>${d}</td><td class="r num ${mcls(m)}">${fmtM(m)}</td><td class="r num">${pct(p)}</td><td>${pill(r)}</td><td>${g?`${fmtM(g.result)} · ${(g.result>0)===(p>0.5)?'right':'wrong'} winner, missed by ${Math.abs(g.result-m).toFixed(1)}`:'<span class="cap">not yet</span>'}</td></tr>`}).join('')}</tbody></table></div>
  ${vPundits()}
  <h3 class="block">Graded so far</h3>
  ${G.length?`<div class="card scrollx"><table><thead><tr><th>Race</th><th class="r">Called</th><th class="r">Result</th><th class="r">Miss</th></tr></thead><tbody>${G.map(g=>`<tr><td>${esc(g.race)}</td><td class="r num">${fmtM(g.model)}</td><td class="r num">${fmtM(g.result)}</td><td class="r num">${Math.abs(g.result-g.model).toFixed(1)}</td></tr>`).join('')}</tbody></table></div>`:`<p class="note nofold" style="margin-top:0">Nothing graded yet in this cycle. Special elections, the 2027 races and every snapshot's calls land here as results come in. The 2026 model's full grade is under Evidence.</p>`}
  </section>`}
/* ---------- v0.13.2: tie, winning paths, primaries war room, contenders, polls, pundits ---------- */
const slugN=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function vTiePaths(){const T=ENG.tie,W=ENG.winpaths;if(!T||!W)return '';
  const chips=L=>L.map(c=>`<span class="pchip">${c}</span>`).join('')||'<span class="cap">none of the seven</span>';
  const col=(side,lab,cls)=>`<div class="card pad"><h4 class="ph4 ${cls}">${lab}</h4><table><tbody>${W[side].slice(0,6).map(p=>`<tr><td>${chips(p.states)}</td><td class="r num"><b>${pct(p.share_of_wins)}</b></td></tr>`).join('')}</tbody></table><p class="cap" style="margin:6px 0 0">Share of that side's wins in the engine's 40,000 elections, by which of the seven battlegrounds (${W.bg.join(', ')}) it carries. States move together, so sweeps are the most common path.</p></div>`;
  return `<section id="paths"><div class="sechead"><h2>Paths to 270</h2><div class="sub">How each side gets there, and what happens if nobody does</div></div>
  <div class="twocol">${col('D','How Democrats win','mD')}${col('R','How Republicans win','mR')}</div>
  <div class="card pad tiecard" style="margin-top:14px"><div><h4 class="ph4">If it ends 269–269</h4>
   <p>A tie happens in <b>${(T.p_tie*100).toFixed(1)}%</b> of the engine's simulations. Then the newly elected House picks the president, one vote per state delegation; 26 wins, and an evenly split delegation casts no vote. (The Senate picks the vice president.)</p>
   <p>Republicans control a majority of delegations in <b>${pct(T.pR_deleg)}</b> of all simulations (median ${T.medR} R to ${T.medD} D)${(ENG.top.pR_house??.5)<0.5?', even though Democrats are favoured to win the House itself,':''} because Republicans hold more of the small states. In the tied simulations, the Republican wins the House vote <b>${pct(T.pR_if_tie)}</b> of the time${T.pD_if_tie>0?` and the Democrat ${pct(T.pD_if_tie)}`:''}${T.pR_if_tie+T.pD_if_tie<0.999?'; the rest deadlock':''}.</p></div>
   <div class="tienum"><b class="mR">${pct(T.pR_if_tie)}</b><span>Republican wins a tie</span></div></div>
  </section>`}

/* primaries war room */
let PR_PARTY='D';
function prChart(P){const race=P.race,names=P.candidates.slice(0,6).map(c=>c.name),W=chartW(760),H=260,pl=44,pr=96,pt=14,pb=30;
  const dates=race.map(x=>new Date(x.date)),t0=dates[0]-0,t1=dates[dates.length-1]-0,maxD=Math.max(P.need*1.08,...race.map(x=>Math.max(...names.map(n=>x.dels[n]||0))));
  const X=d=>pl+(d-t0)/(t1-t0||1)*(W-pl-pr),Y=v=>pt+(1-v/maxD)*(H-pt-pb),COLS=['#2C6FBB','#C0392B','#23867a','#8a6400','#7b5ea7','#5c6775'];
  let s=`<svg viewBox="0 0 ${W} ${H}" class="prchart" role="img" aria-label="Average delegates over the primary calendar">`;
  [0,.25,.5,.75,1].forEach(f=>{const v=Math.round(maxD*f);s+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${pl-6}" y="${Y(v)+4}" text-anchor="end" font-size="10" fill="var(--muted)">${v}</text>`});
  s+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(P.need)}" y2="${Y(P.need)}" stroke="var(--star)" stroke-width="2" stroke-dasharray="5 4"/><text x="${pl+4}" y="${Y(P.need)-5}" font-size="10.5" font-weight="700" fill="var(--gold-ink)">${P.need.toLocaleString()} to win</text>`;
  [...new Set(race.map(x=>x.date.slice(0,7)))].forEach(m=>{const d=new Date(m+'-01');if(d-0<t0)return;s+=`<text x="${X(d)}" y="${H-10}" text-anchor="middle" font-size="10" fill="var(--muted)">${d.toLocaleString('en-US',{month:'short'})}</text>`});
  const labs=[];names.forEach((n,i)=>{const pts=race.map((x,k)=>`${X(dates[k]).toFixed(1)},${Y(x.dels[n]||0).toFixed(1)}`).join(' ');s+=`<polyline points="${pts}" fill="none" stroke="${COLS[i]}" stroke-width="2.4"/>`;
    const last=race[race.length-1].dels[n]||0;labs.push({n,i,last,y:Y(last)+4})});
  labs.sort((a,b)=>a.y-b.y);for(let k=1;k<labs.length;k++)if(labs[k].y-labs[k-1].y<13)labs[k].y=labs[k-1].y+13;
  labs.forEach(l=>{s+=`<text x="${W-pr+6}" y="${l.y.toFixed(1)}" font-size="11" font-weight="700" fill="${COLS[l.i]}">${esc(l.n)} ${l.last}</text>`});
  return s+'</svg>'}
function vPrimaryRoom(){const P=DATA.primary;if(!P)return '';
  return `<section id="warroom" style="padding-top:26px"><div class="toolbar"><div class="tabs" id="pr-party">${[['D','Democrats'],['R','Republicans']].map(([k,l])=>`<button data-p="${k}" class="${PR_PARTY===k?'on':''}">${l}</button>`).join('')}</div></div>
  <div id="pr-body"></div></section>`}
function prBody(){const P=DATA.primary[PR_PARTY],cal=P.contests||[],cs=P.candidates;
  const top=cs.slice(0,6);
  $('pr-body').innerHTML=`<div class="stats" style="margin-top:6px">${statBox('Favourite',esc(cs[0].name),`nominee ${pct(cs[0].p_nominee)}`)}${statBox('Settled by the voting',pct(P.p_clinch_in_primaries),P.clinch_median?`median clinch ${fmtDate(P.clinch_median)}`:'')}${statBox('Contested convention',pct(P.p_contested),'nobody reaches a majority even after endorsements')}${statBox('Delegates',P.total.toLocaleString(),`${P.need.toLocaleString()} to win`)}</div>
  <div class="cflex">${top.map(c=>`<a class="ccard card" href="#candidate-${slugN(c.name)}"><b>${esc(c.name)}</b><span class="num">${pct(c.p_nominee)}</span><small>${c.home||''} · poll ${c.poll}%</small></a>`).join('')}</div>
  <h3 class="block">The delegate race</h3><div class="card pad">${prChart(P)}<p class="cap" style="margin:4px 0 0">Average delegates won after each contest day across ${P.sims.toLocaleString()} simulated primary seasons. Early winners carry momentum, trailing candidates drop out, and their delegates mostly follow their endorsements.</p></div>
  <h3 class="block">The calendar, contest by contest</h3>
  <p class="note nofold" style="margin-top:0"><b>The calendar is a placeholder</b> until the ${PR_PARTY==='D'?'DNC':'RNC'} sets 2028's order and delegate rules: it follows 2024's. The monthly update checks, and changing it is Garrett's call.</p>
  <div class="card scrollx"><table><thead><tr><th>Date</th><th>Contest</th><th class="r">Delegates</th><th>Favourite</th><th class="r">Wins it</th><th>Next</th><th class="r">Expected delegates, favourite</th></tr></thead><tbody>
  ${cal.map(c=>{const e=Object.entries(c.P).sort((a,b)=>b[1]-a[1]);return `<tr><td class="num">${fmtDate(c.date)}</td><td><b>${esc(c.contest)}</b></td><td class="r num">${c.delegates}</td><td><a href="#candidate-${slugN(e[0][0])}">${esc(e[0][0])}</a></td><td class="r num"><b>${pct(e[0][1])}</b></td><td class="cap">${e.slice(1,3).map(x=>`${esc(x[0])} ${pct(x[1])}`).join(' · ')}</td><td class="r num">${(c.dels[e[0][0]]||0).toFixed(1)}</td></tr>`}).join('')}</tbody></table></div>
  <p class="note">"Wins it" counts the seasons where the candidate is still running and finishes first in that contest. Later contests include the seasons where a candidate has already dropped out, so their odds shrink as the calendar goes on.</p>`;
  document.querySelectorAll('#pr-party button').forEach(b=>b.onclick=()=>{PR_PARTY=b.dataset.p;document.querySelectorAll('#pr-party button').forEach(x=>x.classList.toggle('on',x===b));prBody()})}

/* contender pages */
function contenders(){const out=[];['D','R'].forEach(p=>{(DATA.primary?.[p]?.candidates||[]).forEach(c=>{const m=(DATA.matchups.cands||[]).find(x=>x.short===c.name||x.name===c.name);out.push({...c,party:p,full:m?.name||c.name,slug:slugN(c.name)})})});return out}
function vCandidate(slug){const C=contenders().find(x=>x.slug===slug);if(!C)return null;const P=DATA.primary[C.party],rank=P.candidates.findIndex(x=>x.name===C.name)+1;
  const pairs=(DATA.matchups.pairs||[]).filter(x=>(C.party==='R'?x.r:x.d)===C.name).sort((a,b)=>b.n-a.n);
  const sur=C.name.split(' ')[0].replace('.',''),news=(DATA.cands||[]).filter(x=>/^President/.test(x.contest)&&(x.name||'').includes(sur));
  const early=(P.contests||[]).slice(0,8).map(c=>[c.contest,c.date,c.P[C.name]||0]);
  mastPage(esc(C.full),`${C.party==='D'?'Democratic':'Republican'} contender · ${C.home?stName(C.home)+' · ':''}number ${rank} in the primary model`,null);
  return `<section style="padding-top:26px">
  <div class="stats">${statBox('Wins the nomination',pct(C.p_nominee),`${C.party==='D'?'Democratic':'Republican'} primary model`)}${statBox('Most delegates',pct(C.p_most_delegates),'when the voting ends')}${statBox('Average delegates',C.delegates.toLocaleString(),`${P.need.toLocaleString()} needed`)}${statBox('Primary polling',C.poll+'%','decided voters, PollCheck average')}</div>
  <div class="twocol" style="margin-top:14px">
   <div class="card pad"><h4 class="ph4">The early states</h4><table><tbody>${early.map(([n,d,p])=>`<tr><td><b>${esc(n)}</b> <span class="cap">${fmtDate(d)}</span></td><td style="width:45%"><div class="split" style="height:10px"><i style="width:${p*100}%;background:${C.party==='D'?'var(--blue)':'var(--red)'}"></i></div></td><td class="r num"><b>${pct(p)}</b></td></tr>`).join('')}</tbody></table><p class="cap" style="margin:6px 0 0">Chance of winning each contest (placeholder calendar).${C.home?` Home state: ${esc(stName(C.home))}, worth a boost there.`:''}</p></div>
   <div class="card pad"><h4 class="ph4">Head to head, general election</h4>${pairs.length?`<table><thead><tr><th>Against</th><th class="r">Polls</th><th class="r">Average</th></tr></thead><tbody>${pairs.map(x=>`<tr><td><a href="#candidate-${slugN(C.party==='R'?x.d:x.r)}">${esc(C.party==='R'?x.d:x.r)}</a></td><td class="r num">${x.n}</td><td class="r num ${mcls(x.m)}"><b>${fmtM(x.m)}</b></td></tr>`).join('')}</tbody></table><p class="cap" style="margin:6px 0 0">${esc(DATA.matchups.src)}. Pick this matchup on the <a href="#president">President page</a> to see the full map.</p>`:'<p class="note" style="margin:0">No head-to-head polls against a named opponent yet.</p>'}</div>
  </div>
  <h3 class="block">News logged</h3>${news.length?`<div class="card scrollx"><table><tbody>${news.map(x=>`<tr><td class="num">${fmtDate(x.date)}</td><td>${esc(x.event)}</td><td>${esc(x.detail||'')}</td></tr>`).join('')}</tbody></table></div>`:'<p class="note nofold" style="margin-top:0">No announcements logged on the workbook\'s Candidates tab yet.</p>'}
  <p class="note"><a href="#primaries">All contenders and the delegate race</a> · fundraising and endorsements are logged as they come in.</p></section>`}

/* polls hub */
let POLL_GEO='all';
function herding(L){if(L.length<6)return null;const ms=L.map(p=>p.adj??p.m),mu=ms.reduce((a,b)=>a+b,0)/ms.length,sd=Math.sqrt(ms.reduce((a,b)=>a+(b-mu)**2,0)/(ms.length-1));
  const exp=Math.sqrt(L.reduce((a,p)=>a+(4*2500/(p.n||800))*2,0)/L.length)/1.0;return {sd,exp,ratio:sd/exp}}
function vPolls(){const P=DATA.polls||[],geos=[...new Set(P.map(p=>p.geo))],LAT=[...P].sort((a,b)=>String(b.date).localeCompare(String(a.date)))[0];/* newest poll by date; the list is in entry order */
  return `<section style="padding-top:26px">
  <div class="stats">${statBox('Polls logged',P.length,'2028 general election')}${statBox('National average',P.filter(p=>p.geo==='US').length?fmtM(P.filter(p=>p.geo==='US').reduce((a,p)=>a+(p.adj??p.m)*(p.w||0),0)/Math.max(1e-9,P.filter(p=>p.geo==='US').reduce((a,p)=>a+(p.w||0),0))):'—','adjusted for house effects, weighted')}${statBox('Pollsters rated',(DATA.pollsters||[]).length,'grades 0 to 3')}${statBox('Most recent',LAT?fmtDate(LAT.date):'—',LAT?esc(LAT.pollster):'')}</div>
  <div class="toolbar" style="margin-top:14px"><label class="sl" style="flex-direction:row;gap:8px;align-items:center"><span style="font-weight:600">Show</span><select id="pl-geo"><option value="all">All polls</option>${geos.map(g=>`<option value="${esc(g)}">${g==='US'?'National':esc(stName(g)||g)}</option>`).join('')}</select></label></div>
  <div class="card pad" id="pl-chart" style="margin-top:8px"></div>
  <div class="card scrollx" style="margin-top:14px"><table><thead><tr><th>Ended</th><th>Pollster</th><th>Race</th><th>Where</th><th>Pop.</th><th class="r">D</th><th class="r">R</th><th class="r">Margin</th><th class="r">House effect</th><th class="r">Adjusted</th><th class="r">Weight</th></tr></thead><tbody id="pl-body"></tbody></table></div>
  <p class="note">Every 2028 general-election poll logged in the workbook. <b>Adjusted</b> takes out each pollster's measured lean (its house effect, shrunk toward zero until it has a track record); <b>weight</b> combines the pollster's grade, sample size and recency. A campaign- or party-paid poll is marked. Once a race has six or more polls, the page checks for <b>herding</b>: polls agreeing with each other more closely than random sampling allows, a sign that pollsters are adjusting toward the pack.</p>
  <div id="pl-herd"></div>
  ${vIntake()}
  <h3 class="block">Pollster ratings</h3><input type="search" id="pl-q" placeholder="Find a pollster" aria-label="Find a pollster" style="margin-bottom:8px">
  <div class="card scrollx"><table><thead><tr><th>Pollster</th><th class="r">Grade</th><th class="r">Polls rated</th><th class="r">Weight</th><th class="r">House effect used</th></tr></thead><tbody id="pl-rat"></tbody></table></div>
  ${vRegistration()}
  <p class="note" style="display:none"></p><p class="note">Grades and rated-poll counts come from the Pollsters tab (built from published accuracy ratings and graded again on 2026); a house effect is only applied once a pollster has polls logged here.</p></section>`}
function bindPolls(){const P=DATA.polls||[],draw=()=>{const g=$('pl-geo').value,L=P.filter(p=>g==='all'||p.geo===g);
    $('pl-body').innerHTML=L.map(p=>`<tr><td class="num">${fmtDate(p.date)}</td><td><b>${esc(p.pollster)}</b>${p.sponsor?` <span class="tag warn">${esc(p.sponsor)}-paid</span>`:''}</td><td>${esc(p.type)}</td><td>${p.geo==='US'?'National':esc(p.geo)}</td><td>${esc(p.pop||'')}</td><td class="r num">${p.d??''}</td><td class="r num">${p.r??''}</td><td class="r num ${mcls(p.m)}">${fmtM(p.m)}</td><td class="r num">${p.he?sgn(p.he):'—'}</td><td class="r num ${mcls(p.adj)}"><b>${fmtM(p.adj)}</b></td><td class="r num">${(p.w||0).toFixed(2)}</td></tr>`).join('')||'<tr><td colspan="11">No polls for this race yet.</td></tr>';
    // chart: adjusted margins over time with a running weighted average
    const pts=L.filter(p=>p.adj!=null).map(p=>({t:new Date(p.date)-0,m:p.adj,w:p.w||0.1})).sort((a,b)=>a.t-b.t);
    if(pts.length<2){$('pl-chart').innerHTML='<p class="note nofold" style="margin:0">The trend chart starts once a race has two polls.</p>'}else{
      const W=chartW(760),H=220,pl=40,pr=16,pt=12,pb=26,t0=pts[0].t,t1=pts[pts.length-1].t,mx=Math.max(8,...pts.map(p=>Math.abs(p.m)))+2;
      const X=t=>pl+(t-t0)/(t1-t0||1)*(W-pl-pr),Y=m=>pt+(1-(m+mx)/(2*mx))*(H-pt-pb);
      let s=`<svg viewBox="0 0 ${W} ${H}" class="prchart" role="img" aria-label="Poll margins over time"><rect x="${pl}" y="${pt}" width="${W-pl-pr}" height="${Y(0)-pt}" fill="var(--red)" opacity=".05"/><rect x="${pl}" y="${Y(0)}" width="${W-pl-pr}" height="${H-pb-Y(0)}" fill="var(--blue)" opacity=".05"/><line x1="${pl}" x2="${W-pr}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--muted)"/>`;
      [-mx+2,0,mx-2].forEach(v=>{s+=`<text x="${pl-6}" y="${Y(v)+4}" text-anchor="end" font-size="10" fill="var(--muted)">${v===0?'Even':fmtM(Math.round(v))}</text>`});
      const avg=pts.map((p,i)=>{let a=0,b=0;pts.forEach(q=>{if(q.t<=p.t&&p.t-q.t<45*864e5){const k=q.w*Math.exp(-(p.t-q.t)/(20*864e5));a+=k*q.m;b+=k}});return [p.t,a/b]});
      s+=`<polyline points="${avg.map(([t,m])=>`${X(t).toFixed(1)},${Y(m).toFixed(1)}`).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="2.5"/>`;
      pts.forEach(p=>{s+=`<circle cx="${X(p.t).toFixed(1)}" cy="${Y(p.m).toFixed(1)}" r="${(3+p.w*3).toFixed(1)}" fill="${p.m>0?'var(--red)':'var(--blue)'}" fill-opacity=".55" stroke="var(--surface)"/>`});
      s+=`<text x="${pl}" y="${H-8}" font-size="10" fill="var(--muted)">${fmtDate(new Date(t0).toISOString().slice(0,10))}</text><text x="${W-pr}" y="${H-8}" text-anchor="end" font-size="10" fill="var(--muted)">${fmtDate(new Date(t1).toISOString().slice(0,10))}</text>`;
      $('pl-chart').innerHTML=s+`</svg><p class="cap" style="margin:4px 0 0">Dots are polls (bigger = more weight), adjusted for house effects; the line is a weighted average over the previous 45 days.</p>`}
    const hd=herding(L.filter(p=>p.adj!=null&&new Date(p.date)>new Date(Date.now()-90*864e5)));
    $('pl-herd').innerHTML=hd?`<div class="card pad ${hd.ratio<0.6?'warnbox':''}"><b>Herding check:</b> the last 90 days' polls spread ${hd.sd.toFixed(1)} points (standard deviation) against about ${hd.exp.toFixed(1)} expected from sampling alone. ${hd.ratio<0.6?'That is suspiciously tight: pollsters may be herding.':'Nothing unusual.'}</div>`:'';
  };
  const rat=()=>{const q=$('pl-q').value.trim().toLowerCase();$('pl-rat').innerHTML=(DATA.pollsters||[]).filter(r=>!q||r[0].toLowerCase().includes(q)).slice(0,q?400:30).map(r=>`<tr><td>${esc(r[0])}</td><td class="r num"><b>${r[1]??'—'}</b></td><td class="r num">${r[2]??''}</td><td class="r num">${r[3]??''}</td><td class="r num">${r[5]?sgn(r[5]):'—'}</td></tr>`).join('')};
  $('pl-geo').onchange=draw;$('pl-q').oninput=rat;draw();rat()}

/* pundit scoreboard */
let PD_SIDE='all';
function punditRows(){const PJ=DATA.pundits;if(!PJ)return [];const by={};
  PJ.roster.forEach(r=>by[r.name]={...r,n:0,right:0,wrong:0,brier:null,calls:[]});
  PJ.calls.forEach(c=>{const b=by[c.who];if(!b)return;b.n++;c.right?b.right++:b.wrong++;b.calls.push(c)});
  Object.entries(PJ.sources_tab||{}).forEach(([k,v])=>{const b=by[k];if(!b)return;b.n+=v.n;b.right+=v.right;b.wrong+=v.wrong;b.tossup=v.tossup;b.brier=v.brier});
  return Object.values(by)}
function vPundits(){const PJ=DATA.pundits;if(!PJ)return '';
  return `<h3 class="block" id="pundits">Pundit scoreboard</h3>
  <p class="note nofold" style="margin-top:0">${PJ.roster.length} pundits, pollster-commentators and forecasters from the left, the right and the data world, graded on calls a published source attributes to them. <b>2026 was a Democratic wave, so anyone who called one looks good this round</b>; everyone on the list is graded the same way on 2027 and 2028 as their calls come in. "Toss-up" calls count as neither right nor wrong.</p>
  <div class="toolbar"><div class="tabs" id="pd-side">${[['all','Everyone'],['right','Right'],['left','Left'],['nonpartisan','Data and nonpartisan'],['unlabeled','Election Twitter, unlabeled']].map(([k,l])=>`<button data-s="${k}" class="${PD_SIDE===k?'on':''}">${l}</button>`).join('')}</div></div>
  <div class="card scrollx" style="margin-top:8px"><table><thead><tr><th>Who</th><th>Side</th><th>Where</th><th class="r">2026 calls graded</th><th class="r">Right</th><th class="r">Wrong</th><th class="r">Hit rate</th></tr></thead><tbody id="pd-body"></tbody></table></div>
  <div id="pd-calls"></div>`}
function bindPundits(){if(!$('pd-body'))return;const rows=punditRows(),M=DATA.pundits.model;
  const draw=()=>{const L=rows.filter(r=>PD_SIDE==='all'||r.side===PD_SIDE).sort((a,b)=>(b.n>0)-(a.n>0)||((b.right/(b.right+b.wrong||1))-(a.right/(a.right+a.wrong||1)))||b.n-a.n);
    const sideTag=s=>`<span class="sidetag ${s}">${s==='nonpartisan'?'Data':s==='unlabeled'?'Unlabeled':s[0].toUpperCase()+s.slice(1)}</span>`;
    $('pd-body').innerHTML=L.map(r=>{const hr=r.right+r.wrong?r.right/(r.right+r.wrong):null;return `<tr class="link" data-who="${esc(r.name)}"><td><b>${esc(r.name)}</b><div class="cap">${esc(r.kind)} · ${esc(r.why)}</div></td><td>${sideTag(r.side)}</td><td class="cap">${esc(r.platform)}</td><td class="r num">${r.n||'—'}</td><td class="r num">${r.n?r.right:''}</td><td class="r num">${r.n?r.wrong:''}</td><td class="r num">${hr==null?'<span class="cap">not yet</span>':`<b>${pct(hr)}</b>`}${r.brier?`<div class="cap">Brier ${r.brier}</div>`:''}</td></tr>`}).join('')+
      (PD_SIDE==='all'?`<tr class="modelrow"><td><b>${esc(M.name)}</b><div class="cap">For comparison: the 2026 model that missed, graded on 79 races</div></td><td><span class="sidetag model">Model</span></td><td class="cap">this site</td><td class="r num">${M.n}</td><td class="r num">${M.right}</td><td class="r num">${M.wrong}</td><td class="r num"><b>${pct(M.right/(M.right+M.wrong))}</b><div class="cap">Brier ${M.brier}</div></td></tr>`:'');
    document.querySelectorAll('#pd-body tr[data-who]').forEach(tr=>tr.onclick=()=>{const r=rows.find(x=>x.name===tr.dataset.who);
      $('pd-calls').innerHTML=`<div class="card pad" style="margin-top:10px"><h4 class="ph4">${esc(r.name)}: graded calls</h4>${r.calls.length?`<table><thead><tr><th>Contest</th><th>The call</th><th>Outcome</th><th>Source</th></tr></thead><tbody>${r.calls.map(c=>`<tr><td>${esc(c.contest)}</td><td>${esc(c.call)}</td><td>${c.right?'<span class="pill" style="background:var(--teal);color:#fff">Right</span>':'<span class="pill" style="background:#5c6775;color:#fff">Wrong</span>'} <span class="cap">${esc(c.note||'')}${c.error!=null?` · off by ${c.error} seats`:''}</span></td><td class="cap">${esc(c.source)}</td></tr>`).join('')}</tbody></table>`:r.brier?'<p class="note" style="margin:0">Graded race by race on the workbook\'s Sources tab (2026 race calls).</p>':'<p class="note" style="margin:0">No graded calls yet. Calls are logged as published sources report them.</p>'}</div>`;$('pd-calls').scrollIntoView({block:'nearest'})})};
  document.querySelectorAll('#pd-side button').forEach(b=>b.onclick=()=>{PD_SIDE=b.dataset.s;document.querySelectorAll('#pd-side button').forEach(x=>x.classList.toggle('on',x===b));draw()});draw()}

/* shareable maps: #map-pa-r-mi-d */
function mapFromHash(h){const parts=h.slice(4).split('-');Object.keys(PICK).forEach(k=>delete PICK[k]);for(let i=0;i+1<parts.length;i+=2){const c=parts[i].toUpperCase(),w=parts[i+1].toUpperCase();if(byCode[c]&&(w==='R'||w==='D'))PICK[c]=w}}
const mapHash=()=>'map'+Object.entries(PICK).map(([c,w])=>`-${c.toLowerCase()}-${w.toLowerCase()}`).join('');
/* party registration tracker */
function vRegistration(){const R=DATA.registration;if(!R)return '';const rows=Object.entries(R.states).map(([c,L])=>[c,L[L.length-1],L.length>1?L[L.length-2]:null]);
  const edge=x=>x.edge!=null?x.edge:(x.R!=null&&x.D!=null?x.R-x.D:null);
  return `<h3 class="block" id="registration">Party registration tracker</h3>
  <p class="note nofold" style="margin-top:0">${esc(R.note)}</p>
  <div class="card scrollx"><table><thead><tr><th>State</th><th>As of</th><th class="r">Democrats</th><th class="r">Republicans</th><th class="r">Neither</th><th class="r">Edge</th><th class="r">Change since last reading</th><th>Source</th></tr></thead><tbody>
  ${rows.map(([c,x,p])=>{const e=edge(x),pe=p?edge(p):null;return `<tr><td><b>${esc(stName(c))}</b></td><td class="num">${fmtDate(x.date)}</td><td class="r num">${x.D!=null?x.D.toLocaleString():'—'}</td><td class="r num">${x.R!=null?x.R.toLocaleString():'—'}</td><td class="r num">${x.other!=null?x.other.toLocaleString():'—'}</td><td class="r num ${e==null?'':e>0?'mR':'mD'}"><b>${e==null?'—':(e>0?'R +':'D +')+Math.abs(e).toLocaleString()}</b></td><td class="r num">${pe==null||e==null?'<span class="cap">first reading</span>':`${e-pe>0?'R':'D'} ${Math.abs(e-pe).toLocaleString()}`}</td><td class="cap">${esc(x.source)}${x.detail?` · ${esc(x.detail)}`:''}</td></tr>`}).join('')}</tbody></table></div>
  <p class="note">Next states to add: ${esc(R.next.join(', '))}. Registration moves slowly and rolls get cleaned in bursts, so the trend over months matters more than any single reading.</p>`}

/* ---------- The Math: the statistics under the hood ---------- */
const COLV={national:'#2C6FBB',regional:'#23867a',demographic:'#7b5ea7',hispanic:'#b0568f',state:'#8a6400',own:'#C0392B'};
const COLVN={national:'National',regional:'Regional',demographic:'White non-college',hispanic:'Hispanic',state:'State',own:'Race'};
function turnout24(c){const U=NIGHT.c2024[c];return U?U.reduce((a,x)=>a+x[1],0):null}
function kalman(polls){// local-level model: true margin follows a random walk; each poll = truth + noise (sampling x2 for total survey error)
  const P=polls.filter(p=>p.adj!=null).map(p=>({t:Math.floor(new Date(p.date)/864e5),y:p.adj,v:(200/Math.sqrt(p.n||800))**2})).sort((a,b)=>a.t-b.t);
  if(P.length<2)return null;const q=0.15**2,t0=P[0].t,t1=Math.max(P[P.length-1].t,Math.floor(new Date(S.asof)/864e5));
  let m=P[0].y,v=100;const out=[];let k=0;
  for(let t=t0;t<=t1;t++){v+=q;while(k<P.length&&P[k].t===t){const K=v/(v+P[k].v);m+=K*(P[k].y-m);v*=(1-K);k++}out.push([t,m,Math.sqrt(v)])}
  return {out,P}}
function vMath(){const M=ENG.math;if(!M)return '<section><p class="note">The math section needs the engine run.</p></section>';
  const mc=M.mc.rows,lab={pD_pres:'Democrats win the presidency',pD_sen:'Democrats control the Senate',pR_house:'Republicans win the House'};
  const sens=M.sensitivity,maxd=Math.max(...sens.rows.map(r=>Math.abs(r.p-sens.base)));
  const vpRows=Object.entries(M.voterpower).filter(([c])=>c.length===2&&turnout24(c)).map(([c,x])=>{const T=turnout24(c),p=x.piv==null?null:x.piv*x.f0*200/T;return [c,p,T,x]}).filter(r=>r[1]!=null).sort((a,b)=>b[1]-a[1]);
  const oneIn=p=>p>0?'1 in '+(1/p>=1e9?((1/p)/1e9).toFixed(1)+' billion':(1/p)>=1e6?((1/p)/1e6).toFixed(1)+' million':Math.round(1/p).toLocaleString()):'effectively zero';
  const cal=DATA.cal||[],N=cal.reduce((a,b)=>a+b.n,0),ob=cal.reduce((a,b)=>a+b.n*b.hap,0)/(N||1);
  const REL=cal.reduce((a,b)=>a+b.n*(b.said-b.hap)**2,0)/(N||1),RES=cal.reduce((a,b)=>a+b.n*(b.hap-ob)**2,0)/(N||1),UNC=ob*(1-ob),BS=REL-RES+UNC;
  const raceOpts=[...DATA.states.filter(s=>Math.abs(s.margin)<15&&s.code.length===2).map(s=>[`P-${s.code}`,`President: ${s.name}`,s.margin,s.sd]),...DATA.senate.filter(s=>Math.abs(s.margin)<15).map(s=>[`S-${s.code}`,`Senate: ${s.state}`,s.margin,s.sd])];
  return `<section><div class="sechead"><h2>The Math</h2><div class="sub">The statistics under the hood: how sure the simulation is, where the uncertainty comes from, and the tools academic forecasters use</div></div>
  <p class="note nofold" style="margin-top:0">Everything on this page is a diagnostic or an explainer. None of it changes the official odds.</p>

  <h3 class="block">1. How precise is a simulation?</h3>
  <p class="mtext">The engine plays out ${M.mc.n.toLocaleString()} elections. Like any Monte Carlo estimate, its odds carry sampling error: the binomial standard error is √(p(1−p)/N). As a check, the runs are also split into 20 batches; the spread of the batch averages gives the same answer without assuming the runs are independent.</p>
  <div class="card scrollx"><table><thead><tr><th>Outcome</th><th class="r">Engine</th><th class="r">Binomial s.e.</th><th class="r">Batch s.e.</th><th class="r">95% interval</th></tr></thead><tbody>
  ${Object.entries(mc).map(([k,x])=>`<tr><td><b>${lab[k]}</b></td><td class="r num"><b>${(x.p*100).toFixed(1)}%</b></td><td class="r num">±${(x.se_binom*100).toFixed(2)}</td><td class="r num">±${(x.se_batch*100).toFixed(2)}</td><td class="r num">${((x.p-1.96*x.se_batch)*100).toFixed(1)}% to ${((x.p+1.96*x.se_batch)*100).toFixed(1)}%</td></tr>`).join('')}</tbody></table></div>
  <p class="note">So "61%" means 60.7% to 61.7% from simulation noise alone. The model's real uncertainty (what it doesn't know about 2028) is far bigger, and that's what the odds themselves measure.</p>

  <h3 class="block">2. Where the uncertainty comes from</h3>
  <p class="mtext">Each state's simulated margin is a sum of independent surprises: one national, one per region, two for demographic groups ("factors" that move states with more white non-college or more Hispanic residents together), one shared by all of a state's races, and one for the race itself. Their variances add, so each bar shows that piece's share of the total variance.</p>
  <div class="card pad"><div class="vlegend">${Object.entries(COLV).map(([k,c])=>`<span><i style="background:${c}"></i>${COLVN[k]}</span>`).join('')}</div>
  ${M.vardecomp.map(r=>`<div class="vrow"><b>${r.code}</b><div class="vbar">${Object.entries(r.shares).map(([k,v])=>`<i style="width:${(v*100).toFixed(1)}%;background:${COLV[k]}" title="${COLVN[k]||k} ${(v*100).toFixed(0)}%"></i>`).join('')}</div><span class="num">±${r.sd} pts</span></div>`).join('')}</div>
  <p class="note">The national surprise dominates: about three quarters of a swing state's uncertainty is the same for every state. That's why the battlegrounds usually fall together and why sweeps are the most common path to 270.</p>

  <h3 class="block">3. What moves the odds</h3>
  <p class="mtext">A sensitivity test reruns ${'20,000'} elections with one thing changed. Switching an error off shows how much that source of uncertainty is holding the odds near 50–50; nudging a setting shows how fragile the forecast is.</p>
  <div class="card pad">${sens.rows.map(r=>{const d=r.p-sens.base,w=Math.abs(d)/maxd*48;return `<div class="trow"><span class="tk">${esc(r.k)}</span><div class="ttrack"><i class="${d>=0?'tD':'tR'}" style="${d>=0?'left:50%':'right:50%'};width:${w.toFixed(1)}%"></i><b class="tmid"></b></div><span class="num tv">${(r.p*100).toFixed(1)}%</span></div>`}).join('')}
  <p class="cap" style="margin:8px 0 0">Democratic presidency odds; the centre line is the baseline of ${(sens.base*100).toFixed(1)}%. Bars to the right help Democrats.</p></div>

  <h3 class="block">4. What is one vote worth?</h3>
  <p class="mtext">Following Gelman, Silver and Edlin, the chance that one vote decides the presidency is the chance the state is tied to within a vote, times the chance that state then decides the Electoral College. From the engine: (simulations within a point of a tie ÷ 2) × (share of those where flipping the state flips the winner) × (200 ÷ the state's 2024 turnout).</p>
  <div class="card scrollx"><table><thead><tr><th>State</th><th class="r">Chance one vote decides it all</th><th class="r">State decisive when close</th><th class="r">2024 votes</th></tr></thead><tbody>
  ${vpRows.slice(0,12).map(([c,p,T,x])=>`<tr><td><b>${esc(stName(c))}</b></td><td class="r num"><b>${oneIn(p)}</b></td><td class="r num">${pct(x.piv)}</td><td class="r num">${(T/1e6).toFixed(2)}M</td></tr>`).join('')}</tbody></table></div>
  <p class="note">In safe states the chance rounds to nothing, which is the honest math behind campaigns spending almost everything in a handful of states.</p>

  <h3 class="block">5. A poll average the way statisticians build one</h3>
  <p class="mtext">The Polls page uses a weighted average. The textbook alternative is a state-space model with a Kalman filter (the backbone of Drew Linzer's and The Economist's models): the true margin drifts a little each day (a random walk), each poll is the truth plus noise, and the filter blends the two by how noisy each is. Noise here is twice the sampling error, following the finding that real poll error is about twice the reported margin of error.</p>
  <div class="card pad" id="kf-chart"></div>

  <h3 class="block">6. What would a new poll do?</h3>
  <p class="mtext">Bayes' rule with normal distributions: the model's estimate is the prior; a poll is new evidence with its own uncertainty; the result (the posterior) is a weighted average, weighted by precision (1 ÷ variance). The model itself blends polls in a more detailed way, so treat this as the idea, not the exact answer.</p>
  <div class="card pad"><div class="bayesform"><label>Race <select id="by-race">${raceOpts.map(([k,l])=>`<option value="${k}">${esc(l)}</option>`).join('')}</select></label>
   <label>Poll margin, R minus D <input id="by-m" type="number" step="0.5" value="0"></label><label>Sample size <input id="by-n" type="number" step="50" value="800" min="100"></label></div>
   <div id="by-out" class="stats" style="margin-top:12px"></div><p class="cap" id="by-f" style="margin:6px 0 0"></p></div>

  <h3 class="block">7. Grading forecasts: proper scoring rules</h3>
  <p class="mtext">A forecast that says 70% should be right about 70% of the time. The Brier score (the average squared gap between the forecast and what happened, 0 is perfect, 0.25 is a coin flip) rewards that. Murphy's decomposition splits it three ways: <b>reliability</b> (are the stated odds honest? lower is better), <b>resolution</b> (does the forecast separate winners from losers? higher is better) and <b>uncertainty</b> (how hard the races were to begin with).</p>
  <div class="twocol"><div class="card pad" id="rel-chart"></div><div class="card pad"><table><tbody>
   <tr><td>Calls graded</td><td class="r num"><b>${N}</b></td></tr><tr><td>Reliability (lower is better)</td><td class="r num">${REL.toFixed(4)}</td></tr><tr><td>Resolution (higher is better)</td><td class="r num">${RES.toFixed(4)}</td></tr><tr><td>Uncertainty</td><td class="r num">${UNC.toFixed(4)}</td></tr><tr><td><b>Brier score</b> (from the bins)</td><td class="r num"><b>${BS.toFixed(4)}</b></td></tr><tr><td>Skill vs a coin flip</td><td class="r num">${pct(1-BS/0.25)}</td></tr></tbody></table>
   <p class="cap" style="margin:6px 0 0">From the backtest calibration bins (the favourite's stated chance against how often it won). Computed from bins, so it is approximate.</p></div></div>

  <h3 class="block">Methods and sources</h3>
  <ul class="mlist"><li><b>Monte Carlo simulation</b> with a Gaussian factor model (national, regional, white non-college, Hispanic, state and race surprises) and occasional fat-tailed years.</li>
  <li><b>Kalman filter / state-space poll model:</b> Linzer, "Dynamic Bayesian Forecasting of Presidential Elections in the States," <i>Journal of the American Statistical Association</i> (2013).</li>
  <li><b>Total survey error:</b> Shirani-Mehr, Rothschild, Goel and Gelman, "Disentangling Bias and Variance in Election Polls," <i>JASA</i> (2018): poll error is about twice what reported margins of error imply.</li>
  <li><b>Voter power:</b> Gelman, Silver and Edlin, "What Is the Probability Your Vote Will Make a Difference?," <i>Economic Inquiry</i> (2012).</li>
  <li><b>Scoring:</b> Brier (1950), <i>Monthly Weather Review</i>; Murphy (1973), "A New Vector Partition of the Probability Score," <i>Journal of Applied Meteorology</i>.</li></ul>
  </section>`}
function bindMath(){if(!$('kf-chart'))return;
  const K=kalman(DATA.polls.filter(p=>p.geo==='US'));
  if(!K){$('kf-chart').innerHTML='<p class="note nofold" style="margin:0">Needs two national polls.</p>'}else{
    const W=chartW(760),H=230,pl=40,pr=16,pt=12,pb=26,O=K.out,t0=O[0][0],t1=O[O.length-1][0],mx=Math.max(10,...K.P.map(p=>Math.abs(p.y)))+2;
    const X=t=>pl+(t-t0)/(t1-t0||1)*(W-pl-pr),Y=m=>pt+(1-(m+mx)/(2*mx))*(H-pt-pb);
    const band=O.map(([t,m,s])=>`${X(t).toFixed(1)},${Y(m+1.645*s).toFixed(1)}`).join(' ')+' '+O.slice().reverse().map(([t,m,s])=>`${X(t).toFixed(1)},${Y(m-1.645*s).toFixed(1)}`).join(' ');
    let s=`<svg viewBox="0 0 ${W} ${H}" class="prchart" role="img" aria-label="Kalman-filtered national poll average"><line x1="${pl}" x2="${W-pr}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--muted)"/><polygon points="${band}" fill="var(--blue)" opacity=".13"/>`;
    [-mx+2,0,mx-2].forEach(v=>{s+=`<text x="${pl-6}" y="${Y(v)+4}" text-anchor="end" font-size="10" fill="var(--muted)">${v===0?'Even':fmtM(Math.round(v))}</text>`});
    s+=`<polyline points="${O.map(([t,m])=>`${X(t).toFixed(1)},${Y(m).toFixed(1)}`).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="2.4"/>`;
    K.P.forEach(p=>{s+=`<circle cx="${X(p.t).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="4" fill="${p.y>0?'var(--red)':'var(--blue)'}" fill-opacity=".6" stroke="var(--surface)"/>`});
    const L=O[O.length-1];
    $('kf-chart').innerHTML=s+`</svg><p class="cap" style="margin:4px 0 0">National polls (dots, adjusted for house effects) and the filtered estimate with its 90% band. Today: <b>${fmtM(L[1])}</b>, 90% band ${fmtM(L[1]-1.645*L[2])} to ${fmtM(L[1]+1.645*L[2])}. With only ${K.P.length} national polls so far the band is wide; it narrows as polls arrive and widens between them.</p>`}
  // reliability diagram
  const cal=DATA.cal||[];{const W=360,H=300,p=36;const X=v=>p+v*(W-2*p),Y=v=>H-p-v*(H-2*p);
    let s=`<svg viewBox="0 0 ${W} ${H}" class="prchart" role="img" aria-label="Reliability diagram"><line x1="${X(.5)}" y1="${Y(.5)}" x2="${X(1)}" y2="${Y(1)}" stroke="var(--muted)" stroke-dasharray="4 4"/>`;
    [.5,.75,1].forEach(v=>{s+=`<text x="${X(v)}" y="${H-p+16}" text-anchor="middle" font-size="10" fill="var(--muted)">${v*100}%</text><text x="${p-6}" y="${Y(v)+4}" text-anchor="end" font-size="10" fill="var(--muted)">${v*100}%</text>`});
    cal.forEach(b=>{s+=`<circle cx="${X(b.said).toFixed(1)}" cy="${Y(b.hap).toFixed(1)}" r="${(3+Math.sqrt(b.n)).toFixed(1)}" fill="var(--teal)" fill-opacity=".55" stroke="var(--surface)"><title>${b.b}: said ${pct(b.said)}, happened ${pct(b.hap)} (${b.n} calls)</title></circle>`});
    s+=`<text x="${W/2}" y="${H-4}" text-anchor="middle" font-size="10.5" fill="var(--muted)">What the forecast said</text><text x="10" y="${H/2}" font-size="10.5" fill="var(--muted)" transform="rotate(-90 10 ${H/2})" text-anchor="middle">What happened</text>`;
    $('rel-chart').innerHTML=s+'</svg><p class="cap" style="margin:4px 0 0">Dots above the dashed line: the favourites won more often than the forecast said (it was too cautious). Dot size is the number of calls.</p>'}
  // Bayesian calculator
  const draw=()=>{const k=$('by-race').value,opt=k.startsWith('P-')?DATA.states.find(s=>'P-'+s.code===k):DATA.senate.find(s=>'S-'+s.code===k);if(!opt)return;
    const m0=opt.margin,s0=opt.sd,y=+$('by-m').value||0,n=Math.max(100,+$('by-n').value||800),sp=200/Math.sqrt(n);
    const w0=1/s0**2,w1=1/sp**2,m1=(w0*m0+w1*y)/(w0+w1),s1=Math.sqrt(1/(w0+w1));
    $('by-out').innerHTML=[['Before the poll',fmtM(m0),`± ${s0.toFixed(1)} · R wins ${pct(Phi(m0/s0))}`],['The poll',fmtM(y),`± ${sp.toFixed(1)} (n=${n.toLocaleString()}, error doubled)`],['After the poll',fmtM(m1),`± ${s1.toFixed(1)} · R wins ${pct(Phi(m1/s1))}`],['Weight on the poll',pct(w1/(w0+w1)),'precision share']].map(([a,b,c])=>statBox(a,b,c)).join('');
    $('by-f').textContent=`Posterior mean = (prior ÷ ${s0.toFixed(1)}² + poll ÷ ${sp.toFixed(1)}²) ÷ (1 ÷ ${s0.toFixed(1)}² + 1 ÷ ${sp.toFixed(1)}²). The prior's spread includes national uncertainty a single state poll can't remove, so this somewhat overstates what one poll does.`};
  ['by-race','by-m','by-n'].forEach(id=>$(id).oninput=draw);draw()}
/* long explanatory notes fold away behind a toggle; short captions stay */
function foldNotes(root){root.querySelectorAll('p.note').forEach(p=>{if(p.id||p.closest('details')||p.closest('.nofold')||p.textContent.length<240)return;
  const d=document.createElement('details');d.className='more';d.innerHTML='<summary>ⓘ More on this</summary>';p.replaceWith(d);d.appendChild(p)})}

/* ---------- Forecast archive: every frozen forecast, fingerprinted, with a side-by-side diff ---------- */
const ARCH=()=>[...DATA.snapshots,DATA.live];
const fpShort=h=>h?h.slice(0,12):'—';
async function fpCheck(sn){if(!window.crypto?.subtle||!window.TextEncoder)return null;
  const keys=[...DATA.archive.fp_keys].sort(),o={};keys.forEach(k=>o[k]=sn[k]===undefined?null:sn[k]);
  const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(o)));
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('')===sn.fp}
let ARC={a:0,b:null,rel:true};
function vArchive(){const A=ARCH(),B=DATA.archive.builds||[];if(ARC.b==null)ARC.b=A.length-1;
  const opt=sel=>A.map((x,i)=>`<option value="${i}" ${i===sel?'selected':''}>${esc(fmtDate(x.date))}: ${esc(x.label)}</option>`).join('');
  return `<section id="archive"><div class="sechead"><h2>Frozen forecasts</h2><div class="sub">Every forecast this model has frozen, with a fingerprint that proves it hasn't been edited since</div></div>
  <div class="card pad"><p style="margin:0">Each frozen forecast is fingerprinted with <b>SHA-256</b>: its numbers (the national environment, every top-line probability and all 56 state margins) are written out in a fixed order and run through the hash. Change any number, even by a hundredth of a point, and the fingerprint changes completely. Your browser recomputes each one below from the numbers on this page; a <span class="fpok">match</span> means what you're looking at is exactly what was published.</p></div>
  <div class="card scrollx" style="margin-top:12px"><table class="archt"><thead><tr><th>Frozen</th><th>Forecast</th><th class="r">Environment</th><th class="r">Presidency (D)</th><th class="r">Senate (D)</th><th class="r">House (R)</th><th>Fingerprint</th><th>Check</th></tr></thead><tbody>
  ${A.map((x,i)=>`<tr><td class="num">${esc(fmtDate(x.date))}</td><td>${esc(x.label)}</td><td class="r num ${mcls(x.env)}">${fmtM(x.env)}</td><td class="r num">${pct(1-x.pRpres)}</td><td class="r num">${pct(x.pDsen)}</td><td class="r num">${pct(x.pRhouse)}</td><td><code class="fp" title="${esc(x.fp)}">${fpShort(x.fp)}</code></td><td class="fpck" data-i="${i}"><span class="cap">checking…</span></td></tr>`).join('')}</tbody></table></div>
  <h3 class="block">Compare two forecasts</h3>
  <div class="card pad"><div class="archsel"><label>From <select id="arc-a">${opt(ARC.a)}</select></label><label>To <select id="arc-b">${opt(ARC.b)}</select></label><button type="button" class="btn" id="arc-sw">Swap</button><label class="archrel"><span><input type="checkbox" id="arc-rel" ${ARC.rel?'checked':''}> Net out the national swing</span></label></div>
   <div id="arc-out"></div></div>
  ${B.length?`<h3 class="block">Published builds</h3><p class="note nofold" style="margin-top:0">One line per model version, written when the site is built. The workbook fingerprint is the SHA-256 of the exact .xlsx file in the build store, so anyone holding a copy can check it's the one that was published.</p>
  <div class="card scrollx"><table><thead><tr><th>Version</th><th>Published</th><th class="r">Presidency (D)</th><th class="r">Engine</th><th class="r">Senate (D)</th><th class="r">House (R)</th><th>Workbook SHA-256</th><th>Engine output SHA-256</th></tr></thead><tbody>
  ${[...B].reverse().map(b=>`<tr><td><b>${esc(b.version)}</b></td><td class="num">${esc(fmtDate(b.date))}</td><td class="r num">${b.pD_pres!=null?pct(b.pD_pres):'—'}</td><td class="r num">${b.engine_pD_pres!=null?pct(b.engine_pD_pres):'—'}</td><td class="r num">${b.pD_sen!=null?pct(b.pD_sen):'—'}</td><td class="r num">${b.pR_house!=null?pct(b.pR_house):'—'}</td><td><code class="fp" title="${esc(b.workbook_sha256)}">${fpShort(b.workbook_sha256)}</code></td><td><code class="fp" title="${esc(b.engine_sha256)}">${fpShort(b.engine_sha256)}</code></td></tr>`).join('')}</tbody></table></div>`:''}
  <p class="note">Hover a fingerprint to see all 64 characters. To check one yourself: take the forecast's numbers, write them as JSON with the keys sorted and no spaces, and hash the result with any SHA-256 tool.</p></section>`}
function arcDiff(){const A=ARCH(),a=A[ARC.a],b=A[ARC.b];
  const rows=DATA.states.map((s,i)=>({s,a:a.states[i],b:b.states[i]})).filter(x=>x.a!=null&&x.b!=null).map(x=>({...x,d:x.b-x.a-(ARC.rel?(b.env-a.env):0),flip:Math.sign(x.a)!==Math.sign(x.b)&&x.a!==0&&x.b!==0}));
  const D=Object.fromEntries(rows.map(x=>[x.s.code,x]));const big=[...rows].sort((p,q)=>Math.abs(q.d)-Math.abs(p.d));const cap=Math.max(ARC.rel?0.5:2,...rows.map(x=>Math.abs(x.d)));
  const shiftCol=d=>marginColor(d,cap);
  const map=tileSVG(c=>{const x=D[c];if(!x)return null;return [shiftCol(x.d),Math.abs(x.d)>cap*.55?'#fff':'#1B2A41',Math.abs(x.d)<0.05?'·':(x.d>0?'R+':'D+')+Math.abs(x.d).toFixed(1)]},null,'Change in each state\'s margin between the two forecasts');
  const top=(k,f,g)=>{const va=g(a),vb=g(b),d=vb-va;return `<div class="stat"><div class="k">${k}</div><div class="v num">${f(vb)}</div><div class="s">was ${f(va)}${Math.abs(d)>1e-9?` · ${d>0?'+':'−'}${k.includes('environment')?Math.abs(d).toFixed(1)+' pts':Math.abs(d*100).toFixed(1)+' pts'}`:' · no change'}</div></div>`};
  const same=a.fp===b.fp;
  return `${same?'<p class="cap">Same forecast on both sides.</p>':''}<div class="stats">${top('National environment',fmtM,x=>x.env)}${top('Democrat wins presidency',pct,x=>1-x.pRpres)}${top('Democrats hold Senate',pct,x=>x.pDsen)}${top('Republicans win House',pct,x=>x.pRhouse)}</div>
   <div class="row2" style="margin-top:12px"><div class="chart"><h4>How each state moved${ARC.rel?' against the country':''}</h4><div class="cap">${ARC.rel?`The national environment ${Math.abs(b.env-a.env)<0.05?'did not move':'moved '+Math.abs(b.env-a.env).toFixed(1)+' points toward '+(b.env>a.env?'Republicans':'Democrats')}; this shows what's left after taking that out${rows.every(x=>Math.abs(x.d)<0.05)?': every state moved with the country':''}. `:''}Red: toward Republicans. Blue: toward Democrats. Darkest = ${cap.toFixed(1)} points.</div><div id="arc-map">${map}</div></div>
   <div><h4>Biggest moves</h4><div class="scrollx"><table><thead><tr><th>State</th><th class="r">Was</th><th class="r">Now</th><th class="r">${ARC.rel?'Vs. country':'Moved'}</th></tr></thead><tbody>
   ${big.slice(0,12).map(x=>`<tr data-go="${slug(x.s.code)}"><td><b>${esc(x.s.name)}</b>${x.flip?' <span class="pill flippill">flipped</span>':''}</td><td class="r num ${mcls(x.a)}">${fmtM(x.a)}</td><td class="r num ${mcls(x.b)}">${fmtM(x.b)}</td><td class="r num">${Math.abs(x.d)<0.05?'—':(x.d>0?'R ':'D ')+Math.abs(x.d).toFixed(1)}</td></tr>`).join('')}</tbody></table></div>
   <p class="note nofold">${rows.filter(x=>Math.abs(x.d)>=0.05).length} of ${rows.length} states moved${ARC.rel?' differently from the country':''}; ${rows.filter(x=>x.flip).length} changed sides.</p></div></div>`}
function bindArchive(){const draw=()=>{ARC.a=+$('arc-a').value;ARC.b=+$('arc-b').value;$('arc-out').innerHTML=arcDiff();bindTiles($('arc-map'),c=>{const r=DATA.states.findIndex(s=>s.code===c),A=ARCH();return `<b>${esc(stName(c))}</b><br>${fmtM(A[ARC.a].states[r])} → ${fmtM(A[ARC.b].states[r])}`})};
  $('arc-a').onchange=draw;$('arc-b').onchange=draw;$('arc-rel').onchange=()=>{ARC.rel=$('arc-rel').checked;draw()};$('arc-sw').onclick=()=>{const t=$('arc-a').value;$('arc-a').value=$('arc-b').value;$('arc-b').value=t;draw()};draw();
  const A=ARCH();document.querySelectorAll('.fpck').forEach(td=>{fpCheck(A[+td.dataset.i]).then(ok=>{td.innerHTML=ok==null?'<span class="cap">needs a newer browser</span>':ok?'<span class="fpok">✓ match</span>':'<span class="fpbad">✗ changed</span>'}).catch(()=>{td.innerHTML='<span class="cap">could not check</span>'})})}


/* ---------- Model depth (round 3): the refit fundamentals, how states move together, and the Bayesian second opinion ---------- */
function vDepth(){const F=DATA.fundfit,C=DATA.statecorr,B=DATA.bayes;let o='';
  if(F){const f=F.fits.fti_1948_2024,p=F.fits.published_2012,t=F.fits.tfc_1948_2024,c=f.coef,se=f.se;
    const pred=r=>c.intercept+c.netapp*r.netapp+c.gdp*r.gdp+c.fti*r.fti;
    const D=F.data.filter(r=>r.year!==2020),W=520,H=300,pl=40,pb=34,pt=10,pr=12,lo=42,hi=64;
    const X=v=>pl+(v-lo)/(hi-lo)*(W-pl-pr),Y=v=>pt+(1-(v-lo)/(hi-lo))*(H-pt-pb);
    let svg=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Fundamentals model: predicted against actual incumbent-party vote, 1948 to 2024">`;
    for(let v=42;v<=64;v+=4){svg+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${pl-6}" y="${Y(v)+3.5}" text-anchor="end" font-size="10" fill="var(--muted)">${v}</text><text x="${X(v)}" y="${H-pb+14}" text-anchor="middle" font-size="10" fill="var(--muted)">${v}</text>`}
    svg+=`<line x1="${X(lo)}" y1="${Y(lo)}" x2="${X(hi)}" y2="${Y(hi)}" stroke="var(--muted)" stroke-dasharray="4 3"/><line x1="${X(50)}" x2="${X(50)}" y1="${pt}" y2="${H-pb}" stroke="var(--line)"/><line x1="${pl}" x2="${W-pr}" y1="${Y(50)}" y2="${Y(50)}" stroke="var(--line)"/>`;
    D.forEach(r=>{const x=X(pred(r)),y=Y(r.share);svg+=`<circle cx="${x}" cy="${y}" r="5" fill="var(--slate)" stroke="var(--surface)" stroke-width="2"><title>${r.year}: predicted ${pred(r).toFixed(1)}, actual ${r.share.toFixed(1)}</title></circle><text x="${x+7}" y="${y+3.5}" font-size="9.5" fill="var(--fg)">${String(r.year).slice(2)}</text>`});
    svg+=`<text x="${(pl+W-pr)/2}" y="${H-4}" text-anchor="middle" font-size="10.5" fill="var(--muted)">Predicted share of the two-party vote, incumbent party (%)</text><text transform="translate(11 ${(pt+H-pb)/2}) rotate(-90)" text-anchor="middle" font-size="10.5" fill="var(--muted)">Actual (%)</text></svg>`;
    o+=`<h3 class="block" id="fundfit">The fundamentals, refit on 1948–2024</h3>
    <div class="row2"><div class="card pad chart"><h4>Predicted vs actual, 19 elections</h4><div class="cap">Each dot is an election; on the dashed line the model was exactly right. 2020 is left out (see right).</div>${svg}</div>
    <div class="card pad"><table><thead><tr><th></th><th class="r">Published 2012<br><span class="cap">1948–2008</span></th><th class="r">Refit<br><span class="cap">1948–2024</span></th></tr></thead><tbody>
     <tr><td>Starting share</td><td class="r num">${p.coef.intercept}</td><td class="r num"><b>${c.intercept.toFixed(2)}</b> <span class="cap">± ${se.intercept.toFixed(2)}</span></td></tr>
     <tr><td>Per point of net approval</td><td class="r num">${p.coef.netapp}</td><td class="r num"><b>${c.netapp.toFixed(3)}</b> <span class="cap">± ${se.netapp.toFixed(3)}</span></td></tr>
     <tr><td>Per point of GDP growth</td><td class="r num">${p.coef.gdp}</td><td class="r num"><b>${c.gdp.toFixed(3)}</b> <span class="cap">± ${se.gdp.toFixed(3)}</span></td></tr>
     <tr><td>First-term president running</td><td class="r num">${p.coef.fti}</td><td class="r num"><b>${c.fti.toFixed(2)}</b> <span class="cap">± ${se.fti.toFixed(2)}</span></td></tr></tbody></table>
     <p style="font-size:13.5px">Left out one at a time, the refit misses the incumbent party's share by <b>${f.loo_mae.toFixed(1)} points</b> on average (${(2*f.loo_mae).toFixed(1)} on the margin) and calls the wrong popular-vote winner ${f.loo_wrong_winner} times in ${f.years.length}, all in elections decided by under 3 points. It explains ${Math.round(f.r2*100)}% of the variation.</p>
     <p class="note nofold">2020 is out because its second quarter (${F.y2020.gdp.toFixed(0)}% annualized, the pandemic) is far outside anything else: taken at face value the model would have predicted Trump at ${F.y2020.pred_raw.toFixed(0)}%. With growth capped at the worst other quarter (${F.y2020.cap.toFixed(0)}%), it predicts ${F.y2020.pred_capped.toFixed(1)}% against the actual ${F.y2020.actual.toFixed(1)}%.</p></div></div>
    <div class="card pad" style="margin-top:12px"><b>An open question for 2028.</b> The model asks whether a first-term president is running. Abramowitz's newer version asks instead whether the party has held the White House for two terms or more ("time for change"). The two fit history equally well (${f.loo_mae.toFixed(2)} vs ${t.loo_mae.toFixed(2)} points out of sample) because they disagree only in rare cases, and 2028 is one of them: Republicans are in their first term in a row, but the president can't run. With today's placeholder inputs the first version reads <b>${fmtM(f.y2028_placeholder.margin_R)}</b> and the second <b>${fmtM(t.y2028_placeholder.margin_R)}</b>. The model keeps the first until that choice is made.</div>`}
  if(C){const s=C.summary,Q=C.oos,ks=Object.keys(Q).map(Number).sort((a,b)=>a-b),bw=C.best_weight_on_empirical;
    const cell=v=>`<td class="r num" style="color:var(--ink);background:color-mix(in srgb, var(${v>=0?'--slate':'--red'}) ${Math.round(Math.abs(v)*45)}%, transparent)">${v.toFixed(2)}</td>`;
    const tab=(nm,M)=>`<div><h4 class="h4b">${nm}</h4><div class="scrollx"><table class="cmat"><thead><tr><th></th>${C.swing7.states.map(x=>`<th class="r">${x}</th>`).join('')}</tr></thead><tbody>${M.map((row,i)=>`<tr><th>${C.swing7.states[i]}</th>${row.map(cell).join('')}</tr>`).join('')}</tbody></table></div></div>`;
    o+=`<h3 class="block" id="statecorr">How states move together: the model against 1976–2024</h3>
    <div class="card pad"><p style="margin-top:0">When a state moves differently from the country, which other states move with it? From the 12 election-to-election swings since 1976, with each cycle's national swing taken out, states in the same region moved together at an average correlation of <b>${s.within_region.empirical.toFixed(2)}</b>; the model's simulated elections give <b>${s.within_region.model.toFixed(2)}</b>. Across regions: ${s.across_regions.empirical.toFixed(2)} in history, ${s.across_regions.model.toFixed(2)} in the model.</p>
     <div class="stats">${statBox('Same region',s.within_region.empirical.toFixed(2)+' vs '+s.within_region.model.toFixed(2),'history vs model')}${statBox('Best blend',Math.round(bw*100)+'% history','predicts a held-out election best')}${statBox('Presidency with the blend',pct(C.rerun.pD_blend),'Democrat · model alone '+pct(C.rerun.pD_model))}${statBox('Typical state swing',s.sd_relative_swing_by_era['2000-2024'].toFixed(1)+' pts','vs the country, 2000–2024 · model '+s.sd_relative_swing.model_median.toFixed(1))}</div>
     <p class="note nofold">Out of sample (hold out one election, estimate from the other 11, score the held-out pattern), a blend of ${Math.round(bw*100)}% historical correlations and ${100-Math.round(bw*100)}% the model's predicts best; history alone is far too noisy with 12 elections. Swapping that blend into the engine moves the presidency by ${Math.abs((C.rerun.pD_blend-C.rerun.pD_model)*100)<0.1?'less than a tenth of a point':Math.abs((C.rerun.pD_blend-C.rerun.pD_model)*100).toFixed(1)+' points'}, so the model's own structure stays. Its typical state-only move (${s.sd_relative_swing.model_median.toFixed(1)} points) is a little smaller than 2000–2024's (${s.sd_relative_swing_by_era['2000-2024'].toFixed(1)}), though the model predicts states from a weighted lean, which should miss by somewhat less than a plain swing.</p>
     <div class="twocol">${tab('History, 1976–2024',C.swing7.empirical)}${tab('The model',C.swing7.model)}</div>
     <p class="note nofold">With only 12 elections, single pairs in the historical table bounce around a lot (Georgia and North Carolina at 0.88, Pennsylvania and Georgia at −0.46); averages across many pairs are much steadier, which is why the comparison uses them. Data: state results compiled from Wikipedia (jaytimm/PresElectionResults), checked against 538's file for 2000–2024.</p></div>`}
  const HF=DATA.hispfactor,HC=DATA.hispcompare;if(HF&&HC){const p1=x=>(x*100).toFixed(1)+'%',f1=x=>x==null?'—':Number(x).toFixed(1);const t1=HF.tests.states,t2=HF.tests.house,w=HC.with_factor,wo=HC.without;
    o+=`<h3 class="block" id="hispfactor">The Hispanic factor (new in v0.14)</h3><div class="card pad"><p style="margin-top:0">Like the white non-college factor, each simulated election now draws one shared surprise that moves states and House seats in proportion to how far their Hispanic share is from the nation's. The size is <b>0.05 points per point of share</b>: Texas, about 22 points more Hispanic than the country, moves ±1.1 points with it in a typical simulation. Each race's total uncertainty is unchanged; part of its state-only error becomes this shared one.</p>
    <div class="scrollx"><table><thead><tr><th>Held-out test (log-likelihood, higher is better)</th><th class="r">No factor</th><th class="r">0.03</th><th class="r">0.05</th><th class="r">0.10</th><th class="r">0.20</th></tr></thead><tbody>
    <tr><td>State swings 2000–2024, each election held out</td><td class="r num">${f1(t1.baseline)}</td><td class="r num">${f1(t1.by_size['0.03'])}</td><td class="r num"><b>${f1(t1.by_size['0.05'])}</b></td><td class="r num">${f1(t1.by_size['0.1'])}</td><td class="r num">${f1(t1.by_size['0.2'])}</td></tr>
    <tr><td>House seat swings 2024–2026, within states</td><td class="r num">${f1(t2.baseline)}</td><td class="r num">—</td><td class="r num"><b>${f1(t2.by_size['0.05'])}</b></td><td class="r num">${f1(t2.by_size['0.1'])}</td><td class="r num">${f1(t2.by_size['0.2'])}</td></tr></tbody></table></div>
    <p class="note nofold">Counties tell a louder story: within states, heavily Hispanic counties swung about ${Math.abs(HF.realizations['2016->2020 president, counties'].hisp).toFixed(2)} points per point of share toward Republicans from 2016 to 2020 and ${Math.abs(HF.realizations['2020->2024 president, counties'].hisp).toFixed(2)} from 2020 to 2024, and House seats ${Math.abs(HF.realizations['2024->2026 House, seats'].hisp).toFixed(2)} toward Democrats in 2026. A factor that large failed both held-out tests, so the model uses the size the tests chose. Effect today: presidency ${p1(wo.pD_pres)} → ${p1(w.pD_pres)} Democratic, Senate ${p1(wo.pD_sen)} → ${p1(w.pD_sen)}, House ${p1(wo.pR_house)} → ${p1(w.pR_house)} Republican; Arizona, Nevada, Texas and Florida all go the same way in ${p1(w.az_nv_tx_fl_same_way)} of simulations (${p1(wo.az_nv_tx_fl_same_way)} without). Replays of 2016, 2020 and 2024 score the same with or without it.</p></div>`}
  const DT=DATA.distdemo?.test;if(DT){o+=`<h3 class="block" id="distdemo">What district demographics say about 2026</h3>
    <div class="card pad"><p style="margin-top:0">Within each state, did a House seat's make-up predict how far it swung from 2024 to 2026? Across ${DT.seats} contested seats on unchanged lines in ${DT.states} states, each measured against its own state's average:</p>
    <div class="stats">${statBox('White non-college share',`${DT.slope_wnc>0?'+':'−'}${Math.abs(DT.slope_wnc).toFixed(2)}`,`points of swing per point of share, ± ${DT.se.toFixed(2)}: no detectable link`)}${statBox('Hispanic share',`${DT.slope_hisp>0?'+':'−'}${Math.abs(DT.slope_hisp).toFixed(2)}`,`± ${DT.se_hisp.toFixed(2)}: more Hispanic seats swung further toward Democrats`)}</div>
    <p class="note nofold">A seat 20 points more Hispanic than its state's average swung about ${Math.abs(20*DT.slope_hisp).toFixed(1)} points further toward Democrats in 2026. In 2024 the same kinds of places swung the other way, so the model doesn't push any seat in either direction. It is evidence that Hispanic-heavy seats move together, which v0.14's Hispanic factor (below) now captures. The white non-college factor the model already uses for states showed no extra pull seat by seat. Census Bureau, 2024 American Community Survey, 119th Congress districts.</p></div>`}
  if(B&&B.polls_only){const a=B.polls_only,b=B.with_prior,sh=B.sheet;
    const hv=Object.entries(a.house).sort((x,y)=>y[1].mean-x[1].mean);
    o+=`<h3 class="block" id="bayes">A Bayesian poll model, as a second opinion</h3>
    <div class="card pad"><p style="margin-top:0">The spreadsheet averages polls with fixed rules. This model (PyMC, sampled with NUTS) learns them from the polls instead: how fast opinion drifts week to week, how far each pollster leans, how adult and registered-voter samples differ, and how much error there is beyond sampling. It reads ${a.polls} national polls from ${a.pollsters} pollsters.</p>
     <div class="stats">${statBox('Polls alone, today',fmtM(a.now.mean),`90%: ${fmtM(a.now.lo90)} to ${fmtM(a.now.hi90)}`)}${statBox('Spreadsheet poll average',fmtM(sh.poll_avg),'same polls, fixed rules')}${statBox('With the model\'s prior',fmtM(b.now.mean),`starting from ${fmtM(b.prior_mean)} ± ${b.prior_sd}`)}${statBox('Drift',a.drift.mean.toFixed(2)+' pts/week',`by Election Day ± ${a.eday.sd.toFixed(1)} from drift alone`)}</div>
     <p class="note nofold">The two approaches agree to within ${Math.abs(a.now.mean-sh.poll_avg).toFixed(1)} points, which is the check: the spreadsheet's fixed rules aren't distorting the average. With this few polls the house effects are mostly prior (largest: ${esc(hv[0][0])} ${sgn(hv[0][1].mean)}, ${esc(hv[hv.length-1][0])} ${sgn(hv[hv.length-1][1].mean)}, each ± about ${hv[0][1].sd.toFixed(1)}). Diagnostics: R-hat ${a.rhat_max.toFixed(3)}, smallest effective sample ${Math.round(a.ess_min).toLocaleString()}, ${a.divergences} divergent transitions. This reads the workbook and changes nothing in it.</p></div>`}
  return o}

/* ---------- router ---------- */
const PAGE_META={primaries:['The 2028 primaries','The delegate race and every contest, for both parties, from 20,000 simulated primary seasons',null],polls:['Polls','Every 2028 general-election poll, adjusted for house effects, with pollster ratings and a herding check',null],map:['Make a Map','Pick a winner in any state and watch the rest of the map respond, using 4,000 of the engine\'s simulated elections','pres'],benchmarks:['The Presidency','County benchmarks: what each side needs, county by county','pres'],president:['The Presidency','Pick the nominees, move the race, and see every state · primaries below','pres'],senate:['The Senate',`${SEN.length} races: 34 Class 3 seats, the Tennessee special and Minnesota's November 2027 special`,'senate'],house:['The House','All 435 seats, with the competitive ones first','house'],governors:['Governors',`${GOV.length} races: three in November 2027, eleven in November 2028`,null],briefing:['The Briefing','A dated story for every monthly update, newest first',null],changelog:['Change Log','Every version of the model and every build of this site',null],model:['Behind the Model','How it works, the evidence, the engine, turnout and the watch list',null]};
const GAUGE_FOR={pres:()=>gaugeK('Who wins the presidency','President',DATA.needles.pres,SH.pD_pres!=null?echip('D '+pct(SH.pD_pres)):''),senate:()=>gaugeK('Who controls the Senate','Senate',DATA.needles.senate,SH.pD_sen!=null?echip('D '+pct(SH.pD_sen)):''),house:()=>gaugeK('Who controls the House','House',DATA.needles.house,SH.pR_house!=null?echip('R '+pct(SH.pR_house)):'')};
function show(html,nav,title){$('view').innerHTML=html;navDraw(nav);document.title=(title?title+' · ':'')+'2028 Election Model';foldNotes($('view'));bindSearch();bindRibbon();scrollTo(0,0)}
/* ---------- v0.14.1 (Dec 3, 2026): why it moved, the blend, nominee runs, coalition builder, scorecard, poll intake ---------- */
function pp(x,d=1){return x==null?'—':(x*100).toFixed(d)+'%'}
function ppts(x){if(x==null)return '—';const v=x*100;return (Math.abs(v)<0.05?'±':v>0?'+':'−')+Math.abs(v).toFixed(1)}
function httpsLink(u,label){u=String(u||'');return /^https:\/\//.test(u)?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(label||u.replace(/^https:\/\/(www\.)?/,'').split('/')[0])}</a>`:esc(label||'')}
/* ---------- Dec 18, 2026: Kalshi prices and the Kalshi-blended forecast are no longer displayed; the site links out to Kalshi instead ---------- */
const KALSHI_HOME='https://kalshi.com/';
function kalshiSources(){return (DATA.market_links||[]).filter(x=>/^https:\/\/kalshi\.com\//.test(String(x.url||'')))}
function kalshiUrl(contest){const s=kalshiSources().find(x=>String(x.contest).toLowerCase()===contest);return s?s.url:KALSHI_HOME}
function kalshiLink(url,label,cls){return `<a class="${cls||'kalshi-link'}" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(label)} on Kalshi (opens in a new tab)">${esc(label)} <span aria-hidden="true">\u2197</span></a>`}
function kalshiButtons(){const S=kalshiSources();const L=S.length?S.map(x=>[x.url,x.contest]):[[KALSHI_HOME,'Kalshi']];
  return `<div class="kalshi-links">${L.map(([u,l])=>kalshiLink(u,l,'kalshi-btn')).join('')}</div>`}
function vBlendStrip(){const B=DATA.model_compare;if(!B||!B.components||!B.components.engine||!B.components.bayes)return '';const C=B.components;
  const rows=[['President','Democrat wins','pD_pres'],['Senate','Democrats control','pD_sen'],['House','Republicans win','pR_house']];
  return `<div class="card pad blendcard kalshicard"><div class="blendhead"><b>Betting markets</b><span class="cap">See what the betting markets say on Kalshi. Market prices are not shown here, and they are never an input to this model.</span></div>
   ${kalshiButtons()}
   <div class="scrollx" style="margin-top:12px"><table><thead><tr><th>Contest</th><th class="r">Headline (engine)</th><th class="r">Bayesian environment</th></tr></thead><tbody>
   ${rows.map(([l,w,k])=>`<tr><td><b>${l}</b> <span class="cap">${w}</span></td><td class="r num">${pct(C.engine[k])}</td><td class="r num">${pct(C.bayes[k])}</td></tr>`).join('')}
   </tbody></table></div>
   <p class="cap" style="margin:6px 0 0">For comparison: the engine on the Bayesian poll model's environment (${fmtM(B.env.bayes)} against ${fmtM(B.env.sheet)}).</p></div>`}
function attribMoved(x){return x.steps.some(s=>Math.abs(s.pD_pres)>=0.0005||Math.abs(s.pD_sen)>=0.0005||Math.abs(s.pR_house)>=0.0005)}
function waterfallSVG(x,key,lab,party){const W=560,H=190,pl=46,pr=10,pt=14,pb=40;
  const pts=[['Last build',x.start[key]]];let run=x.start[key];x.steps.forEach(s=>{pts.push([s.step,s[key]])});
  const vals=[x.start[key]];x.steps.forEach(s=>{run+=s[key];vals.push(run)});const end=x.end[key];
  let lo=Math.min(...vals,end),hi=Math.max(...vals,end);const pad=Math.max(0.01,(hi-lo)*0.25);lo-=pad;hi+=pad;
  const n=x.steps.length+2,bw=(W-pl-pr)/n,Y=v=>pt+(1-(v-lo)/(hi-lo))*(H-pt-pb);
  let o=`<svg viewBox="0 0 ${W} ${H}" class="wfall" role="img" aria-label="${esc(lab)}: ${pp(x.start[key])} to ${pp(end)}">`;
  const bar=(i,a,b,col,t)=>{const y1=Y(Math.max(a,b)),y2=Y(Math.min(a,b));o+=`<rect x="${pl+i*bw+bw*.18}" y="${y1}" width="${bw*.64}" height="${Math.max(1.5,y2-y1)}" fill="${col}" rx="2"/><text x="${pl+i*bw+bw/2}" y="${y1-4}" text-anchor="middle" class="wfv">${t}</text>`};
  bar(0,lo,x.start[key],'var(--muted)',pp(x.start[key]));
  let c=x.start[key];x.steps.forEach((s,i)=>{const d=s[key],good=party==='D'?d>=0:d<0;bar(i+1,c,c+d,Math.abs(d)<0.0005?'var(--muted)':good?'var(--blue)':'var(--red)',ppts(d));c+=d});
  bar(n-1,lo,end,'var(--ink)',pp(end));
  const names=[x.prev_version,...x.steps.map(s=>s.step.replace('Settings and model changes','Settings and model').replace('Race-by-race changes','Each race').replace('National environment','National environment')),x.version];
  const wrap=t=>{const L=[''];t.split(' ').forEach(w=>{if((L[L.length-1]+' '+w).trim().length>11&&L[L.length-1])L.push(w);else L[L.length-1]=(L[L.length-1]+' '+w).trim()});return L};
  names.forEach((t,i)=>wrap(t).forEach((l,k)=>{o+=`<text x="${pl+i*bw+bw/2}" y="${H-pb+14+k*12}" text-anchor="middle" class="wfl">${esc(l)}</text>`}));
  return o+`</svg>`}
function vMoved(){const A=DATA.attrib;if(!A||!A.length)return '';const L=A[A.length-1],M=[...A].reverse().find(attribMoved);
  const show=M||L;const same=!attribMoved(L);
  return `<div class="card pad movedcard"><div class="blendhead"><b>Why did it move?</b><span class="cap">${same?`Nothing moved from ${esc(L.prev_version)} to ${esc(L.version)}: no setting, environment or race margin changed. The last build that moved anything was ${esc(show.prev_version)} to ${esc(show.version)}:`:`From ${esc(show.prev_version)} to ${esc(show.version)}, split into its causes:`} the engine reruns on the same 40,000 random draws with one kind of change added at a time, most general first.</span></div>
   <div class="wfrow">${[['pD_pres','Presidency, chance Democrats win','D'],['pD_sen','Senate, chance Democrats control','D'],['pR_house','House, chance Republicans win','R']].map(([k,l,p])=>`<div><div class="cap" style="margin-bottom:2px">${l}</div>${waterfallSVG(show,k,l,p)}</div>`).join('')}</div>
   ${show.movers&&show.movers.length?`<p class="cap" style="margin:6px 0 0">Races that moved on their own (beyond the national shift): ${show.movers.slice(0,6).map(m=>`${esc(m.race)} ${esc(m.code)} ${m.own_move>0?'R+':'D+'}${Math.abs(m.own_move).toFixed(1)}`).join(', ')}.</p>`:''}
   <p class="cap" style="margin:6px 0 0">Every build's split is on <a href="#model-math">The Math</a>. Code: engine/attrib.py.</p></div>`}
function vNominees(){const N=DATA.nominees;if(!N||!N.pairs)return '';const P=[...N.pairs].sort((a,b)=>b.p_pair-a.p_pair);
  return `<section id="nominees"><div class="sechead"><h2>Every plausible pairing, through the full engine</h2><div class="sub">Each pair's candidate effect and home states run through all 40,000 simulated elections, with the Senate and House drawn alongside</div></div>
  <div class="stats">${statBox('No nominees yet (the headline)',pct(N.generic.pD_pres),'Democrat wins the presidency')}${statBox('Averaged over the likely pairs',pct(N.weighted.pD_pres),`each pair weighted by the primary model's odds; covers ${Math.round(N.weighted_share*100)}% of matchups`)}${statBox('Senate, same average',pct(N.weighted.pD_sen),'Democrats control')}${statBox('House, same average',pct(N.weighted.pR_house),'Republicans win')}</div>
  <div class="card scrollx" style="margin-top:12px"><table><thead><tr><th>Republican</th><th>Democrat</th><th class="r">Chance it's this pair</th><th class="r">Polls</th><th class="r">Candidate effect</th><th class="r">Democrat wins</th><th class="r hs">Median R electoral votes</th><th class="r hs">Senate, D control</th><th class="r hs">House, R win</th><th class="hs">Tipping state</th></tr></thead><tbody>
  ${P.map(x=>`<tr class="link" data-mu="${esc(x.R+'|'+x.D)}"><td><b>${esc(x.R)}</b> <span class="cap">${esc(x.R_home||'')}</span></td><td><b>${esc(x.D)}</b> <span class="cap">${esc(x.D_home||'')}</span></td><td class="r num">${pp(x.p_pair)}</td><td class="r num">${x.polls||'—'}</td><td class="r num ${x.polled?mcls(x.effect):''}">${x.polled?fmtM(x.effect):'<span class="cap">none</span>'}</td><td class="r num"><b style="color:${x.pD_pres>=.5?'var(--blue)':'var(--red)'}">${pct(x.pD_pres)}</b></td><td class="r num hs">${Math.round(x.medEV_R)}</td><td class="r num hs">${pct(x.pD_sen)}</td><td class="r num hs">${pct(x.pR_house)}</td><td class="hs">${esc(x.tipping)}</td></tr>`).join('')}</tbody></table></div>
  <p class="note">Click a row to load it in the matchup panel above. The candidate effect is how far that pair's head-to-head polls sit from the field, kept in proportion to how many there are; pairs with no head-to-head polls get none and move only through home states (${N.hsP} points). The Senate and House keep their generic margins, because there is no evidence yet for how much a nominee drags the ticket; they move only because each simulated election shares its national and regional errors. Code: engine/nominees.py.</p></section>`}
function bindNominees(){document.querySelectorAll('tr[data-mu]').forEach(tr=>tr.onclick=()=>{const [r,d]=tr.dataset.mu.split('|');const R=$('mu-r'),D=$('mu-d');if(!R||!D)return;
  if(![...R.options].some(o=>o.value===r)||![...D.options].some(o=>o.value===d))return;R.value=r;D.value=d;R.dispatchEvent(new Event('change'));$('racepanel').scrollIntoView({behavior:'smooth'})})}
/* coalition builder */
const CB={t:{},m:{}};
function cbDeltas(){const C=DATA.coalitions,G=C.groups.map(g=>g.key),out={};let nb=0,nn=0,vb=0,vn=0;
  for(const [code,s] of Object.entries(C.states)){let b=0,n=0,wb=0,wn=0;
    for(const g of G){const v0=s.cvap[g]*s.turnout[g]/100,t1=Math.max(5,Math.min(98,s.turnout[g]+(CB.t[g]||0))),v1=s.cvap[g]*t1/100;
      b+=v0*s.margin[g];wb+=v0;n+=v1*(s.margin[g]+(CB.m[g]||0));wn+=v1}
    out[code]=n/wn-b/wb;nb+=b;vb+=wb;nn+=n;vn+=wn}
  return {st:out,nat:nn/vn-nb/vb}}
function cbCalc(d){const D=mdLoad();if(!D)return null;const dj=D.codes.map(c=>Math.round(2*(d[c]??d[c.split('-')[0]]??0)));
  let w=0,tie=0;const evs=new Int32Array(D.n),cR=new Float64Array(D.k);
  for(let r=0;r<D.n;r++){const o=r*D.k;let ev=0;for(let j=0;j<D.k;j++)if(D.a[o+j]+dj[j]>0){ev+=D.ev[j];cR[j]++}evs[r]=ev;if(ev>=270)w++;else if(ev===269)tie++}
  const s=[...evs].sort((a,b)=>a-b);const pS={};D.codes.forEach((c,j)=>pS[c]=cR[j]/D.n);return {pR:w/D.n,pD:(D.n-w-tie)/D.n,ev50:s[D.n>>1],pS}}
const CB_PRE=[['2024 as it was',{}],['Hispanic voters swing back to 2020',{m:{hisp:-18}}],['Black turnout like 2012',{t:{black:6.6}}],['Non-college whites stay home',{t:{wnc:-5}}],['College whites swing further left',{m:{wcol:-6}}]];
function vCoalBuilder(){const C=DATA.coalitions;if(!C||!DATA.mapdraws)return '';
  return `<section id="coalition-builder"><div class="sechead"><h2>Build a coalition</h2><div class="sub">Change who turns out and how each group splits; every state's margin and the engine's 4,000 simulated maps follow</div></div>
  <div class="toolbar">${CB_PRE.map(([l],i)=>`<button class="btn" data-cbp="${i}">${l}</button>`).join('')}</div>
  <div class="row2" style="margin-top:8px"><div class="card pad"><table class="cbtab"><thead><tr><th>Group</th><th class="r">Share of 2024 voters</th><th>Turnout, points</th><th>Margin, points (R+)</th></tr></thead><tbody>
   ${C.groups.map(g=>`<tr><td><b>${esc(g.label)}</b><div class="cap">2024: ${fmtM(C.national.margin[g.key])}</div></td><td class="r num">${C.national.share_of_voters[g.key].toFixed(1)}%</td>
    <td><input type="range" min="-12" max="12" step="0.5" value="0" id="cbt-${g.key}" aria-label="${esc(g.label)} turnout change"><span class="num cbv" id="cbtv-${g.key}">0</span></td>
    <td><input type="range" min="-30" max="30" step="1" value="0" id="cbm-${g.key}" aria-label="${esc(g.label)} margin change"><span class="num cbv" id="cbmv-${g.key}">0</span></td></tr>`).join('')}</tbody></table></div>
   <div><div class="stats" id="cb-stats" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"></div><div id="cb-map" style="margin-top:8px"></div></div></div>
  <div class="card scrollx" style="margin-top:12px"><table><thead><tr><th>State</th><th class="r">Shift from your coalition</th><th class="r">Chance Republican carries it, before</th><th class="r">After</th></tr></thead><tbody id="cb-swing"></tbody></table></div>
  <p class="note">How it works: each state's eligible voters (Census citizen voting-age population, 2019-2023) are split into six groups; each group votes at its 2024 rate in that state (Census Current Population Survey, November 2024) and splits as it did nationally (Pew Research Center's validated 2024 voters), with one shift per state, on every group but Black voters, so the groups add up to the state's real 2024 result. Your sliders change a group's turnout rate or its margin everywhere; the change in each state's margin is added to the engine's simulated elections and the odds are counted again. The page carries 4,000 of the engine's 40,000 simulated elections, so its starting odds can sit a point from the headline. Presets: Hispanic voters back to their 2020 split (Pew: 59-38 Biden, against 51-48 Harris in 2024); Black turnout back to 2012 (66.2% of citizens voted then, 59.6% in 2024, Census). It moves the forecast only on this page. ${C.sources.map(s=>httpsLink(s.url,s.what)).join(' · ')}. Code: analysis/coalitions.py.</p></section>`}
function bindCoal(){const C=DATA.coalitions;if(!C||!$('cb-stats'))return;const G=C.groups.map(g=>g.key);const base=cbCalc({});
  const draw=()=>{G.forEach(g=>{CB.t[g]=+$('cbt-'+g).value;CB.m[g]=+$('cbm-'+g).value;$('cbtv-'+g).textContent=(CB.t[g]>0?'+':'')+CB.t[g];$('cbmv-'+g).textContent=(CB.m[g]>0?'+':'')+CB.m[g]});
    const d=cbDeltas(),R=cbCalc(d.st);
    $('cb-stats').innerHTML=statBox('Popular-vote shift',fmtM(d.nat),'from your coalition')+statBox('Democrat wins the presidency',`${pct(R.pD)}`,`was ${pct(base.pD)}`)+statBox('Median Republican electoral votes',R.ev50,`was ${base.ev50}`)+statBox('Republican wins',pct(R.pR),`was ${pct(base.pR)}`);
    const el=$('cb-map');el.innerHTML=tileSVG(c=>{const s=byCode[c];if(!s)return null;const m=s.margin+(d.st[c]??d.st[c.split('-')[0]]??0);return [marginColor(m),tileInk(m),fmtM(m)]},null,'State margins under your coalition');
    bindTiles(el,c=>{const s=byCode[c],dd=d.st[c]??d.st[c.split('-')[0]]??0;return `<b>${esc(s.name)}</b><br>Model ${fmtM(s.margin)} → <b>${fmtM(s.margin+dd)}</b><br>P(Republican) ${pct(base.pS[c])} → <b>${pct(R.pS[c])}</b>`});
    const sw=Object.keys(R.pS).filter(c=>!c.includes('-')).map(c=>[c,R.pS[c]-base.pS[c]]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,12);
    $('cb-swing').innerHTML=sw.map(([c,x])=>`<tr><td><b>${esc(byCode[c]?.name||c)}</b></td><td class="r num ${mcls(d.st[c])}">${fmtM(d.st[c])}</td><td class="r num">${pct(base.pS[c])}</td><td class="r num"><b>${pct(R.pS[c])}</b></td></tr>`).join('')};
  G.forEach(g=>{$('cbt-'+g).oninput=draw;$('cbm-'+g).oninput=draw});
  document.querySelectorAll('[data-cbp]').forEach(b=>b.onclick=()=>{const p=CB_PRE[+b.dataset.cbp][1];G.forEach(g=>{$('cbt-'+g).value=(p.t||{})[g]||0;$('cbm-'+g).value=(p.m||{})[g]||0});draw()});draw()}
/* the 2027 scorecard */
function vCalls(){const S=DATA.scorecard;if(!S||!S.calls)return '';
  const rows=S.races.map(r=>{const cs=S.calls.filter(c=>c.race===r.id),last=cs[cs.length-1],g=(S.graded||{})[r.id]||{};
    return `<tr><td><b>${esc(r.label)}</b><div class="cap">${r.cutoff?`${esc(r.cutoff)} primary, ${esc(r.election)} runoff`:esc(r.election)}</div></td><td class="r num">${last?`<b style="color:${last.pR>=.5?'var(--red)':'var(--blue)'}">${last.pR>=.5?'R':'D'} ${pct(Math.max(last.pR,last.pD))}</b>`:'—'}</td><td class="r num ${last?mcls(last.margin_R):''}">${last?fmtM(last.margin_R):'—'}</td><td class="r num">${cs.length}</td><td>${g.result?`${esc(g.result.winner)} won`:'not yet decided'}</td><td class="r num">${g.official_grade?g.official_grade.brier.toFixed(3):'—'}</td></tr>`}).join('');
  return `<section id="calls"><div class="sechead"><h2>Our 2027 calls, on the record</h2><div class="sub">Registered in advance with every build, fingerprinted so none can be edited afterwards, and graded when the votes are counted</div></div>
  <div class="card scrollx"><table><thead><tr><th>Race</th><th class="r">Latest call</th><th class="r">Margin</th><th class="r">Calls registered</th><th>Result</th><th class="r">Brier score</th></tr></thead><tbody>${rows}</tbody></table></div>
  <details style="margin-top:10px"><summary><b>Every call with its fingerprint</b> <span class="cap">· ${S.calls.length} so far</span></summary><div class="card scrollx" style="margin-top:8px"><table><thead><tr><th>Race</th><th>Version</th><th>Registered</th><th class="r">Chance Republican wins</th><th class="r">Margin</th><th>SHA-256</th></tr></thead><tbody>
  ${[...S.calls].reverse().map(c=>`<tr><td>${esc(c.race)}</td><td>${esc(c.version)}</td><td class="num">${esc(c.registered)}</td><td class="r num">${pp(c.pR)}</td><td class="r num ${mcls(c.margin_R)}">${fmtM(c.margin_R)}</td><td class="num fp">${esc(c.sha256)}</td></tr>`).join('')}</tbody></table></div></details>
  <p class="note">The official call for each race is the last one registered at least a day before its election day; every earlier call is graded too. The fingerprint is the SHA-256 of the call written as sorted, compact JSON (race, version, date, odds, margin), so anyone with the file can recompute it. Brier score: 0 is perfect, 0.25 is a coin flip. Louisiana holds one all-party primary on Oct 9, 2027 and a Nov 20 runoff if no one wins a majority, so its official call is the last one before Oct 9. Code: engine/scorecard.py.</p></section>`}
/* poll intake log */
function vIntake(){const L=[...(DATA.intake||[])].reverse();
  const tag=s=>s==='enter'?'<span class="tag ok">entered</span>':s==='skip'?'<span class="tag">already logged</span>':'<span class="tag warn">not entered</span>';
  return `<h3 class="block">Automatic poll intake</h3>
  ${L.length?`<div class="card scrollx"><table><thead><tr><th>Added</th><th></th><th>Poll</th><th class="r">D–R</th><th>Flags</th><th>Source</th></tr></thead><tbody>${L.map(x=>`<tr><td class="num">${esc(x.when)}</td><td>${tag(x.status)}</td><td><b>${esc(x.pollster)}</b> <span class="cap">${esc(x.race)} · ${esc(x.geo)} · ${esc(x.pop||'')} · ended ${esc(String(x.date).slice(0,10))}</span></td><td class="r num">${esc(x.dem)}–${esc(x.rep)}</td><td style="font-size:12px">${x.flags&&x.flags.length?x.flags.map(esc).join('; '):'—'}</td><td>${httpsLink(x.source)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="card pad"><p class="note nofold" style="margin:0">No polls have come through the automatic intake yet. From the next scheduled update on, new polls are entered with their source link, and anything odd is flagged here rather than dropped.</p></div>'}
  <p class="note">The scheduled updates enter new polls automatically (scrub/poll_intake.py). A poll is not entered if it has no source link, is for a race the model doesn't track, or is already logged. Everything else goes in, with flags for an outlier (more than 2.5 standard deviations from the race's average), a small sample, an unrated pollster, a party-paid poll, an old poll, odd totals, or a likely revision of an earlier release.</p>`}
/* model depth, part 2 */
function vDepth2(){const BL=DATA.btlong,LM=DATA.leanmid,A=DATA.attrib;let o='';
  if(BL){o+=`<section id="backtest-long"><div class="sechead"><h2>Seven elections, 2000-2024</h2><div class="sub">The presidential model rebuilt as it would have stood on each election eve, with today's settings</div></div>
   <div class="card scrollx"><table><thead><tr><th>Election</th><th class="r">Final national poll average</th><th class="r">Result</th><th class="r">Chance the model gave the winner</th><th class="r">Actual electoral votes inside the 80% range?</th></tr></thead><tbody>
   ${BL.by_year.map(y=>`<tr><td><b>${y.year}</b></td><td class="r num ${mcls(y.natpoll)}">${fmtM(y.natpoll)}</td><td class="r num ${mcls(y.actual_nat)}">${fmtM(y.actual_nat)}</td><td class="r num"><b>${pct(y.p_actual_winner)}</b></td><td class="r">${y.ev_in80?'Yes':'No'}</td></tr>`).join('')}</tbody></table></div>
   <div class="stats" style="margin-top:10px">${statBox('States inside their 80% range',pct(BL.base.coverage80),`${BL.base.states} state results; 80% would be exact`)}${statBox('States with polls',pct(BL.base.coverage80_polled),`${BL.base.n_polled} results`)}${statBox('States without polls',pct(BL.base.coverage80_unpolled),`${BL.base.n_unpolled} results`)}${statBox('Average miss',BL.miss.polled+' pts',`polled states; ${BL.miss.unpolled} unpolled`)}</div>
   <div class="card scrollx" style="margin-top:10px"><table><thead><tr><th>All errors scaled by</th><th class="r">Brier score, states</th><th class="r">Inside 80% range</th><th class="r">Presidency log score, seven elections</th></tr></thead><tbody>
   ${[['0.8',BL.scale_scan['0.8']],['0.9',BL.scale_scan['0.9']],['1.0 (today)',BL.base],['1.1',BL.scale_scan['1.1']],['1.2',BL.scale_scan['1.2']]].map(([l,x])=>`<tr${l.startsWith('1.0')?' class="base"':''}><td>${l}</td><td class="r num">${x.brier.toFixed(4)}</td><td class="r num">${pct(x.coverage80)}</td><td class="r num">${x.pres_log.toFixed(3)}</td></tr>`).join('')}</tbody></table></div>
   <p class="note"><b>Verdict.</b> ${esc(BL.verdict.scale)} ${esc(BL.verdict.sigX)}. ${esc(BL.note)} Code: analysis/backtest_long.py.</p></section>`}
  if(LM){o+=`<section id="lean-midterm"><div class="sechead"><h2>Does the midterm help predict the next presidential map?</h2><div class="sub">State lean predicted for 2008-2024 from the two presidential results before it and the midterm in between</div></div>
   <div class="card scrollx"><table><thead><tr><th>Weights: last presidential / the one before / midterm</th><th class="r">Average miss in state lean (pts)</th>${['2008','2012','2016','2020','2024'].map(y=>`<th class="r hs">${y}</th>`).join('')}</tr></thead><tbody>
   ${LM.named.map(r=>`<tr${r.weights.join()==='0.8,0.1,0.1'?' class="base"':''}><td>${r.weights.map(w=>w.toFixed(2)).join(' / ')}${r.weights.join()==='0.8,0.1,0.1'?' <span class="cap">(today)</span>':''}</td><td class="r num"><b>${r.miss_all.toFixed(2)}</b></td>${Object.values(r.by_year).map(v=>`<td class="r num hs">${v.toFixed(2)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
   <p class="note"><b>Verdict.</b> ${esc(LM.verdict)} Held out one election at a time, the best weights averaged a ${LM.loyo_total.picked.toFixed(2)}-point miss against ${LM.loyo_total.current.toFixed(2)} for today's. Midterm results come from the Senate race (or governor) in 538's poll file, ${Object.values(LM.coverage).join(', ')} states in 2006-2022. Code: analysis/lean_midterm.py.</p></section>`}
  if(A&&A.length){o+=`<section id="attrib-history"><div class="sechead"><h2>Why each build moved</h2><div class="sub">Every build's change in the odds, split into its causes on the same random draws</div></div>
   <div class="card scrollx"><table><thead><tr><th>Build</th><th>Cause</th><th class="r">Presidency, D</th><th class="r">Senate, D</th><th class="r">House, R</th></tr></thead><tbody>
   ${[...A].reverse().map(x=>x.steps.map((s,i)=>`<tr${i===0?' class="grp"':''}><td>${i===0?`<b>${esc(x.prev_version)} → ${esc(x.version)}</b>`:''}</td><td>${esc(s.step)}</td><td class="r num">${ppts(s.pD_pres)}</td><td class="r num">${ppts(s.pD_sen)}</td><td class="r num">${ppts(s.pR_house)}</td></tr>`).join('')).join('')}</tbody></table></div></section>`}
  return o}

function route(){
  let h=decodeURIComponent(location.hash.slice(1))||'home';hideTip();nightStop();
  const orig=h;if(OLD[h])h=OLD[h];
  const race=(pre,fn,nav,label)=>{if(!h.startsWith(pre))return false;const code=h.slice(pre.length).toUpperCase(),html=fn(code);if(!html)return false;show(html,nav,label(code));return true};
  if(h.startsWith('state-')){const code=h.slice(6).toUpperCase(),html=vState(code);if(html){show(html,'president',byCode[code].name);bindCountyMap('st-cmap',code.split('-')[0]);return}}
  if(race('senate-',vSenateRace,'senate',c=>'Senate: '+stName(c)))return;
  if(race('gov-',vGovRace,'governors',c=>'Governor: '+stName(c)))return;
  if(race('house-',vHouseRace,'house',c=>c))return;
  if(h.startsWith('candidate-')){const html=vCandidate(h.slice(10));if(html){show(html,'primaries',contenders().find(x=>x.slug===h.slice(10)).full);return}}
  if(h.startsWith('map-')){mapFromHash(h);const M=PAGE_META.map;mastPage(M[0],M[1],GAUGE_FOR[M[2]]());show(vMap(),'map','Your Map');bindMap();return}
  if(h==='election-night'){mastPage('Election Night','Play a simulated 2028 night, build your own scenario, or replay 2020 and 2024 county by county',null);show(vNight(),'election-night','Election Night');bindNight();return}
  if(h==='model'||h.startsWith('model-')){const tab=MTABS.find(t=>'model-'+t[0]===h)?h.slice(6):'how';const M=PAGE_META.model;mastPage(M[0],M[1],null);show(vModel(tab),'model',MTABS.find(t=>t[0]===tab)[1]);if(tab==='watch')bindWatch();if(tab==='scoreboard')bindPundits();if(tab==='math')bindMath();if(tab==='turnout')bindCoal();return}
  if(PAGE_META[h]){const M=PAGE_META[h];mastPage(M[0],M[1],M[2]?GAUGE_FOR[M[2]]():null);
    if(h==='map'){show(vMap(),'map','Make a Map');bindMap();return}
    if(h==='primaries'){show(vPrimaryRoom()+vPrimaries(),'primaries','Primaries');prBody();return}
    if(h==='polls'){show(vPolls(),'polls','Polls');bindPolls();return}
    if(h==='president'||h==='benchmarks'){show(vPresident(),'president','President');bindPresident();if(orig==='primaries'||h==='benchmarks')requestAnimationFrame(()=>$(h==='benchmarks'?'benchmarks':'primaries')?.scrollIntoView({block:'start'}));return}
    if(h==='senate'){show(vSenate(),'senate','Senate');bindSenate();return}
    if(h==='house'){show(vHouse(),'house','House');bindHouse();return}
    if(h==='governors'){show(vGovernors(),'governors','Governors');bindGovernors();return}
    if(h==='briefing'){show(vBriefing(),'briefing','Briefing');return}
    if(h==='changelog'){show(vChangelog(),'changelog','Change Log');return}}
  if(h==='archive'){mastPage('Forecast archive','Every frozen forecast, fingerprinted, and a side-by-side diff of any two',null);show(vArchive(),'changelog','Forecast archive');bindArchive();return}
  mastHome();show(vHome(),'home','');
}
function navDraw(active){$('nav').innerHTML=PAGES.map(([id,l])=>`<a href="#${id}" class="${active===id?'on':''}">${l}</a>`).join('')}
document.addEventListener('click',e=>{const a=e.target.closest('a[data-hq]');if(a){const v=a.dataset.hq;setTimeout(()=>{const q=$('hq');if(q){q.value=v;q.dispatchEvent(new Event('input'))}},60)}
  const tr=e.target.closest('tr[data-go]');if(tr&&!e.target.closest('a'))location.hash=tr.dataset.go});
// toggle groups: keep aria-pressed in step with the visual 'on' state, for screen readers
const syncPressed=root=>root.querySelectorAll('.tabs[role=group] button,.seg button').forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('on')));
document.addEventListener('click',e=>{if(e.target.closest('.tabs[role=group],.seg'))setTimeout(()=>syncPressed(document),0)});
new MutationObserver(()=>syncPressed(document)).observe(document.getElementById('view'),{childList:true});
/* Site 37 polish (presentation only): headline numbers shrink to fit their box instead of spilling or wrapping mid-value,
   short numeric table cells never break, and a table wider than its card scrolls inside it with a fade at the edge. */
const FIT_SEL='.stat .v,.rcv,.raceout .v,.outs .o .v,a.ccard .num,.np-t';
function fitBox(el){if(el.dataset.fs0===undefined)el.dataset.fs0=el.style.fontSize;el.style.fontSize=el.dataset.fs0;const cs=getComputedStyle(el);if(cs.display==='inline')return;const w=el.clientWidth;if(!w||!el.textContent.trim())return;
  let fs=parseFloat(cs.fontSize);const min=Math.max(14,Math.round(fs*.5));el.style.whiteSpace='nowrap';
  for(let i=0;i<60&&el.scrollWidth>w+1&&fs>min;i++){fs-=1;el.style.fontSize=fs+'px'}
  el.style.whiteSpace=''}
function nowrapNums(root){root.querySelectorAll('td,th,td>b,td>span,td>div.cap,p>b').forEach(el=>{if(el.classList.contains('nw')||el.classList.contains('fp')||el.children.length>2)return;const t=el.textContent.trim();if(t.length<=16&&/\d/.test(t))el.classList.add('nw')})}
function scrollTables(root){root.querySelectorAll('table').forEach(t=>{const p=t.parentElement;if(!p)return;for(let a=p;a&&a!==document.body;a=a.parentElement){const o=getComputedStyle(a).overflowX;if(o==='auto'||o==='scroll')return}
  if(t.scrollWidth>p.clientWidth+1){const d=document.createElement('div');d.className='scrollx';p.insertBefore(d,t);d.appendChild(t)}})}
function scrollFade(els){els.forEach(d=>{const can=d.scrollWidth>d.clientWidth+2;d.classList.toggle('canscroll',can);
  if(can&&!d._sx){d._sx=1;const f=()=>d.classList.toggle('atend',d.scrollLeft+d.clientWidth>=d.scrollWidth-4);d.addEventListener('scroll',f,{passive:true});f()}})}
let POL=0;
function polish(){POL=0;['view','mast'].forEach(id=>{const r=$(id);if(!r)return;nowrapNums(r);scrollTables(r);r.querySelectorAll(FIT_SEL).forEach(fitBox);scrollFade(r.querySelectorAll('.scrollx,.mtabs'))});scrollFade(document.querySelectorAll('nav.bar .in'))}
const polishSoon=()=>{if(!POL)POL=requestAnimationFrame(polish)};
{const PO=new MutationObserver(polishSoon);['view','mast'].forEach(id=>{const e=$(id);if(e)PO.observe(e,{childList:true,subtree:true,characterData:true})});
 let rt=0;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(polish,120)});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(polish)}
window.__SITE_SPLIT__=true;window.__siteStart=function(){route();};/* Site 41 split: the loader owns hashchange so lazy data is ready first */
/* ---------- Site 42: freshness strip (S5), site-wide search (S50), Why it moved page (S14), Site releases + feed links (S20/S18). Presentation only. ---------- */
const S42_SITE_RELEASE='Site 42';
const S42_STAGED=false;/* live release */
const s42Date=s=>{if(!s)return '';const d=new Date(String(s).slice(0,10)+'T12:00:00');return isNaN(d)?String(s):d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})};

/* ----- S5: freshness strip ----- */
let S42_VER=window.__SITE_VERSION__||null;
function s42Seen(){ // returns true if the published site changed since this browser last saw it; never throws
  try{const st=window.localStorage;if(!st||!S42_VER)return false;const k='em28.seen',cur=[S42_VER.model_version,S42_VER.site_sha256].join('|'),prev=st.getItem(k);
    if(prev!==cur)st.setItem(k,cur);return !!prev&&prev!==cur}catch(e){return false}}
let S42_UPDATED=null;
function s42StripHTML(){const V=S42_VER||{};const mv=V.model_version||DATA.version,asof=V.asof||S.asof;
  if(S42_UPDATED===null)S42_UPDATED=s42Seen();
  return `<div class="wrap s42freshin"><span><b>Model ${esc(mv)}</b></span><span>As of <b>${esc(s42Date(asof))}</b></span>${V.next_update?`<span>Next update <b>${esc(s42Date(V.next_update))}</b></span>`:''}<span>${esc(S42_SITE_RELEASE)}${S42_STAGED?' <span class="s42staged">sprint staging, not deployed</span>':''}</span>${S42_UPDATED?'<span class="s42new" role="status">Updated since your last visit</span>':''}</div>`}
function s42Strip(){let el=$('s42fresh');if(!el){el=document.createElement('div');el.id='s42fresh';el.className='s42fresh gut';el.setAttribute('role','note');el.setAttribute('aria-label','Forecast freshness');const nav=document.querySelector('nav.bar');nav.parentNode.insertBefore(el,nav.nextSibling)}
  el.innerHTML=s42StripHTML()}
if(!S42_VER&&window.__SITE_SPLIT__){fetch('version.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(v=>{if(v){S42_VER=v;window.__SITE_VERSION__=v;S42_UPDATED=null;s42Strip()}}).catch(()=>{})}

/* ----- S50: site-wide search / command palette ----- */
let S42_IDX=null;
function s42Index(){if(S42_IDX)return S42_IDX;const I=[];const add=(label,hash,kind,kw)=>I.push({label,hash,kind,kw:(kw||'').toLowerCase(),l:label.toLowerCase()});
  [['Home','home','page','overview forecast headline'],['President','president','page','presidency electoral college nominees matchups counties'],['Primaries','primaries','page','primary delegates candidates'],['Make a Map','map','page','scenario build your own map'],['Make a Map: shared example','map-pa-r-mi-d','page','share link shared map pennsylvania republican michigan democrat'],
   ['Senate','senate','page','senate races seats'],['House','house','page','house seats districts'],['Governors','governors','page','governor races'],['Polls','polls','page','polling averages pollsters'],
   ['Election Night','election-night','page','simulator replay count'],['Briefing','briefing','page','news analysis'],['Behind the Model','model','page','how it works methodology'],
   ['How it works','model-how','page','methodology'],['The Math','model-math','page','equations uncertainty'],['Scoreboard','model-scoreboard','page','raters graded'],['Evidence','model-evidence','page','backtests calibration'],
   ['Engine','model-engine','page','simulations'],['Turnout & coalitions','model-turnout','page','turnout coalition builder'],['Watch list','model-watch','page','betting markets special elections redistricting'],["What's next",'model-next','page','roadmap'],
   ['Change Log','changelog','page','versions history'],['Site releases','changelog','page','site builds release notes changelog'],['Forecast archive','archive','page','frozen forecasts fingerprints'],
   ['Why it moved','why-it-moved','page','waterfall attribution changes releases movers']].forEach(x=>add(x[0],x[1],x[2],x[3]));
  DATA.states.forEach(s=>{const n=s.name.replace(' (statewide)','');add(n,'state-'+dlow(s.code),'state',s.code+' state');});
  (DATA.senate||[]).forEach(s=>add(`Senate: ${s.state}`,'senate-'+dlow(s.state),'Senate race',`${s.code} ${s.inc||''} senate`));
  (DATA.governors||[]).forEach(g=>add(`Governor: ${g.state} (${g.year})`,'gov-'+dlow(g.state),'Governor race',`${g.code} ${g.inc||''} governor`));
  (DATA.house||[]).forEach(h=>add(`House: ${h[0]}`,'house-'+dlow(h[0]),'House district',`${h[0]} house district`.replace('-',' ')));
  if(typeof contenders==='function')contenders().forEach(c=>add(c.full,'candidate-'+c.slug,'Candidate',`${c.name} ${c.party==='D'?'democrat democratic':'republican gop'} primary ${c.home||''}`));
  return S42_IDX=I}
function s42Find(q){const X=s42Index();q=q.trim().toLowerCase();if(!q)return X.filter(x=>x.kind==='page').slice(0,12);
  const toks=q.split(/\s+/),hd=/^([a-z]{2})[-\s]?(\d{1,2}|al)$/.exec(q);
  const scored=[];X.forEach(x=>{let sc=0;if(hd&&x.hash==='house-'+hd[1]+'-'+hd[2].replace(/^0/,''))sc=100;
    if(x.l===q)sc=Math.max(sc,90);else if(x.l.startsWith(q))sc=Math.max(sc,70);else if(x.l.includes(q))sc=Math.max(sc,50);
    if(!sc&&toks.every(t=>x.l.includes(t)||x.kw.includes(t)))sc=30;
    if(sc){if(x.kind==='page')sc+=4;if(x.kind==='state')sc+=3;scored.push([sc,x])}});
  return scored.sort((a,b)=>b[0]-a[0]).slice(0,14).map(s=>s[1])}
let S42_OPEN=false,S42_PREV=null,S42_SEL=0,S42_RES=[];
function s42Dialog(){let d=$('s42dlg');if(d)return d;d=document.createElement('div');d.id='s42dlg';d.className='s42dlg';d.hidden=true;
  d.innerHTML=`<div class="s42back" data-close></div><div class="s42panel" role="dialog" aria-modal="true" aria-label="Search the site"><div class="s42top"><input id="s42q" type="search" role="combobox" aria-expanded="true" aria-controls="s42list" aria-autocomplete="list" autocomplete="off" placeholder="Search pages, states, races, candidates…" aria-label="Search pages, states, races and candidates"><button type="button" class="s42x" data-close aria-label="Esc, close search">Esc</button></div><ul id="s42list" role="listbox" aria-label="Search results"></ul><div class="s42hint" aria-hidden="true">↑↓ to move · Enter to open · Esc to close</div></div>`;
  document.body.appendChild(d);
  d.addEventListener('click',e=>{if(e.target.closest('[data-close]'))s42Close();const li=e.target.closest('li[data-i]');if(li)s42Go(+li.dataset.i)});
  $('s42q').addEventListener('input',()=>{S42_SEL=0;s42Draw()});
  d.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();s42Close()}else if(e.key==='ArrowDown'){e.preventDefault();S42_SEL=Math.min(S42_RES.length-1,S42_SEL+1);s42Draw()}else if(e.key==='ArrowUp'){e.preventDefault();S42_SEL=Math.max(0,S42_SEL-1);s42Draw()}else if(e.key==='Enter'){e.preventDefault();s42Go(S42_SEL)}
    else if(e.key==='Tab'){const f=[...d.querySelectorAll('input,button')];const i=f.indexOf(document.activeElement);e.preventDefault();const n=e.shiftKey?(i<=0?f.length-1:i-1):(i===f.length-1?0:i+1);f[n].focus()}});
  return d}
function s42Draw(){const q=$('s42q').value;S42_RES=s42Find(q);const L=$('s42list');
  L.innerHTML=S42_RES.length?S42_RES.map((x,i)=>`<li role="option" id="s42o${i}" data-i="${i}" aria-selected="${i===S42_SEL}"${i===S42_SEL?' class="sel"':''}><span>${esc(x.label)}</span><small>${esc(x.kind)}</small></li>`).join(''):`<li class="none" role="option" aria-disabled="true">No matches for “${esc(q)}”</li>`;
  $('s42q').setAttribute('aria-activedescendant',S42_RES.length?'s42o'+S42_SEL:'');const s=L.querySelector('li.sel');if(s)s.scrollIntoView({block:'nearest'})}
function s42Open(){const d=s42Dialog();S42_PREV=document.activeElement;d.hidden=false;S42_OPEN=true;document.documentElement.classList.add('s42lock');$('s42q').value='';S42_SEL=0;s42Draw();$('s42q').focus();document.querySelectorAll('.s42searchbtn').forEach(b=>b.setAttribute('aria-expanded','true'))}
function s42Close(){const d=$('s42dlg');if(!d||d.hidden)return;d.hidden=true;S42_OPEN=false;document.documentElement.classList.remove('s42lock');document.querySelectorAll('.s42searchbtn').forEach(b=>b.setAttribute('aria-expanded','false'));if(S42_PREV&&S42_PREV.focus&&document.contains(S42_PREV))S42_PREV.focus()}
function s42Go(i){const x=S42_RES[i];if(!x)return;s42Close();if(location.hash.slice(1)===x.hash)route();else location.hash=x.hash}
function s42Buttons(){document.querySelectorAll('.srch').forEach(w=>{if(w.querySelector('.s42searchbtn'))return;const b=document.createElement('button');b.type='button';b.className='s42searchbtn';b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-expanded','false');b.title='Search the whole site (Ctrl+K or Cmd+K)';
  b.innerHTML='<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12.8 12.8 17.5 17.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>Search</span><kbd aria-hidden="true">Ctrl K</kbd>';b.onclick=s42Open;w.appendChild(b)})}
document.addEventListener('keydown',e=>{const k=e.key.toLowerCase();const t=e.target,inField=t&&(t.matches&&t.matches('input,textarea,select')||t.isContentEditable);
  if((e.metaKey||e.ctrlKey)&&!e.altKey&&k==='k'){e.preventDefault();S42_OPEN?s42Close():s42Open()}
  else if(k==='/'&&!inField&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!S42_OPEN){e.preventDefault();s42Open()}
  else if(k==='escape'&&S42_OPEN){s42Close()}});

/* ----- S14: Why it moved, every release ----- */
function s42WhySummary(x){const d=x.end.pD_pres-x.start.pD_pres,pts=Math.abs(d*100);
  const big=[...x.steps].sort((a,b)=>Math.abs(b.pD_pres)-Math.abs(a.pD_pres))[0];
  const dir=v=>v>0?'toward the Democrats':'toward the Republicans';
  if(pts<0.05)return `The presidency odds barely moved: ${pp(x.start.pD_pres)} to ${pp(x.end.pD_pres)} for the Democrats.`;
  return `The Democrats' chance of winning the presidency went from ${pp(x.start.pD_pres)} to ${pp(x.end.pD_pres)}, ${pts.toFixed(1)} points ${dir(d)}. The biggest single cause was “${esc(big.step)}” (${ppts(big.pD_pres)} points).`}
function vWhyMoved(){const A=DATA.attrib||[];
  return `<section id="why-it-moved" aria-label="Why it moved, release by release"><p class="s42sub">Newest first, split into its causes</p>
  <p class="note nofold">For each release, the engine reruns on the same 40,000 random draws with one kind of change added at a time, most general first: settings and model changes, then the national environment, then race-by-race changes. Each step shows how many points that change added to or took from the odds. Every number here is from the published release-to-release split.</p>
  ${A.length?'':'<p>No release-to-release splits are published yet.</p>'}
  ${[...A].reverse().map(x=>`<article class="card pad s42why" id="why-${esc(x.version)}"><div class="blendhead"><b>${esc(x.prev_version)} → ${esc(x.version)}</b><span class="cap">Release of ${esc(s42Date(x.made))} · national environment ${fmtM(x.env.previous)} → ${fmtM(x.env.new)}</span></div>
   <p class="s42sum">${s42WhySummary(x)}</p>
   <div class="stats s42se">${[['Presidency, Democrats win','pD_pres',1],['Senate, Democrats control','pD_sen',1],['House, Republicans win','pR_house',1]].map(([l,k])=>`<div class="stat"><div class="k">${l}</div><div class="v num">${pp(x.start[k])} → ${pp(x.end[k])}</div><div class="s">${ppts(x.end[k]-x.start[k])} pts</div></div>`).join('')}<div class="stat"><div class="k">Median R electoral votes</div><div class="v num">${Math.round(x.start.medEV_R)} → ${Math.round(x.end.medEV_R)}</div><div class="s">${sgn(x.end.medEV_R-x.start.medEV_R,0)}</div></div></div>
   <div class="wfrow">${[['pD_pres','Presidency, chance Democrats win','D'],['pD_sen','Senate, chance Democrats control','D'],['pR_house','House, chance Republicans win','R']].map(([k,l,p])=>`<div><div class="cap" style="margin-bottom:2px">${l}</div>${waterfallSVG(x,k,l,p)}</div>`).join('')}</div>
   <div class="scrollx"><table class="s42steps"><thead><tr><th>Cause</th><th class="r">Presidency, D</th><th class="r">Senate, D</th><th class="r">House, R</th></tr></thead><tbody>${x.steps.map(s=>`<tr><td>${esc(s.step)}</td><td class="r num">${ppts(s.pD_pres)}</td><td class="r num">${ppts(s.pD_sen)}</td><td class="r num">${ppts(s.pR_house)}</td></tr>`).join('')}</tbody></table></div>
   <p class="cap" style="margin:8px 0 0">${x.movers&&x.movers.length?`Races that moved on their own (beyond the national shift): ${x.movers.slice(0,6).map(m=>`${esc(m.race)} ${esc(m.code)} ${m.own_move>0?'R+':'D+'}${Math.abs(m.own_move).toFixed(1)}`).join(', ')}.`:'No race moved on its own beyond the national shift.'}</p></article>`).join('')}</section>`}

/* ----- S20: Site releases ----- */
function s42Releases(){const L=(DATA.site&&DATA.site.log)||[],B=(DATA.archive&&DATA.archive.builds)||[];
  return `<section id="site-releases" style="padding-top:26px"><div class="sechead"><h2>Site releases</h2><div class="sub">Every build of this website, newest first. Site builds change how the site looks and works; the model version says which forecast it shows.</div></div>
  <div class="scrollx card"><table><thead><tr><th>Site build</th><th>Date</th><th>Status</th><th>What changed</th></tr></thead><tbody>${L.map(([v,d,w])=>{const st=/sprint staging/i.test(w)&&S42_STAGED;return `<tr><td style="font-weight:700;white-space:nowrap">${esc(v)}</td><td class="num" style="white-space:nowrap">${esc(d)}</td><td>${st?'<span class="tag">staged, not deployed</span>':'<span class="cap">released</span>'}</td><td style="min-width:300px">${esc(w)}</td></tr>`}).join('')}</tbody></table></div>
  <h3 class="block">Model releases on record</h3>
  <div class="scrollx card"><table><thead><tr><th>Model version</th><th>Date</th><th>Workbook</th></tr></thead><tbody>${[...B].reverse().map(b=>`<tr><td style="font-weight:700;white-space:nowrap">${esc(b.version)}</td><td class="num" style="white-space:nowrap">${esc(b.date)}</td><td>${esc(b.workbook||'')}</td></tr>`).join('')}</tbody></table></div>
  <p class="note">Follow updates: <a href="feed.xml" type="application/rss+xml">RSS feed</a> · <a href="calendar.ics" type="text/calendar">Election calendar (.ics)</a></p></section>`}
function s42FootLinks(){const f=$('foot');if(!f||f.querySelector('.s42feeds'))return;const d=document.createElement('div');d.className='s42feeds';
  d.innerHTML='<b>Follow the forecast.</b> <a href="feed.xml" type="application/rss+xml">RSS feed</a> · <a href="calendar.ics" type="text/calendar">Election calendar (.ics)</a> · <a href="#changelog">Site releases</a> · <a href="#why-it-moved">Why it moved</a>';f.appendChild(d)}

/* ----- hook into the page ----- */
{const _show=show;show=function(html,nav,title){_show(html,nav,title);s42Buttons();s42Strip();s42FootLinks()}}
const _vChangelog42=vChangelog;vChangelog=function(){return _vChangelog42()+s42Releases()};
const _vMoved42=vMoved;vMoved=function(){return _vMoved42().replace('Every build\'s split is on <a href="#model-math">The Math</a>.','Every release\'s split is on <a href="#why-it-moved">Why it moved</a>, and every build\'s split is on <a href="#model-math">The Math</a>.')};
const _route42=route;route=function(){let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch(e){}
  if(h==='why-it-moved'){hideTip();nightStop();mastPage('Why it moved','How the headline odds changed from one model release to the next',null);show(vWhyMoved(),'changelog','Why it moved');return}
  if(h==='releases'||h==='site-releases'){hideTip();nightStop();const M=PAGE_META.changelog;mastPage(M[0],M[1],null);show(vChangelog(),'changelog','Change Log');requestAnimationFrame(()=>$('site-releases')?.scrollIntoView({block:'start'}));return}
  return _route42()};
/* re-bind routing so the new routes work on hash changes (single file), then draw the current route again */
removeEventListener('hashchange',_route42);addEventListener('hashchange',route);
s42Buttons();s42Strip();s42FootLinks();
/* a11y: scrollable table wrappers get keyboard focus when they actually scroll */
function s42ScrollA11y(){document.querySelectorAll('.scrollx').forEach(d=>{if(d.scrollWidth>d.clientWidth+2){if(!d.hasAttribute('tabindex')){d.setAttribute('tabindex','0');d.setAttribute('role','region');if(!d.hasAttribute('aria-label')){const tb=d.querySelector('table');const cap=tb&&tb.querySelector('caption');let hd=d;while(hd&&hd!==document.body&&!hd.previousElementSibling?.matches?.('h2,h3,h4'))hd=hd.parentElement;const prev=hd&&hd!==document.body?hd.previousElementSibling:null;let nm=cap?cap.textContent.trim():prev?prev.textContent.trim().slice(0,60):'';if(!nm){const sec=d.closest('section[id]');nm=sec?sec.id.replace(/-/g,' '):''}const used=[...document.querySelectorAll('.scrollx[role=region]')].map(x=>x.getAttribute('aria-label'));let lab='Scrollable table'+(nm?': '+nm:''),k=2;while(used.includes(lab))lab='Scrollable table'+(nm?': '+nm:'')+' ('+(k++)+')';d.setAttribute('aria-label',lab)}}}else if((d.getAttribute('aria-label')||'').startsWith('Scrollable table')){d.removeAttribute('tabindex');d.removeAttribute('role');d.removeAttribute('aria-label')}})}
let _s42sa=0;const s42ScrollSoon=()=>{if(!_s42sa)_s42sa=requestAnimationFrame(()=>{_s42sa=0;s42ScrollA11y()})};
window.addEventListener('hashchange',s42ScrollSoon);window.addEventListener('resize',s42ScrollSoon);
if(window.MutationObserver)new MutationObserver(s42ScrollSoon).observe(document.getElementById('view')||document.body,{childList:true,subtree:true});
setTimeout(s42ScrollA11y,600);

if(!window.__SITE_SPLIT__)route();
try{Object.defineProperty(window,'DATA',{get:function(){return DATA},configurable:true});}catch(e){}
