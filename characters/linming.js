// characters/linming.js —— 林铭《武极天下》枪贯：把人捅飞，撞墙追加伤害并眩晕
registerSkill('spearThrust', {
  ai:'chase', beamColor:'210,235,255',
  init:(s)=>s.cd*0.6,
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('击飞','Knockback'), L('撞墙眩晕','Wall slam stuns')],
  tick(f, dt, s){
    const k=f.sk; k.t-=dt;
    if(k.beam){ k.beam.t-=dt; if(k.beam.t<=0) k.beam=null; }
    if(k.slamT>0) k.slamT-=dt;
    if(k.t<=0){
      const tg=f.nearestEnemy();
      if(tg && Math.hypot(tg.x-f.x,tg.y-f.y) < tier('range',s.range)+tg.r && okCast(f)){
        if(f.player) f.castQueued=false;
        if(hitSingle(tg, tier('dmg',s.dmg)*f.dmgMult, f)){
          // 一小步一小步往后推，途中撞到边界或障碍就算"撞墙"
          const a=Math.atan2(tg.y-f.y,tg.x-f.x); let slam=false;
          for(let i=0;i<Math.ceil(s.knock/10) && !slam;i++){
            tg.x+=Math.cos(a)*10; tg.y+=Math.sin(a)*10;
            if(confine(tg)) slam=true;
            else if(obstacleAt(tg.x,tg.y,tg.r)){ resolveObstacles(tg); slam=true; }
          }
          if(slam){ hurt(tg, rollDmg(tier('dmg',s.slamDmg)*f.dmgMult, f)); tg.stunT=Math.max(tg.stunT, s.stun); k.slamT=0.35; k.slamAt={x:tg.x,y:tg.y}; }
        }
        k.beam={x:tg.x,y:tg.y,t:0.22}; k.t=s.cd;
      } else if(!f.player){ k.t=0.15; }
    }
  },
  draw(f, ctx, s){
    if(f.sk.slamT>0 && f.sk.slamAt){ const p=1-f.sk.slamT/0.35;
      ctx.beginPath(); ctx.arc(f.sk.slamAt.x,f.sk.slamAt.y,14+p*26,0,6.283);
      ctx.strokeStyle=`rgba(255,255,255,${1-p})`; ctx.lineWidth=3; ctx.stroke(); }
  }
});
registerHero({ id:'linming', pack:2, color:'#a8dadc', emblem:'spear', name:'林铭', src:'武极天下',
  size:'中', hp:'中', speed:'中', contact:'中',
  skill:{type:'spearThrust', dmg:'高', range:'中', cd:1.75, knock:140, slamDmg:'低', stun:0.6},
  desc:'枪贯：一枪把敌人捅飞一大截。如果对方被顶到墙上或障碍物上，追加一次伤害并眩晕0.6秒。在窄图和柱子多的图里特别凶，空旷的地方就只是普通一枪。',
  i18n:{name:'Lin Ming', src:'Martial World',
    desc:'Piercing thrust: one thrust sends the enemy flying. If it is driven into a wall or an obstacle it takes a second hit and is stunned for 0.6s. Brutal on narrow maps and maps full of pillars; in the open it is just an ordinary thrust.'} });
