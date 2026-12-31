// characters/lixunhuan.js  李寻欢《多情剑客无情剑》小李飞刀，例无虚发：要等很久才出一刀，出手就中
registerSkill('neverMiss', {
  ai:'kite', beamColor:'225,235,245', init:(s)=>s.cd*0.6, state:()=>({aim:0, who:null, fly:null, cough:0, stuck:null}),
  cd:(f,s)=>({t:f.sk.aim>0?0:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('例无虚发','Never misses'), L('不管多远','Any distance')],
  tick(f, dt, s){
    const k=f.sk; if(k.stuck && (k.stuck.t-=dt)<=0) k.stuck=null; if(k.cough>0) k.cough-=dt;
    if(k.fly){ const q=k.fly; q.t-=dt; if(q.t<=0){ const e=q.e; k.fly=null; if(e.alive()){ const low=e.hp<e.maxHp*s.lowAt; hurt(e, rollDmg(tier('dmg','高')*s.knife*(low?s.finish:1)*f.dmgMult, f)); k.stuck={e,t:0.8,a:q.a}; } } }
    if(k.aim>0){ k.aim-=dt; if(!k.who || !k.who.alive()) k.who=f.nearestEnemy(); if(k.aim<=0 && k.who){ const e=k.who, d=Math.hypot(e.x-f.x,e.y-f.y); k.fly={e,x:f.x,y:f.y,t:Math.max(0.05,d/1500),T:Math.max(0.05,d/1500),a:Math.atan2(e.y-f.y,e.x-f.x)}; k.beam={x:e.x,y:e.y,t:0.18}; k.t=s.cd; k.cough=0.6; } return; }
    if(k.beam && (k.beam.t-=dt)<=0) k.beam=null; k.t-=dt; if(k.t<=0){ let e=null, b=9; for(const u of f.enemies()){ const v=u.hp/u.maxHp+(u.isSummon?2:0); if(v<b){ b=v; e=u; } } if(e && okCast(f)){ if(f.player) f.castQueued=false; k.aim=s.draw; k.who=e; } }
  },
  drawOver(f, ctx, s){
    const k=f.sk; if(k.aim>0 && k.who && k.who.alive()){ const e=k.who, u=1-k.aim/s.draw; ctx.beginPath(); ctx.moveTo(f.x,f.y); ctx.lineTo(e.x,e.y); ctx.strokeStyle=`rgba(255,255,255,${0.12+0.4*u})`; ctx.lineWidth=1; ctx.stroke(); const r=e.r+5+(1-u)*24; for(let i=0;i<4;i++){ const g=i*1.571+0.785; ctx.beginPath(); ctx.arc(e.x,e.y,r,g-0.3,g+0.3); ctx.strokeStyle=`rgba(230,60,60,${0.4+0.6*u})`; ctx.lineWidth=2.2; ctx.stroke(); } ctx.beginPath(); ctx.arc(f.x+Math.cos(Math.atan2(e.y-f.y,e.x-f.x))*(f.r+4),f.y+Math.sin(Math.atan2(e.y-f.y,e.x-f.x))*(f.r+4),2+u*4,0,6.283); ctx.fillStyle=`rgba(255,255,255,${u})`; ctx.fill(); }
    const kn=(x,y,a,al)=>{ ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.globalAlpha=al; ctx.beginPath(); ctx.moveTo(13,0); ctx.quadraticCurveTo(4,-4,-3,-2.6); ctx.lineTo(-3,2.6); ctx.quadraticCurveTo(4,2.6,13,0); ctx.fillStyle='rgb(238,244,252)'; ctx.fill(); ctx.strokeStyle='rgb(60,72,96)'; ctx.lineWidth=1.1; ctx.stroke(); ctx.fillStyle='rgb(120,70,40)'; ctx.fillRect(-10,-1.7,7,3.4); ctx.restore(); };
    const q=k.fly; if(q && q.e.alive()){ const u=1-q.t/q.T, x=q.x+(q.e.x-q.x)*u, y=q.y+(q.e.y-q.y)*u; ctx.beginPath(); ctx.moveTo(q.x,q.y); ctx.lineTo(x,y); ctx.strokeStyle='rgba(235,242,255,.75)'; ctx.lineWidth=2.4; ctx.stroke(); kn(x,y,q.a,1); }
    const c=k.stuck; if(c && c.e.alive()) kn(c.e.x-Math.cos(c.a)*c.e.r*0.8,c.e.y-Math.sin(c.a)*c.e.r*0.8,c.a,Math.min(1,c.t/0.3));
    if(k.cough>0) for(let i=0;i<3;i++){ const u=1-k.cough/0.6; ctx.beginPath(); ctx.arc(f.x+(i-1)*7,f.y-f.r-6-u*16-i*2,2.5+u*3,0,6.283); ctx.fillStyle=`rgba(220,226,240,${0.6*(1-u)})`; ctx.fill(); }
  }
});
registerHero({ id:'lixunhuan', pack:4, color:'#d6dbe6', emblem:'throwknife', name:'李寻欢', src:'多情剑客无情剑',
  size:'中', hp:'中', speed:'快', contact:'低', kiteDist:210,
  skill:{type:'neverMiss', dmg:'高', cd:2.3, draw:0.6, knife:1.75, lowAt:0.3, finish:1.5},
  desc:'小李飞刀，例无虚发：每2.9秒才出一刀，但不管隔多远、对方怎么躲，出手就中，也没有东西能挡下来。他总是挑血最少的那个，对方血不到三成时，这一刀多五成伤害。两刀之间他只能躲。',
  i18n:{name:'Li Xunhuan', src:'The Sentimental Swordsman',
    desc:'Little Li’s flying dagger never misses: he throws only once every 2.9s, but at any distance, however the target dodges, it always lands and cannot be blocked. He picks whoever has the least HP left, and below 30% HP the dagger hits 50% harder. Between throws all he can do is stay away.'} });
