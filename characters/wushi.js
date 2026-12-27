// characters/wushi.js  无始大帝《遮天》无始钟：钟声一响，周围的人被震开、震晕，他自己躲在钟里不掉血
registerSkill('wushiBell', {
  ai:'chase', beamColor:'255,215,120', init:(s)=>s.cd*0.5, state:(s)=>({bell:s.bellCD*0.5, ring:0, safe:0}),
  cd:(f,s)=>({t:f.sk.bell, total:s.bellCD}),
  badges:(s,L,T)=>[L('钟鸣震晕','Toll stuns'), L('钟内免伤','Safe inside')],
  tickAlways(f, dt, s){ const k=f.sk; if(k.safe>0) k.safe-=dt; f.takeMul=k.safe>0?0.0001:1; },          // 躲在钟里几乎不掉血；钟一收就恢复，被晕住也照样计时
  tick(f, dt, s){
    const k=f.sk; if(k.ring>0) k.ring-=dt;
    k.bell-=dt;
    if(k.bell<=0 && f.enemies().some(e=>Math.hypot(e.x-f.x,e.y-f.y) < tier('range',s.bellRange)+e.r) && okCast(f)){
      if(f.player) f.castQueued=false;
      k.bell=s.bellCD; k.ring=0.45; k.safe=s.safe; f.takeMul=0.0001;
      for(const e of f.enemies()){ const d=Math.hypot(e.x-f.x,e.y-f.y);
        if(d < tier('range',s.bellRange)+e.r){ hurt(e, rollDmg(tier('dmg',s.bellDmg)*f.dmgMult, f)); e.stunT=Math.max(e.stunT, s.stun); knockback(e, Math.atan2(e.y-f.y,e.x-f.x), s.knock, 0.2); } }
    } else if(k.bell<=0 && !f.player) k.bell=0.15;
    basicAttack(f, dt, s);
  },
  draw(f, ctx, s){
    const k=f.sk;
    if(k.safe>0){ ctx.beginPath(); ctx.arc(f.x,f.y,f.r+8,0,6.283); ctx.strokeStyle='rgba(255,215,120,.95)'; ctx.lineWidth=4; ctx.stroke(); }
    if(k.ring>0){ ctx.beginPath(); ctx.arc(f.x,f.y,tier('range',s.bellRange)*(1-k.ring/0.45),0,6.283); ctx.strokeStyle=`rgba(255,215,120,${k.ring/0.45})`; ctx.lineWidth=4; ctx.stroke(); }
  }
});
registerHero({ id:'wushi', pack:3, color:'#f3cf6e', emblem:'bell', name:'无始大帝', short:'无始', src:'遮天',
  size:'中', hp:'中', speed:'中', contact:'中',
  skill:{type:'wushiBell', dmg:'中', range:'中', cd:1.0, bellCD:5, bellRange:'中', bellDmg:'高', stun:0.6, knock:110, safe:0.8},
  desc:'无始钟：每5秒，只要身边有敌人就敲一次钟。钟声范围内的敌人重重挨一下，被震开并眩晕0.6秒，他自己接下来0.8秒躲在钟里几乎不掉血。',
  i18n:{name:'Emperor Wushi', short:'Wushi', src:'Shrouding the Heavens',
    desc:'Wushi Bell: every 5s, if an enemy is near, he tolls the bell. Enemies in range are hit hard, thrown back and stunned 0.6s, and he spends the next 0.8s inside the bell taking almost no damage.'} });
