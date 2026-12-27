// characters/wangbaole.js  王宝乐《三寸人间》封星诀攒星星一起砸，帝铠碎的时候会自爆
registerSkill('sealStars', {
  ai:'chase', beamColor:'255,226,130', init:(s)=>s.cd*0.5, state:(s)=>({stars:0, fall:[], wait:0.01, had:false, boom:0}),
  cd:(f,s)=>({t:f.sk.had?0:f.sk.wait, total:s.armorCD}),
  badges:(s,L,T)=>[L('攒星齐砸','Star barrage'), L('帝铠自爆','Exploding armor')],
  tick(f, dt, s){
    const k=f.sk; if(k.boom>0) k.boom-=dt; f.maxShield=Math.max(f.maxShield,s.armor);
    if(k.had && f.shield<=0){ k.had=false; k.wait=s.armorCD; k.boom=0.5;                                      // 帝铠碎了就自爆
      for(const e of f.enemies()) if(Math.hypot(e.x-f.x,e.y-f.y)<s.boomR+e.r){ hurt(e, rollDmg(tier('dmg',s.dmg)*s.boom*f.dmgMult, f)); if(!e.c.unstoppable) knockback(e, Math.atan2(e.y-f.y,e.x-f.x), 60, 0.18); } }
    if(!k.had){ k.wait-=dt; if(k.wait<=0){ k.had=true; f.shield=s.armor; } }
    for(const q of k.fall){ q.t-=dt; if(q.t<=0 && !q.done){ q.done=true; const e=q.e.alive()?q.e:f.nearestEnemy(); if(e){ q.x=e.x; q.y=e.y; hitSingle(e, tier('dmg',s.dmg)*s.star*f.dmgMult, f); } } else if(!q.done && q.e.alive()){ q.x=q.e.x; q.y=q.e.y; } } k.fall=k.fall.filter(q=>q.t>-0.25);
    const tg=basicAttack(f, dt, s); if(tg && ++k.stars>=s.need){ k.stars=0; for(let i=0;i<s.count;i++) k.fall.push({e:tg,x:tg.x,y:tg.y,t:0.3+i*0.1,i}); }
  },
  draw(f, ctx, s){
    const k=f.sk; for(let i=0;i<s.need;i++){ const g=-1.571+(i-(s.need-1)/2)*0.5, x=f.x+Math.cos(g)*(f.r+14), y=f.y+Math.sin(g)*(f.r+14), on=i<k.stars; ctx.beginPath(); for(let j=0;j<10;j++){ const a=j*0.6283-1.571, q=(j%2?2:4.8); ctx[j?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q); } ctx.closePath(); ctx.fillStyle=on?'rgba(255,226,110,1)':'rgba(130,130,150,.4)'; ctx.fill(); }
    if(k.had){ ctx.beginPath(); for(let i=0;i<6;i++){ const g=0.5236+i*1.0472; ctx[i?'lineTo':'moveTo'](f.x+Math.cos(g)*(f.r+7),f.y+Math.sin(g)*(f.r+7)); } ctx.closePath(); ctx.strokeStyle='rgba(120,190,255,.9)'; ctx.lineWidth=2.6; ctx.stroke(); }
    if(k.boom>0){ const p=1-k.boom/0.5; ctx.beginPath(); ctx.arc(f.x,f.y,f.r+(s.boomR-f.r)*p,0,6.283); ctx.fillStyle=`rgba(120,190,255,${0.3*(1-p)})`; ctx.fill(); ctx.strokeStyle=`rgba(205,232,255,${1-p})`; ctx.lineWidth=5*(1-p)+1; ctx.stroke(); }
  },
  drawOver(f, ctx, s){
    for(const q of f.sk.fall){ if(q.t>0.3) continue; const u=Math.max(0,q.t/0.3), sg=q.i%2?1:-1, x=q.x+sg*70*u, y=q.y-130*u; if(q.t>0){ ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+sg*22,y-40); ctx.strokeStyle='rgba(255,226,130,.7)'; ctx.lineWidth=4; ctx.stroke(); ctx.beginPath(); ctx.arc(x,y,6,0,6.283); ctx.fillStyle='rgba(255,246,205,1)'; ctx.fill(); } else { const p=-q.t/0.25; ctx.beginPath(); ctx.arc(q.x,q.y,12+p*22,0,6.283); ctx.strokeStyle=`rgba(255,226,130,${1-p})`; ctx.lineWidth=4*(1-p)+1; ctx.stroke(); } }
  }
});
registerHero({ id:'wangbaole', pack:4, color:'#f2cf62', emblem:'fatstar', name:'王宝乐', src:'三寸人间',
  size:'大', hp:'中', speed:'中', contact:'中',
  skill:{type:'sealStars', dmg:'中', range:'中', cd:1.15, need:4, count:5, star:0.65, armor:34, armorCD:7, boom:1.5, boomR:90},
  desc:'封星诀：每打中一次封住一颗星，攒够4颗，5颗星一颗接一颗砸在敌人身上。他身上穿着帝铠，是一层护盾，被打碎的那一下会自爆，炸伤并推开周围的敌人，7秒后再长出来。',
  i18n:{name:'Wang Baole', src:'A World Worth Protecting',
    desc:'Star-sealing art: each hit seals one star, and at four, five stars crash down on the enemy one after another. He wears Emperor Armor, a shield that explodes when it breaks, wounding and throwing back everyone around him, and regrows after 7s.'} });
