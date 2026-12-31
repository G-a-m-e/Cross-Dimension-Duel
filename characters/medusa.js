// characters/medusa.js  美杜莎《斗破苍穹》化身七彩吞天蟒，把人一口吞进去
registerSkill('swallowPython', {
  ai:'chase', beamColor:'205,120,240', init:(s)=>s.cd*0.5, state:(s)=>({w:s.swCD*0.5, eat:null, snap:0}),
  cd:(f,s)=>({t:f.sk.eat?0:Math.max(0,f.sk.w), total:s.swCD}),
  badges:(s,L,T)=>[L('七彩吞天蟒','Seven-Color Python'), L('把人吞进肚子','Swallows a foe')],
  tickAlways(f, dt, s){
    const k=f.sk, q=k.eat; if(k.snap>0) k.snap-=dt; if(!q) return; const e=q.e; q.t-=dt;
    if(!f.alive() || !e.alive() || q.t<=0){ k.eat=null; if(e.alive()){ const a=Math.atan2(f.vy,f.vx); clampPos(f.x+Math.cos(a)*(f.r+e.r+4), f.y+Math.sin(a)*(f.r+e.r+4), e.r); e.x=CLAMP[0]; e.y=CLAMP[1]; e.stunT=Math.min(e.stunT,0.05); knockback(e, a, 70, 0.2); } return; }
    clampPos(f.x,f.y,e.r); e.x=CLAMP[0]; e.y=CLAMP[1]; e.kb=null; e.stunT=Math.max(e.stunT,0.08); hurt(e, s.acid*outMul(f)*dmgK*dt);
  },
  tick(f, dt, s){
    const k=f.sk; if(k.eat){ if(k.beam && (k.beam.t-=dt)<=0) k.beam=null; return; } k.w-=dt; const e=f.nearestEnemy();
    if(k.w<=0 && e && Math.hypot(e.x-f.x,e.y-f.y)<s.lunge+e.r && okCast(f)){ if(f.player) f.castQueued=false; k.w=s.swCD; k.snap=0.35; const a=Math.atan2(e.y-f.y,e.x-f.x), d=Math.hypot(e.x-f.x,e.y-f.y)-e.r-f.r; if(d>0){ clampPos(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,f.r); f.x=CLAMP[0]; f.y=CLAMP[1]; }
      if(!hitSingle(e, tier('dmg',s.dmg)*0.8*f.dmgMult, f) || e.c.unstoppable) return; k.eat={e, t:s.hold}; return; }
    basicAttack(f, dt, s);
  },
  drawOver(f, ctx, s){
    const k=f.sk, on=!!k.eat, C=['255,110,110','255,175,90','250,235,120','130,230,150','120,205,255','130,140,255','215,130,255'], a=Math.atan2(f.vy,f.vx), R=on?f.r*1.25+(k.eat.e.r||12)*0.5:f.r*0.95, t=battleT; ctx.save(); ctx.lineCap='round';
    const n=on||k.snap>0?22:0; for(let i=n-1;i>=0;i--){ const u=i/n, g=a+3.1416+Math.sin(t*5-i*0.45)*0.5+u*2.6, d=R*(0.4+u*1.5), w=(on?13:9)*(1-u*0.75); ctx.beginPath(); ctx.arc(f.x+Math.cos(g)*d,f.y+Math.sin(g)*d,w,0,6.283); ctx.fillStyle=`rgba(${C[i%7]},.96)`; ctx.fill(); }
    if(on){ ctx.beginPath(); ctx.arc(f.x,f.y,R,0,6.283); const G=ctx.createRadialGradient(f.x,f.y,4,f.x,f.y,R); G.addColorStop(0,'rgba(70,24,96,.97)'); G.addColorStop(1,'rgba(176,96,226,.97)'); ctx.fillStyle=G; ctx.fill(); for(let i=0;i<7;i++){ ctx.beginPath(); ctx.arc(f.x,f.y,R-3,i*0.897+t,i*0.897+t+0.7); ctx.strokeStyle=`rgb(${C[i]})`; ctx.lineWidth=4; ctx.stroke(); }
      const e=k.eat.e, b=Math.sin(t*16)*3; ctx.beginPath(); ctx.ellipse(f.x+b,f.y,e.r*0.62,e.r*0.5,0,0,6.283); ctx.fillStyle='rgba(255,220,255,.28)'; ctx.fill(); for(const q of [-1,1]){ const x=f.x+Math.cos(a)*R*0.7-Math.sin(a)*q*7, y=f.y+Math.sin(a)*R*0.7+Math.cos(a)*q*7; ctx.beginPath(); ctx.arc(x,y,4,0,6.283); ctx.fillStyle='rgb(255,236,120)'; ctx.fill(); ctx.beginPath(); ctx.ellipse(x,y,1.2,3.4,a,0,6.283); ctx.fillStyle='rgb(30,10,40)'; ctx.fill(); } }
    ctx.restore();
  }
});
registerHero({ id:'medusa', pack:4, color:'#b878dc', emblem:'gorgon', name:'美杜莎', src:'斗破苍穹',
  size:'中', hp:'中', speed:'中', contact:'低',
  skill:{type:'swallowPython', dmg:'中', range:'中', cd:0.79, swCD:5.5, lunge:125, hold:1.6, acid:26},
  desc:'七彩吞天蟒：每5.5秒现出蛇身扑过去，把最近的敌人一口吞进肚子里1.6秒。被吞的人动不了、出不了手，还一直掉血，时间到了被吐出来。不吃控制的人她吞不下，只能咬一口。',
  i18n:{name:'Medusa', src:'Battle Through the Heavens',
    desc:'Seven-Colored Heaven-Swallowing Python: every 5.5s she turns into a serpent, lunges, and swallows the nearest enemy whole for 1.6s. Inside, it cannot move or act and keeps losing HP until she spits it out. Foes immune to control are only bitten.'} });
