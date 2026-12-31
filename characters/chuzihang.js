// characters/chuzihang.js  楚子航《龙族》暴血：一度、二度、三度，越来越强，也越来越伤自己；三度时君焰炸开
registerSkill('bloodBurst', {
  ai:'chase', beamColor:'255,150,60', init:(s)=>s.cd*0.5, state:(s)=>({deg:0, w:s.up, fire:0, boom:0, up:0}),
  cd:(f,s)=>({t:Math.max(0,f.sk.w), total:s.up}),
  badges:(s,L,T)=>[L('三度暴血','Three degrees of Bloodrage'), L('君焰','Royal Flame')],
  tick(f, dt, s){
    const k=f.sk; if(k.boom>0) k.boom-=dt; if(k.up>0) k.up-=dt; k.w-=dt; if(k.w<=0){ if(k.deg>=3){ k.deg=0; k.w=s.up*1.2; } else { k.deg++; k.up=0.5; k.w=k.deg>=3?s.peak:s.up; k.fire=0.5; } }
    f.dmgMult=1+k.deg*s.power; if(k.deg>0){ f.boT=0.1; f.boS=1+k.deg*s.haste; f.boP=1; f.boK=1; const c=f.maxHp*s.cost*k.deg*dt; if(f.hp>c+f.maxHp*0.08) f.hp-=c; }
    if(k.deg>=3){ k.fire-=dt; if(k.fire<=0){ const e=f.nearestEnemy(); if(e && Math.hypot(e.x-f.x,e.y-f.y)<s.flameR+e.r){ k.fire=s.flameCD; k.boom=0.45; for(const u of f.enemies()) if(Math.hypot(u.x-f.x,u.y-f.y)<s.flameR+u.r) hurt(u, rollDmg(tier('dmg',s.dmg)*s.flame*f.dmgMult, f)); } } }
    basicAttack(f, dt, s, {cd:s.cd*(1-k.deg*0.08)});
  },
  draw(f, ctx, s){
    const k=f.sk; for(let i=0;i<k.deg*4;i++){ const g=i*6.283/(k.deg*4)+0.3; ctx.save(); ctx.translate(f.x+Math.cos(g)*f.r,f.y+Math.sin(g)*f.r); ctx.rotate(g); ctx.beginPath(); ctx.moveTo(8+k.deg,0); ctx.lineTo(-1,-3.6); ctx.lineTo(-1,3.6); ctx.closePath(); ctx.fillStyle='rgb(70,74,88)'; ctx.fill(); ctx.strokeStyle='rgb(200,170,110)'; ctx.lineWidth=1; ctx.stroke(); ctx.restore(); }
    if(k.up>0){ ctx.font='bold 12px sans-serif'; ctx.textAlign='center'; ctx.lineWidth=3; ctx.strokeStyle='rgba(30,8,4,.85)'; const t=L(['','一度暴血','二度暴血','三度暴血'][k.deg],'Bloodrage '+k.deg); ctx.strokeText(t,f.x,f.y-f.r-16); ctx.fillStyle='rgb(255,190,80)'; ctx.fillText(t,f.x,f.y-f.r-16); }
  },
  drawOver(f, ctx, s){ const k=f.sk; if(k.boom<=0) return; const p=k.boom/0.45, u=1-p, R=s.flameR*(0.4+0.6*Math.sqrt(u)); ctx.beginPath(); ctx.arc(f.x,f.y,R,0,6.283); ctx.fillStyle=`rgba(255,120,30,${0.35*p})`; ctx.fill(); for(let i=0;i<18;i++){ const g=i*0.349+0.2, h=22+10*Math.sin(i*3.1); ctx.save(); ctx.translate(f.x+Math.cos(g)*(R-14),f.y+Math.sin(g)*(R-14)); ctx.rotate(g); ctx.beginPath(); ctx.moveTo(-6,-7); ctx.quadraticCurveTo(h*0.5,-6,h,0); ctx.quadraticCurveTo(h*0.5,6,-6,7); ctx.closePath(); ctx.fillStyle=i%2?`rgba(255,214,90,${p})`:`rgba(250,96,30,${p})`; ctx.fill(); ctx.restore(); } }
});
registerHero({ id:'chuzihang', pack:4, color:'#d98a3d', emblem:'goldeneye', name:'楚子航', src:'龙族',
  size:'中', hp:'中', speed:'中', contact:'低',
  skill:{type:'bloodBurst', dmg:'中', range:'中', cd:0.72, up:2.4, peak:5, power:0.18, haste:0.09, cost:0.006, flame:1.2, flameR:88, flameCD:1.3},
  desc:'暴血：每2.4秒升一度，一共三度。每一度多18%的伤害，跑得和砍得都更快，但自己也一直掉血。到了三度，言灵君焰会一次次在身边炸开，撑5秒之后退回原样，歇一会儿再来。他自己掉的血不会让他倒下。',
  i18n:{name:'Chu Zihang', src:'Dragon Raja',
    desc:'Bloodrage: he rises one degree every 2.4s, three in all. Each adds 18% damage and makes him faster, but costs him HP all the while. At the third degree his Yanling, Royal Flame, keeps exploding around him for 5s; then he falls back to normal and starts over. The cost alone never kills him.'} });
