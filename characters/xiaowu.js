// characters/xiaowu.js  小舞《斗罗大陆》瞬移到身边，八段摔连着摔八下
registerSkill('eightThrows', {
  ai:'dive', beamColor:'255,150,185', init:(s)=>s.cd*0.5, state:(s)=>({w:s.first, grab:null, from:null}),
  cd:(f,s)=>({t:f.sk.grab?0:Math.max(0,f.sk.w), total:s.grabCD}),
  badges:(s,L,T)=>[L('瞬移近身','Blinks in'), L('八段摔','Eight-Stage Throw')],
  tick(f, dt, s){
    const k=f.sk, g=k.grab; if(k.from && (k.from.t-=dt)<=0) k.from=null;
    if(g){ const e=g.e; if(!e.alive()){ k.grab=null; return; } g.t-=dt; g.u+=dt; const u=Math.min(1,g.u/s.beat), h=Math.sin(u*3.1416), a=g.a+(g.n%2?1:-1)*(1-u*2)*1.2, R=f.r+e.r+2+h*16; if(!e.c.unstoppable){ clampPos(f.x+Math.cos(a)*R,f.y+Math.sin(a)*R-h*14,e.r); e.x=CLAMP[0]; e.y=CLAMP[1]; e.kb=null; e.stunT=Math.max(e.stunT,0.1); } g.h=h;
      if(g.t<=0){ g.n++; g.u=0; g.t=s.beat; hurt(e, rollDmg(tier('dmg',s.dmg)*s.each*f.dmgMult*(g.n>=8?2:1), f)); g.hit=0.12; g.hx=e.x; g.hy=e.y; if(g.n>=8){ k.grab=null; if(!e.c.unstoppable){ e.stunT=Math.min(e.stunT,0.1); knockback(e, a, 90, 0.22); } } } if(g.hit>0) g.hit-=dt; return; }
    k.w-=dt; const e=f.nearestEnemy(); if(k.w<=0 && e && Math.hypot(e.x-f.x,e.y-f.y)<s.blink+e.r && okCast(f)){ if(f.player) f.castQueued=false; const a=Math.atan2(f.y-e.y,f.x-e.x); k.from={x:f.x,y:f.y,t:0.3}; clampPos(e.x+Math.cos(a)*(e.r+f.r+2),e.y+Math.sin(a)*(e.r+f.r+2),f.r); f.x=CLAMP[0]; f.y=CLAMP[1]; k.w=s.grabCD; if(e.dodgeT>0) return; k.grab={e,a:a+3.1416,n:0,t:s.beat,u:0,h:0,hit:0}; return; }
    basicAttack(f, dt, s);
  },
  draw(f, ctx, s){ for(const q of [-1,1]){ ctx.save(); ctx.translate(f.x+q*f.r*0.42,f.y-f.r*0.8); ctx.rotate(q*(0.22+0.1*Math.sin(battleT*5))); ctx.beginPath(); ctx.ellipse(0,-10,4.6,12,0,0,6.283); ctx.fillStyle='rgb(255,226,236)'; ctx.fill(); ctx.strokeStyle='rgb(176,84,120)'; ctx.lineWidth=1.3; ctx.stroke(); ctx.beginPath(); ctx.ellipse(0,-9,2,8,0,0,6.283); ctx.fillStyle='rgb(255,150,185)'; ctx.fill(); ctx.restore(); } },
  drawOver(f, ctx, s){
    const k=f.sk, g=k.grab, o=k.from; if(o){ const a=o.t/0.3; ctx.beginPath(); ctx.arc(o.x,o.y,f.r*(1.6-a*0.6),0,6.283); ctx.strokeStyle=`rgba(255,150,190,${a})`; ctx.lineWidth=3; ctx.stroke(); ctx.beginPath(); ctx.moveTo(o.x,o.y); ctx.lineTo(f.x,f.y); ctx.setLineDash([5,6]); ctx.stroke(); ctx.setLineDash([]); }
    if(!g || !g.e.alive()) return; ctx.beginPath(); ctx.moveTo(f.x,f.y); ctx.quadraticCurveTo((f.x+g.e.x)/2,(f.y+g.e.y)/2-22*g.h,g.e.x,g.e.y); ctx.strokeStyle='rgba(60,30,44,.95)'; ctx.lineWidth=5; ctx.stroke(); ctx.strokeStyle='rgb(255,176,205)'; ctx.lineWidth=2.6; ctx.stroke();
    if(g.hit>0){ const u=1-g.hit/0.12; for(let i=0;i<8;i++){ const q=i*0.785; ctx.beginPath(); ctx.moveTo(g.hx+Math.cos(q)*(10+u*12),g.hy+Math.sin(q)*(8+u*9)); ctx.lineTo(g.hx+Math.cos(q)*(18+u*24),g.hy+Math.sin(q)*(14+u*18)); ctx.strokeStyle=`rgba(255,240,200,${1-u})`; ctx.lineWidth=3; ctx.stroke(); } }
    ctx.font='bold 14px sans-serif'; ctx.textAlign='center'; ctx.lineWidth=3; ctx.strokeStyle='rgba(60,16,36,.9)'; ctx.strokeText(g.n+1,f.x,f.y-f.r-30); ctx.fillStyle='rgb(255,214,228)'; ctx.fillText(g.n+1,f.x,f.y-f.r-30);
  }
});
registerHero({ id:'xiaowu', pack:4, color:'#f59ab8', emblem:'rabbit', name:'小舞', src:'斗罗大陆',
  size:'小', hp:'中', speed:'快', contact:'低',
  skill:{type:'eightThrows', dmg:'中', range:'中', cd:1, first:1.4, grabCD:5.2, blink:170, beat:0.17, each:0.32},
  desc:'八段摔：每5.2秒瞬移到敌人身边，用长发和双腿缠住他，左右连摔8下，最后一下伤害翻倍，再把人甩出去。被摔的时候对方动不了。不吃控制的人摔不动，但照样挨打。',
  i18n:{name:'Xiao Wu', src:'Soul Land',
    desc:'Eight-Stage Throw: every 5.2s she blinks beside an enemy, tangles it up and slams it left and right eight times; the last slam hits twice as hard and flings it away. It cannot move meanwhile. Foes immune to control stay put but still take the damage.'} });
