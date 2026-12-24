// characters/tengqingshan.js —— 滕青山《九鼎记》暗劲：命中时不掉血，1.5秒后一次性爆发
registerSkill('hiddenForce', {
  ai:'chase', beamColor:'230,200,160',
  init:(s)=>s.cd,
  state:()=>({pend:[]}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('延迟'+s.delay+'秒爆发','Bursts after '+s.delay+'s'), L('可叠加','Stacks')],
  // 暗劲的倒计时放在 tickAlways：就算他被石化、被封印，甚至已经倒下，打进去的劲照样发作
  tickAlways(f, dt, s){
    const k=f.sk;
    for(const p of k.pend){ p.t-=dt; if(p.t<=0){ p.done=true; if(p.u.alive()) hurt(p.u, p.amt); } }
    k.pend=k.pend.filter(p=>!p.done);
  },
  tick(f, dt, s){
    const k=f.sk;
    if(k.beam){ k.beam.t-=dt; if(k.beam.t<=0) k.beam=null; }
    k.t-=dt;
    if(k.t<=0){
      const tg=f.nearestEnemy();
      if(tg && Math.hypot(tg.x-f.x,tg.y-f.y) < tier('range',s.range)+tg.r && okCast(f)){
        if(f.player) f.castQueued=false;
        if(tg.dodgeT<=0 && !luckOrBlock(tg)) k.pend.push({u:tg, amt:rollDmg(tier('dmg',s.dmg)*s.mul*f.dmgMult, f), t:s.delay});
        k.beam={x:tg.x,y:tg.y,t:0.2}; k.t=s.cd;
      } else if(!f.player){ k.t=0.15; }
    }
  },
  draw(f, ctx, s){
    const cnt=new Map(); for(const p of f.sk.pend) cnt.set(p.u,(cnt.get(p.u)||0)+1);
    for(const [u,n] of cnt){ if(!u.alive()) continue;                    // 目标身上还没发作的暗劲层数
      for(let i=0;i<n;i++){ ctx.beginPath(); ctx.arc(u.x-(n-1)*4+i*8, u.y-u.r-20, 3, 0, 6.283);
        ctx.fillStyle='rgba(230,200,160,.95)'; ctx.fill(); } }
  }
});
registerHero({ id:'tengqingshan', pack:2, color:'#d9b48f', emblem:'fist', name:'滕青山', src:'九鼎记',
  size:'中', hp:'高', speed:'快', contact:'低',
  skill:{type:'hiddenForce', dmg:'高', mul:0.92, range:'中', cd:1.15, delay:1.2},
  desc:'暗劲：打中敌人时对方不会立刻掉血，劲力潜在体内，1.2秒后一次性发作。可以叠好几层一起炸。前1.2秒看着像没伤害，回血和回溯都救不了已经打进去的劲。',
  i18n:{name:'Teng Qingshan', src:'Nine Cauldrons',
    desc:'Hidden force: his hits do no damage on contact; the force sits inside the target and goes off all at once 1.2s later. Several layers can stack and burst together. For the first 1.2s it looks harmless, and no heal or rewind removes force that is already in.'} });
