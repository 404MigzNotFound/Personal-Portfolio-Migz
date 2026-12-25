(() => {
  'use strict';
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
  all('details').forEach(item => item.addEventListener('toggle', () => {
    play(item.open && item.closest('.quests') ? 'chime' : 'paper');
  }));

  // Keep native scrolling, hash history, find-in-page and keyboard focus.
  const menu = $('#chapters');
  const spine = $('#spine');
  const backdrop = $('.backdrop');
  const pages = all('.page');
  const links = all('#spine a');
  const counter = $('.counter');
  const progress = $('.progress');
  const hud = $('.hud');
  let current = 0;
  function showMenu(open, restore = false) {
    menu.setAttribute('aria-expanded', String(open));
    spine.classList.toggle('open', open);
    backdrop.hidden = !open;
    $('main').inert = open;
    if (open) links[current].focus({preventScroll:true});
    if (restore) menu.focus({preventScroll:true});
  }
  menu.addEventListener('click', () => showMenu(backdrop.hidden));
  backdrop.addEventListener('click', () => showMenu(false, true));
  compact.addEventListener('change', () => showMenu(false));
  document.addEventListener('click', event => {
    const anchor = event.target.closest('a[href^="#"]');
    if (!anchor || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!backdrop.hidden) showMenu(false);
    const section = document.getElementById(anchor.hash.slice(1));
    if (!section) return;
    play('paper');
    if (!section.hasAttribute('tabindex')) section.tabIndex = -1;
    section.focus({preventScroll:true});
  });
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (!backdrop.hidden) {
      if (event.key === 'Escape') showMenu(false, true);
      if (event.key === 'Tab') {
        const start = $('.brand');
        if (event.shiftKey && document.activeElement === start) {
          event.preventDefault();
          links.at(-1).focus();
        } else if (!event.shiftKey && document.activeElement === links.at(-1)) {
          event.preventDefault();
          start.focus();
        }
      }
      return;
    }
    if (event.defaultPrevented || !['ArrowRight','ArrowLeft'].includes(event.key)) return;
    const next = links[current + (event.key === 'ArrowRight' ? 1 : -1)];
    if (next) {
      event.preventDefault();
      next.click();
    }
  });

  let queued = false;
  function updateChapter() {
    queued = false;
    const height = innerHeight;
    const top = scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - height);
    const pivot = top + height * .44;
    let next = 0;
    while (next + 1 < pages.length && pages[next + 1].offsetTop <= pivot) next++;
    if (top >= max - 2) next = pages.length - 1;
    if (current !== next) {
      links[current].removeAttribute('aria-current');
      links[next].setAttribute('aria-current', 'location');
      current = next;
      counter.querySelector('b').textContent = String(next + 1).padStart(2, '0');
      counter.style.setProperty('--position', (next + 1) / pages.length);
    }
    document.body.classList.toggle('reading', top > height * .44);
    document.body.classList.toggle('scrolled', top > 36);
    progress.style.transform = 'scaleX(' + Math.min(1, Math.max(0, top / max)) + ')';
  }
  function scheduleChapter() {
    if (!queued) {
      requestAnimationFrame(updateChapter);
      queued = true;
    }
  }
  addEventListener('scroll', scheduleChapter, {passive:true});
  addEventListener('resize', scheduleChapter, {passive:true});
  addEventListener('pageshow', scheduleChapter);
  const sizes = new ResizeObserver(scheduleChapter);
  pages.forEach(p => sizes.observe(p));
  updateChapter();
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('revealed');
      reveal.unobserve(entry.target);
    });
  }, {rootMargin:'0px 0px -8% 0px'});
  all('.leaf').forEach(leaf => reveal.observe(leaf));

  // Paint once per sprite. Only the small transparent particle layer changes.
  const canvas = $('#bg-canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const scene = $('.painting');
  function sprite(type) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 64;
    const pen = tile.getContext('2d');
    if (type === 'dust') {
      const glow = pen.createRadialGradient(32,32,0,32,32,32);
      glow.addColorStop(0,'#fffae4');
      glow.addColorStop(.16,'#ffe59d');
      glow.addColorStop(.28,'#ffc85088');
      glow.addColorStop(1,'#ffad3000');
      pen.fillStyle = glow;
      pen.fillRect(0,0,64,64);
    } else {
      const gold = type === 'gold';
      const paint = pen.createLinearGradient(12,15,47,48);
      paint.addColorStop(0,gold ? '#a3480b' : '#5b0f1a');
      paint.addColorStop(.44,gold ? '#ffdf80' : '#cb4542');
      paint.addColorStop(1,gold ? '#c97a2d' : '#56101c');
      pen.fillStyle = paint;
      pen.fill(new Path2D('M2 48Q11 17 35 19Q52 19 60 10Q53 44 26 44Q14 43 2 48'));
      pen.fillStyle = gold ? '#ffefae88' : '#ee877436';
      pen.fill(new Path2D('M3 47Q18 19 34 22Q46 24 58 12Q48 26 33 27Q17 30 3 47'));
    }
    return tile;
  }
  const sprites = ['dust','gold','rose'].map(sprite);
  const rand = Math.random;
  let width = 0, height = 0, ratio = 0, particles = [];
  let px = 0, py = 0, tx = 0, ty = 0, last = 0, frame = 0;
  function sizeCanvas() {
    const scale = Math.min(devicePixelRatio || 1, 2);
    if (width === innerWidth && height === innerHeight && ratio === scale) return;
    width = innerWidth;
    height = innerHeight;
    ratio = scale;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    const amount = Math.min(145, Math.max(42, Math.round(width * height / 8600)));
    particles = Array.from({length:amount}, (_, i) => {
      const kind = i % 14 === 0 ? 2 : i % 5 === 0 ? 1 : 0;
      return {
        kind, x:rand() * width, y:rand() * height, phase:rand() * Math.PI * 2,
        depth:rand() * .85 + .15, size:kind === 2 ? 12 + rand() * 15 : 3 + rand() * 9,
        speed:kind ? 6 + rand() * 10 : 2 + rand() * 6
      };
    });
    if (reduced.matches) draw(0);
  }
  function draw(now) {
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0;
    last = now;
    const time = now / 1000;
    px += (tx - px) * dt * 4;
    py += (ty - py) * dt * 4;
    if (Math.abs(tx-px) + Math.abs(ty-py) > .001) {
      scene.style.transform = `translate3d(${px * -5}px,${py * -4}px,0)`;
    }
    ctx.clearRect(0,0,width,height);
    for (const p of particles) {
      const a = time * (.38 + p.depth) + p.phase;
      const wave = Math.sin(a);
      p.x -= dt * (p.speed + 4 * wave);
      p.y += dt * p.speed * (p.kind ? .64 : -.68);
      if (p.x < -32) p.x += width + 64;
      if (p.y < -32) p.y += height + 64;
      if (p.y > height + 32) p.y -= height + 64;
      const x = p.x + p.depth * (wave * 14 - px * 22);
      const y = p.y + p.depth * (Math.cos(a) * 12 - py * 17);
      ctx.globalAlpha = (p.kind ? .72 : .5) + .22 * wave;
      if (p.kind) {
        const length = p.size;
        const broad = length * (.2 + .8 * Math.abs(Math.cos(a * 1.3)));
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(a * .65 + wave);
        ctx.drawImage(sprites[p.kind], -length / 2, -broad / 2, length, broad);
        ctx.restore();
      } else {
        ctx.drawImage(sprites[0], x, y, p.size, p.size);
      }
    }
    if (!reduced.matches && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function syncMotion() {
    cancelAnimationFrame(frame);
    last = 0;
    if (document.hidden) return;
    if (reduced.matches) {
      px = py = tx = ty = 0;
      scene.style.transform = '';
      draw(0);
    } else frame = requestAnimationFrame(draw);
  }
  addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType !== 'mouse') return;
    tx = 2 * event.clientX / width - 1;
    ty = 2 * event.clientY / height - 1;
  }, {passive:true});
  document.addEventListener('pointerleave', () => { tx = ty = 0; });
  addEventListener('resize', sizeCanvas, {passive:true});
  document.addEventListener('visibilitychange', syncMotion);
  reduced.addEventListener('change', syncMotion);
  sizeCanvas();
  syncMotion();
})();
