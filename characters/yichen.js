// characters/yichen.js  易辰《终末的绅士》病化：打中的人染病，病会在敌人之间传染，他从病人身上回血
registerSkill('plague', {
  ai:'chase', beamColor:'190,225,120', init:(s)=>s.cd*0.5, state:()=>({sick:new Map()}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('染病'+s.dur+'秒','Infects '+s.dur+'s'), L('会传染','Spreads')],
  // 已经染上的病放在 tickAlways：他被封印或石化时病照样发作、照样传染。他一倒下病就好了
  tickAlways(f, dt, s){
    const k=f.sk; if(!f.alive()){ k.sick.clear(); return; }
    for(const [e,t] of k.sick){
      if(!e.alive() || t<=0){ k.sick.delete(e); continue; }
      k.sick.set(e, t-dt); const d=s.dot*f.dmgMult*dt; hurt(e, d); f.hp=Math.min(f.maxHp, f.hp+d*s.leech);
      for(const o of fighters) if(o!==e && o.alive() && o.team===e.team && !k.sick.has(o) && Math.hypot(o.x-e.x,o.y-e.y) < o.r+e.r+s.spread) k.sick.set(o, s.dur);
    }
  },
  tick(f, dt, s){ const tg=basicAttack(f, dt, s); if(tg) f.sk.sick.set(tg, s.dur); },
  drawOver(f, ctx, s){ for(const [e,t] of f.sk.sick){ if(!e.alive()) continue; ctx.beginPath(); ctx.arc(e.x,e.y,e.r+5,0,6.283); ctx.setLineDash([3,4]); ctx.strokeStyle='rgba(190,225,120,.85)'; ctx.lineWidth=2; ctx.stroke(); ctx.setLineDash([]); } }
});
registerHero({ id:'yichen', pack:3, color:'#c9d98a', emblem:'tophat', name:'易辰', src:'终末的绅士',
  size:'中', hp:'中', speed:'中', contact:'中',
  skill:{type:'plague', dmg:'中', range:'中', cd:1.1, dur:5, dot:9, leech:0.5, spread:14},
  desc:'病化：被他打中的人染病5秒，持续掉血，掉的血有一半回到他身上。病人碰到自己的队友会把病传过去。单挑时是个带吸血的近战，对面人越多、挤得越近，病传得越开。',
  i18n:{name:'Yi Chen', src:'The Gentleman of the End',
    desc:'Pathogen: anyone he hits is infected for 5s, losing HP over time, and half of that returns to him. A sick enemy passes the disease to allies it touches. In a duel he is a brawler with lifesteal; the more enemies there are and the tighter they bunch, the further it spreads.'} });
