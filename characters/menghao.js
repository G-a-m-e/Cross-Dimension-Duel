// characters/menghao.js —— 孟浩《我欲封天》封印：命中后目标短时间放不出技能
registerSkill('seal', {
  ai:'kite', beamColor:'255,215,120',
  init:(s)=>s.cd*0.5,
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('封印'+s.dur+'秒','Seal '+s.dur+'s'), `${L('伤害','Dmg')} ${T(s.dmg)}`],
  tick(f, dt, s){
    f.sk.t-=dt;
    if(f.sk.beam){ f.sk.beam.t-=dt; if(f.sk.beam.t<=0) f.sk.beam=null; }
    if(f.sk.t<=0){
      const tg=f.nearestEnemy();
      if(tg && Math.hypot(tg.x-f.x,tg.y-f.y) < tier('range',s.range)+tg.r && okCast(f)){
        if(f.player) f.castQueued=false;
        // 单体技能：被闪避就封不上
        if(hitSingle(tg, tier('dmg',s.dmg)*f.dmgMult, f)) tg.silT=Math.max(tg.silT||0, s.dur);
        f.sk.beam={x:tg.x,y:tg.y,t:0.22}; f.sk.t=s.cd;
      } else if(!f.player){ f.sk.t=0.15; }
    }
  }
});
registerHero({ id:'menghao', color:'#f28482', emblem:'seal', name:'孟浩', src:'我欲封天',
  size:'中', hp:'中', speed:'中', contact:'中', kiteDist:100,
  skill:{type:'seal', dmg:'高', range:'大', cd:2.2, dur:1.0},
  desc:'封印：命中最近的敌人并封住它1秒——期间它放不出任何技能，只能移动和撞击。专克靠技能吃饭的角色，对纯撞击型几乎没用。',
  i18n:{name:'Meng Hao', src:'I Shall Seal the Heavens',
    desc:'Seal: strikes the nearest enemy and seals it for 1s — it cannot use its skill at all, only move and ram. Shuts down skill-reliant heroes; nearly useless against pure rammers.'} });
