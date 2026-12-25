(() => {
  'use strict';
  // Leave the complete static dossier in place if the renderer isn't available.
  if (typeof createStage !== 'function' || !window.ResizeObserver ||
      !document.querySelector('#booklet').showModal ||
      !document.querySelector('#battlefield').getContext('2d', {alpha:false})) return;
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 980px), (max-height: 570px)');

  // Each tier describes the evidence in the journal, without numerical ratings.
  const skills = [
    {
      name: 'PHP', tier: 'Applied',
      text: 'Backend logic for full-stack web apps. I handled authentication, attendance records and database integration.',
      link: 'Attendance Monitoring System', target: 'quest-1',
      mark: 'M30 28H70L60 40H40L30 28ZM30 72H70L60 60H40ZM38 40L28 50L38 60M62 40L72 50L62 60M50 39L57 50L50 61L43 50Z'
    },
    {
      name: 'JavaScript', tier: 'Applied',
      text: 'Interactive front-end & app logic. The journal uses JavaScript to track chapters, play sounds and animate the canvas.',
      link: 'This Portfolio Site', target: 'quest-2',
      mark: 'M38 31L21 50L38 69L30 50ZM62 31L79 50L62 69L70 50ZM56 23L41 77L50 59L59 23Z'
    },
    {
      name: 'Flutter', tier: 'Applied',
      text: 'Cross-platform mobile development. I helped connect the responsive interface to the attendance system’s backend.',
      link: 'Attendance Monitoring System', target: 'quest-1',
      mark: 'M55 23H71L41 53L33 45ZM56 43H72L49 66L41 58ZM49 50L75 76H59L41 58Z'
    },
    {
      name: 'MySQL', tier: 'Applied',
      text: 'Relational database design & management. MySQL gave staff a shared record of attendance.',
      link: 'Attendance Monitoring System', target: 'quest-1',
      mark: 'M50 22L74 35L50 48L26 35ZM26 35V64L50 78L74 64V35M26 49L50 63L74 49M50 48V78M41 35L50 30L59 35L50 40Z'
    },
    {
      name: 'Supabase', tier: 'Toolkit',
      text: 'Database management with a hosted backend. For a related example of relational data modeling, see the attendance system built with MySQL.',
      link: 'Related database work', target: 'quest-1',
      mark: 'M55 18L27 55H49L45 82L73 45H51ZM55 18L41 49L49 55M45 82L59 51L51 45'
    },
    {
      name: 'Jamf', tier: 'Certified',
      text: 'Jamf Certified Associate across Jamf Pro, Jamf Protect and Jamf School. My focus is Apple device management and protection.',
      link: 'Jamf credentials', target: 'certifications', filter: 'devices',
      mark: 'M50 21L74 31V48Q74 63 50 79Q26 63 26 48V31ZM40 37H59V52Q59 64 43 61L37 53L42 48L49 53V37'
    },
    {
      name: 'Hexnode', tier: 'Certified',
      text: 'Professional and Specialist credentials for Windows, Android, iOS and macOS, plus Expert certification for tvOS.',
      link: 'Hexnode credentials', target: 'certifications', filter: 'devices',
      mark: 'M50 21L75 36V64L50 79L25 64V36ZM50 31L66 41V59L50 69L34 59V41ZM41 36V64M59 36V64M41 50H59'
    },
    {
      name: 'AI/Prompting', tier: 'Training',
      text: 'AI tools and prompt engineering, including coursework on using ChatGPT for digital marketing.',
      link: 'AI coursework', target: 'certifications', filter: 'courses',
      mark: 'M50 19L57 43L81 50L57 57L50 81L43 57L19 50L43 43ZM50 39L61 50L50 61L39 50ZM66 24V38M59 31H73M34 62V76M27 69H41'
    }
  ];
  const grid = $('.runes');
  const panel = $('#equipped');
  function glyph(skill) {
    return `<svg class="glyph" viewBox="0 0 100 100" fill="none" stroke="currentColor" aria-hidden="true">
      <circle cx="50" cy="50" r="39" opacity=".55" stroke-dasharray="1 3.084" stroke-width="3"/>
      <path opacity=".56" d="M50 2 98 50 50 98 2 50Z M15 15H85V85H15Z M50 8 92 50 50 92 8 50Z"/>
      <path fill="currentColor" d="M50 2L54 10 50 14 46 10ZM50 98L54 90 50 86 46 90Z"/>
      <path stroke-width="2" stroke-linejoin="round" d="${skill.mark}"/>
    </svg>`;
  }
  const runes = skills.map((skill, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'rune';
    button.setAttribute('aria-controls', 'equipped');
    button.innerHTML = glyph(skill) + '<span>' + skill.name + '</span>';
    button.addEventListener('click', () => {
      equip(i);
      play('equip');
    });
    grid.append(button);
    return button;
  });
  function equip(index) {
    const skill = skills[index];
    runes.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    panel.innerHTML = `${glyph(skill)}
      <span class="tier">Equipped · ${skill.tier}</span>
      <h3>${skill.name}</h3><p>${skill.text}</p>
      <a href="#${skill.target}">${skill.link} →</a>`;
    if (skill.filter) panel.querySelector('a').addEventListener('click', () => filterSeals(skill.filter));
  }
  equip(0);
  grid.addEventListener('keydown', event => {
    const index = runes.indexOf(document.activeElement);
    const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    const step = {ArrowRight:1, ArrowLeft:-1, ArrowUp:-cols, ArrowDown:cols}[event.key];
    if (index < 0 || !step) return;
    event.preventDefault();
    runes[(index + step + runes.length) % runes.length].focus();
  });

  const filters = all('[data-filter]');
  const seals = all('[data-category]');
  function filterSeals(filter) {
    filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
    let count = 0;
    seals.forEach(seal => {
      seal.hidden = filter !== 'all' && seal.dataset.category !== filter;
      if (!seal.hidden) count++;
    });
    $('#count').textContent = count + ' seals shown';
  }
  filters.forEach(b => b.addEventListener('click', () => {
    filterSeals(b.dataset.filter);
    play('equip');
  }));

  // Audio is built and resumed only after an explicit user gesture.
  const soundButton = $('#audio');
  const Audio = window.AudioContext || window.webkitAudioContext;
  let context, master, paper, audible = false, lastHover = 0;
  if (!Audio) soundButton.hidden = true;
  function initAudio() {
    context = new Audio();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);
    paper = context.createBuffer(1, Math.floor(context.sampleRate * .32), context.sampleRate);
    const samples = paper.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      const t = i / samples.length;
      samples[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * t) * (.7 + .3 * Math.cos(t * 16));
    }
  }
  function pluck(hz, delay, duration, level) {
    const t = context.currentTime + delay;
    const wave = context.createOscillator();
    const volume = context.createGain();
    wave.frequency.value = hz;
    volume.gain.setValueAtTime(.0001, t);
    volume.gain.exponentialRampToValueAtTime(level, t + .008);
    volume.gain.exponentialRampToValueAtTime(.0001, t + duration);
    wave.connect(volume).connect(master);
    wave.start(t);
    wave.stop(t + duration + .02);
  }
  function play(kind) {
    if (!audible || context.state !== 'running') return;
    if (kind === 'paper') {
      const t = context.currentTime;
      const noise = context.createBufferSource();
      const band = context.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.setValueAtTime(600, t);
      band.frequency.exponentialRampToValueAtTime(2200, t + .13);
      band.frequency.exponentialRampToValueAtTime(520, t + .31);
      noise.buffer = paper;
      noise.connect(band).connect(master);
      noise.start();
    } else if (kind === 'chime') {
      [293.66,440,587.33,739.99].forEach((hz,i) => {
        pluck(hz, i * .068, 1.1, .23);
        pluck(hz * 2.005, i * .068, .47, .046);
      });
    } else {
      if (kind === 'hover') {
        if (performance.now() - lastHover < 95) return;
        lastHover = performance.now();
      }
      pluck(1260, 0, .085, .11);
      pluck(2170, .008, .07, .036);
      if (kind === 'equip') {
        pluck(587.33, 0, .46, .23);
        pluck(880, .052, .37, .13);
      }
    }
  }
  soundButton.addEventListener('click', async () => {
    try {
      if (!context) initAudio();
      audible = !audible;
      master.gain.setTargetAtTime(audible ? .19 : 0, context.currentTime, .012);
      soundButton.setAttribute('aria-pressed', String(audible));
      soundButton.querySelector('b').textContent = audible ? 'on' : 'off';
      ambient();
      if (audible) {
        await context.resume();
        play('equip');
      }
    } catch {
      audible = false;
      soundButton.setAttribute('aria-pressed', 'false');
      soundButton.querySelector('b').textContent = 'off';
      soundButton.title = 'Audio unavailable in this browser';
    }
  });
  document.addEventListener('pointerover', event => {
    if (!audible || event.pointerType !== 'mouse') return;
    const control = event.target.closest('a, button, summary');
    if (control && !control.contains(event.relatedTarget)) play('hover');
  });
  all('#resume details').forEach(item => item.addEventListener('toggle', () => {
    play(item.open && item.closest('.quests') ? 'chime' : 'paper');
  }));


  // Only the session owns battle progress. The plain resume remains independent.
  const numerals=['I','II','III','IV'];
  const encounters=[
    {
      title:'The Academy & Origin', boss:'Ivory Warden', life:112,
      threat:'Final Examination', loot:['#about .dossier','#education .log'],
      spells:[
        ['Laurel of Merit',2,'Quezon City University','#education .log-entry:first-child'],
        ['First in Class',2,'Krus na Ligas Senior High School','#education .log-entry:last-child'],
        ['Full-Stack Resolve',3,'About Miguel','#about .dossier']
      ],
      facts:['Magna Cum Laude · BS Information Technology, Quezon City University, 2025.',
        'Valedictorian with honors · ICT Strand, Krus na Ligas Senior High School.',
        'Based in Quezon City, Philippines. Fluent in Filipino and professionally proficient in English.',
        'I build full-stack systems with PHP, Flutter and relational databases.']
    },
    {
      title:'The Guild Chronicles',boss:'Brass Sentinel',life:126,
      threat:'Endpoint Overload',loot:['#experience .log'],
      spells:[
        ['Zero-Touch Deployment',2,'Power Mac Center','#experience .log-entry:first-child'],
        ['Systems Restore',2,'DENR-EMB NCR','#experience .log-entry:nth-child(2)'],
        ['Repository Merge',3,'RGS Recovery','#experience .log-entry:last-child']
      ],
      facts:['Integration Engineer at Power Mac Center in Pasig City since April 2026.',
        'At DENR-EMB NCR, I supported hardware, software and Microsoft Office systems.',
        'I built an attendance system using PHP, Flutter and JavaScript during my RGS internship.',
        'At DENR-EMB NCR, I also produced communication materials in Photoshop and Canva.']
    },
    {
      title:'The Four Constructs',boss:'The Convergence',life:144,
      threat:'Legacy Manual Tracking',loot:['.quests'],
      spells:[
        ['Flutter Slash',2,'Attendance Monitoring System','#quest-1'],
        ['Isometric Lab',3,'Skillgrid','#quest-3'],
        ['Packet Trace',3,'PacketForge','#quest-4'],
        ['Canvas Resonance',2,'Portfolio Engine','#quest-2']
      ],
      facts:['The attendance system replaced manual tracking with shared MySQL records.',
        'Skillgrid connects interactive labs across eight learning tracks.',
        'PacketForge animates network traffic between simulated devices.',
        'I built this portfolio from scratch with HTML, CSS, vanilla JavaScript and Canvas.']
    },
    {
      title:'The Grand Archive',boss:'Grand Archivist',life:156,
      threat:'Network Misconfiguration',loot:['.record','.collection','#contact .letter'],
      spells:[
        ['Endpoint Ward',2,'Jamf & Hexnode','[data-category="devices"]'],
        ['Applied Knowledge',2,'Udemy & Accenture','[data-category="courses"]'],
        ['Mentor’s Light',3,'Seminars & bootcamps','[data-category="seminars"]']
      ],
      facts:['Jamf Certified Associate · Jamf Pro, Jamf Protect and Jamf School.',
        'Hexnode credentials cover Windows, Android, iOS, macOS and tvOS.',
        'Accenture Skills to Succeed Academy · 17 learning modules.',
        'I presented E-COMPOSTHINK at the QCU Student Research Conference in April 2025.']
    }
  ];
  const stacks=['Full-Stack','MDM/Endpoint','Networking/IT Ops','AI/Automation'];
  const icons=['stack','shield','network','spell'];
  const inventory=all('.groups p').flatMap(p=>p.textContent.split(' · '));
  const pools=[
    [...inventory.slice(0,10),...inventory.slice(15,19)],
    ['Jamf','Hexnode',...inventory.slice(11,13)],
    [inventory[13],inventory[14],inventory[10]],
    [inventory[19],'ChatGPT','Prompt Engineering']
  ];
  const perks=[
    ['Strike', 'damage', [5,6,4,3,3,5,6,5,5,4,4,3,4,5]],
    ['Guard','damage blocked',[4,6,3,5]],
    ['Counter','damage',[6,8,5]],
    ['Skills','damage',[6,7,8]]
  ];
  const selection=[1,0,0,0];
  const perk=i=>perks[i][2][selection[i]];
  const equippedName=i=>pools[i][selection[i]];
  const fresh=i=>({hp:100,ap:3,life:encounters[i].life,turn:1,won:false,notes:[]});
  const runs=encounters.map((_,i)=>fresh(i));
  let index=0, run=runs[0], phase='ready', since=0, parryAuto=true, action, resolved=false;
  let playing=true, nextDialog=null, pageBeforeDialog=null, soundLoop;
  const journal=$('#resume'), battle=$('#battle'), menu=$('#chapters'), spine=$('#spine');
  const dialog=$('#booklet'), contents=$('#contents'), decisions=$('#decisions');
  const stage=createStage($('#battlefield'),reduced,tick);
  const finished=()=>runs.every(r=>r.won);
  const icon=name=>'<svg class="icon" aria-hidden="true"><use href="#'+name+'"/></svg>';
  const order=n=>String(n).padStart(2,'0');
  const promptText='Strike to reveal a field note, or use Skills for a tactical breakdown.';
  const note=text=>$('#note').textContent=text;
  const spellDamage=spell=>spell[1]*16+perk(3);
  const strikeDamage=()=>20+perk(0);

  function ambient() {
    clearInterval(soundLoop);
    if (!audible) return;
    let step=0;
    const chord=[146.83,220,293.66,349.23,329.63,220,130.81,196,261.63,329.63,293.66,196];
    soundLoop=setInterval(()=>{
      if (document.hidden || context.state!=='running') return;
      const hz=chord[step++%chord.length];
      pluck(hz,0,3.2,.055);
      if (step%3===1) pluck(hz/2,.08,4,.064);
    },1150);
  }
  function impactSound(kind) {
    if (!audible || context.state!=='running') return;
    if (kind==='cast') {
      [293.66,440,659.25,880].forEach((v,i)=>pluck(v,i*.042,.68,.16));
      return;
    }
    const guard=kind==='counter';
    const t=context.currentTime, source=context.createBufferSource();
    const filter=context.createBiquadFilter();
    source.buffer=paper;
    source.playbackRate.value=1.65;
    filter.type='bandpass';
    filter.frequency.setValueAtTime(guard ? 4200 : 2100,t);
    filter.frequency.exponentialRampToValueAtTime(guard ? 1300 : 180,t+.17);
    source.connect(filter).connect(master);
    source.start();
    pluck(guard?1174:95,.042,.38,.4);
    pluck(guard?1760:151,.07,.28,.19);
  }

  // Dialog continuations pause the combat clock instead of leaving timeouts behind.
  function openPanel(type,label,title,after=null) {
    pageBeforeDialog=dialog.open ? pageBeforeDialog : document.activeElement;
    nextDialog=after;
    dialog.className=type;
    $('#panel-label').textContent=label;
    $('#panel-title').textContent=title;
    contents.replaceChildren();
    decisions.replaceChildren();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop=contents.scrollTop=0;
    $('#close').focus({preventScroll:true});
    play(type==='loot' || type==='camp' ? 'chime' : 'paper');
  }
  function closePanel(advance=true) {
    const resume=nextDialog;
    nextDialog=null;
    if (dialog.open) dialog.close();
    contents.replaceChildren();
    decisions.replaceChildren();
    if (pageBeforeDialog?.isConnected && !pageBeforeDialog.disabled) pageBeforeDialog.focus({preventScroll:true});
    if (advance && resume) resume();
    stage.refresh();
  }
  $('#close').onclick=()=>closePanel();
  dialog.oncancel=e=>{e.preventDefault();closePanel()};
  function choice(parent,label,fn,primary=false) {
    const b=document.createElement('button');
    b.className=primary?'action primary':'action';
    b.textContent=label;
    b.onclick=fn;
    parent.append(b);
    return b;
  }
  function excerpt(selector) {
    const list=selector.startsWith('[data-category');
    const wrap=document.createElement(list?'ul':'div');
    if (list) wrap.className='collection';
    for (const source of journal.querySelectorAll(selector)) {
      const node=source.cloneNode(true);
      for (const el of [node,...node.querySelectorAll('[id],[hidden],details')]) {
        el.removeAttribute('id');
        el.removeAttribute('hidden');
        if (el.matches('details')) el.open=true;
      }
      wrap.append(node);
    }
    contents.append(wrap);
  }
  function showSpells() {
    openPanel('spells','Signature skills  ·  '+run.ap+' / 6 AP','Choose a skill');
    if (run.ap<2) contents.innerHTML='<p>Strike to recover 1 AP. Skills cost 2 or 3 AP.</p>';
    encounters[index].spells.forEach(spell=>{
      const b=choice(contents,'',()=>{
        closePanel(false);
        begin(spell);
      });
      b.disabled=run.ap<spell[1];
      b.className='spell-row';
      b.innerHTML=icon('spell')+'<span><strong>'+spell[0]+'</strong>'+spell[2]+'</span><span>'+spell[1]+' AP<br>'+spellDamage(spell)+' DMG</span>';
    });
    choice(decisions,'Back to commands',()=>closePanel());
  }
  function showLoadout() {
    openPanel('equipment','Pictos & Luminas','Full skill inventory');
    contents.innerHTML='<p>Equip one passive per stack. You can switch freely between turns.</p>';
    pools.forEach((options,i)=>{
      const box=document.createElement('section');
      box.innerHTML='<h3>'+icon(icons[i])+stacks[i]+'</h3><p></p><div></div>';
      const group=box.querySelector('div');
      function select(k) {
        selection[i]=k;
        [...group.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(k===j)));
        box.querySelector('p').textContent=equippedName(i)+' · '+perks[i][0]+' +'+perk(i)+' '+perks[i][1];
      }
      options.forEach((name,k)=>{
        const b=choice(group,name,()=>{
          select(k);updateStats();play('equip');
          note(equippedName(i)+' equipped. '+perks[i][0]+' +'+perk(i)+' '+perks[i][1]+'.');
        });
        b.className='';
        b.title=perks[i][0]+' +'+perks[i][2][k]+' '+perks[i][1];
      });
      select(selection[i]);
      contents.append(box);
    });
    choice(decisions,'Return to battle',()=>closePanel(),true);
  }
  function showCamp() {
    openPanel('camp',finished()?'Victory · All four seals earned':'Campfire · Dispatch',"Let's build something.");
    excerpt('#contact .letter');
    choice(decisions,finished()?'View seals':'Return',()=>{closePanel(false);if (finished()) reward()});
    choice(decisions,'Instant Dossier',()=>{closePanel(false);mode(false)},true);
  }
  function reward() {
    const cleared=runs.filter(r=>r.won).length;
    openPanel('loot','Victory  ·  '+cleared+' / 4 seals earned',index===3?'Grand Archive Seal':'Quest Dossier');
    contents.innerHTML='<h3 class="drop">'+icon('medal')+encounters[index].title+'</h3>';
    encounters[index].loot.forEach(excerpt);
    choice(decisions,'Replay',()=>{closePanel(false);runs[index]=fresh(index);travel(index)});
    if (finished()) choice(decisions,'Campfire · Dispatch',showCamp,true);
    else {
      let next=(index+1)%4;
      while (runs[next].won) next=(next+1)%4;
      choice(decisions,'Next · Encounter '+numerals[next]+' →',()=>{closePanel(false);travel(next)},true);
    }
  }
  function victory() {
    run.won=true;
    status('won');
    updateStats();
    if (finished()) showCamp();
    else reward();
  }
  function fall() {
    status('fallen');
    openPanel('fallen','Encounter '+numerals[index],'Regroup at camp');
    contents.innerHTML='<p>All earned seals are safe. Recover your HP and AP, then try this encounter with auto-parry.</p>';
    choice(decisions,'Instant Dossier',()=>{closePanel(false);mode(false)});
    choice(decisions,'Retry with auto-parry',retry,true);
  }
  function retry() {
    closePanel(false);
    parryAuto=true;
    runs[index]=fresh(index);
    travel(index);
  }
  function status(next) {
    phase=next;
    since=stage.time();
    resolved=false;
    const label={ready:'Your turn',attack:'Attacking',brief:'Tactical breakdown',defend:'Enemy turn',reply:'Resolving',won:'Victory',fallen:'Regroup'};
    $('#phase').textContent=label[phase];
    $('#defend').hidden=phase!=='defend';
    $('#strike').disabled=!['ready','won','fallen'].includes(phase);
    $('#skillsButton').disabled=$('#pictos').disabled=phase!=='ready';
    all('#passives button').forEach(b=>b.disabled=phase!=='ready');
    $('#strike span').innerHTML=phase==='won'?'Dossier<small>View loot</small>':phase==='fallen'?'Retry<small>Heal</small>':'Strike<small>+1 AP</small>';
    $('#battle').dataset.phase=phase;
    stage.refresh();
  }
  function updateStats() {
    $('#hp').textContent=run.hp+' / 100';
    $('#health').value=run.hp;
    $('#ap').textContent=run.ap+' / 6';
    $('#apMeter').innerHTML=Array.from({length:6},(_,k)=>'<i class="'+(k<run.ap?'lit':'')+'"></i>').join('');
    $('#enemyHP').textContent=run.life+' / '+encounters[index].life;
    $('#enemyMeter').max=encounters[index].life;
    $('#enemyMeter').value=run.life;
    $('#turn').textContent='Turn '+order(run.turn);
    $('#auto').setAttribute('aria-checked',String(parryAuto));
    $('#passives').replaceChildren();
    stacks.forEach((stack,i)=>{
      const b=choice($('#passives'),'',showLoadout);
      b.className='passive';
      b.setAttribute('aria-label',stack+' · '+equippedName(i)+' · '+perks[i][0]+' +'+perk(i));
      b.title=b.getAttribute('aria-label');
      b.innerHTML=icon(icons[i])+'<span>'+stack+'</span>';
      b.disabled=phase!=='ready';
    });
    $('.enemy-tag').hidden=run.won;
    all('.stops button').forEach((b,i)=>{
      b.setAttribute('aria-current',i===index?'step':'false');
      b.classList.toggle('cleared',runs[i].won);
      b.title=numerals[i]+'. '+encounters[i].title+(runs[i].won?' · Cleared':'');
      b.setAttribute('aria-label',b.title);
    });
  }
  function travel(i) {
    // Leaving before the hit cancels the action. After the hit, defense resumes on return.
    index=i;
    run=runs[i];
    const info=encounters[i];
    $('#number').textContent='Encounter '+numerals[i];
    $('#encounter').textContent=info.title;
    $('#boss').textContent=info.boss;
    $('#battlefield').setAttribute('aria-label','Migz faces '+info.boss+' on the academy terrace');
    $('.enemy-tag').hidden=run.won;
    stage.reset(i,run.won);
    if (run.pending) defend();
    else status(run.won?'won':run.hp===0?'fallen':'ready');
    updateStats();
    note(run.won?'Seal earned. Open your dossier or select another encounter.':run.notes.at(-1)||promptText);
  }
  encounters.forEach((item,i)=>{
    const b=choice($('.stops'),'',()=>{
      if (i===index && !runs[i].won) return;
      play('paper');
      travel(i);
      if (runs[i].won) reward();
    });
    b.className='';
    b.innerHTML='<span>'+numerals[i]+'</span>';
  });
  function begin(spell=null) {
    if (phase!=='ready' || (spell && run.ap<spell[1])) return;
    const facts=encounters[index].facts;
    action={
      spell, kind:spell?'cast':'strike',
      name:spell?spell[0]:equippedName(0)+' Slash',
      damage:spell?spellDamage(spell):strikeDamage(),
      duration:reduced.matches?240:spell?1000:760,
      fact:facts[(run.turn-1)%facts.length]
    };
    status('attack');
    updateStats();
    stage.lunge(action.kind,since,action.duration,spell?encounters[index].spells.indexOf(spell):0);
    note(action.name+' · '+action.damage+' damage');
    if (spell) impactSound('cast');
  }
  function dealHit() {
    resolved=true;
    run.ap=action.spell?run.ap-action.spell[1]:Math.min(6,run.ap+1);
    run.life=Math.max(0,run.life-action.damage);
    run.pending=run.life>0;
    run.won=!run.life;
    const line=action.spell?action.spell[2]+' · '+action.name:'• '+action.fact;
    run.notes.push(line);
    note(line);
    stage.impact(false,'#ffe39b','−'+action.damage,action.name.toUpperCase(),run.won);
    impactSound(action.kind);
    updateStats();
  }
  function defend() {
    status('defend');
    $('#threat').textContent=index===2 && run.turn%2===0?'Network Misconfiguration':encounters[index].threat;
    $('#parry').classList.remove('timed');
    $('#parry').style.removeProperty('--ring');
    $('#hint').textContent=parryAuto?'Auto-parry active':'Wait for gold';
    updateStats();
  }
  function react(blocked) {
    if (phase!=='defend') return;
    status('reply');
    action={kind:blocked?'counter':'enemy',duration:reduced.matches?240:670};
    stage.lunge(action.kind,since,action.duration,0);
    if (blocked) play('equip');
  }
  function attempt() {
    if (phase!=='defend') return;
    if (stage.time()-since>=480) react(true);
    else $('#hint').textContent='Too early · try again';
  }
  function retaliation() {
    resolved=true;
    const blocked=action.kind==='counter';
    const damage=blocked?6+perk(2):22+index*3-perk(1);
    if (blocked) {
      run.life=Math.max(0,run.life-damage);
      run.won=!run.life;
    } else run.hp=Math.max(0,run.hp-damage);
    run.pending=false;
    run.turn++;
    stage.impact(!blocked,blocked?'#ffebaf':'#ff8d86','−'+damage,blocked?'PARRY · COUNTER':'HIT',run.won);
    impactSound(action.kind);
    updateStats();
  }
  function tick(now) {
    if (dialog.open || !playing) return false;
    const elapsed=now-since;
    if (phase==='attack') {
      if (!resolved && elapsed>=action.duration*.46) dealHit();
      if (elapsed>=action.duration) {
        if (action.spell) {
          status('brief');
          openPanel('breakdown','Tactical breakdown · '+action.damage+' damage',action.spell[0],()=>run.won?victory():defend());
          excerpt(action.spell[3]);
          choice(decisions,run.won?'Claim seal':'Defend →',()=>closePanel(),true);
        } else if (run.won) victory();
        else defend();
      }
      return true;
    }
    if (phase==='defend') {
      const button=$('#parry');
      const progress=Math.min(1,elapsed/2050);
      if (!reduced.matches) button.style.setProperty('--ring',1.78-progress*.87);
      if (elapsed>=480 && !button.classList.contains('timed')) {
        button.classList.add('timed');
        $('#hint').textContent='Parry now · Space or tap';
      }
      if (parryAuto && elapsed>=890) react(true);
      else if (progress===1) react(false);
      return true;
    }
    if (phase==='reply') {
      if (!resolved && elapsed>=action.duration*.42) retaliation();
      if (elapsed>=action.duration) {
        if (run.won) victory();
        else if (run.hp<=0) fall();
        else {
          status('ready');
          updateStats();
        }
      }
      return true;
    }
    return false;
  }
  $('#strike').onclick=()=>phase==='won'?reward():phase==='fallen'?retry():begin();
  $('#parry').onclick=attempt;
  $('#auto').onclick=()=>{
    parryAuto=!parryAuto;
    $('#auto').setAttribute('aria-checked',String(parryAuto));
    play('equip');
    if (phase==='defend') $('#hint').textContent=parryAuto?'Auto-parry active':$('#parry').classList.contains('timed')?'Parry now · Space or tap':'Wait for gold';
    if (phase==='ready') note(parryAuto?'Auto-parry will counter every incoming attack.':'Press Space or tap Parry when the ring turns gold.');
  };
  $('#skillsButton').onclick=showSpells;
  $('#pictos').onclick=showLoadout;
  $('#dispatch').onclick=showCamp;
  document.addEventListener('keydown',e=>{
    if (!playing || dialog.open || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    if (phase==='defend' && e.code==='Space') {
      e.preventDefault();attempt();
    } else if (['1','2','3'].includes(e.key)) {
      e.preventDefault();
      [$('#strike'),$('#skillsButton'),$('#pictos')][Number(e.key)-1].click();
    }
  });

  // Build a plain text copy directly from the canonical fields, including filtered entries.
  function resumeText() {
    const read=el=>el.textContent.trim().replace(/\s+/g,' ');
    const lines=[read($('#name')),read($('#about dd')),read($('#about dd:nth-of-type(3)'))];
    for (const a of all('#contact .actions a')) lines.push(a.href.replace(/^mailto:/,''));
    lines.push('', 'ABOUT');
    for (const el of all('#resume .dossier article p, #resume .dossier dd:last-child, #resume .talents, #resume .record')) {
      if (el.matches('dd')) lines.push([...el.childNodes].map(n=>n.textContent).filter(Boolean).join(' · '));
      else if (el.matches('.talents,.record')) lines.push([...el.children].map(read).join(' · '));
      else lines.push(read(el));
    }
    for (const id of ['education','skills','experience','projects','certifications']) {
      lines.push('',id.toUpperCase());
      const section=document.getElementById(id);
      for (const el of section.querySelectorAll('.log-time,h3,.org,.log p,.log li,.groups p,.quests p,.tags,.quest-id a,.quest-id span,dt,dd,h4,.collection p')) {
        if (el.matches('.log-time,.quest-id span')) lines.push('');
        if (el.matches('.tags')) lines.push([...el.children].map(read).join(' · '));
        else if (el.matches('a')) lines.push(el.href);
        else lines.push(read(el));
      }
    }
    return lines.join('\n');
  }
  $('#copy-resume').onclick=async()=>{
    const text=resumeText();
    let copied=false;
    try {
      await navigator.clipboard.writeText(text);
      copied=true;
    } catch {
      const box=document.createElement('textarea');
      box.value=text;
      box.style.cssText='position:fixed;top:0;opacity:0';
      document.body.append(box);
      box.select();
      copied=document.execCommand('copy');
      box.remove();
      $('#copy-resume').focus({preventScroll:true});
    }
    if (copied) {
      $('#copy-resume span').textContent='Résumé copied';
      setTimeout(()=>$('#copy-resume span').textContent='Copy résumé',2400);
    } else {
      openPanel('manual-copy','Instant Dossier','Select and copy');
      const textArea=document.createElement('textarea');
      textArea.value=text;
      textArea.readOnly=true;
      textArea.setAttribute('aria-label','Résumé');
      contents.append(textArea);
      textArea.select();
    }
  };

  // All existing bookmarks and the full text remain accessible without a battle.
  const backdrop=$('.backdrop');
  const links=all('#spine a');
  const pages=all('#resume .page');
  function sidebar(on) {
    menu.setAttribute('aria-expanded',String(on));
    spine.classList.toggle('open',on);
    backdrop.hidden=!on;
    journal.inert=on;
    if (on) (spine.querySelector('[aria-current]')||links[0]).focus({preventScroll:true});
  }
  function track() {
    if (playing) return;
    let active=0;
    while (active+1<pages.length && pages[active+1].offsetTop<=scrollY+innerHeight*.34) active++;
    if (innerHeight+scrollY>=document.documentElement.scrollHeight-2) active=pages.length-1;
    $('.counter b').textContent=order(active+1);
    $('.counter').style.setProperty('--position',(active+1)/pages.length);
    links.forEach((a,i)=>{
      if (i===active) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  function mode(game, hash='') {
    if (dialog.open) closePanel(false);
    sidebar(false);
    playing=game;
    // Never hide the current view before the destination is visible.
    if (game) battle.hidden=false;
    document.body.className=game?'playing':'codex';
    if (!game) battle.hidden=true;
    $('#play').setAttribute('aria-pressed',String(game));
    $('#codex').setAttribute('aria-pressed',String(!game));
    stage.show(game);
    if (game) {
      if (location.hash) history.replaceState(null,'',location.pathname+location.search);
      window.scrollTo({top:0,behavior:'instant'});
    } else {
      filterSeals('all');
      all('#resume details').forEach(d=>d.open=true);
      const destination=document.getElementById(hash.slice(1));
      if (destination && journal.contains(destination)) destination.scrollIntoView({behavior:'instant'});
      else window.scrollTo({top:0,behavior:'instant'});
      track();
    }
  }
  $('#play').onclick=()=>mode(true);
  $('#codex').onclick=()=>mode(false);
  menu.onclick=()=>sidebar(backdrop.hidden);
  backdrop.onclick=()=>sidebar(false);
  compact.addEventListener('change',()=>sidebar(false));
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && !backdrop.hidden) {sidebar(false);menu.focus()}
  });
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (a.matches('#spine a[href="#contact"], #hero a[href="#contact"]')) {
      e.preventDefault();
      sidebar(false);
      showCamp();
      return;
    }
    if (a.matches('.brand') && playing) {
      e.preventDefault();
      $('#encounter').focus();
      return;
    }
    sidebar(false);
    if (playing) mode(false,a.hash);
    play('paper');
  });
  addEventListener('hashchange',()=>{
    if (location.hash && playing) mode(false,location.hash);
  });
  addEventListener('scroll',track,{passive:true});
  addEventListener('resize',track,{passive:true});
  travel(0);
  mode(!location.hash,location.hash);
  document.documentElement.dataset.ready='true';
})();
