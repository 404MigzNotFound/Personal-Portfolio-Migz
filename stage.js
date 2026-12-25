// The arena uses authored poses, separate depth planes and one shared play clock.
function createStage(canvas, motion, update) {
  const ctx = canvas.getContext('2d', {alpha:false});
  const arena = canvas.parentElement;
  const tag = arena.querySelector('.enemy-tag');
  const images = ['terrace','duelist','guardians'].map(name => {
    const image = new Image();
    image.src = name + '.webp';
    image.onload = refresh;
    return image;
  });
  const heroFrames = [
    [0,0,619,590,294,586], [624,0,625,590,917,586],
    [0,703,660,484,307,1178], [626,594,623,620,919,1208]
  ];
  const enemyFrames = [
    [0,0,627,583,293,567], [628,58,626,488,922,529],
    [0,591,628,602,294,1170], [630,550,624,703,914,1216]
  ];
  const tones = ['#ffda83','#ff7743','#70eeed','#e98cb2'];
  const motes = Array.from({length:98}, () => ({
    x:Math.random(), y:Math.random(), speed: .4 + Math.random(), s:1 + Math.random() * 3
  }));
  let w=0, h=0, dpr=1, hero, boss, index=0, dead=false;
  let now=0, last=0, id=0, active=false, dirty=true, move=null, hit=null, sparks=[];
  const clamp = x => Math.max(0,Math.min(1,x));
  const ease = x => 1 - (1 - clamp(x)) ** 3;
  function dimensions() {
    const box = arena.getBoundingClientRect();
    if (!box.width || !box.height) return;
    w=box.width; h=box.height;
    dpr=Math.min(2, devicePixelRatio || 1, Math.sqrt(3200000/(w*h)));
    canvas.width=Math.round(w*dpr);
    canvas.height=Math.round(h*dpr);
    const portrait = w/h < 1.24;
    const unit = Math.min(h * (portrait ? .46 : .535), w * .43);
    const mapBottom=arena.querySelector('.stops').getBoundingClientRect().bottom-box.top;
    const hudLine=mapBottom+Math.max(36,tag.offsetHeight)+8;
    const enemyUnit = Math.min(unit * 1.07, w * .415, h * .505, Math.max(h*.3,(h*.791-hudLine-6)/.95));
    hero={x:w * (portrait ? .227 : .237), y:h * .86, size:unit};
    boss={x:w * (portrait ? .726 : .712), y:h * .791, size:enemyUnit};
    const top = Math.max(hudLine, boss.y - enemyUnit*.95 - 11);
    tag.style.top=top+'px';
    tag.style.left=boss.x+'px';
    refresh();
  }
  function refresh() {
    dirty=true;
    if (active && !id && !document.hidden) id=requestAnimationFrame(frame);
  }
  function show(on) {
    active=on;
    last=0;
    if (on) dimensions();
    else { cancelAnimationFrame(id); id=0; }
  }
  function reset(i, cleared=false) {
    index=i;
    dead=cleared;
    sparks=[];
    hit=move=null;
    dimensions();
    refresh();
  }
  function arc(x,y,r,color,alpha=1) {
    ctx.globalAlpha=alpha;
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle=color;ctx.fill();
  }
  function shade(x,y,r,opacity) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(1,.14);
    const g=ctx.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,'rgba(7,4,6,'+opacity+')');g.addColorStop(.56,'rgba(5,3,4,.57)');g.addColorStop(1,'transparent');
    ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);
    ctx.restore();
  }
  function pose(image, crop, x, y, scale) {
    if (!image.naturalWidth) return;
    const [sx,sy,sw,sh,ax,ay]=crop;
    ctx.drawImage(image,sx,sy,sw,sh,x+(sx-ax)*scale,y+(sy-ay)*scale,sw*scale,sh*scale);
  }
  function lunge(type, time, duration, effect) {
    move={type,time,duration,effect};
    refresh();
  }
  function impact(atHero, color, amount, label, lethal=false) {
    const target=atHero ? hero : boss;
    const x=target.x, y=target.y-target.size*.49;
    hit={atHero,x,y,time:now,color,amount,label,lethal};
    if (lethal) dead=true;
    if (!motion.matches) {
      for (let i=0;i<52;i++) {
        const a=Math.random()*Math.PI*2;
        const speed=(.12+Math.random()*.9)*target.size;
        sparks.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,
          birth:now,life:260+Math.random()*520,color:i%3 ? color : '#fff9d7'});
      }
    }
    refresh();
  }
  function rays(x,y,r,rotation,color,count) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(rotation);
    ctx.strokeStyle=color;
    ctx.lineWidth=1.8;
    for (let i=0;i<count;i++) {
      ctx.rotate(Math.PI*2/count);
      ctx.beginPath();
      ctx.moveTo(0,-r);ctx.lineTo(r*.12,-r*.61);ctx.lineTo(0,-r*.38);
      ctx.lineTo(-r*.12,-r*.61);ctx.closePath();ctx.stroke();
    }
    ctx.beginPath();ctx.arc(0,0,r*.8,0,Math.PI*2);ctx.stroke();
    ctx.restore();
  }
  function effect(kind, t, p, q) {
    const r=boss.size;
    const x=q.x, y=q.y-r*.5;
    const color=tones[kind];
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=Math.sin(t*Math.PI)*.86;
    ctx.strokeStyle=color;
    ctx.lineWidth=2;
    if (kind===0) {
      rays(x,y,r*(.34+t*.4),t*2,color,8);
      rays(x,y,r*(.41+t*.33),-t*2,'#ffd891',4);
    } else if (kind===1) {
      for (let i=0;i<5;i++) {
        const a=(i-2)*.15;
        ctx.save();ctx.translate(x,y);ctx.rotate(a);
        ctx.fillStyle=i%2 ? '#ff9f59' : '#ff552d';
        ctx.fillRect((i-2)*r*.12,-h,5,h+.48*r);ctx.restore();
      }
    } else if (kind===2) {
      for (let i=1;i<=4;i++) {
        ctx.save();ctx.translate(x,y+r*(i/5-.55));
        ctx.scale(1,.5);ctx.rotate(t+Math.PI/4);
        const size=r*(.45+t*.39);
        ctx.strokeRect(-size/2,-size/2,size,size);
        ctx.restore();
      }
    } else {
      for (let i=0;i<6;i++) {
        ctx.beginPath();ctx.ellipse(x,y,r*.54,r*.2,t*5+i*.53,0,Math.PI*2);ctx.stroke();
      }
    }
    const sx=p.x+p.size*.35, sy=p.y-p.size*.57;
    for(let i=0;i<8;i++) {
      const u=clamp(t*2-i*.05);
      arc(sx+(x-sx)*u,sy+(y-sy)*u-r*.19*Math.sin(u*Math.PI),(9-i)*r*.004,color,.78-i*.09);
    }
    ctx.restore();
  }
  function paint() {
    if (!hero || !w || !h) return;
    const still=motion.matches;
    const t=still ? 0 : now*.001;
    const elapsed=hit ? now-hit.time : 9999;
    const jolt=still ? 0 : 1-clamp(elapsed/235);
    const phase=move ? clamp((now-move.time)/move.duration) : 1;
    const power=still || phase===1 ? 0 : ease(phase/.45)*(1-ease((phase-.56)/.44));
    const attacking=move?.type==='strike', magic=move?.type==='cast', incoming=move?.type==='enemy';
    const zoom=1+power*.046;
    const dx=jolt*7*Math.sin(elapsed*.16), dy=jolt*4*Math.cos(elapsed*.21);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.imageSmoothingQuality="medium";
    ctx.fillStyle='#18151a';ctx.fillRect(0,0,w,h);
    ctx.save();
    ctx.translate(w*.5+dx,h*.58+dy);
    ctx.scale(zoom,zoom);ctx.translate(-w*.5,-h*.58);
    const bg=images[0];
    if (bg.naturalWidth) {
      const bw=Math.max(w*1.035,h*1.56);
      const bh=h*1.04;
      ctx.drawImage(bg,(w-bw)/2+Math.sin(t*.31)*w*.004,-h*.015,bw,bh);
      ctx.fillStyle=['#23162714','#72201845','#09435b63','#38143870'][index];
      ctx.fillRect(-12,-12,w+24,h+24);
    }
    ctx.translate((1-zoom)*w*.1,0);
    const distance=boss.x-hero.x;
    const recoil=10*jolt;
    const px=hero.x+(attacking ? power*(distance-hero.size*.52) : 0)-(hit?.atHero ? recoil : 0);
    const py=hero.y-(attacking ? power*h*.06 : 0);
    const qx=boss.x-(incoming ? power*distance*.27 : 0)+(hit?.atHero ? 0 : recoil);
    const qy=boss.y+(incoming ? power*h*.025 : 0);
    const lift=index>1 ? Math.sin(t*2)*6 : Math.sin(t*1.25)*1.6;
    const opacity=dead ? hit?.lethal ? 1-clamp(elapsed/520) : 0 : 1;
    if (opacity) {
      ctx.save();
      ctx.globalAlpha=opacity;
      shade(qx,qy,boss.size*.56,.93);
      const scale=[.99,1, .88,.87][index]*boss.size/600;
      pose(images[2],enemyFrames[index],qx,qy+lift,scale);
      ctx.restore();
    }
    shade(px,py,hero.size*.5,.93);
    const k=power>.16 && attacking ? 2 : power>.13 && (magic || move?.type==="counter") ? 3 : Math.sin(t*2.1)>.28 ? 1 : 0;
    pose(images[1],heroFrames[k],px,py,hero.size/578);
    if (!still && phase<1) {
      if (magic) effect(move.effect,phase,hero,boss);
      if (attacking && phase>.2 && phase<.83) {
        ctx.save();
        ctx.translate(px+hero.size*.28,py-hero.size*.45);
        ctx.rotate(phase*4-2.4);
        ctx.globalCompositeOperation='lighter';
        for(let i=1;i<5;i++){
          ctx.beginPath();ctx.arc(0,0,hero.size*(.45+i*.019),-1.5,.96);
          ctx.lineWidth=i===3?5:1;ctx.strokeStyle=i===3?'#ffe2a3':'#ff854d';ctx.stroke();
        }
        ctx.restore();
      }
      if(incoming) {
        const x=qx-boss.size*.22, y=qy-boss.size*.52;
        const u=clamp(phase*1.65);
        rays(x+(px-x)*u,y+(py-hero.size*.48-y)*u,hero.size*.21,phase*6,'#ffb376',6);
      }
    }
    ctx.restore();
    for (let i=0;i<motes.length;i++) {
      const p=motes[i];
      const x=((p.x+t*.019*p.speed)%1)*w;
      const y=((p.y+100-(t*.023*p.speed)%1)%1)*h+Math.sin(t*p.speed+i)*8;
      if (i%6) arc(x,y,p.s*.47,'#ffdc8d',.6+.24*Math.sin(t+i));
      else {
        ctx.save();ctx.translate(x,y);ctx.rotate(i+t*p.speed);
        ctx.fillStyle='#a2192a';ctx.globalAlpha=.9;ctx.beginPath();
        ctx.ellipse(0,0,2*p.s,p.s*(.26+.34*Math.abs(Math.cos(t+i))),.7,0,Math.PI*2);ctx.fill();ctx.restore();
      }
    }
    ctx.globalAlpha=1;
    if (sparks.length && !still) {
      ctx.save();
      ctx.globalCompositeOperation='lighter';
      sparks=sparks.filter(s=>now-s.birth<s.life);
      for (const s of sparks) {
        const d=(now-s.birth)/1000;
        ctx.globalAlpha=1-d*1000/s.life;
        ctx.strokeStyle=s.color;ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(s.x+d*s.vx,s.y+d*s.vy+260*d*d);
        ctx.lineTo(s.x+(d+.042)*s.vx,s.y+(d+.042)*s.vy+260*d*d);ctx.stroke();
      }
      ctx.restore();
    }
    if (hit && elapsed<1050) {
      ctx.save();
      ctx.textAlign='center';ctx.fillStyle=hit.color;ctx.shadowColor='#100910';ctx.shadowBlur=10;
      ctx.globalAlpha=1-clamp((elapsed-720)/330);
      const y=hit.y-(still ? 0 : ease(elapsed/850)*42);
      ctx.font='700 '+Math.min(62,Math.max(36,w*.043))+'px Georgia, serif';
      ctx.fillText(hit.amount,hit.x,y);
      ctx.font='bold '+(w<640?11:14)+'px monospace';
      ctx.fillText(hit.label,hit.x,y+23);
      ctx.restore();
    }
  }
  function frame(timestamp) {
    if (!active || document.hidden || document.querySelector('dialog[open]')) {
      id=0;
      last=0;
      return;
    }
    now+=last ? Math.min(100,timestamp-last) : 0;
    last=timestamp;
    const busy=update(now);
    if (!motion.matches || dirty || busy || (hit && now-hit.time<1150)) paint();
    dirty=false;
    id=0;
    if (active && (!motion.matches || busy || (hit && now-hit.time<1150))) id=requestAnimationFrame(frame);
    else last=0;
  }
  const sizeObserver=new ResizeObserver(dimensions);
  sizeObserver.observe(arena);
  motion.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',()=>{last=0;refresh()});
  return {show,reset,lunge,impact,refresh,time:()=>now};
}
