// characters/amon.js  阿蒙《诡秘之主》戴单片眼镜的窃贼：速度、力气、血、时机，什么都偷
registerSkill('stealFate', {
  ai:'kite', beamColor:'190,180,255', init:(s)=>s.cd*0.5, state:(s)=>({w:s.first, kind:0, fly:null, got:0, gotT:0}),
  cd:(f,s)=>({t:Math.max(0,f.sk.w), total:s.stealCD}),
  badges:(s,L,T)=>[L('四样轮着偷','Steals four things'), L('单片眼镜','Monocle')],
  NAMES:[['速度','Speed'],['力气','Strength'],['生命','Life'],['时机','Timing']],
  tick(f, dt, s){
    const k=f.sk; if(k.fly && (k.fly.t-=dt)<=0) k.fly=null; if(k.gotT>0) k.gotT-=dt; k.w-=dt; const e=f.nearestEnemy();
    if(k.w<=0 && e && Math.hypot(e.x-f.x,e.y-f.y)<s.reach+e.r && okCast(f)){ if(f.player) f.castQueued=false; k.w=s.stealCD; const n=k.kind; k.kind=(n+1)%4; k.fly={x:e.x,y:e.y,t:0.45,n}; k.got=n; k.gotT=1;
      if(n===0){ e.boT=s.last; e.boS=1-s.take; e.boP=1; e.boK=1; f.boT=s.last; f.boS=1+s.take; f.boP=1; f.boK=1; }
      else if(n===1){ e.boT=s.last; e.boP=1-s.take; e.boS=1; e.boK=1; f.boT=s.last; f.boP=1+s.take; f.boS=1; f.boK=1; }
      else if(n===2){ const v=rollDmg(tier('dmg',s.dmg)*s.life*f.dmgMult, f); hurt(e, v); f.hp=Math.min(f.maxHp, f.hp+v); }
      else { if(!e.c.unstoppable) e.silT=Math.max(e.silT,s.hush); k.t=0; } }
    basicAttack(f, dt, s);
  },
  drawOver(f, ctx, s){
    const k=f.sk, C=['130,225,255','255,140,110','130,235,150','225,190,255'], q=k.fly; if(q){ const u=1-q.t/0.45, e=u*u, x=q.x+(f.x-q.x)*e, y=q.y+(f.y-q.y)*e-Math.sin(u*3.1416)*24; for(let i=0;i<4;i++){ const v=Math.max(0,e-i*0.06); ctx.beginPath(); ctx.arc(q.x+(f.x-q.x)*v,q.y+(f.y-q.y)*v-Math.sin(u*3.1416)*24,8-i*1.7,0,6.283); ctx.fillStyle=`rgba(${C[q.n]},${1-i*0.24})`; ctx.fill(); } ctx.beginPath(); ctx.arc(x,y,10,0,6.283); ctx.strokeStyle='rgba(255,255,255,.95)'; ctx.lineWidth=2; ctx.stroke(); }
    if(k.gotT>0){ const n=f.c.def.NAMES||SKILLS.stealFate.NAMES, t=L('偷走','Stole ')+L(n[k.got][0],n[k.got][1]), y=f.y-f.r-16-(1-k.gotT)*8; ctx.font='bold 11px sans-serif'; ctx.textAlign='center'; ctx.globalAlpha=Math.min(1,k.gotT/0.3); ctx.lineWidth=3; ctx.strokeStyle='rgba(12,10,24,.85)'; ctx.strokeText(t,f.x,y); ctx.fillStyle=`rgb(${C[k.got]})`; ctx.fillText(t,f.x,y); ctx.globalAlpha=1; }
  }
});
registerHero({ id:'amon', pack:4, color:'#6f6aa8', emblem:'monocle', name:'阿蒙', src:'诡秘之主',
  size:'中', hp:'中', speed:'中', contact:'低', kiteDist:165,
  skill:{type:'stealFate', dmg:'中', range:'大', cd:1.1, first:1, stealCD:2.4, reach:240, last:2.2, take:0.35, life:1.1, hush:1.1},
  desc:'窃取：每2.4秒从最近的敌人身上偷一样东西，四样轮着来。偷速度：对方慢35%，自己快35%；偷力气：对方伤害少35%，自己多35%；偷生命：吸走一截血；偷时机：对方1.1秒放不出技能，自己马上出手。',
  i18n:{name:'Amon', src:'Lord of Mysteries',
    desc:'Theft: every 2.4s he steals one thing from the nearest enemy, four in rotation. Speed: it slows by 35% and he speeds up by 35%. Strength: it deals 35% less and he deals 35% more. Life: he drains HP. Timing: it cannot use skills for 1.1s while he strikes at once.'} });
