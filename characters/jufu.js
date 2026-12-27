// characters/jufu.js  巨斧创始者《吞噬星空》一斧劈开一大片，劈过的地方留下空间裂缝
registerSkill('spaceAxe', {
  ai:'chase', beamColor:'255,196,96', init:(s)=>s.cd*0.5, state:()=>({wind:0, ang:0, cracks:[]}),
  cd:(f,s)=>({t:f.sk.wind>0?0:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('劈一大片','Wide cleave'), L('空间裂缝','Space rifts')],
  tick(f, dt, s){
    const k=f.sk; if(k.beam){ k.beam.t-=dt; if(k.beam.t<=0) k.beam=null; }
    for(const c of k.cracks){ c.t-=dt; for(const e of f.enemies()){ const dx=e.x-c.x, dy=e.y-c.y, a=dx*Math.cos(c.a)+dy*Math.sin(c.a), b=Math.abs(-dx*Math.sin(c.a)+dy*Math.cos(c.a)); if(a>-e.r && a<c.len+e.r && b<e.r+9) hurt(e, s.dps*outMul(f)*dt); } } k.cracks=k.cracks.filter(c=>c.t>0);
    const tg=f.nearestEnemy();
    if(k.wind>0){ k.wind-=dt; if(tg) k.ang=Math.atan2(tg.y-f.y,tg.x-f.x);
      if(k.wind<=0){ k.t=s.cd; let near=null;
        for(const e of f.enemies()){ const d=Math.hypot(e.x-f.x,e.y-f.y); let g=Math.atan2(e.y-f.y,e.x-f.x)-k.ang; g=Math.atan2(Math.sin(g),Math.cos(g)); if(d<s.reach+e.r && Math.abs(g)<s.half){ hitSingle(e, tier('dmg',s.dmg)*s.mul*f.dmgMult, f); near=near||e; } }
        k.beam={x:near?near.x:f.x+Math.cos(k.ang)*s.reach*0.7, y:near?near.y:f.y+Math.sin(k.ang)*s.reach*0.7, t:0.2};
        k.cracks.push({x:f.x+Math.cos(k.ang)*f.r,y:f.y+Math.sin(k.ang)*f.r,a:k.ang,len:s.len,t:s.keep,sd:battleT}); } return; }
    k.t-=dt; if(k.t<=0){ if(tg && Math.hypot(tg.x-f.x,tg.y-f.y)<s.reach+tg.r-8 && okCast(f)){ if(f.player) f.castQueued=false; k.wind=s.windup; k.ang=Math.atan2(tg.y-f.y,tg.x-f.x); } else if(!f.player) k.t=0.08; }
  },
  draw(f, ctx, s){
    for(const c of f.sk.cracks){ const a=Math.min(1,c.t/0.5); ctx.save(); ctx.translate(c.x,c.y); ctx.rotate(c.a); for(const [col,w] of [['rgba(255,196,96,'+0.8*a+')',7],['rgba(12,8,20,'+a+')',4]]){ ctx.beginPath(); ctx.moveTo(0,0); for(let i=1;i<=9;i++) ctx.lineTo(c.len*i/9, i===9?0:Math.sin(i*2.7+c.sd*9)*8); ctx.strokeStyle=col; ctx.lineWidth=w; ctx.stroke(); } ctx.restore(); }
    if(f.sk.wind>0){ const p=1-f.sk.wind/s.windup; ctx.beginPath(); ctx.moveTo(f.x,f.y); ctx.arc(f.x,f.y,s.reach,f.sk.ang-s.half,f.sk.ang+s.half); ctx.closePath(); ctx.fillStyle=`rgba(255,196,96,${0.06+0.14*p})`; ctx.fill(); }
  }
});
registerHero({ id:'jufu', pack:3, color:'#e0a848', emblem:'greataxe', name:'巨斧创始者', short:'巨斧', src:'吞噬星空',
  size:'大', hpRaw:185, speed:'中', contact:'中',
  skill:{type:'spaceAxe', dmg:'高', mul:1.15, cd:1.55, windup:0.4, reach:118, half:0.8, len:150, keep:2.2, dps:15},
  desc:'神斧：先举斧0.4秒，再劈下去，面前一大片敌人都会挨到。斧子劈过的地方留下一道空间裂缝，2.2秒内站在上面会一直掉血。',
  i18n:{name:'Founder of Giant Axe', short:'Giant Axe', src:'Swallowed Star',
    desc:'Divine axe: he raises the axe for 0.4s, then cleaves everything in a wide arc in front of him. The blow leaves a rift in space for 2.2s that keeps hurting anyone standing on it.'} });
