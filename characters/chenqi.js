// characters/chenqi.js  陈琦《我有一枚命运魔骰》青铜二十面骰：一辈子只能掷三次，点数多大，愿望就实现多大
registerSkill('fateDice', {
  ai:'chase', beamColor:'205,160,90', init:(s)=>s.cd*0.6, state:(s)=>({rolls:[], show:0, wait:s.first, face:20}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('命运魔骰只掷三次','Three rolls only'), L('点数决定愿望','Roll sizes the wish')],
  roll(f){ const k=f.sk, n=1+Math.floor(Math.random()*20); k.rolls.push(n); k.show=1.5; k.face=n; return n; },
  canRevive(f, s){ return f.sk.rolls.length<3; },
  onRevive(f, s){ while(f.sk.rolls.length<2) f.c.def.roll(f); const n=f.c.def.roll(f); f.hp=f.maxHp*(s.live0+n*s.live); },           // 倒下的那一刻掷最后一次：活下来
  tick(f, dt, s){
    const k=f.sk; if(k.show>0) k.show-=dt;
    if(k.rolls.length===0){ k.wait-=dt; if(k.wait<=0){ const n=this.roll(f); k.power=n*s.power; } }
    else if(k.rolls.length===1 && f.hp<=f.maxHp*0.5){ const n=this.roll(f); f.hp=Math.min(f.maxHp, f.hp+f.maxHp*n*s.heal); }
    f.dmgMult=1+(k.power||0); basicAttack(f, dt, s);
  },
  draw(f, ctx, s){
    const k=f.sk; for(let i=0;i<3;i++){ const x=f.x-13+i*13, y=f.y-f.r-17, v=k.rolls[i]; ctx.beginPath(); for(let j=0;j<6;j++){ const g=j*1.0472-1.571; ctx[j?'lineTo':'moveTo'](x+Math.cos(g)*6,y+Math.sin(g)*6); } ctx.closePath(); ctx.fillStyle=v?'rgba(70,56,40,.9)':'rgba(205,160,90,.98)'; ctx.fill(); ctx.strokeStyle='rgba(240,205,140,.95)'; ctx.lineWidth=1.1; ctx.stroke(); if(v){ ctx.font='bold 8px sans-serif'; ctx.textAlign='center'; ctx.fillStyle='rgba(255,230,180,1)'; ctx.fillText(v,x,y+3); } }
  },
  drawOver(f, ctx, s){
    const k=f.sk; if(k.show<=0) return; const p=1.5-k.show, sp=Math.max(0,0.5-p)*14, a=Math.min(1,k.show/0.4), y=f.y-f.r-46-Math.abs(Math.sin(p*7))*18*Math.max(0,1-p*1.6), R=17, n=p<0.5?1+Math.floor((battleT*31)%20):k.face; ctx.save(); ctx.globalAlpha=a; ctx.translate(f.x,y); ctx.rotate(sp);
    ctx.beginPath(); for(let j=0;j<6;j++){ const g=j*1.0472-1.571; ctx[j?'lineTo':'moveTo'](Math.cos(g)*R,Math.sin(g)*R); } ctx.closePath(); ctx.fillStyle='rgb(150,106,52)'; ctx.fill(); ctx.strokeStyle='rgb(245,214,150)'; ctx.lineWidth=1.8; ctx.stroke(); ctx.lineWidth=1; ctx.beginPath(); for(let j=0;j<3;j++){ const g=j*2.0944-1.571; ctx[j?'lineTo':'moveTo'](Math.cos(g)*R*0.62,Math.sin(g)*R*0.62); } ctx.closePath(); ctx.fillStyle='rgb(186,138,74)'; ctx.fill(); ctx.stroke(); for(let j=0;j<3;j++){ const g=j*2.0944-1.571; for(const d of [-1.0472,0,1.0472]){ ctx.beginPath(); ctx.moveTo(Math.cos(g)*R*0.62,Math.sin(g)*R*0.62); ctx.lineTo(Math.cos(g+d)*R,Math.sin(g+d)*R); ctx.stroke(); } }
    ctx.font='bold 12px sans-serif'; ctx.textAlign='center'; ctx.fillStyle=n>=17?'#fff2b0':'#fff'; ctx.lineWidth=2.6; ctx.strokeStyle='rgba(40,24,8,.9)'; ctx.strokeText(n,0,4.5); ctx.fillText(n,0,4.5); ctx.restore();
  }
});
registerHero({ id:'chenqi', pack:4, color:'#c99b58', emblem:'d20', name:'陈琦', src:'我有一枚命运魔骰',
  size:'中', hpRaw:105, speed:'中', contact:'中', revive:{hpFrac:0.05, times:1},
  skill:{type:'fateDice', dmg:'中', range:'中', cd:1.05, first:1.2, power:0.04, heal:0.03, live0:0.05, live:0.035},
  desc:'命运魔骰：一枚青铜二十面骰，每局只能掷三次，点数越大，愿望实现得越多。开打后第一次许愿变强，每一点让伤害多4%；血量掉到一半时第二次许愿治伤，每一点回3%的血；被打倒的那一刻第三次许愿活下来，每一点多留3.5%的血。',
  i18n:{name:'Chen Qi', src:'I Have a Die of Fate',
    desc:'Die of Fate: a bronze twenty-sided die he may roll only three times a fight, and the higher the roll, the more of his wish comes true. Early on he wishes for strength, 4% more damage per point; at half HP he wishes to heal, 3% per point; and the moment he falls he wishes to live, keeping 3.5% HP per point.'} });
