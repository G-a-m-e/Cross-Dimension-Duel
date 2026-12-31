// characters/zhangxingfeng.js  张星峰《星峰传说》太极阴阳诀：阴阳二气凑齐，就在对手身上收成一点再炸开，原点破
registerSkill('originBreak', {
  ai:'chase', beamColor:'190,170,255', init:(s)=>s.cd*0.5, state:()=>({yang:0, m:[], pts:[]}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('太极阴阳诀','Yin and yang'), L('原点破','Origin Break')],
  tickAlways(f, dt, s){
    const k=f.sk; for(const p of k.pts){ p.t-=dt; if(p.t>0){ if(p.e.alive()){ p.x=p.e.x; p.y=p.e.y; } for(const e of f.enemies()){ const d=Math.hypot(e.x-p.x,e.y-p.y); if(e!==p.e && d<s.pullR+e.r && d>4 && !e.c.unstoppable){ const m=Math.min(d,s.pull*dt); clampPos(e.x+(p.x-e.x)/d*m,e.y+(p.y-e.y)/d*m,e.r); e.x=CLAMP[0]; e.y=CLAMP[1]; } } if(p.e.alive() && !p.e.c.unstoppable){ p.e.slowT=Math.max(p.e.slowT,0.06); p.e.slowMul=0.25; } }
      else if(!p.done){ p.done=true; p.b=0.4; for(const e of f.enemies()) if(Math.hypot(e.x-p.x,e.y-p.y)<s.blastR+e.r) hurt(e, rollDmg(tier('dmg',s.dmg)*s.burst*f.dmgMult, f)); } else p.b-=dt; } k.pts=k.pts.filter(p=>!p.done || p.b>0); for(const q of k.m) q.t-=dt; k.m=k.m.filter(q=>q.t>0 && q.e.alive());
  },
  tick(f, dt, s){
    const k=f.sk, tg=basicAttack(f, dt, s); if(k.beam && k.beam.p===undefined) k.beam.p=k.yang; if(!tg) return; let q=k.m.find(q=>q.e===tg); if(!q){ q={e:tg,yin:0,yang:0,t:0}; k.m.push(q); } q.t=5;
    if(k.yang) q.yang++; else { q.yin++; if(!tg.c.unstoppable){ tg.slowT=Math.max(tg.slowT,0.8); tg.slowMul=0.75; } } k.yang=1-k.yang;
    if(q.yin>=s.each && q.yang>=s.each){ q.t=0; k.pts.push({e:tg,x:tg.x,y:tg.y,t:s.fold,b:0,done:false}); }
  },
  draw(f, ctx, s){ const k=f.sk; for(const v of [0,1]){ const g=battleT*2.2+v*3.1416, R=f.r+11; for(let i=0;i<7;i++){ const a=g-i*0.13; ctx.beginPath(); ctx.arc(f.x+Math.cos(a)*R,f.y+Math.sin(a)*R,(v===k.yang?6:4.4)*(1-i*0.12),0,6.283); ctx.fillStyle=v?`rgba(255,214,120,${1-i*0.14})`:`rgba(120,140,255,${1-i*0.14})`; ctx.fill(); } } },
  drawOver(f, ctx, s){
    const k=f.sk; for(const q of k.m){ const e=q.e; for(let i=0;i<s.each*2;i++){ const v=i<s.each?0:1, on=v?i-s.each<q.yang:i<q.yin, x=e.x+(i-s.each+0.5)*9, y=e.y-e.r-13; ctx.beginPath(); ctx.arc(x,y,3.4,0,6.283); ctx.fillStyle=on?(v?'rgb(255,214,120)':'rgb(130,150,255)'):'rgba(120,120,140,.35)'; ctx.fill(); } }
    for(const p of k.pts){ if(!p.done){ const u=1-p.t/s.fold; for(let i=0;i<10;i++){ const g=i*0.628+u*7, d=s.pullR*(1-u)*(0.6+0.4*((i*0.37)%1)); ctx.beginPath(); ctx.moveTo(p.x+Math.cos(g)*d,p.y+Math.sin(g)*d); ctx.lineTo(p.x+Math.cos(g+0.25)*(d+16),p.y+Math.sin(g+0.25)*(d+16)); ctx.strokeStyle=i%2?'rgba(255,220,140,.9)':'rgba(140,155,255,.9)'; ctx.lineWidth=2.6; ctx.stroke(); } ctx.beginPath(); ctx.arc(p.x,p.y,3+u*7,0,6.283); ctx.fillStyle='rgb(255,255,255)'; ctx.fill(); ctx.strokeStyle='rgb(60,40,130)'; ctx.lineWidth=2; ctx.stroke(); }
      else { const a=p.b/0.4, u=1-a, R=s.blastR*Math.sqrt(u); ctx.beginPath(); ctx.arc(p.x,p.y,R,0,6.283); ctx.fillStyle=`rgba(200,185,255,${0.45*a})`; ctx.fill(); ctx.lineWidth=6*a+1; ctx.beginPath(); ctx.arc(p.x,p.y,R,u*3,u*3+3.1416); ctx.strokeStyle=`rgba(255,220,140,${a})`; ctx.stroke(); ctx.beginPath(); ctx.arc(p.x,p.y,R,u*3+3.1416,u*3+6.283); ctx.strokeStyle=`rgba(130,145,255,${a})`; ctx.stroke(); ctx.beginPath(); ctx.arc(p.x,p.y,R*0.35,0,6.283); ctx.fillStyle=`rgba(255,255,255,${a})`; ctx.fill(); } }
  }
});
registerHero({ id:'zhangxingfeng', pack:4, color:'#a99be8', emblem:'starpeak', name:'张星峰', src:'星峰传说',
  size:'中', hp:'中', speed:'中', contact:'低',
  skill:{type:'originBreak', dmg:'中', range:'中', cd:0.78, each:2, fold:0.6, pullR:110, pull:190, blastR:70, burst:3},
  desc:'太极阴阳诀：阴气和阳气轮着打，阴气会让人变慢。同一个敌人身上凑够两道阴、两道阳，就是原点破：天地之力往他身上收成一点，把周围的敌人也一起拉过来，0.6秒后炸开。5秒没再打中，凑的就散了。',
  i18n:{name:'Zhang Xingfeng', src:'Legend of Star Peak',
    desc:'Yin-Yang Art: he strikes with yin and yang by turns, and yin slows. When one enemy carries two of each comes Origin Break: everything folds into a single point on it, dragging nearby enemies in, and 0.6s later it bursts. The marks fade after 5s without a hit.'} });
