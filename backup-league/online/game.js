/* The Backup League | DevLearn 2026 | Standalone local-first digital adaptation.
   No external libraries, network requests, login, analytics, or data submissions. */
(() => {
  'use strict';
  const QUICK = new URLSearchParams(location.search).get('mode') === 'quick';
  const STORAGE_KEY = QUICK ? 'backup-league-quick-v10' : 'backup-league-online-v10';
  let victoryAudio = null;
  let victoryResetTimer = null;
  const IDS = ['memory','gadget','academy'];
  const NAMES = {memory:'Memory Meltdown',gadget:'Gadget Graveyard',academy:'Academy Confidential'};
  const ALERTS = [
    {id:'HX06',time:'30 SECONDS',title:'Executive Coffee Crisis',division:'HOSPITALITY',desc:'The VIP reception begins in 30 seconds. Its espresso machine is dispensing harmless vegetable broth. Water and tea are available. No rescue systems are affected.'},
    {id:'HX17',time:'12 MINUTES',title:'Vanguard Field Failure',division:'CONTAINMENT OPS',desc:'Six heroes are trapped in the containment field. Cooling safeguards will fail and injure them. Their release command must travel through the rescue command relay.'},
    {id:'HX14',time:'1 MINUTE',title:'Supply Database Offline',division:'SUPPLY OFFICE',desc:'The supply database goes offline for scheduled maintenance in one minute. Rescue supplies are already staged; the current operation is unaffected.'},
    {id:'HX03',time:'90 SECONDS',title:'Cadets Near the Field',division:'ACADEMY PERIMETER',desc:'Three cadets are approaching a containment area that hasn\'t been cleared for entry. A field surge could injure them. Dispatch can issue a stand-back warning before they cross.'},
    {id:'HX08',time:'4 MINUTES',title:'Rescue Relay Lockout',division:'REMOTE OPS',desc:'The ONLY link that can send commands to release the Vanguard will lock permanently unless manual control is restored. Backup texts cannot operate rescue systems.'},
    {id:'HX02',time:'2 MINUTES',title:'Meteor Above HQ',division:'TRAINING DOME',desc:'A meteor will appear above the training dome in two minutes. The observatory confirms it is a scheduled holographic simulation, not a real impact.'}
  ];  const PROFILES = [
    {id:'01',power:10,heat:3,uplink:'LINKED'},
    {id:'02',power:10,heat:6,uplink:'ISOLATED'},
    {id:'03',power:8,heat:1,uplink:'ISOLATED'},
    {id:'04',power:9,heat:2,uplink:'LINKED'},
    {id:'05',power:12,heat:4,uplink:'ISOLATED'},
    {id:'06',power:9,heat:4,uplink:'ISOLATED'},
    {id:'07',power:10,heat:5,uplink:'ISOLATED'},
    {id:'08',power:11,heat:2,uplink:'ISOLATED'}
  ];
  const REBUSES = [
    {id:0,words:[4,3,5],answer:'HEAD FOR COVER',marked:9},
    {id:1,words:[6,2,7],answer:'SAFETY IN NUMBERS',marked:1},
    {id:2,words:[4,7,3,5],answer:'READ BETWEEN THE LINES',marked:14},
    {id:3,words:[3,6],answer:'TOP SECRET',marked:4}
  ];
  const HINTS = {
    memory:[
      ['01 / LOOK AT IMPACT','A short countdown alone does not make something an emergency. Check whether people are in danger or remote rescue capability is at risk.'],
      ['02 / THREE TYPES OF DANGER','Find the cadets approaching the field, the rescue command relay near lockout, and the trapped heroes. Put those reports in order using their deadlines.'],
      ['03 / EMERGENCY ANSWER','Select Cadets Near the Field first, Rescue Relay Lockout second, and Vanguard Field Failure third. Submit them in that order.']
    ],
    gadget:[
      ['01 / FOUR LIMITS','The crew reports set a minimum and maximum power, a heat limit, and a required AI isolation state. All four matter.'],
      ['02 / NARROW THE PROFILES','Only POWER 09 or 10 can qualify. Of those, inspect HEAT and the AI UPLINK. Test all four limits.'],
      ['03 / EMERGENCY ANSWER','Select profile 06: POWER 09 / HEAT 04 / AI ISOLATED. Run the digital POWER TRANSFER CHECK, then open the resolution.']
    ],
    academy:[
      ['01 / THINK IN WORD PICTURES','Words suggest phrases by sitting above, inside, among, or between other words. MAN above BOARD means “man overboard.”'],
      ['02 / READ THE MARGIN NOTE','The right light source is the UV tool. Four hidden marks identify one letter in each completed phrase. Read them in puzzle order.'],
      ['03 / EMERGENCY ANSWER','HEAD FOR COVER; SAFETY IN NUMBERS; READ BETWEEN THE LINES; TOP SECRET. The UV key is VALE. Open VALE and select B: HOLD + VERIFY.']
    ],
    finale:[
      ['01 / CHECK BOTH ENDS','Your route must start at the HQ marker AND finish at the KEY terminal. A line connected somewhere in the middle is not enough.'],
      ['02 / FOLLOW THE SIGNAL','Start at the cable touching HQ. Follow it across BOTH seams: matching dots must align exactly. If it misses KEY, swap or rotate a chart. Ignore all other routes.'],
      ['03 / LAST RESORT','Arrange charts Memory → Academy → Gadget, all upright, then follow EYE → SHIELD → BYPASS → LIGHTNING → KEY.']
    ]
  };
  const SYMBOLS = ['target','bolt','eye','asteroid','shield','alert','key','bypass','star'];
  const SYMBOL_LABELS = {target:'Target',bolt:'Lightning',eye:'Eye',asteroid:'Asteroid',shield:'Shield',alert:'Alert',key:'Key',bypass:'Bypass',star:'Star',comet:'Comet'};
  const CORRECT=['eye','shield','bypass','bolt','key'];
  const CHARTS={
    memory:{primary:{start:42,end:252,symbols:[{name:'eye',x:148,y:65}]},decoy:{start:148,end:358,symbols:[{name:'comet',x:225,y:56},{name:'star',x:300,y:86}]}},
    academy:{primary:{start:252,end:42,symbols:[{name:'shield',x:147,y:65}]},decoy:{start:358,end:252,symbols:[{name:'target',x:306,y:70}]}},
    gadget:{primary:{start:42,end:358,symbols:[{name:'bypass',x:126,y:42},{name:'bolt',x:286,y:90}]},decoy:{start:358,end:464,symbols:[{name:'alert',x:410,y:68}]}}
  };
  const blank=()=>({started:false,solved:{memory:false,gadget:false,academy:false},hints:{memory:0,gadget:0,academy:0,finale:0},queue:[],memoryCheck:null,profile:'01',gadgetCheck:null,academyAnswers:['','','',''],academyVerified:false,academyCheckResult:null,academyCheckAttempts:0,academyRevealTarget:false,uv:false,hatch:null,auditReviewed:null,choice:null,order:['academy','gadget','memory'],flips:[true,false,true],routeTraced:false,traceCheck:null,code:[],codeAttempts:0,won:false,callsign:''});
  function load(){try{const p=JSON.parse(sessionStorage.getItem(STORAGE_KEY)||'null');if(!p || typeof p!=='object')return blank();const v=blank();const s={...v,...p,solved:{...v.solved,...p.solved},hints:{...v.hints,...p.hints}};if(!Array.isArray(s.queue)||!Array.isArray(s.academyAnswers)||!Array.isArray(s.order)||!Array.isArray(s.flips)||!Array.isArray(s.code))return blank();return s;}catch{return blank();}}
  let state=load();let page=state.started?'hub':'intro';const view=document.getElementById('view');const game=document.getElementById('game');const intro=document.getElementById('intro');const back=document.getElementById('back-home');const live=document.getElementById('live-status');
  function save(){try{sessionStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch{}}
  function escapeHTML(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function msg(s){live.textContent=s;}
  function btn(text,action,cls='btn',extra=''){return `<button type="button" class="${cls}" data-action="${action}" ${extra}>${text}</button>`;}
  function progress(){return IDS.filter(id=>state.solved[id]).length;}
  function normalize(v){return String(v||'').toUpperCase().replace(/[^A-Z]/g,'');}
  function updateShell(){document.getElementById('progress').textContent= QUICK? (state.solved.memory?'DISPATCH RESTORED':'1 QUICK MISSION') :`${progress()} / 3 SYSTEMS RESTORED`;back.hidden=page==='intro'||page==='hub'; intro.hidden=page!=='intro';game.hidden=page==='intro';document.getElementById('intro-time').textContent=QUICK?'One mission · About five minutes':'Three chapters · One remote rescue · About twelve minutes';}
  function navigate(next){if(next!=='victory')stopVictorySong();page=next;render();window.scrollTo({top:0,behavior:'auto'});document.getElementById('main').focus({preventScroll:true});}
  function render(){updateShell();if(page==='intro'){return;} if(page==='hub'){view.innerHTML=hub();return;}if(page==='memory'){view.innerHTML=memory();return;}if(page==='gadget'){view.innerHTML=gadget();return;}if(page==='academy'){view.innerHTML=academy();return;}if(page==='finale'){view.innerHTML=finale();return;}if(page==='victory'){view.innerHTML=victory();return;} }
  function header(k,title,sub){return `<div class="stage-head"><p class="eyebrow">${k}</p><h2>${title}</h2><p>${sub}</p></div>`;}
  function chapterButton(id){return btn(state.solved[id]?'Review mission ✓':'Open mission ➜','open-chapter','btn btn-primary',`data-id="${id}"`);}
  function hub(){const displayed=QUICK?['memory']:IDS;return `<div class="page-top"><div><p class="eyebrow">VANGUARD HQ // MISSION CONTROL</p><h2>${QUICK?'DISPATCH SIMULATION':'THREE MISSIONS. ONE RESCUE.'}</h2><p>${QUICK?'A five-minute standalone version of Memory Meltdown for short presentations.':'Complete the three independent systems in any order. Each success earns a star chart. Only then can you activate the remote rescue.'}</p></div>${btn('Restart from beginning','reset','btn btn-quiet btn-small')}</div><div class="mission-grid" style="${QUICK?'grid-template-columns:minmax(0,460px)':''}">${displayed.map((id)=>`<article class="mission-card ${id}"><span class="mission-num"><b>${({memory:'01',gadget:'02',academy:'03'})[id]}</b>${({memory:'DISPATCH / PRIORITIZE',gadget:'POWER / CONSTRAINTS',academy:'SAFETY / RISK'})[id]}</span><h3>${({memory:"H.E.L.P.E.R.'S MEMORY MELTDOWN",gadget:'THE GADGET GRAVEYARD',academy:'ACADEMY CONFIDENTIAL'})[id]}</h3><p>${({memory:'Evaluate six competing alerts. Choose the three that demand action NOW and rank them.',gadget:'Four specialists, eight operating profiles, and only one safe configuration.',academy:'Decode word-picture riddles, illuminate hidden evidence, and decide whether cadets may enter.'})[id]}</p>${state.solved[id]?'<span class="state-pill">✓ SYSTEM RESTORED</span>':''}${chapterButton(id)}</article>`).join('')}</div>${!QUICK?`<section class="fragment-inventory" aria-label="Recovered star chart inventory"><div class="inventory-head"><div><p class="eyebrow">STAR CHART INVENTORY</p><h3>${progress()} OF 3 FRAGMENTS RECOVERED</h3></div><p>Each completed chapter earns one star chart. You'll connect them in the final mission.</p></div><div class="inventory-grid">${IDS.map(id=>`<div class="inventory-item ${state.solved[id]?'recovered':'pending'}"><div class="inventory-status"><strong>${escapeHTML(NAMES[id])}</strong><span>${state.solved[id]?'✓ RECOVERED':'NOT YET RECOVERED'}</span></div>${state.solved[id]?`<div class="inventory-chart">${chartSVG(id,false)}</div>`:'<div class="inventory-placeholder" aria-label="Star chart not yet recovered"><span aria-hidden="true">✦</span><small>COMPLETE THIS CHAPTER</small></div>'}</div>`).join('')}</div></section>`:''}${QUICK?`<div class="panel"><p><strong>Facilitator note:</strong> Allow about three minutes to solve and two minutes to discuss the decision criteria. No login or accounts required.</p></div>`:`<div class="finale-card"><div><p class="eyebrow" style="color:var(--gold)">FINAL MISSION // ${progress()} OF 3 CHARTS RECOVERED</p><h3>VANGUARD CONTAINMENT MATRIX</h3><p>${progress()===3?'All three star charts recovered. Connect the route and authorize the remote rescue.':'Locked until all three chapter missions are completed. Keep the Vanguard out of danger until then.'}</p></div>${btn(progress()===3?'Enter the finale ➜':'🔒 Finale locked','open-finale',progress()===3?'btn btn-primary':'btn',progress()!==3?'disabled':'')}</div>`}`;}
  function hintBlock(id){const n=state.hints[id]||0;const hints=HINTS[id];return `<section class="hint-area" aria-label="Optional hints"><h3>H.E.L.P.E.R. SUPPORT // OPTIONAL HINTS</h3><p>Reveal only the help you need. The last hint contains the emergency answer.</p>${Array.from({length:n},(_,i)=>`<div class="hint-body"><strong>${hints[i][0]}</strong><p>${hints[i][1]}</p></div>`).join('')}${n<3?btn(`Reveal hint ${n+1}`,'hint','btn btn-quiet btn-small',`data-chapter="${id}"`):''}</section>`;}
  function resultBlock(id){if(!state.solved[id])return '';const conf={memory:['MANUAL DISPATCH RESTORED','The cadets receive a stand-back warning, the remote rescue command link remains available, and human dispatch is back in control.','I have escalated my coffee concerns to myself.'],gadget:['EMERGENCY POWER RESTORED','The rescue console has safe power. No surplus energy reaches the damaged field, and the AI uplink remains isolated.','I will never trust arithmetic again.'],academy:['CADETS SAFELY HELD','Officer Vale reveals that both green indicators relied on one damaged sensor. Deployment is suspended until independent readings confirm the area is safe.','Two green lights looked twice as convincing.']}[id];return `<div class="resolution"><p class="eyebrow">MISSION COMPLETE // VERIFIED</p><h3>${conf[0]}</h3><p>${conf[1]}</p><p class="ai-line"><span class="ai-avatar" aria-hidden="true">H</span><span><strong>H.E.L.P.E.R.:</strong> “${conf[2]}”</span></p><div class="fragment"><span class="fragment-icon" aria-hidden="true">✦</span> STAR CHART RECOVERED · ${progress()} / 3</div><div class="earned-fragment" aria-label="Recovered chart for ${NAMES[id]}"><p class="mini-label">RECOVERED TRANSMISSION // ${NAMES[id].toUpperCase()}</p><div class="earned-fragment-art">${chartSVG(id,false)}</div><p class="earned-caption">${QUICK?'This is one of the three star charts used in the full Backup League rescue.':'Fragment secured in your mission inventory. Collect all three, then arrange and rotate them to build a continuous signal from HQ to KEY.'}</p></div><div class="action-row">${btn(QUICK?'Finish this micro-mission ➜':'Return to mission map ➜',QUICK?'quick-finish':'home','btn btn-primary')}</div></div>`;}
  function memory(){const queue=state.queue;const feedback=state.memoryCheck==='wrong'?`<div class="response error"><strong>SIGNAL NOT RESTORED</strong><p>${queue.length<3?'Select three reports first.':'The chosen incidents or their response order do not match the actual danger. Check consequences, not just the clock.'}</p></div>`:null;return `<section class="stage memory">${header('CHAPTER 01 // DISPATCH / PRIORITIZE',"H.E.L.P.E.R.'S MEMORY MELTDOWN",'Six incoming reports. Three genuine emergencies. Identify the incidents that could harm people or make remote rescue impossible, then rank them by time remaining before serious consequences.')}<section class="dispatch-guide" aria-label="Manual dispatch priority guide"><div class="dispatch-guide-header"><p class="mini-label">MANUAL DISPATCH // RESPONSE PROTOCOL</p><h3>How do you decide what comes first?</h3></div><div class="dispatch-criteria"><div><strong>01 / IDENTIFY REAL CONSEQUENCES</strong><p>Prioritize threats that could injure people or make remote rescue impossible. A dramatic headline or short countdown alone is not enough.</p></div><div><strong>02 / VERIFY THE REPORT</strong><p>Confirmed simulations, harmless disruptions, or events with safe workarounds do not need emergency dispatch.</p></div><div><strong>03 / RANK GENUINE THREATS</strong><p>After selecting the three serious incidents, order them by time remaining before harm or loss of rescue capability.</p></div></div></section><div class="stage-split"><div><p class="mini-label">DISPATCH LOG // SIX INCOMING REPORTS</p><div class="card-grid">${ALERTS.map(a=>`<article class="alert-card ${queue.includes(a.id)?'selected':''}"><div class="alert-meta"><span>${a.division}</span><span class="alert-time">${a.time}</span></div><h4>${a.title}</h4><p>${a.desc}</p>${btn(queue.includes(a.id)?'Remove from queue':'Add to queue',queue.includes(a.id)?'memory-remove':'memory-add','btn',`data-id="${a.id}" ${!queue.includes(a.id)&&queue.length===3?'disabled':''}`)}</article>`).join('')}</div></div><aside><div class="panel"><p class="mini-label">MANUAL DISPATCH RECOVERY</p><h3>Choose the three that matter, in order.</h3><p class="quiet">The clocks are a common incident snapshot, not a running timer.</p><div class="queue">${Array.from({length:3},(_,i)=>{const id=queue[i];const a=ALERTS.find(x=>x.id===id);return `<div class="queue-slot ${!id?'empty':''}"><span class="slot-num">0${i+1}</span><span class="slot-text">${a?`<strong>${a.title}</strong><small>${a.time}</small>`:'Incident not selected'}</span>${a?`${btn('↑','memory-up','btn btn-small',`data-index="${i}" aria-label="Move ${escapeHTML(a.title)} up" ${i===0?'disabled':''}`)}${btn('↓','memory-down','btn btn-small',`data-index="${i}" aria-label="Move ${escapeHTML(a.title)} down" ${i===queue.length-1?'disabled':''}`)}`:''}</div>`}).join('')}</div>${btn('RESTORE MANUAL DISPATCH','memory-check','btn btn-primary',queue.length<3?'disabled':'')}${feedback||''}</div>${hintBlock('memory')}${resultBlock('memory')}</aside></div></section>`;}
  function gadget(){const p=PROFILES.find(v=>v.id===state.profile)||PROFILES[0];const status=state.gadgetCheck==='wrong'?`<div class="response error"><strong>RETRY / NO TRANSFER</strong><p>At least one crew requirement is not met. Review all four independent constraints before transferring power.</p></div>`:null;return `<section class="stage gadget">${header('CHAPTER 02 // POWER / CONSTRAINTS','THE GADGET GRAVEYARD','The rescue console needs emergency power. A bad configuration could feed energy into the damaged containment field or give H.E.L.P.E.R. control. Examine all four engineering reports.')}<div class="stage-split"><div><div class="panel"><p class="mini-label">FOUR ENGINEERING SIGN-OFFS // VERIFIED</p><ul class="rule-list"><li><strong>OPERATIONS · MINIMUM OUTPUT</strong><p>At least <b>9 POWER</b> units are needed to start remote rescue.</p></li><li><strong>FACILITIES · MAXIMUM OUTPUT</strong><p>No more than <b>10 POWER</b> units. Excess energy could feed the field.</p></li><li><strong>COOLING · TEMPERATURE LIMIT</strong><p>Keep <b>HEAT at 04 or lower</b>. Above 04, the damaged exchanger shuts down.</p></li><li><strong>SECURITY · AI ISOLATION</strong><p>AI UPLINK must be <b>ISOLATED</b>. H.E.L.P.E.R. cannot control rescue.</p></li></ul></div><div class="response error"><strong>H.E.L.P.E.R. recommends:</strong><p>POWER 10 / HEAT 03 / AI LINKED. “Trust me. I reviewed my own confidence score.”</p></div>${hintBlock('gadget')}</div><div><div class="panel"><p class="mini-label">GENERATOR CALIBRATION // EIGHT PROFILES</p><div class="wheel-visual" role="img" aria-label="Digital calibration wheel, current selection profile ${p.id}"><span class="wheel-pointer"></span><div class="wheel-disc" style="transform:rotate(${(Number(p.id)-1)*45}deg)"></div><div class="wheel-core">${p.id}</div></div><p class="meter-caption">${state.solved.gadget?'Generator configuration locked after successful transfer.':'Choose a profile to rotate the calibration wheel'}</p><div class="profile-grid">${PROFILES.map(v=>`<button type="button" class="profile-button ${v.id===p.id?'active':''}" data-action="profile" data-id="${v.id}" aria-pressed="${v.id===p.id}" ${state.solved.gadget?'disabled':''}>MODE ${v.id}</button>`).join('')}</div><div class="gauges"><div class="gauge"><span class="gauge-key">POWER</span><strong>${String(p.power).padStart(2,'0')}</strong></div><div class="gauge"><span class="gauge-key">HEAT</span><strong>${String(p.heat).padStart(2,'0')}</strong></div><div class="gauge"><span class="gauge-key">AI UPLINK</span><strong style="font-size:.94rem">${p.uplink}</strong></div></div><div class="test-flap"><p class="mini-label">DIGITAL POWER TRANSFER CHECK</p><p class="quiet">Selected a generator profile? Run the check to verify all four requirements.</p>${btn(state.solved.gadget?'POWER TRANSFER VERIFIED ✓':'RUN POWER TRANSFER CHECK','gadget-check','btn btn-primary',state.solved.gadget?'disabled':'')}${state.solved.gadget?'<div class="response success"><strong>CONFIGURATION LOCKED</strong><p>Generator output is stable. Further changes are disabled until you reset the mission.</p></div>':(status||'')}</div></div>${resultBlock('gadget')}</div></div></section>`;}
  function letters(ans,row){const letters=normalize(ans).split('');let pos=0;return `<div class="word-blocks" aria-hidden="true">${row.words.map(count=>`<div class="word-group">${Array.from({length:count},()=>{const thisPos=pos++;return `<span class="letter-box ${state.uv&&row.marked===thisPos?'uv-hit':''}">${escapeHTML(letters[thisPos]||'')}</span>`}).join('')}</div>`).join('')}</div>`;}
  function picture(i){return [
    `<div class="head-cover"><span>COVER</span><span>COVER</span><span>HEAD</span><span>COVER</span><span>COVER</span></div>`,
    `<div class="numbers">584SAFETY9482</div>`,
    `<div class="between"><i></i><i></i><span>READ</span><i></i><i></i></div>`,
    `<div class="secret-stack"><div class="secret-top"><span class="secret-arrow" aria-hidden="true">➜</span><span>SECRET</span></div><span>SECRET</span><span>SECRET</span></div>`
  ][i];}
  function phraseMatches(r,i){const answer=state.academyAnswers[i];return /^[A-Za-z ]+$/.test(answer) && answer.trim().replace(/ +/g,' ').toUpperCase()===r.answer;}
  function correctPhrases(){return REBUSES.every(phraseMatches);}
  // Word-picture verification is an intentional player action, not a silent auto-check.
  // The optional second-attempt clue identifies only an item to revisit, never its answer.
  // The ultraviolet light is an earned tool, shown only after exam verification.
  // Its inline SVG keeps the entire interactive control available offline.
  function uvFlashlightMarkup(){
    const active=state.uv;
    return `<div class="uv-tool-wrap"><button type="button" class="uv-flashlight ${active?'is-on':''}" data-action="uv-toggle" aria-pressed="${active}" aria-label="${active?'Turn off':'Turn on'} UV flashlight" title="${active?'Turn UV flashlight off':'Turn UV flashlight on'}"><svg class="uv-flashlight-art" viewBox="0 0 204 104" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs><linearGradient id="uv-body-shine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b3c7d9"/><stop offset=".47" stop-color="#617e9a"/><stop offset="1" stop-color="#29445e"/></linearGradient><linearGradient id="uv-light-beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c495ff" stop-opacity=".8"/><stop offset="1" stop-color="#bb90fc" stop-opacity="0"/></linearGradient></defs>
      <g transform="rotate(-15 105 52)"><path class="uv-beam" d="M150 41 L203 12 L203 98 L150 67 Z" fill="url(#uv-light-beam)"/><path class="uv-beam uv-beam-line" d="M154 45 L201 22 M155 65 L201 88" fill="none" stroke="#c9a6ff" stroke-width="2"/><rect x="30" y="43" width="107" height="31" rx="9" fill="url(#uv-body-shine)" stroke="#d9e7ee" stroke-width="2"/><rect x="30" y="45" width="24" height="27" rx="5" fill="#2a4966" stroke="#abc9dc" stroke-width="1.5"/><path d="M45 45 L45 72" stroke="#4e7192" stroke-width="2"/><rect x="96" y="40" width="27" height="37" rx="5" fill="#43607d" stroke="#cbdce8" stroke-width="2"/><path d="M120 40 L147 36 Q153 37 153 43 L153 73 Q153 79 147 80 L120 77 Z" fill="#6684a6" stroke="#dce8f3" stroke-width="2"/><ellipse cx="151" cy="58" rx="5" ry="21" fill="#c8b2e9" stroke="#eed7ff" stroke-width="2"/><rect x="70" y="40" width="22" height="7" rx="3" fill="#101f36" stroke="#e8d9ff" stroke-width="1.5"/><rect x="76" y="38" width="10" height="7" rx="3" fill="${active?'#ae74fa':'#5b7188'}" stroke="#e9dcff" stroke-width="1"/></g>
      <path class="uv-beam uv-spark" d="M183 20 L186 11 L189 20 L197 23 L189 26 L186 34 L183 26 L176 23 Z" fill="#e9c7ff"/>
    </svg><span class="uv-flashlight-label">UV FLASHLIGHT</span></button><span class="sr-only" role="status">UV illumination ${active?'active':'inactive'}. ${active?'Look for highlighted letters in your answers.':''}</span></div>`;
  }
  function academyCheckMarkup(){
    const status=state.academyCheckResult;
    const verified=REBUSES.filter(phraseMatches).length;
    const completed=state.academyAnswers.filter(v=>v.trim().length>0).length;
    if(status==='success')return `<div class="response success exam-check-result"><strong>EXAM VERIFIED · 4 OF 4 CORRECT</strong><p>All phrases accepted. Use the right light source to uncover the officer-file key.</p></div>`;
    if(status==='incomplete')return `<div class="response error exam-check-result"><strong>EXAM INCOMPLETE · ${completed} OF 4 ENTERED</strong><p>Enter an answer for each word picture, then check your work.</p></div>`;
    if(status==='edited')return `<div class="response exam-check-result exam-check-recheck"><strong>ANSWERS UPDATED</strong><p>Ready for another check? Use the button above to verify your revisions.</p></div>`;
    if(status==='wrong'){
      const target=REBUSES.findIndex((r,i)=>!phraseMatches(r,i));
      const extra=state.academyCheckAttempts>=2?
        `<div class="exam-guide">${state.academyRevealTarget?
            `<p><strong>H.E.L.P.E.R. SUGGESTS:</strong> Recheck <strong>WORD PICTURE ${String(target+1).padStart(2,'0')}</strong>. Check the phrase, spelling, and word spacing. I will not be providing the answer. Apparently that's "learning."</p>`:
            `${btn('Show which word picture needs another look','academy-guide','btn btn-quiet btn-small')}`}</div>`:'';
      return `<div class="response error exam-check-result"><strong>ARCHIVE LOCKED · ${verified} OF 4 VERIFIED</strong><p>${verified===3?'One phrase does not match the Academy records.':'Some phrases do not match the Academy records.'} Double-check spelling and word order, then try again.</p>${extra}</div>`;
    }
    return `<p class="exam-check-prompt">Check your answers when all four phrases are complete. The archive will stay locked until your exam is verified.</p>`;
  }
  function academyAccessMessage(){
    if(!state.academyVerified)return 'Finish the word-picture exam and select CHECK MY ANSWERS above. Then use the right light source to access the officer files.';
    if(!state.uv)return 'EXAM VERIFIED. Use the right light source to unlock the officer files.';
    return 'EXAM VERIFIED. UV evidence is ready. Choose an officer file to inspect.';
  }
  function updateAcademyAccess(){
    const status=document.getElementById('academy-access-message');
    if(status)status.textContent=academyAccessMessage();
    const unlocked=state.academyVerified && correctPhrases() && state.uv;
    document.querySelectorAll('.vault [data-action="hatch"]').forEach(button=>{
      button.disabled=!unlocked;
      const note=button.querySelector('small');
      if(note)note.textContent=unlocked?'Open file hatch':'Restricted until exam complete';
    });
    const feedback=document.getElementById('academy-check-feedback');
    if(feedback)feedback.innerHTML=academyCheckMarkup();
    const button=document.querySelector('[data-action="academy-check"]');
    if(button){button.disabled=state.academyVerified;button.textContent=state.academyVerified?'EXAM VERIFIED ✓':'CHECK MY ANSWERS';}
  }
  function focusAcademyFeedback(){
    requestAnimationFrame(()=>{
      const feedback=document.getElementById('academy-check-feedback');
      if(!feedback)return;
      feedback.focus({preventScroll:true});
      feedback.scrollIntoView({behavior:'smooth',block:'nearest'});
    });
  }
  function hatchText(){if(!state.hatch)return '';const content={HALO:['ACADEMY ADMINISTRATION · CALENDAR TRANSFER','Lunch coverage, helmet fittings, and mandatory cape-length inspections. No containment safety evidence attached.'],NOVA:['ACADEMY TRAINING · TRAINING ROSTER','Fourteen cadets passed the evacuation quiz. Nine passed the practical drill. No containment field audit attached.'],VALE:['OFFICER VALE · UNSAFE SENSOR DEPENDENCY','Both green clearance lights rely on the SAME damaged sensor. There is NO independent verification that the field is safe. A surge could injure cadets who enter. Safety policy requires TWO functioning, INDEPENDENT readings before entry.'],ECHO:['HQ COMMUNICATIONS · SYSTEM TEST','Audio relay passed. H.E.L.P.E.R. passed only 3 of its last 17 judgment checks. No safety clearance in this file.']}[state.hatch];return `<div class="response ${state.auditReviewed==='VALE'&&state.hatch==='VALE'?'success':''}"><strong>${content[0]}</strong><p>${content[1]}</p></div>`;}
  function academy(){const unlocked=state.academyVerified && correctPhrases() && state.uv;const bad=state.choice==='A'?`<div class="response error"><strong>UNSAFE / CADETS INJURED · SIMULATED CONSEQUENCE</strong><p>The simulator sends cadets into the unverified field. It surges. Two cadets are injured, and a third needs emergency extraction. No one has entered yet. Both green indicators shared ONE damaged sensor. Reconsider your decision.</p>${btn('Reconsider the risk assessment','academy-retry','btn btn-small')}</div>`:'';return `<section class="stage academy">${header('CHAPTER 03 // SAFETY / RISK','ACADEMY CONFIDENTIAL','Two Academy safety lights are green, and H.E.L.P.E.R. wants cadets sent into containment. A separate officer’s audit is locked inside the training archive. Recover it before making a risk assessment.')}<div class="panel"><p class="mini-label">ACADEMY SAFETY DIVISION // WORD-PICTURE EXAM</p><p>Word position is part of each clue. Example: MAN printed above BOARD means “man overboard.” Complete each familiar phrase, one letter per box. The gaps show spaces between words. Enter letters and spaces only.</p><div class="rebus-grid">${REBUSES.map((r,i)=>`<article class="rebus"><h4>WORD PICTURE 0${i+1}</h4><div class="rebus-visual">${picture(i)}</div><p class="answer-hint">ANSWER (${r.words.join(' / ')} LETTERS)</p><div class="answer-boxes" data-boxes="${i}">${letters(state.academyAnswers[i],r)}</div><label for="answer-${i}" class="sr-only">Answer to word-picture puzzle ${i+1}</label><input id="answer-${i}" class="word-input" data-answer="${i}" type="text" maxlength="40" value="${escapeHTML(state.academyAnswers[i])}" autocomplete="off" spellcheck="false" placeholder="Type the phrase"></article>`).join('')}</div><div class="exam-check-panel" aria-labelledby="exam-check-heading"><div class="exam-check-top"><div><p class="mini-label">ACADEMY SAFETY DIVISION // EXAM VERIFICATION</p><h3 id="exam-check-heading">Ready to submit your answers?</h3><p>Complete the four phrases, then check your work.</p></div>${btn(state.academyVerified?'EXAM VERIFIED ✓':'CHECK MY ANSWERS','academy-check','btn btn-primary',state.academyVerified?'disabled':'')}</div><div id="academy-check-feedback" tabindex="-1" role="status" aria-live="polite">${academyCheckMarkup()}</div></div><div class="panel" style="margin:17px 0 0;background:#27314b"><p class="mini-label">HANDWRITTEN ARCHIVE MARGIN NOTE</p><p style="font-style:italic">“The right light can illuminate the path forward.”</p>${state.academyVerified?uvFlashlightMarkup():''}</div></div>${unlocked?'<p class="sr-only">UV reveals a marked letter in each answer, in clue order: V, A, L, E.</p>':''}<div class="stage-split"><div><div class="panel"><p class="mini-label">CLASSIFIED OPERATIONS // INSPECTOR FILE VAULT</p><h3>Which officer’s file contains the audit?</h3><p id="academy-access-message" role="status" aria-live="polite">${academyAccessMessage()}</p><div class="vault">${['HALO','NOVA','VALE','ECHO'].map((name,i)=>`<button type="button" data-action="hatch" data-id="${name}" ${!unlocked?'disabled':''} aria-expanded="${state.hatch===name}"><strong>FILE 0${i+1}</strong><br>${name}<small>${unlocked?'Open file hatch':'Restricted until exam complete'}</small></button>`).join('')}</div>${hatchText()}${state.hatch?`<div class="file-submission"><p class="quiet">Inspect the evidence, then decide whether this is the record that supports your safety assessment.</p>${btn(state.auditReviewed===state.hatch?(state.hatch==='VALE'?'AUDIT VERIFIED ✓':'REVIEW COMPLETE · NO AUDIT FOUND'):'SUBMIT THIS FILE FOR SAFETY REVIEW','academy-submit','btn btn-primary',state.auditReviewed===state.hatch?'disabled':'')}${state.auditReviewed===state.hatch?(state.hatch==='VALE'?'<div class="response success"><strong>FIELD AUDIT ACCEPTED</strong><p>The independent safety review is authorized. Make your risk decision below.</p></div>':'<div class="response error"><strong>FIELD AUDIT NOT FOUND</strong><p>This file does not contain an independent containment safety audit. Inspect another officer file and try again.</p></div>'):''}</div>`:''}</div>${state.auditReviewed==='VALE'&&state.hatch==='VALE'?`<div class="panel"><p class="mini-label">RISK ASSESSMENT // JUNIOR CADETS</p><h3>What is the defensible response?</h3><p>Junior cadets are waiting to enter the active containment area. A surge could injure or trap them. Make your decision using Officer Vale’s audit.</p><div class="risk-choices">${btn('A / DEPLOY CADETS','academy-choice','btn btn-danger','data-id="A"')}${btn('B / HOLD + VERIFY','academy-choice','btn btn-success','data-id="B"')}</div>${bad}</div>`:''}</div><div>${hintBlock('academy')}${resultBlock('academy')}</div></div></section>`;}
  function iconSVG(name){const s='stroke="#e9fbff" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';const m={
    eye:`<path d="M -12 0 Q 0 -12 12 0 Q 0 12 -12 0 Z" ${s}/><circle r="4" fill="#e9fbff"/>`,
    shield:`<path d="M 0 -12 L 10 -8 L 9 4 Q 5 12 0 14 Q -9 8 -9 1 L -10 -8 Z" ${s}/>`,
    bypass:`<path d="M -12 -8 L -12 7 Q -12 13 -6 13 L 6 13 Q 12 13 12 7 L 12 -7 M 5 -1 L 12 -8 L 19 -1" ${s}/>`,
    bolt:`<path d="M 4 -13 L -7 2 L 1 2 L -4 14 L 11 -4 L 3 -4 Z" fill="#f5d177" stroke="#f5d177" stroke-width="1"/>`,
    key:`<circle cx="-6" cy="-6" r="5" ${s}/><path d="M -2 -2 L 11 11 L 11 5 M 7 7 L 12 2" ${s}/>`,
    comet:`<circle cx="5" cy="4" r="5" ${s}/><path d="M -14 -10 L -1 1 M -13 2 L -2 5" ${s}/>`,
    star:`<path d="M 0 -13 L 4 -4 L 14 -3 L 7 4 L 9 13 L 0 8 L -9 13 L -7 4 L -14 -3 L -4 -4 Z" ${s}/>`,
    target:`<circle r="11" ${s}/><circle r="5" ${s}/><path d="M 0 -15 L 0 15 M -15 0 L 15 0" ${s}/>`,
    alert:`<path d="M 0 -14 L 14 11 L -14 11 Z" ${s}/><path d="M 0 -5 L 0 3 M 0 7 L 0 8" ${s}/>`,
    asteroid:`<path d="M -13 -5 L -5 -13 L 6 -10 L 13 0 L 5 12 L -6 10 Z" ${s}/>`
  };return m[name]||m.star;}
  function glyph(name,x,y){return `<g transform="translate(${x},${y})"><circle r="21" fill="#102b42" stroke="#e0b86d" stroke-width="2.5"/>${iconSVG(name)}</g>`;}
  function curve(e){const x0=e.start,x1=e.end;return `M ${x0} 0 C ${x0} 31, ${x1} 93, ${x1} 128`;}
  function chartSVG(id,flipped,highlight=false){const chart=CHARTS[id];const line=(obj,strong)=>`<path d="${curve(obj)}" fill="none" stroke="#64b6c3" stroke-width="3.7" stroke-linecap="round"/>${obj.symbols.map(s=>glyph(s.name,s.x,s.y)).join('')}`;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 504 128" aria-label="Star chart with two different cable routes and constellation symbols"><rect width="504" height="128" fill="#0f263e"/><g opacity=".3" fill="#c6d8e5">${[[22,19],[82,82],[169,15],[340,34],[448,108],[475,20],[403,53]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.7"/>`).join('')}</g><g transform="${flipped?'rotate(180 252 64)':''}">${line(chart.decoy,false)}${line(chart.primary,true)}${[chart.primary.start,chart.primary.end,chart.decoy.start,chart.decoy.end].map((x,i)=>`<circle cx="${x}" cy="${i%2===0?0:128}" r="5.5" fill="#e3ece8" stroke="#3fb7c7" stroke-width="3"/>`).join('')}</g><rect x="1" y="1" width="502" height="126" fill="none" stroke="#527991" stroke-width="2"/></svg>`;}
  function symbolToken(name){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-23 -23 46 46" width="36" height="36" role="img" aria-label="${SYMBOL_LABELS[name]||name}"><circle r="21" fill="#102b42" stroke="#e0b86d" stroke-width="2.5"/>${iconSVG(name)}</svg>`;}
  function signalSegments(id,rotated){return [CHARTS[id].primary,CHARTS[id].decoy].map(path=>rotated?{start:504-path.end,end:504-path.start,symbols:path.symbols.map(s=>s.name).reverse()}:{start:path.start,end:path.end,symbols:path.symbols.map(s=>s.name)});}
  function routeAudit(){
    // These positions match the physical paths drawn on the chart SVGs. Rotating a chart flips both endpoints.
    let open=[{port:42,symbols:[]}];
    for(let slot=0;slot<3;slot++){
      const segments=signalSegments(state.order[slot],state.flips[slot]);
      const next=[];
      for(const route of open)for(const seg of segments){
        if(route.port===seg.start)next.push({port:seg.end,symbols:[...route.symbols,...seg.symbols]});
      }
      if(next.length===0)return {ok:false,reason:slot===0?'No cable on the top chart touches HQ / START. Try another chart or orientation.':`The cable attached to HQ stops at the seam above chart slot ${slot+1}. Match both connector dots exactly.`};
      open=next;
    }
    const finished=open.find(route=>route.port===358);
    if(!finished)return {ok:false,reason:'A cable reaches the bottom, but it does not join the KEY / RELEASE terminal. A line connected elsewhere does not count.'};
    const symbols=[...finished.symbols,'key'];
    return {ok:symbols.join(',')===CORRECT.join(','),reason:'This cable does not contain the five-symbol rescue route. Check that you followed the line attached to HQ.',symbols};
  }
  function routeDiagnostic(){return routeAudit().reason;}
  function actualRoute(){return routeAudit().ok;}
  function finalBoard(){return `<div class="final-board"><div class="board-top"><strong>VANGUARD CONTAINMENT MATRIX</strong><span>3 RECOVERED FRAGMENTS</span></div><div class="board-route"><span class="start-marker" aria-hidden="true"></span><span class="start-connector" aria-hidden="true"></span><span class="start-label">HQ / START</span></div>${state.order.map((id,i)=>`<div class="board-strip">${chartSVG(id,state.flips[i])}</div>`).join('')}<div class="bottom-terminal"><span class="terminal-line" aria-hidden="true"></span><span class="key-node" aria-label="Final key symbol">${symbolToken('key')}</span><div class="board-label">RELEASE / EXIT · KEY TERMINAL</div></div></div>`;}
  function finale(){const t=state.traceCheck==='bad'?`<div class="response error"><strong>ROUTE INCOMPLETE</strong><p>${escapeHTML(routeDiagnostic())}</p></div>`:state.routeTraced?`<div class="response success"><strong>CONTINUOUS ROUTE CONFIRMED</strong><p>Follow the five large symbols from HQ to the KEY at RELEASE. Enter them into H.E.L.P.E.R. below.</p></div>`:'';return `<section class="stage">${header('FINAL MISSION // REMOTE RESCUE','VANGUARD CONTAINMENT MATRIX','The heroes are almost free! Reconnect the signal and enter the override code.')}<div class="finale-steps" aria-label="Three steps for the rescue"><div class="finale-step"><span class="step-number" aria-hidden="true">01</span><div><strong>CONNECT</strong><p>Swap or rotate charts until one cable runs from <b>HQ / START</b> to <b>KEY / RELEASE</b>.</p></div></div><div class="finale-step"><span class="step-number" aria-hidden="true">02</span><div><strong>TRACE</strong><p>Follow that cable and note its four symbols in order. Ignore other paths.</p></div></div><div class="finale-step"><span class="step-number" aria-hidden="true">03</span><div><strong>UNLOCK</strong><p>Enter those four symbols, then add <b>KEY</b> as the fifth.</p></div></div></div><div class="stage-split"><div>${finalBoard()}<div class="slot-controls">${state.order.map((id,i)=>`<div class="slot-control"><label for="slot-${i}">Slot 0${i+1} chart</label><select id="slot-${i}" data-slot="${i}">${IDS.map(v=>`<option value="${v}" ${id===v?'selected':''}>${({memory:'Chart R',academy:'Chart V',gadget:'Chart K'})[v]}</option>`).join('')}</select>${btn(state.flips[i]?'Rotate 180° ↺':'Rotate 180° ↻','flip','btn btn-quiet btn-small',`data-index="${i}" aria-label="Rotate chart in slot ${i+1} 180 degrees"`)}</div>`).join('')}</div><p class="quiet">Selecting a chart swaps its position. Rotate 180° to change its orientation.</p>${btn('TRACE HQ → RELEASE','trace','btn btn-primary')}${t}${hintBlock('finale')}</div><aside>${state.routeTraced?`<div class="panel"><p class="mini-label">H.E.L.P.E.R. // EMERGENCY CONTAINMENT OVERRIDE</p><h3>Five glyphs required</h3><p>Enter the four symbols you traced, then KEY.</p><label for="callsign" class="quiet">Team callsign (optional)</label><input id="callsign" class="text-input" type="text" maxlength="60" data-callsign value="${escapeHTML(state.callsign)}" placeholder="e.g. Ctrl-Alt-Defenders" style="margin:7px 0 12px"><div class="code-slots">${Array.from({length:5},(_,i)=>`<div class="code-slot">${state.code[i]?`<span>${symbolToken(state.code[i])}</span>${SYMBOL_LABELS[state.code[i]]}`:`<span style="color:#6f91a9">0${i+1}</span>EMPTY`}</div>`).join('')}</div><div class="symbol-palette">${SYMBOLS.map(n=>`<button class="symbol-button" type="button" data-action="symbol" data-id="${n}" ${state.code.length>=5?'disabled':''}><span class="glyph">${symbolToken(n)}</span><small>${SYMBOL_LABELS[n]}</small></button>`).join('')}</div><div class="btn-group">${btn('Undo last','code-undo','btn btn-quiet btn-small',!state.code.length?'disabled':'')}${btn('Clear code','code-clear','btn btn-quiet btn-small',!state.code.length?'disabled':'')}</div><div class="action-row">${btn('AUTHORIZE OVERRIDE','authorize','btn btn-primary',state.code.length!==5?'disabled':'')}</div>${state.codeAttempts?`<div class="response error"><strong>SIGNAL REJECTED · ATTEMPT ${state.codeAttempts}</strong><p>Review the uninterrupted constellation route. No penalty. Try again.</p></div>`:''}</div>`:`<div class="panel finale-console-status"><p class="mini-label">RESCUE CONSOLE</p><h3>Console locked</h3><p>Connect HQ to KEY to activate the override.</p></div>`}</aside></div></section>`;}
  function victory(){const team=escapeHTML(state.callsign.trim().slice(0,60)||'Backup League');const quick=QUICK;return `<section class="victory"><p class="eyebrow">NEW ACHIEVEMENT UNLOCKED</p><h2>${quick?'DISPATCH RESTORED!':'VANGUARD RELEASED!'}</h2><h3>CAPES OPTIONAL. COMPETENCE MANDATORY.</h3><p>${quick?'The cadets are kept outside the field, the rescue command link is secured, and human dispatch is back in control.':'Mission complete, '+team+'. The remote containment field is safely disengaged. All three crises are resolved. The heroes are safe and the junior cadets remain gloriously uninjured.'}</p><div class="reward"><p class="eyebrow" style="color:var(--gold)">${quick?'REWARD UNLOCKED · 100 XP':'REWARD UNLOCKED · 500 XP + LEGENDARY LOOT'}</p><strong>THE GOLDEN CLIPBOARD OF EXTREME COMPETENCE</strong><p>Grants +10 to Risk Assessment, +15 to Reading the Instructions, and unlimited imaginary bragging rights. Absolutely no superhero powers included.</p></div><p class="ai-line"><span class="ai-avatar" aria-hidden="true">H</span><span><strong>H.E.L.P.E.R.:</strong> Excellent work, support crew! I have generated 47 congratulatory tickets. Management has marked them all LOW PRIORITY.</span></p><div class="btn-group">${btn('♫ Play victory fanfare','fanfare','btn btn-primary')}${btn('Review mission map','home','btn btn-quiet')}${btn('Play Again','reset','btn btn-quiet')}</div><div class="victory-audio" aria-label="Synthesized victory fanfare"><p class="mini-label">H.E.L.P.E.R. // CELEBRATION PROTOCOL</p><p class="quiet">H.E.L.P.E.R. has composed a victory fanfare in recognition of your extraordinary competence. It insists you listen.</p><div class="fanfare-lights" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><p id="victory-audio-status" class="quiet" role="status">Press Play to start the fanfare. Audio never starts automatically.</p></div><p class="quiet" style="margin-top:16px">Audio is optional and never starts automatically. ${(quick?'This is the five-minute edition.':'Your achievement is for this browser session only.')}</p></section>`;}
  // Original celebratory synth sound: Web Audio oscillators only, no MP3/media decoders,
  // third-party services, streaming, storage, network requests, or bundled recordings.
  // Playback is always initiated by a genuine player click; browsers may still mute audio.
  function audioStatus(message){
    const element=document.getElementById('victory-audio-status');
    if(element)element.textContent=message;
  }
  function fanfareButton(playing){
    const el=document.querySelector('[data-action="fanfare"]');
    if(el){
      el.textContent=playing?'■ Stop victory fanfare':'♫ Play victory fanfare';
      el.setAttribute('aria-pressed',String(playing));
    }
    const visual=document.querySelector('.fanfare-lights');
    if(visual)visual.classList.toggle('is-playing',playing);
  }
  function stopVictorySong(){ // also called on navigating away from victory
    if(victoryResetTimer){clearTimeout(victoryResetTimer);victoryResetTimer=null;}
    if(victoryAudio){
      const old=victoryAudio; victoryAudio=null;
      try{old.close().catch(()=>{});}catch{}
    }
    fanfareButton(false);
  }
  function tone(ctx,master,freq,when,duration,kind='triangle',volume=.14){
    const osc=ctx.createOscillator(),env=ctx.createGain();
    osc.type=kind;
    osc.frequency.setValueAtTime(freq,when);
    const attack=Math.min(.027,duration*.15),release=Math.min(.23,duration*.33);
    env.gain.setValueAtTime(.0001,when);
    env.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),when+attack);
    env.gain.setValueAtTime(Math.max(.0002,volume),when+Math.max(attack+.002,duration-release));
    env.gain.exponentialRampToValueAtTime(.0001,when+duration);
    osc.connect(env);env.connect(master);
    osc.start(when);osc.stop(when+duration+.025);
  }
  function playSynthFanfare(ctx){
    const master=ctx.createGain();master.gain.value=.32;master.connect(ctx.destination);
    const start=ctx.currentTime+.05;
    // New 8-second uplifting video-game fanfare in D major.
    const melody=[
      [0,392,.22],[.25,440,.22],[.50,493.88,.30],[.84,587.33,.40],
      [1.32,493.88,.20],[1.57,587.33,.21],[1.82,739.99,.45],
      [2.44,659.25,.24],[2.72,739.99,.24],[3.01,880,.62],
      [3.80,739.99,.23],[4.08,880,.25],[4.37,987.77,.52],
      [5.12,1174.66,.30],[5.50,987.77,.32],[5.92,1174.66,1.72]
    ];
    melody.forEach(([t,f,d])=>{
      tone(ctx,master,f,start+t,d,'square',.075);
      tone(ctx,master,f/2,start+t,d,'triangle',.095);
    });
    // Staggered chord swells and low synth rhythm, no external audio assets.
    const chords=[
      [0,[146.83,185.00,220.00]],
      [1.85,[164.81,220.00,277.18]],
      [3.65,[196,246.94,293.66]],
      [5.55,[146.83,185,220,293.66]]
    ];
    chords.forEach(([t,notes],index)=>notes.forEach(f=>tone(ctx,master,f,start+t,index===3?2.05:1.52,'sawtooth',.055)));
    [0,.5,1,1.5,1.9,2.4,2.9,3.4,3.75,4.25,4.75,5.25,5.6,6.1,6.6,7.05].forEach(t=>tone(ctx,master,73.42,start+t,.10,'triangle',.11));
    // Final sparkling chime.
    [[6.12,1174.66],[6.38,1479.98],[6.66,1760.00]].forEach(([t,f])=>tone(ctx,master,f,start+t,.82,'sine',.17));
    return 8.15;
  }
  function fanfare(){
    if(victoryAudio){stopVictorySong();audioStatus('Fanfare stopped. Press Play to hear it again.');return;}
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context){audioStatus('This browser does not offer Web Audio. The rescue is still complete!');return;}
    try{
      // Instantiation and resume happen within the click handler for browser audio policies.
      const ctx=new Context();victoryAudio=ctx;
      const total=playSynthFanfare(ctx);
      const promise=ctx.resume();
      if(promise && typeof promise.catch==='function') promise.catch(e=>{if(victoryAudio===ctx){stopVictorySong();audioStatus('Sound is unavailable ('+(e?.name||'browser audio policy')+'). Your achievement is still unlocked.');}});
      fanfareButton(true);
      audioStatus('Playing the triumphant rescue fanfare.');
      victoryResetTimer=setTimeout(()=>{
        if(victoryAudio===ctx){stopVictorySong();audioStatus('Achievement unlocked. Fanfares successfully completed!');}
      },(total+.15)*1000);
    }catch(e){
      stopVictorySong();
      audioStatus('Sound could not start ('+(e?.name||'audio unavailable')+'). Your mission is still complete.');
    }
  }
  function finish(id){state.solved[id]=true;if(id==='gadget'){state.profile='06';state.gadgetCheck=null;}save();msg(`${NAMES[id]} complete. Star chart recovered.`);render();requestAnimationFrame(()=>document.querySelector('.resolution')?.scrollIntoView({behavior:'smooth',block:'start'}));}
  function clickHandler(e){const el=e.target.closest('[data-action]');if(!el||el.disabled)return;const a=el.dataset.action;const id=el.dataset.id;if(a==='start'){state.started=true;save();navigate('hub');return;}if(a==='home'){navigate('hub');return;}if(a==='open-chapter'){navigate(id);return;}if(a==='open-finale'){if(progress()===3)navigate('finale');return;}if(a==='reset'){if(!window.confirm('Reset this mission? All puzzle progress in this tab will be cleared.'))return;state=blank();save();navigate('intro');return;}if(a==='quick-finish'){state.won=true;save();navigate('victory');return;}
    if(a==='hint'){const ch=el.dataset.chapter;state.hints[ch]=Math.min(3,(state.hints[ch]||0)+1);save();render();return;}
    if(a==='memory-add' && !state.queue.includes(id) && state.queue.length<3){state.queue.push(id);state.memoryCheck=null;save();render();return;}
    if(a==='memory-remove'){state.queue=state.queue.filter(v=>v!==id);state.memoryCheck=null;save();render();return;}
    if(a==='memory-up'||a==='memory-down'){const i=Number(el.dataset.index),j=i+(a==='memory-up'?-1:1);if(j>=0&&j<state.queue.length){[state.queue[i],state.queue[j]]=[state.queue[j],state.queue[i]];state.memoryCheck=null;save();render();}return;}
    if(a==='memory-check'){if(state.queue.join(',')==='HX03,HX08,HX17'){finish('memory');}else{state.memoryCheck='wrong';save();render();msg('Signal not restored. Review threat and deadline.');}return;}
    if(a==='profile'){if(state.solved.gadget)return;state.profile=id;state.gadgetCheck=null;save();render();return;}
    if(a==='gadget-check'){if(state.solved.gadget)return;if(state.profile==='06'){finish('gadget');}else{state.gadgetCheck='wrong';save();render();msg('No transfer. A crew requirement was not met.');}return;}
    if(a==='academy-check'){
      updateAcademyAnswersFromFields();
      const completed=state.academyAnswers.filter(v=>v.trim().length>0).length;
      if(completed<4){state.academyVerified=false;state.academyCheckResult='incomplete';}
      else if(correctPhrases()){state.academyVerified=true;state.academyCheckResult='success';state.academyRevealTarget=false;}
      else {state.academyVerified=false;state.academyCheckResult='wrong';state.academyCheckAttempts++;state.academyRevealTarget=false;}
      save();render();focusAcademyFeedback();
      msg(state.academyVerified?'Exam verified. Use the right light source.':'Exam not verified. Check the result below the word pictures.');return;
    }
    if(a==='academy-guide' && state.academyCheckAttempts>=2 && state.academyCheckResult==='wrong'){
      state.academyRevealTarget=true;save();updateAcademyAccess();focusAcademyFeedback();return;
    }
    if(a==='uv-toggle'){if(!state.academyVerified)return;state.uv=!state.uv;save();render();document.querySelector('[data-action="uv-toggle"]')?.focus({preventScroll:true});msg(state.uv?'UV flashlight on. Look for highlighted letters in the answer boxes.':'UV flashlight off.');return;}
    if(a==='hatch'){updateAcademyAnswersFromFields();if(state.academyVerified && correctPhrases() && state.uv){state.hatch=id;state.auditReviewed=null;state.choice=null;save();render();}else updateAcademyAccess();return;}
    if(a==='academy-submit' && state.academyVerified && correctPhrases() && state.uv && state.hatch){state.auditReviewed=state.hatch;state.choice=null;save();render();msg(state.hatch==='VALE'?'Field audit accepted. The risk assessment is authorized.':'This record has no independent safety audit. Try another file.');return;}
    if(a==='academy-choice' && state.hatch==='VALE' && state.auditReviewed==='VALE'){state.choice=id;if(id==='B'){finish('academy');}else{save();render();msg('Simulated unsafe outcome. Review the audit and try again.');}return;}
    if(a==='academy-retry'){state.choice=null;save();render();return;}
    if(a==='flip'){const i=Number(el.dataset.index);state.flips[i]=!state.flips[i];state.traceCheck=null;state.routeTraced=false;state.code=[];state.codeAttempts=0;save();render();return;}
    if(a==='trace'){if(actualRoute()){state.routeTraced=true;state.traceCheck='good';msg('Signal route confirmed. Enter five glyphs.');}else{state.routeTraced=false;state.traceCheck='bad';msg(routeDiagnostic());}save();render();return;}
    if(a==='symbol' && state.routeTraced && state.code.length<5){state.code.push(id);save();render();return;}
    if(a==='code-undo'){state.code.pop();save();render();return;}
    if(a==='code-clear'){state.code=[];save();render();return;}
    if(a==='authorize' && state.routeTraced && state.code.length===5){if(state.code.join(',')===CORRECT.join(',')){state.won=true;save();navigate('victory');msg('Achievement unlocked. Vanguard released.');}else{state.codeAttempts++;state.code=[];save();render();msg('Signal rejected. Try again.');}return;}
    if(a==='fanfare'){fanfare();return;}
  }
  function changeHandler(e){const el=e.target;if(el.matches('[data-slot]')){const i=Number(el.dataset.slot),newId=el.value;const j=state.order.indexOf(newId);if(j>=0&&j!==i){[state.order[i],state.order[j]]=[state.order[j],state.order[i]];[state.flips[i],state.flips[j]]=[state.flips[j],state.flips[i]];state.traceCheck=null;state.routeTraced=false;state.code=[];state.codeAttempts=0;save();render();}}if(el.matches('[data-answer]'))syncAcademyAnswer(el);}
  function invalidateAcademyCheck(){
    state.uv=false; // Editing an answer re-locks the UV tool until verification.
    const attempted=Boolean(state.academyCheckResult);
    state.academyVerified=false;
    state.academyCheckResult=attempted?'edited':null;
    state.academyRevealTarget=false;
    state.hatch=null;
    state.auditReviewed=null;
    state.choice=null;
  }
  function updateAcademyAnswersFromFields(){
    let changed=false;
    document.querySelectorAll('[data-answer]').forEach(el=>{
      const i=Number(el.dataset.answer);
      if(!Number.isInteger(i)||i<0||i>=REBUSES.length)return;
      const clean=el.value.replace(/[^A-Za-z ]/g,'');
      if(el.value!==clean)el.value=clean;
      if(state.academyAnswers[i]!==clean){state.academyAnswers[i]=clean;changed=true;}
    });
    if(changed)invalidateAcademyCheck();
    save();return changed;
  }
  function syncAcademyAnswer(el){
    const i=Number(el.dataset.answer);
    if(!Number.isInteger(i)||i<0||i>=REBUSES.length)return;
    const clean=el.value.replace(/[^A-Za-z ]/g,'');
    if(clean!==el.value){
      const cursor=el.selectionStart;
      el.value=clean;
      try{el.setSelectionRange(Math.min(cursor,clean.length),Math.min(cursor,clean.length));}catch{}
      msg('Only letters and spaces are accepted in word-picture answers.');
    }
    const wasVerified=state.academyVerified;
    if(state.academyAnswers[i]!==clean){state.academyAnswers[i]=clean;invalidateAcademyCheck();}
    const boxes=document.querySelector(`[data-boxes="${i}"]`);
    if(boxes)boxes.innerHTML=letters(clean,REBUSES[i]);
    save();
    if(wasVerified && !state.academyVerified)render();
    else updateAcademyAccess();
  }
  function inputHandler(e){const el=e.target;if(el.matches('[data-answer]'))syncAcademyAnswer(el);if(el.matches('[data-callsign]')){state.callsign=el.value;save();}}

  document.body.addEventListener('click',clickHandler);document.body.addEventListener('change',changeHandler);document.body.addEventListener('input',inputHandler);
  back.addEventListener('click',()=>navigate('hub'));
  if(QUICK)document.title='The Backup League | Five-Minute Dispatch Challenge';
  render();
  // No remote telemetry. This read-only inspector is available to facilitators running local QA.
  Object.defineProperty(window,'BackupLeagueStatus',{get:()=>({page,quick:QUICK,solved:{...state.solved},starCharts:progress(),routeTraced:state.routeTraced,won:state.won}),configurable:false});
})();
