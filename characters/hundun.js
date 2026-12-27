// characters/hundun.js  混沌城主《吞噬星空》千宝河绕身，掌上宇宙只能用两次
registerSkill('treasureRiver', {
  ai:'kite', beamColor:'170,215,255', init:(s)=>s.cd, state:()=>({palms:0, guard:0, hand:null, ang:0}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('千宝河绕身','Treasure river'), L('掌上宇宙×2','Palm universe x2')],
  tick(f, dt, s){
    const k=f.sk; k.ang+=dt*1.7; if(k.guard>0) k.guard-=dt; if(k.hand){ k.hand.t-=dt; if(k.hand.t<=0) k.hand=null; }
    for(const e of f.enemies()){ const d=Math.hypot(e.x-f.x,e.y-f.y); if(Math.abs(d-s.ring)<s.width+e.r) damage(e, tier('dmg',s.dmg)*f.dmgMult, k.swordCd, 'river_'+fighters.indexOf(e), s.tickCD, f); }
    // 河水挡下飞过来的东西，挡一次要歇一下
    if(k.guard<=0){ const hit=q=>q.team!==f.team && Math.hypot(q.x-f.x,q.y-f.y)<s.ring+s.width; for(const L of [bullets,swords,projectiles]){ const q=L.find(hit); if(q){ q.life=0; q.x=-9999; k.guard=s.guardCD; break; } } }
    const want=f.hp<=f.maxHp*0.33?2:f.hp<=f.maxHp*0.67?1:0, tg=f.nearestEnemy();
    if(k.palms<want && tg){ k.palms++; k.hand={x:tg.x,y:tg.y,t:0.7,e:tg}; hurt(tg, rollDmg(tier('dmg',s.palmDmg)*s.palmMul*f.dmgMult, f)); if(!tg.c.unstoppable) tg.stunT=Math.max(tg.stunT,s.stun); }
    basicAttack(f, dt, s, {range:s.ring+s.width, dmg:tier('dmg',s.dmg)});
  },
  draw(f, ctx, s){
    const k=f.sk; ctx.beginPath(); ctx.arc(f.x,f.y,s.ring,0,6.283); ctx.strokeStyle='rgba(120,175,235,.28)'; ctx.lineWidth=s.width*1.6; ctx.stroke(); ctx.strokeStyle='rgba(205,232,255,.6)'; ctx.lineWidth=1.6; for(const o of [-0.7,0.7]){ ctx.beginPath(); for(let i=0;i<=48;i++){ const g=i*0.1309, q=s.ring+s.width*o+2.5*Math.sin(g*7+k.ang*6); ctx[i?'lineTo':'moveTo'](f.x+Math.cos(g)*q,f.y+Math.sin(g)*q); } ctx.stroke(); }
    const C=['#ffd86b','#8fe3ff','#ff9f8a','#b9f58c','#d7a6ff']; for(let i=0;i<10;i++){ const g=k.ang+i*0.6283, x=f.x+Math.cos(g)*s.ring, y=f.y+Math.sin(g)*s.ring; ctx.save(); ctx.translate(x,y); ctx.rotate(g*2); ctx.fillStyle=C[i%5]; ctx.strokeStyle='rgba(20,30,50,.8)'; ctx.lineWidth=1; ctx.beginPath(); if(i%3===0){ ctx.moveTo(7,0); ctx.lineTo(0,3); ctx.lineTo(-6,0); ctx.lineTo(0,-3); ctx.closePath(); } else if(i%3===1) ctx.arc(0,0,4.2,0,6.283); else ctx.rect(-4,-4,8,8); ctx.fill(); ctx.stroke(); ctx.restore(); }
  }
});
registerHero({ id:'hundun', pack:3, color:'#8fb8e8', emblem:'river', name:'混沌城主', src:'吞噬星空',
  size:'中', hp:'中', speed:'中', contact:'低', kiteDist:100,
  skill:{type:'treasureRiver', dmg:'低', cd:1.1, ring:92, width:15, tickCD:0.55, guardCD:1.4, palmDmg:'高', palmMul:1.0, stun:0.8},
  desc:'千宝河：一条载着无数宝物的河绕着他转，碰到的敌人不停掉血，河水每1.4秒还能挡下一发飞过来的攻击。血量掉到三分之二和三分之一时，各用一次掌上宇宙：不管多远，一掌拍在最近的敌人身上，重伤并眩晕0.8秒。',
  i18n:{name:'Lord of Chaos City', short:'Chaos Lord', src:'Swallowed Star',
    desc:'Thousand Treasure River: a river of treasures circles him, wounding any enemy it touches and stopping one incoming projectile every 1.4s. At two thirds and one third HP he uses the Palm Universe once each: at any distance it crushes the nearest enemy for heavy damage and a 0.8s stun.'} });
