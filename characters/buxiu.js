// characters/buxiu.js  不朽大帝《大主宰》不朽神纹攒着一起打，不朽金莲护身，花开时封印周围
registerSkill('undyingLotus', {
  ai:'chase', beamColor:'200,150,255', init:(s)=>s.cd*0.5, state:(s)=>({marks:s.start, acc:0, lotus:0, used:0, bloom:0}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('攒不朽神纹','Stores runes'), L('金莲护身再封印','Lotus, then a seal')],
  tickAlways(f, dt, s){
    const k=f.sk; if(k.bloom>0) k.bloom-=dt; if(!f.alive()) return;
    const want=f.hp<=f.maxHp*0.25?2:f.hp<=f.maxHp*0.55?1:0;
    if(k.used<want && k.lotus<=0){ k.used++; k.lotus=s.guard; }
    if(k.lotus>0){ k.lotus-=dt; f.takeMul=0.0001; f.hp=Math.min(f.maxHp, f.hp+f.maxHp*s.heal/s.guard*dt);
      if(k.lotus<=0){ f.takeMul=1; k.bloom=0.6; for(const e of f.enemies()) if(Math.hypot(e.x-f.x,e.y-f.y)<s.sealR+e.r && !e.c.unstoppable){ e.stunT=Math.max(e.stunT,s.stun); e.silT=Math.max(e.silT,s.stun+s.hush); } } }
  },
  tick(f, dt, s){
    const k=f.sk; k.acc+=dt; while(k.acc>=s.every){ k.acc-=s.every; if(k.marks<s.max) k.marks++; }
    if(basicAttack(f, dt, s, {dmg:(tier('dmg',s.dmg))*(1+k.marks*s.per)})) k.marks=0;
  },
  draw(f, ctx, s){
    const k=f.sk, t=battleT; for(let i=0;i<k.marks;i++){ const g=t*1.1+i*6.283/Math.max(1,k.marks), x=f.x+Math.cos(g)*(f.r+12), y=f.y+Math.sin(g)*(f.r+12); ctx.save(); ctx.translate(x,y); ctx.rotate(g+1.571); ctx.fillStyle='rgba(190,130,255,.98)'; ctx.strokeStyle='rgba(255,220,130,.95)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(0,-7); ctx.lineTo(3,0); ctx.lineTo(0,7); ctx.lineTo(-3,0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    if(k.bloom>0){ ctx.beginPath(); ctx.arc(f.x,f.y,s.sealR*(1-k.bloom/0.6),0,6.283); ctx.strokeStyle=`rgba(200,150,255,${k.bloom/0.6})`; ctx.lineWidth=5; ctx.stroke(); }
  },
  drawOver(f, ctx, s){
    const k=f.sk; if(k.lotus<=0) return; const q=Math.min(1,(s.guard-k.lotus)/0.25), R=f.r*1.75*q; for(let w=1;w>=0;w--) for(let i=0;i<8;i++){ const g=i*0.7854+w*0.39+battleT*0.4, L=R*(w?1:0.72); ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(g); ctx.beginPath(); ctx.moveTo(4,0); ctx.quadraticCurveTo(L*0.55,-L*0.32,L,0); ctx.quadraticCurveTo(L*0.55,L*0.32,4,0); ctx.fillStyle=w?'rgba(150,80,230,.6)':'rgba(255,205,110,.6)'; ctx.fill(); ctx.strokeStyle='rgba(255,226,150,.95)'; ctx.lineWidth=1.3; ctx.stroke(); ctx.restore(); }
  }
});
registerHero({ id:'buxiu', pack:3, color:'#b98af0', emblem:'undying', name:'不朽大帝', short:'不朽', src:'大主宰',
  size:'中', hp:'中', speed:'中', contact:'低',
  skill:{type:'undyingLotus', dmg:'低', range:'中', cd:1.5, start:3, every:0.28, max:8, per:0.28, guard:1.4, heal:0.12, sealR:130, stun:0.6, hush:0.8},
  desc:'万古不朽身：不停凝出不朽神纹（绕着他转的那些），最多8道，下一次命中全部打出去，每道让这一下多疼两成八。血量掉到五成半和两成半时，各放一次不朽金莲：1.4秒内几乎不掉血，还回一成二的血。花开的时候把周围的敌人封印：眩晕0.6秒，再有0.8秒用不出技能。',
  i18n:{name:'Undying Emperor', short:'Undying', src:'The Great Ruler',
    desc:'Eternal Undying Body: he keeps forming undying runes (circling him), up to 8, and his next hit spends them all for 28% more damage each. At 55% and 25% HP he opens the Undying Lotus once each: for 1.4s he takes almost no damage and heals 12%. When it blooms it seals nearby enemies: a 0.6s stun, then 0.8s without skills.'} });
