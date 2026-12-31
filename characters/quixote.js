// characters/quixote.js  堂吉诃德《堂吉诃德》挺着长矛冲锋；有时候冲的是风车
registerSkill('windmillTilt', {
  ai:'hitrun', beamColor:'215,200,160', init:(s)=>s.cd*0.5, state:(s)=>({w:s.first, run:null, mill:null, mad:0, crash:0}),
  cd:(f,s)=>({t:f.sk.run?0:Math.max(0,f.sk.w), total:s.cd}),
  badges:(s,L,T)=>[L('越冲越狠','Harder the longer he runs'), L('偶尔冲向风车','Sometimes it is a windmill')],
  tick(f, dt, s){
    const k=f.sk, r=k.run; if(k.crash>0) k.crash-=dt; if(k.mill && (k.mill.t-=dt)<=0) k.mill=null;
    if(r){ const st=s.speed*dt; clampPos(f.x+Math.cos(r.a)*st,f.y+Math.sin(r.a)*st,f.r); const mv=Math.hypot(CLAMP[0]-f.x,CLAMP[1]-f.y); f.x=CLAMP[0]; f.y=CLAMP[1]; r.d+=mv; f.vx=Math.cos(r.a)*f.speed; f.vy=Math.sin(r.a)*f.speed;
      for(const e of f.enemies()) if(!r.hit.includes(e) && Math.hypot(e.x-f.x,e.y-f.y)<f.r+e.r+16){ r.hit.push(e); const m=(s.base+Math.min(1,r.d/220)*s.run)*(1+k.mad*s.anger); k.beam={x:e.x,y:e.y,t:0.18}; if(hitSingle(e, tier('dmg',s.dmg)*m*f.dmgMult, f) && !e.c.unstoppable) knockback(e, r.a, 80, 0.2); if(!r.mill){ r.left=Math.min(r.left,18); k.mad=0; } }
      r.left-=st; if(r.left<=0 || mv<st*0.3){ k.run=null; k.w=s.cd; if(r.mill){ k.crash=0.5; k.mad=Math.min(3,k.mad+1); k.w=s.cd*0.55; if(k.mill) k.mill.t=0.5; for(const e of f.enemies()) if(Math.hypot(e.x-f.x,e.y-f.y)<s.debris+e.r) hurt(e, rollDmg(tier('dmg',s.dmg)*0.8*f.dmgMult, f)); } } return; }
    if(k.beam && (k.beam.t-=dt)<=0) k.beam=null; k.w-=dt; const e=f.nearestEnemy(); if(k.w<=0 && e && okCast(f)){ if(f.player) f.castQueued=false; const mill=!f.player && k.mad<3 && Math.random()<s.mirage; let x=e.x, y=e.y; if(mill){ const g=Math.random()*6.283, d=90+Math.random()*90; clampPos(f.x+Math.cos(g)*d,f.y+Math.sin(g)*d,26); x=CLAMP[0]; y=CLAMP[1]; k.mill={x,y,t:3}; } const d=Math.hypot(x-f.x,y-f.y); k.run={a:Math.atan2(y-f.y,x-f.x), left:mill?Math.max(12,d-20):Math.min(s.far,d+60), d:0, hit:[], mill}; }
  },
  draw(f, ctx, s){
    const k=f.sk, m=k.mill; if(m){ const al=Math.min(1,m.t/0.5), fall=k.run?0:(1-al)*0.8; ctx.save(); ctx.translate(m.x,m.y+18); ctx.rotate(fall); ctx.globalAlpha=al; ctx.beginPath(); ctx.moveTo(-13,0); ctx.lineTo(-8,-34); ctx.lineTo(8,-34); ctx.lineTo(13,0); ctx.closePath(); ctx.fillStyle='rgb(226,214,190)'; ctx.fill(); ctx.strokeStyle='rgb(90,70,50)'; ctx.lineWidth=1.6; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-10,-34); ctx.lineTo(0,-45); ctx.lineTo(10,-34); ctx.closePath(); ctx.fillStyle='rgb(150,70,50)'; ctx.fill(); ctx.stroke(); ctx.translate(0,-34); ctx.rotate(battleT*2.5); for(let i=0;i<4;i++){ ctx.rotate(1.571); ctx.fillStyle='rgba(250,244,226,.95)'; ctx.fillRect(3,-4,24,8); ctx.strokeRect(3,-4,24,8); } ctx.restore(); }
    for(let i=0;i<k.mad;i++){ ctx.beginPath(); ctx.moveTo(f.x-8+i*8,f.y-f.r-9); ctx.lineTo(f.x-5+i*8,f.y-f.r-18); ctx.lineTo(f.x-2+i*8,f.y-f.r-9); ctx.closePath(); ctx.fillStyle='rgb(255,110,70)'; ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(f.x,f.y-f.r*0.75,f.r*0.95,f.r*0.26,0,0,6.283); ctx.fillStyle='rgb(206,176,104)'; ctx.fill(); ctx.strokeStyle='rgb(96,74,34)'; ctx.lineWidth=1.3; ctx.stroke(); ctx.beginPath(); ctx.arc(f.x,f.y-f.r*0.8,f.r*0.5,3.1416,6.283); ctx.fill(); ctx.stroke();      // 理发师的铜盆，他当头盔戴
  },
  drawOver(f, ctx, s){ const k=f.sk; if(k.run) for(let i=0;i<5;i++){ const u=(battleT*3+i*0.2)%1; ctx.beginPath(); ctx.arc(f.x-Math.cos(k.run.a)*(f.r+u*26)+Math.sin(i*9)*8,f.y-Math.sin(k.run.a)*(f.r+u*26)+Math.cos(i*9)*8,2+u*5,0,6.283); ctx.fillStyle=`rgba(206,190,156,${0.6*(1-u)})`; ctx.fill(); } if(k.crash>0){ const u=1-k.crash/0.5; for(let i=0;i<11;i++){ const g=i*0.571, d=f.r+u*s.debris; ctx.save(); ctx.translate(f.x+Math.cos(g)*d,f.y+Math.sin(g)*d); ctx.rotate(g*3+u*8); ctx.fillStyle=i%2?`rgba(226,208,170,${1-u})`:`rgba(150,84,54,${1-u})`; ctx.fillRect(-6,-2.4,12,4.8); ctx.restore(); } } }
});
registerHero({ id:'quixote', pack:4, color:'#b8a878', emblem:'windmill', name:'堂吉诃德', src:'堂吉诃德',
  size:'中', hp:'中', speed:'中', contact:'中',
  skill:{type:'windmillTilt', dmg:'高', cd:1.25, first:0.9, speed:430, far:330, base:0.85, run:1, mirage:0.28, anger:0.35, debris:80},
  desc:'大战风车：挺着长矛冲锋，冲得越远刺得越重，还会把人顶飞。但他有时会把空地看成风车，一头撞过去，撞碎的木头也能砸到旁边的人。每认错一次他就更来气，下一次刺中人多35%的伤害，最多攒3次。',
  i18n:{name:'Don Quixote', py:'Tang Ji He De', src:'Don Quixote',
    desc:'Tilting at windmills: he charges with his lance, hitting harder the further he has run and knocking the target back. Sometimes, though, he sees a windmill where there is none and crashes into it, and the flying timber can still hurt anyone nearby. Each mistake makes him angrier: his next true hit deals 35% more, stacking three times.'} });
