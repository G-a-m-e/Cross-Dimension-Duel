// characters/xueying.js —— 东伯雪鹰《雪鹰领主》心之领域：进了领域的敌人被压低移速和伤害
registerSkill('heartDomain', {
  ai:'chase', beamColor:'190,225,255',
  init:(s)=>s.cd,
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('领域压制','Domain suppression'), `${L('范围','Range')} ${T(s.domain)}`],
  tick(f, dt, s){
    const R=tier('range',s.domain);
    for(const e of f.enemies()){
      if(Math.hypot(e.x-f.x,e.y-f.y) < R+e.r){
        e.weak=Math.max(e.weak, s.weak);                                   // 伤害压低
        if(e.slowT<=0.15){ e.slowT=0.15; e.slowMul=s.slow; }               // 移速压低（不覆盖更强的减速）
      }
    }
    f.sk.t-=dt;
    if(f.sk.beam){ f.sk.beam.t-=dt; if(f.sk.beam.t<=0) f.sk.beam=null; }
    if(f.sk.t<=0){
      const tg=f.nearestEnemy();
      if(tg && Math.hypot(tg.x-f.x,tg.y-f.y) < tier('range',s.range)+tg.r && okCast(f)){
        if(f.player) f.castQueued=false;
        hitSingle(tg, tier('dmg',s.dmg)*f.dmgMult, f);
        f.sk.beam={x:tg.x,y:tg.y,t:0.2}; f.sk.t=s.cd;
      } else if(!f.player){ f.sk.t=0.15; }
    }
  },
  draw(f, ctx, s){
    const R=tier('range',s.domain);
    ctx.beginPath(); ctx.arc(f.x,f.y,R,0,6.283);
    ctx.fillStyle='rgba(170,215,255,.06)'; ctx.fill();
    ctx.setLineDash([3,9]); ctx.strokeStyle='rgba(190,225,255,.55)'; ctx.lineWidth=2; ctx.stroke(); ctx.setLineDash([]);
  }
});
registerHero({ id:'xueying', pack:2, color:'#cfe8ff', emblem:'snow', name:'东伯雪鹰', src:'雪鹰领主',
  size:'中', hp:'高', speed:'中', contact:'中',
  skill:{type:'heartDomain', dmg:'中', range:'中', cd:1.3, domain:'大', weak:0.15, slow:0.8},
  desc:'心之领域：身边一圈领域，走进来的敌人移速被压到80%，打出的伤害少15%。他贴上去用长枪近战，敌人在他身边又慢又软。',
  i18n:{name:'Dongbo Xueying', short:'Xueying', src:'Lord Xue Ying',
    desc:'Heart domain: a field around him; enemies inside move at 80% speed and deal 15% less damage. He closes in and fights with his spear, and anything near him is slow and soft.'} });
