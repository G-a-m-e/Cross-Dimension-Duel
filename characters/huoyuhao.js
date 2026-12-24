// characters/huoyuhao.js  霍雨浩《斗罗大陆2》精神冲击：打乱对面的脑子，让它走不成直线
registerSkill('spiritShock', {
  ai:'kite', beamColor:'150,210,255', init:(s)=>s.cd*0.5, state:(s)=>({shock:s.shockCD*0.5}),
  cd:(f,s)=>({t:f.sk.shock, total:s.shockCD}),
  badges:(s,L,T)=>[L('混乱'+s.conf+'秒','Confuse '+s.conf+'s'), `${L('伤害','Dmg')} ${T(s.dmg)}`],
  tick(f, dt, s){
    const k=f.sk; k.shock-=dt;
    if(k.shock<=0){ const tg=f.nearestEnemy();
      if(tg && okCast(f)){ if(f.player) f.castQueued=false; k.shock=s.shockCD;
        if(hitSingle(tg, tier('dmg',s.dmg)*s.shockMul*f.dmgMult, f) && !tg.c.unstoppable){ tg.confT=s.conf; tg.confA=Math.random()*6.283; }
        k.wave={x:tg.x,y:tg.y,t:0.3};
      } else if(!f.player) k.shock=0.15; }
    if(k.wave){ k.wave.t-=dt; if(k.wave.t<=0) k.wave=null; }
    basicAttack(f, dt, s);
  },
  drawOver(f, ctx, s){
    const k=f.sk; if(k.wave){ ctx.beginPath(); ctx.arc(k.wave.x,k.wave.y,10+(0.3-k.wave.t)*90,0,6.283); ctx.strokeStyle=`rgba(150,210,255,${k.wave.t/0.3})`; ctx.lineWidth=3; ctx.stroke(); }
    ctx.font='bold 12px sans-serif'; ctx.textAlign='center'; ctx.fillStyle='rgba(170,220,255,.95)';
    for(const e of fighters) if(e.alive() && e.team!==f.team && e.confT>0) ctx.fillText('?', e.x, e.y-e.r-20);
  }
});
registerHero({ id:'huoyuhao', pack:3, color:'#8fd0f5', emblem:'mindeye', name:'霍雨浩', src:'斗罗大陆2绝世唐门',
  size:'中', hp:'中', speed:'中', contact:'低', kiteDist:160,
  skill:{type:'spiritShock', dmg:'中', range:'大', cd:1.15, shockCD:4, shockMul:1.3, conf:1.5},
  desc:'精神冲击：每4秒对最近的敌人来一次，不看距离。被打中的人混乱1.5秒，头上冒问号，方向自己说了不算，到处乱走，但技能照放。专门打断追着他跑的近战和要保持距离的远程。',
  i18n:{name:'Huo Yuhao', src:'Soul Land 2: The Unrivaled Tang Sect',
    desc:'Spirit shock: every 4s he blasts the nearest enemy at any distance. The target is confused for 1.5s, a question mark over its head, wandering at random though still able to cast. Built to break a brawler\'s chase and a ranged hero\'s spacing.'} });
