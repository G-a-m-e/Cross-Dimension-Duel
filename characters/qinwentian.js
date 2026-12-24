// characters/qinwentian.js —— 秦问天《太古神王》星魂护体：三颗星魂，每颗挡一次单体攻击
registerSkill('astralGuard', {
  ai:'chase', beamColor:'200,220,255',
  init:(s)=>s.cd,
  state:(s)=>({re:s.recharge, ang:0, on:false}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('星魂×'+s.max,'Astral souls ×'+s.max), L('每颗挡一次','Each blocks one hit')],
  tick(f, dt, s){
    const k=f.sk;
    if(!k.on){ k.on=true; f.blocks=s.max; }
    k.ang+=dt*1.8;
    if(f.blocks<s.max){ k.re-=dt; if(k.re<=0){ f.blocks++; k.re=s.recharge; } }
    if(k.beam){ k.beam.t-=dt; if(k.beam.t<=0) k.beam=null; }
    k.t-=dt;
    if(k.t<=0){
      const tg=f.nearestEnemy();
      if(tg && Math.hypot(tg.x-f.x,tg.y-f.y) < tier('range',s.range)+tg.r && okCast(f)){
        if(f.player) f.castQueued=false;
        hitSingle(tg, tier('dmg',s.dmg)*f.dmgMult, f);
        k.beam={x:tg.x,y:tg.y,t:0.2}; k.t=s.cd;
      } else if(!f.player){ k.t=0.15; }
    }
  },
  draw(f, ctx, s){
    for(let i=0;i<f.blocks;i++){ const a=f.sk.ang+i*(6.283/s.max), x=f.x+Math.cos(a)*(f.r+11), y=f.y+Math.sin(a)*(f.r+11);
      ctx.beginPath(); ctx.arc(x,y,4.5,0,6.283); ctx.fillStyle='rgba(215,230,255,.95)'; ctx.fill();
      ctx.strokeStyle='rgba(120,160,255,.9)'; ctx.lineWidth=1.5; ctx.stroke(); }
  }
});
registerHero({ id:'qinwentian', pack:2, color:'#a5b4fc', emblem:'stars3', name:'秦问天', src:'太古神王',
  size:'中', hp:'中', speed:'中', contact:'中',
  skill:{type:'astralGuard', dmg:'中', range:'中', cd:1.3, max:3, recharge:3.2},
  desc:'星魂护体：三颗星魂绕着他转，每颗能完全挡掉一次单体攻击，不管那一下有多重，之后每3.2秒回充一颗。专克一刀流和蓄力秒杀；范围伤害和持续伤害挡不住。',
  i18n:{name:'Qin Wentian', src:'Ancient Godly Monarch',
    desc:'Astral guard: three astral souls orbit him, and each one fully blocks a single-target hit no matter how big, recharging one every 3.2s. A hard counter to one-big-hit heroes and charged one-shots; area and damage-over-time effects go straight through.'} });
