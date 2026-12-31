// characters/hubayi.js  胡八一《鬼吹灯》点起蜡烛放开手干；灯一灭，马上收手往回撤
registerSkill('tombCandle', {
  ai:'chase', beamColor:'255,205,120', init:(s)=>s.cd*0.5, state:(s)=>({lit:s.lit, dark:0, hoof:null}),
  cd:(f,s)=>({t:f.sk.lit>0?f.sk.lit:0, total:s.lit}),
  badges:(s,L,T)=>[L('灯亮时更狠','Fierce by candlelight'), L('灯灭不摸金','Retreats in the dark')],
  tickAlways(f, dt, s){ const h=f.sk.hoof; if(!h) return; h.t+=dt; h.x+=Math.cos(h.a)*300*dt; h.y+=Math.sin(h.a)*300*dt; if(h.t>1.6 || outOfArena(h.x,h.y)){ f.sk.hoof=null; return; } for(const e of f.enemies()) if(Math.hypot(e.x-h.x,e.y-h.y)<e.r+9){ if(hitSingle(e, tier('dmg',s.dmg)*s.hoof*f.dmgMult, f) && !e.c.unstoppable) e.stunT=Math.max(e.stunT,s.stun); f.sk.hoof=null; break; } },
  tick(f, dt, s){
    const k=f.sk; if(k.lit>0){ k.lit-=dt; f.aiOverride=null; f.dmgMult=1+s.bold; if(k.lit<=0){ k.dark=s.dark; f.dodgeT=Math.max(f.dodgeT,s.slip); const e=f.nearestEnemy(); if(e) k.hoof={x:f.x,y:f.y,a:Math.atan2(e.y-f.y,e.x-f.x),t:0}; } }
    else { k.dark-=dt; f.aiOverride='kite'; f.dmgMult=1; f.boT=0.1; f.boS=1.35; f.boP=1; f.boK=1; if(k.dark<=0) k.lit=s.lit; }
    basicAttack(f, dt, s);
  },
  draw(f, ctx, s){
    const k=f.sk, x=f.x-f.r-9, h=k.lit>0?6+14*k.lit/s.lit:5, y=f.y+f.r*0.5; if(k.lit>0){ const G=ctx.createRadialGradient(x,y-h-5,2,x,y-h-5,70); G.addColorStop(0,'rgba(255,214,120,.42)'); G.addColorStop(1,'rgba(255,190,90,0)'); ctx.fillStyle=G; ctx.beginPath(); ctx.arc(x,y-h-5,70,0,6.283); ctx.fill(); }
    ctx.fillStyle='rgb(245,236,214)'; ctx.fillRect(x-3.5,y-h,7,h); ctx.strokeStyle='rgb(120,96,60)'; ctx.lineWidth=1.1; ctx.strokeRect(x-3.5,y-h,7,h); ctx.fillStyle='rgb(150,110,60)'; ctx.fillRect(x-7,y,14,3);
    if(k.lit>0){ const w=Math.sin(battleT*12)*2*(k.lit<1.2?2:1); ctx.beginPath(); ctx.moveTo(x-3.6,y-h-1); ctx.quadraticCurveTo(x-3.6,y-h-8,x+w,y-h-14); ctx.quadraticCurveTo(x+4.4,y-h-7,x+3.6,y-h-1); ctx.closePath(); ctx.fillStyle=k.lit<1.2?'rgb(120,230,170)':'rgb(255,196,80)'; ctx.fill(); }
    else for(let i=0;i<3;i++){ const u=(battleT*0.8+i/3)%1; ctx.beginPath(); ctx.arc(x+Math.sin(u*7+i)*4,y-h-4-u*24,2+u*3,0,6.283); ctx.fillStyle=`rgba(170,175,190,${0.6*(1-u)})`; ctx.fill(); }
  },
  drawOver(f, ctx, s){ const h=f.sk.hoof; if(!h) return; ctx.save(); ctx.translate(h.x,h.y); ctx.rotate(h.t*15); ctx.beginPath(); ctx.moveTo(-5,-9); ctx.lineTo(4,-9); ctx.lineTo(6,4); ctx.lineTo(9,9); ctx.lineTo(-8,9); ctx.lineTo(-6,2); ctx.closePath(); ctx.fillStyle='rgb(44,40,42)'; ctx.fill(); ctx.strokeStyle='rgb(190,180,170)'; ctx.lineWidth=1.4; ctx.stroke(); ctx.restore(); }
});
registerHero({ id:'hubayi', pack:4, color:'#b79a63', emblem:'compass', name:'胡八一', src:'鬼吹灯',
  size:'中', hp:'中', speed:'中', contact:'低', kiteDist:180,
  skill:{type:'tombCandle', dmg:'中', range:'中', cd:0.88, lit:4.5, dark:2, bold:0.4, slip:0.8, hoof:1.2, stun:0.9},
  desc:'灯灭不摸金：先在角落点一支蜡烛，灯亮着的4.5秒里他放开手打，伤害多四成。灯一灭就收手：随手扔出一只黑驴蹄子，砸中的人晕0.9秒，自己趁机往后撤，刚撤的0.8秒单体攻击打不中他。2秒后再把灯点上。',
  i18n:{name:'Hu Bayi', src:'Ghost Blows Out the Light',
    desc:'Candle rule: he lights a candle, and for the 4.5s it burns he fights freely with 40% more damage. When it goes out he stops at once: he throws a black donkey hoof that stuns whoever it hits for 0.9s and backs away, untouchable by single-target attacks for the first 0.8s. After 2s he lights it again.'} });
