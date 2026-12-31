// characters/nezha.js  哪吒《封神演义》乾坤圈飞出去再飞回来，血少了现出三头六臂
registerSkill('cosmicRing', {
  ai:'chase', beamColor:'255,110,70', init:(s)=>s.cd*0.5, state:(s)=>({rings:[], w:s.ringCD*0.4, three:false, flash:0}),
  cd:(f,s)=>({t:Math.max(0,f.sk.w), total:s.ringCD}),
  badges:(s,L,T)=>[L('乾坤圈去而复返','Returning ring'), L('三头六臂','Three heads, six arms')],
  tickAlways(f, dt, s){
    const k=f.sk; for(const g of k.rings){ g.t+=dt; if(!g.back && g.t>s.out){ g.back=true; g.hit=[]; } if(g.back) g.a=Math.atan2(f.y-g.y,f.x-g.x);
      g.x+=Math.cos(g.a)*s.speed*dt; g.y+=Math.sin(g.a)*s.speed*dt; if(g.back && Math.hypot(g.x-f.x,g.y-f.y)<f.r+8) g.dead=true;
      for(const e of f.enemies()) if(!g.hit.includes(e) && Math.hypot(e.x-g.x,e.y-g.y)<s.ringR+e.r){ g.hit.push(e); hitSingle(e, tier('dmg',s.dmg)*s.ring*f.dmgMult, f); } }
    k.rings=k.rings.filter(g=>!g.dead && g.t<4 && f.alive());
  },
  tick(f, dt, s){
    const k=f.sk; if(k.flash>0) k.flash-=dt; if(!k.three && f.hp<f.maxHp*s.wake){ k.three=true; k.flash=0.6; k.w=Math.min(k.w,0.3); }
    k.w-=dt; const e=f.nearestEnemy(); if(k.w<=0 && !k.rings.length && e && Math.hypot(e.x-f.x,e.y-f.y)<s.speed*s.out && okCast(f)){ if(f.player) f.castQueued=false; k.w=s.ringCD; const a=Math.atan2(e.y-f.y,e.x-f.x); for(const o of k.three?[-0.5,0,0.5]:[0]) k.rings.push({x:f.x,y:f.y,a:a+o,t:0,back:false,hit:[]}); }
    basicAttack(f, dt, s, {cd:k.three?s.cd*s.haste:s.cd});
  },
  draw(f, ctx, s){
    const k=f.sk; if(k.three) for(const q of [-1,1]){ ctx.beginPath(); ctx.arc(f.x+q*f.r*0.95,f.y-f.r*0.55,f.r*0.5,0,6.283); ctx.fillStyle='rgba(255,176,130,.95)'; ctx.fill(); ctx.strokeStyle='rgb(150,40,30)'; ctx.lineWidth=2; ctx.stroke(); for(let i=0;i<2;i++){ const g=(q>0?0:3.1416)+q*(-0.1+i*0.7)+0.15*Math.sin(battleT*6+i); ctx.beginPath(); ctx.moveTo(f.x+Math.cos(g)*f.r,f.y+Math.sin(g)*f.r); ctx.lineTo(f.x+Math.cos(g)*(f.r+15),f.y+Math.sin(g)*(f.r+15)); ctx.lineWidth=5; ctx.stroke(); } }
    for(const q of [-1,1]){ const x=f.x+q*f.r*0.6, y=f.y+f.r+5; for(let i=0;i<6;i++){ const g=battleT*14*q+i*1.047; ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+Math.cos(g)*7,y+Math.sin(g)*7,x+Math.cos(g+0.7)*10,y+Math.sin(g+0.7)*10); ctx.strokeStyle=i%2?'rgba(255,190,70,.95)':'rgba(255,90,40,.95)'; ctx.lineWidth=3; ctx.stroke(); } }      // 风火轮
    if(k.flash>0){ ctx.beginPath(); ctx.arc(f.x,f.y,f.r+(0.6-k.flash)*70,0,6.283); ctx.strokeStyle=`rgba(255,120,60,${k.flash/0.6})`; ctx.lineWidth=4; ctx.stroke(); }
  },
  drawOver(f, ctx, s){ for(const g of f.sk.rings){ const r=s.ringR; ctx.beginPath(); ctx.arc(g.x,g.y,r,0,6.283); ctx.strokeStyle='rgb(120,60,10)'; ctx.lineWidth=7; ctx.stroke(); ctx.strokeStyle='rgb(255,206,80)'; ctx.lineWidth=4.4; ctx.stroke(); ctx.beginPath(); ctx.arc(g.x,g.y,r,g.t*18,g.t*18+1.4); ctx.strokeStyle='rgb(255,252,220)'; ctx.lineWidth=3; ctx.stroke(); } }
});
registerHero({ id:'nezha', pack:4, color:'#ef6b4a', emblem:'firewheel', name:'哪吒', src:'封神演义',
  size:'小', hp:'中', speed:'快', contact:'低',
  skill:{type:'cosmicRing', dmg:'中', range:'中', cd:1.15, ringCD:3, ring:0.9, ringR:13, speed:330, out:0.62, wake:0.5, haste:0.75},
  desc:'乾坤圈：平时用火尖枪刺人，每3秒把乾坤圈扔出去，飞到头再飞回来，去和回各能打中一次。血掉到一半以下现出三头六臂：出枪更快，一次扔三个圈。',
  i18n:{name:'Nezha', src:'Investiture of the Gods',
    desc:'Cosmic Ring: he stabs with a fire-tipped spear, and every 3s throws a ring that flies out and comes back, able to hit once each way. Below half HP he reveals three heads and six arms: faster stabs, and three rings at a time.'} });
