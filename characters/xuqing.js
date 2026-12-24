// characters/xuqing.js  许青《光阴之外》毒：中了就不会消，越叠越多，还压着对方回不上血
registerSkill('lingeringPoison', {
  ai:'kite', beamColor:'150,220,90',
  init:(s)=>s.cd*0.4,
  state:()=>({hit:new Set()}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('毒不消退','Poison never fades'), L('压制回血','Cuts healing')],
  // 已经中的毒放在 tickAlways：他被封印或石化时毒照样发作。他一倒下毒就解
  tickAlways(f, dt, s){
    const k=f.sk;
    for(const e of k.hit){
      if(!f.alive() || !e.alive()){ if(!f.alive()) e.xqPoison=0; k.hit.delete(e); continue; }
      hurt(e, s.dot*e.xqPoison*f.dmgMult*dt); e.antiHeal=s.antiHeal; e.antiHealT=0.3;
    }
  },
  tick(f, dt, s){
    const k=f.sk;
    if(k.beam){ k.beam.t-=dt; if(k.beam.t<=0) k.beam=null; }
    k.t-=dt;
    if(k.t<=0){
      const tg=f.nearestEnemy();
      if(tg && Math.hypot(tg.x-f.x,tg.y-f.y) < tier('range',s.range)+tg.r && okCast(f)){
        if(f.player) f.castQueued=false;
        if(hitSingle(tg, tier('dmg',s.dmg)*f.dmgMult, f)){ tg.xqPoison=Math.min(s.maxStack,(tg.xqPoison||0)+1); k.hit.add(tg); }
        k.beam={x:tg.x,y:tg.y,t:0.2}; k.t=s.cd;
      } else if(!f.player){ k.t=0.15; }
    }
  },
  drawOver(f, ctx, s){
    ctx.font='bold 11px sans-serif'; ctx.textAlign='center';
    for(const e of f.sk.hit){ if(!e.alive() || !e.xqPoison) continue;
      ctx.beginPath(); ctx.arc(e.x,e.y,e.r+4,0,6.283); ctx.strokeStyle='rgba(150,220,90,.55)'; ctx.lineWidth=2; ctx.stroke();
      ctx.fillStyle='rgba(170,235,100,.95)'; ctx.fillText(L('毒 ','Poison ')+e.xqPoison, e.x+e.r+14, e.y-e.r); }
  }
});
registerHero({ id:'xuqing', pack:2, color:'#9bd35a', emblem:'vial', name:'许青', src:'光阴之外',
  size:'中', hp:'中', speed:'中', contact:'低', kiteDist:160,
  skill:{type:'lingeringPoison', dmg:'中', range:'大', cd:0.8, dot:1.5, maxStack:30, antiHeal:0.5},
  desc:'毒：每次命中给目标叠一层毒，毒不会随时间消退，每层每秒掉一点血，只会越叠越多。中毒的人回血效果减半。他出手本身不疼，前几秒几乎没威胁；专门克制靠回血和拖时间取胜的对手。',
  i18n:{name:'Xu Qing', src:'Outside of Time',
    desc:'Poison: every hit adds a stack of poison that never wears off; each stack deals a little damage per second, so it only grows. A poisoned target heals at half rate. His hits barely hurt and he is harmless for the first few seconds; made to beat opponents who win by healing and stalling.'} });
