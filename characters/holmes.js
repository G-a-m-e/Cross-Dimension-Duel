// characters/holmes.js  福尔摩斯《福尔摩斯探案集》一条一条收集线索，凑齐三条就看穿对手
registerSkill('deduction', {
  ai:'cautious', beamColor:'235,205,150', init:(s)=>s.cd*0.5, state:(s)=>({clue:0, w:s.look, know:0, pop:0, who:null}),
  cd:(f,s)=>({t:f.sk.know>0?0:Math.max(0,f.sk.w), total:s.look}),
  badges:(s,L,T)=>[L('三条线索','Three clues'), L('看穿之后招招要害','Then every hit is vital')],
  tick(f, dt, s){
    const k=f.sk, e=f.nearestEnemy(); if(k.pop>0) k.pop-=dt; if(f.sk.cc0===undefined) k.cc0=f.critChance;
    if(k.know>0){ k.know-=dt; f.critChance=1; f.dodgeP=s.read; if(k.know<=0){ k.clue=0; f.critChance=k.cc0; f.dodgeP=0; } }
    else if(e && Math.hypot(e.x-f.x,e.y-f.y)<s.see){ k.w-=dt; if(k.w<=0){ k.w=s.look; k.clue++; k.pop=0.7; k.who=e; if(k.clue>=3){ k.know=s.last; k.pop=1; } } }
    basicAttack(f, dt, s, {cd:k.know>0?s.cd*0.85:s.cd});
  },
  draw(f, ctx, s){
    const k=f.sk, ic=[(x,y)=>{ ctx.beginPath(); ctx.ellipse(x,y-1,2.6,3.8,0.2,0,6.283); ctx.ellipse(x-0.6,y+4.6,1.8,1.6,0,0,6.283); ctx.fill(); },(x,y)=>{ for(let i=0;i<3;i++){ ctx.beginPath(); ctx.arc(x,y+2,1.6+i*1.7,3.3,6.1); ctx.stroke(); } },(x,y)=>{ ctx.fillRect(x-3.4,y-4,6.8,8.4); }]; for(let i=0;i<3;i++){ const x=f.x+(i-1)*15, y=f.y-f.r-15, on=i<k.clue; ctx.beginPath(); ctx.arc(x,y,6.8,0,6.283); ctx.fillStyle=on?'rgb(244,228,190)':'rgba(110,110,125,.4)'; ctx.fill(); ctx.strokeStyle=on?'rgb(120,86,40)':'rgba(130,130,145,.5)'; ctx.lineWidth=1.3; ctx.stroke(); if(on){ ctx.fillStyle=ctx.strokeStyle='rgb(92,60,26)'; ctx.lineWidth=1; ic[i](x,y); } }
  },
  drawOver(f, ctx, s){
    const k=f.sk; if(!(k.know>0)) return; const e=f.nearestEnemy(); if(e){ const g=battleT*1.4, x=e.x+Math.cos(g)*5, y=e.y+Math.sin(g)*5, r=e.r+7; ctx.beginPath(); ctx.arc(x,y,r,0,6.283); ctx.fillStyle='rgba(210,235,255,.16)'; ctx.fill(); ctx.strokeStyle='rgb(150,108,50)'; ctx.lineWidth=5; ctx.stroke(); ctx.strokeStyle='rgb(238,204,130)'; ctx.lineWidth=2.4; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x+r*0.72,y+r*0.72); ctx.lineTo(x+r*0.72+16,y+r*0.72+16); ctx.strokeStyle='rgb(80,48,26)'; ctx.lineWidth=6; ctx.lineCap='round'; ctx.stroke(); ctx.lineCap='butt'; }
    if(k.pop>0){ const t=L('原来如此','Elementary'); ctx.font='bold 12px sans-serif'; ctx.textAlign='center'; ctx.globalAlpha=Math.min(1,k.pop/0.3); ctx.lineWidth=3; ctx.strokeStyle='rgba(30,20,8,.85)'; ctx.strokeText(t,f.x,f.y-f.r-28); ctx.fillStyle='rgb(255,232,178)'; ctx.fillText(t,f.x,f.y-f.r-28); ctx.globalAlpha=1; }
  }
});
registerHero({ id:'holmes', pack:4, color:'#a88452', emblem:'magnifier', name:'福尔摩斯', src:'福尔摩斯探案集',
  size:'中', hp:'中', speed:'中', contact:'低', kiteDist:130,
  skill:{type:'deduction', dmg:'中', range:'中', cd:1, look:1.15, see:300, last:3.6, read:0.4},
  desc:'演绎法：只要看得见敌人，每1.15秒发现一条线索。三条线索凑齐，他就看穿了对手：接下来3.6秒每一下都打在要害上（必定暴击），单体攻击有四成会被他提前躲开。时间一过，要重新找线索。',
  i18n:{name:'Sherlock Holmes', py:'Fu Er Mo Si', short:'Holmes', src:'The Adventures of Sherlock Holmes',
    desc:'Deduction: while an enemy is in view he finds a clue every 1.15s. With three clues he sees right through it: for 3.6s every hit is a critical and he dodges 40% of single-target attacks before they come. Then he has to look for clues again.'} });
