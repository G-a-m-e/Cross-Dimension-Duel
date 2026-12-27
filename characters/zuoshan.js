// characters/zuoshan.js  坐山客《吞噬星空》宇宙第一炼宝大师：坐着炼宝，一件接一件扔出来
registerSkill('forgeTreasure', {
  ai:'kite', beamColor:'140,230,190', init:(s)=>s.cd*0.6, state:()=>({n:0, last:-1, lastT:0, drain:[]}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('三件至宝轮着来','Three treasures'), L('越炼越好','Better each round')],
  tick(f, dt, s){
    const k=f.sk; if(k.lastT>0) k.lastT-=dt; for(const d of k.drain) d.t-=dt; k.drain=k.drain.filter(d=>d.t>0); f.maxShield=Math.max(f.maxShield, s.guard);
    k.t-=dt; if(k.t>0) return; const tg=f.nearestEnemy(); if(!tg || !okCast(f)){ if(!f.player) k.t=0.15; return; }
    if(f.player) f.castQueued=false; k.t=s.cd; const i=k.n%3, up=1+Math.floor(k.n/3)*s.better; k.n++; k.last=i; k.lastT=1;
    if(i===0) meteors.push({x:tg.x+tg.vx*0.25, y:tg.y+tg.vy*0.25, warn:0.75, flash:0, range:s.towerR, dmg:tier('dmg',s.dmg)*s.tower*up*outMul(f), petrify:s.stun, team:f.team, tower:1});
    else if(i===1){ f.shield=Math.min(s.guard*up, f.shield+s.guard*up); f.maxShield=Math.max(f.maxShield, f.shield); }
    else { let got=0; for(const e of f.enemies()) if(Math.hypot(e.x-f.x,e.y-f.y)<s.cloudR+e.r){ const v=rollDmg(tier('dmg',s.dmg)*up*f.dmgMult, f); hurt(e, v); got+=v; k.drain.push({e,t:0.5}); } f.hp=Math.min(f.maxHp, f.hp+got*s.heal); }
  },
  draw(f, ctx, s){
    const k=f.sk, t=battleT; ctx.beginPath(); ctx.moveTo(f.x-f.r*1.7,f.y+f.r*1.25); ctx.lineTo(f.x-f.r*0.75,f.y+f.r*0.45); ctx.lineTo(f.x+f.r*0.75,f.y+f.r*0.45); ctx.lineTo(f.x+f.r*1.7,f.y+f.r*1.25); ctx.closePath(); ctx.fillStyle='rgba(70,96,92,.95)'; ctx.fill(); ctx.strokeStyle='rgba(150,205,185,.9)'; ctx.lineWidth=1.6; ctx.stroke();      // 坐着的那座山
    for(let i=0;i<3;i++){ const g=t*0.9+i*2.094, x=f.x+Math.cos(g)*(f.r+15), y=f.y+Math.sin(g)*(f.r+15)*0.75, on=k.n%3===i, z=on?1.35:0.9; ctx.save(); ctx.translate(x,y); ctx.scale(z,z); ctx.strokeStyle='rgba(15,25,30,.9)'; ctx.lineWidth=1; ctx.beginPath();
      if(i===0){ ctx.fillStyle='rgb(150,190,255)'; ctx.moveTo(-4,6); ctx.lineTo(-2,-6); ctx.lineTo(0,-9); ctx.lineTo(2,-6); ctx.lineTo(4,6); } else if(i===1){ ctx.fillStyle='rgb(150,205,160)'; ctx.moveTo(-7,5); ctx.lineTo(-1,-7); ctx.lineTo(2,-2); ctx.lineTo(4,-4); ctx.lineTo(7,5); } else { ctx.fillStyle='rgb(225,70,80)'; ctx.rect(-6,-1,12,6); ctx.moveTo(-7,-1); ctx.lineTo(0,-7); ctx.lineTo(7,-1); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    if(k.last===2 && k.lastT>0.4){ ctx.beginPath(); ctx.arc(f.x,f.y,s.cloudR*(1-(k.lastT-0.4)/0.6),0,6.283); ctx.strokeStyle=`rgba(225,60,75,${(k.lastT-0.4)/0.6})`; ctx.lineWidth=5; ctx.stroke(); }
    for(const d of k.drain){ const u=1-d.t/0.5; for(let i=0;i<4;i++){ const w=Math.min(1,u+i*0.08); ctx.beginPath(); ctx.arc(d.e.x+(f.x-d.e.x)*w,d.e.y+(f.y-d.e.y)*w,4-i*0.6,0,6.283); ctx.fillStyle=`rgba(225,60,75,${1-u*0.5})`; ctx.fill(); } }
  }
});
registerHero({ id:'zuoshan', pack:3, color:'#7fcfae', emblem:'mountain', name:'坐山客', src:'吞噬星空',
  size:'大', hp:'中', speed:'慢', contact:'低', kiteDist:140,
  skill:{type:'forgeTreasure', dmg:'中', cd:1.5, tower:2.2, towerR:58, stun:0.4, guard:55, cloudR:170, heal:0.7, better:0.2},
  desc:'炼宝：坐在山上不停炼宝，每1.5秒扔出一件，三件轮着来。星辰塔砸在敌人头上，附近的人受伤并眩晕0.4秒；坐山峰给自己加一层护盾；血云殿吸走周围敌人的血，七成变成自己的。每炼完一轮，三件都再强20%。',
  i18n:{name:'Mountain Sitter', src:'Swallowed Star',
    desc:'Forging: seated on his mountain, he throws out a treasure every 1.5s, three in turn. The Star Tower crashes down, hurting and stunning nearby enemies for 0.4s; the Seated Peak gives him a shield; the Blood Cloud Palace drains enemies around him and returns 70% of it as HP. After each full round all three grow 20% stronger.'} });
