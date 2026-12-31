// characters/moluosa.js  摩罗撒《吞噬星空2：起源大陆》界兽：张口一吸，什么都往肚子里去，越吃越大
registerSkill('worldMaw', {
  ai:'chase', beamColor:'170,120,255', init:(s)=>s.cd*0.5, state:(s)=>({w:s.first, suck:0, a:0, big:0, r0:0}),
  cd:(f,s)=>({t:f.sk.suck>0?0:Math.max(0,f.sk.w), total:s.mawCD}),
  badges:(s,L,T)=>[L('鲸吞','Devouring breath'), L('越吃越大','Grows as it feeds')],
  tick(f, dt, s){
    const k=f.sk; if(!k.r0){ k.r0=f.r; k.h0=f.maxHp; } k.w-=dt; const e=f.nearestEnemy();
    if(k.suck>0){ k.suck-=dt; f.slowT=Math.max(f.slowT,0.05); f.slowMul=0.35; if(e){ let d=Math.atan2(e.y-f.y,e.x-f.x)-k.a; while(d>Math.PI) d-=6.2832; while(d<-Math.PI) d+=6.2832; k.a+=Math.max(-2*dt,Math.min(2*dt,d)); } let ate=0;
      for(const u of f.enemies()){ const dx=u.x-f.x, dy=u.y-f.y, d=Math.hypot(dx,dy)||1; let g=Math.atan2(dy,dx)-k.a; while(g>Math.PI) g-=6.2832; while(g<-Math.PI) g+=6.2832; if(d>s.reach+u.r || (Math.abs(g)>s.cone && d>f.r+u.r+14)) continue; if(!u.c.unstoppable && d>f.r+u.r+2){ const m=Math.min(d-f.r-u.r,s.pull*dt); clampPos(u.x-dx/d*m,u.y-dy/d*m,u.r); u.x=CLAMP[0]; u.y=CLAMP[1]; } const v=s.gnaw*(d<f.r+u.r+22?s.near:1)*outMul(f)*dmgK*dt; hurt(u, v); ate+=v; }
      if(ate){ f.hp=Math.min(f.maxHp,f.hp+ate*s.feed); const g=Math.min(ate/(k.h0*0.45)*s.grow,s.max-k.big); if(g>0){ k.big+=g; f.maxHp+=k.h0*g; f.hp+=k.h0*g; f.r=k.r0*(1+k.big*0.6); f.dmgMult=1+k.big; } } return; }
    if(k.w<=0 && e && Math.hypot(e.x-f.x,e.y-f.y)<s.reach*0.85+e.r && okCast(f)){ if(f.player) f.castQueued=false; k.w=s.mawCD; k.suck=s.last; k.a=Math.atan2(e.y-f.y,e.x-f.x); return; }
    basicAttack(f, dt, s, {range:f.r*0.6+tier('range',s.range)*0.7});
  },
  draw(f, ctx, s){
    const k=f.sk, t=battleT; for(let i=0;i<8;i++){ const g=i*0.7854+0.2*Math.sin(t*1.7+i), L=f.r*(0.5+0.14*Math.sin(t*3+i*2)); ctx.beginPath(); ctx.moveTo(f.x+Math.cos(g-0.22)*f.r*0.95,f.y+Math.sin(g-0.22)*f.r*0.95); ctx.quadraticCurveTo(f.x+Math.cos(g)*(f.r+L*0.6),f.y+Math.sin(g)*(f.r+L*0.6),f.x+Math.cos(g+0.25)*(f.r+L),f.y+Math.sin(g+0.25)*(f.r+L)); ctx.quadraticCurveTo(f.x+Math.cos(g+0.1)*(f.r+L*0.4),f.y+Math.sin(g+0.1)*(f.r+L*0.4),f.x+Math.cos(g+0.22)*f.r*0.95,f.y+Math.sin(g+0.22)*f.r*0.95); ctx.closePath(); ctx.fillStyle='rgb(62,44,104)'; ctx.fill(); ctx.strokeStyle='rgb(178,140,255)'; ctx.lineWidth=1.3; ctx.stroke(); }
    if(k.suck>0){ ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(k.a); const G=ctx.createLinearGradient(f.r,0,s.reach,0); G.addColorStop(0,'rgba(120,70,220,.5)'); G.addColorStop(1,'rgba(120,70,220,0)'); ctx.beginPath(); ctx.moveTo(f.r*0.8,0); ctx.arc(0,0,s.reach,-s.cone,s.cone); ctx.closePath(); ctx.fillStyle=G; ctx.fill(); for(let i=0;i<16;i++){ const u=1-((t*1.3+i*0.0625)%1), d=f.r+u*(s.reach-f.r), g=(((i*0.618)%1)-0.5)*2*s.cone*(0.4+0.6*u)+Math.sin(t*6+i)*0.05; ctx.beginPath(); ctx.moveTo(Math.cos(g)*d,Math.sin(g)*d); ctx.lineTo(Math.cos(g)*(d+13*u+4),Math.sin(g)*(d+13*u+4)); ctx.strokeStyle=i%3?`rgba(205,180,255,${1-u*0.7})`:`rgba(255,240,200,${1-u*0.7})`; ctx.lineWidth=2.2; ctx.stroke(); } ctx.restore(); }
  },
  drawOver(f, ctx, s){ const k=f.sk; if(!(k.suck>0)) return; ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(k.a); ctx.beginPath(); ctx.ellipse(f.r*0.35,0,f.r*0.5,f.r*0.68,0,0,6.283); ctx.fillStyle='rgb(12,6,26)'; ctx.fill(); ctx.strokeStyle='rgb(190,150,255)'; ctx.lineWidth=2.4; ctx.stroke(); for(let i=0;i<9;i++){ const g=i*0.698, x=f.r*0.35+Math.cos(g)*f.r*0.5, y=Math.sin(g)*f.r*0.68; ctx.beginPath(); ctx.moveTo(x-Math.sin(g)*3.5,y+Math.cos(g)*3.5); ctx.lineTo(f.r*0.35+Math.cos(g)*f.r*0.28,Math.sin(g)*f.r*0.42); ctx.lineTo(x+Math.sin(g)*3.5,y-Math.cos(g)*3.5); ctx.closePath(); ctx.fillStyle='rgb(246,240,255)'; ctx.fill(); } for(let i=0;i<5;i++){ ctx.beginPath(); ctx.arc(f.r*0.35+Math.cos(i*2.5+battleT)*f.r*0.2,Math.sin(i*2.5+battleT)*f.r*0.3,1.3,0,6.283); ctx.fillStyle='rgba(255,250,220,.95)'; ctx.fill(); } ctx.restore(); }
});
registerHero({ id:'moluosa', pack:4, color:'#6a4aa8', emblem:'maw', name:'摩罗撒', src:'吞噬星空2：起源大陆',
  size:'中', hp:'中', speed:'中', contact:'中',
  skill:{type:'worldMaw', dmg:'中', range:'中', cd:0.95, first:1.6, mawCD:4.6, last:1.5, reach:210, cone:0.5, pull:150, gnaw:17, near:1.5, feed:0.35, grow:0.45, max:0.5},
  desc:'界兽：每4.6秒张开大口猛吸1.5秒，把前面的敌人往嘴里拽，被吸住的人一直掉血，离嘴越近越疼。吃下去的一部分变成自己的血，身体也越长越大：血更多，打人更疼，最多大五成。吸的时候它几乎走不动。',
  i18n:{name:'Moluosa', src:'Swallowed Star 2: Origin Continent',
    desc:'World beast: every 4.6s it opens its jaws and inhales for 1.5s, dragging enemies in front toward its mouth. They keep losing HP, more the closer they are. Part of what it eats heals it and makes it bigger, with more HP and harder hits, up to 50%. It can barely move while inhaling.'} });
