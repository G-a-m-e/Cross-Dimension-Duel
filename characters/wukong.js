// characters/wukong.js  孙悟空《西游记》如意金箍棒：打中一下长一截，长够了就当定海神针砸下来
registerSkill('goldCudgel', {
  ai:'chase', beamColor:'255,205,90', init:(s)=>s.cd*0.5, state:()=>({n:0, slam:null}),
  cd:(f,s)=>({t:f.sk.slam?0:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('棒子越打越长','Staff grows'), L('定海神针','Sea-Fixing Pillar')],
  tick(f, dt, s){
    const k=f.sk, p=k.slam; if(p){ p.t-=dt; if(p.t<=0 && !p.done){ p.done=true; p.t=0.22; const x2=f.x+Math.cos(p.a)*s.len, y2=f.y+Math.sin(p.a)*s.len; for(const e of f.enemies()) if(segDist(e.x,e.y,f.x,f.y,x2,y2)<s.wide+e.r){ hurt(e, rollDmg(tier('dmg',s.dmg)*s.slam*f.dmgMult, f)); if(!e.c.unstoppable) e.stunT=Math.max(e.stunT,s.stun); } } else if(p.t<=0) k.slam=null; return; }
    const reach=s.reach+k.n*s.grow, e=f.nearestEnemy();
    if(k.n>=s.need){ k.t-=dt; if(k.t<=0 && e && Math.hypot(e.x-f.x,e.y-f.y)<s.len*0.8 && okCast(f)){ if(f.player) f.castQueued=false; k.n=0; k.t=s.cd; k.slam={a:Math.atan2(e.y-f.y,e.x-f.x), t:s.wind, done:false}; } return; }
    if(basicAttack(f, dt, s, {range:reach})) k.n++;
  },
  drawOver(f, ctx, s){
    const k=f.sk, p=k.slam; if(!p||p.done) return; const full=p.done, u=full?p.t/0.22:1-p.t/s.wind, L=s.len*(full?1:0.25+0.75*u), w=(full?s.wide*0.8:4+u*8), al=full?u:1; ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(p.a); ctx.globalAlpha=al;
    ctx.fillStyle='rgba(255,200,80,.18)'; ctx.fillRect(0,-s.wide,s.len,s.wide*2); ctx.fillStyle='rgb(166,40,34)'; ctx.fillRect(f.r,-w,L,w*2); ctx.fillStyle='rgb(255,206,84)'; ctx.fillRect(f.r,-w*1.15,Math.min(26,L*0.2),w*2.3); ctx.fillRect(f.r+L-Math.min(26,L*0.2),-w*1.15,Math.min(26,L*0.2),w*2.3); ctx.strokeStyle='rgb(92,40,14)'; ctx.lineWidth=1.6; ctx.strokeRect(f.r,-w,L,w*2);
    if(full){ ctx.strokeStyle='rgba(255,236,170,.95)'; ctx.lineWidth=3; for(let i=1;i<7;i++){ const x=i*s.len/7; ctx.beginPath(); ctx.moveTo(x,-w); ctx.lineTo(x+8,-w-26*(1-u)); ctx.moveTo(x,w); ctx.lineTo(x+8,w+26*(1-u)); ctx.stroke(); } } ctx.restore();
  }
});
registerHero({ id:'wukong', pack:4, color:'#f0b440', emblem:'goldband', name:'孙悟空', src:'西游记',
  size:'中', hp:'中', speed:'快', contact:'低',
  skill:{type:'goldCudgel', dmg:'中', cd:0.65, reach:115, grow:22, need:4, wind:0.4, len:300, wide:24, slam:2.8, stun:0.7},
  desc:'如意金箍棒：每打中一下，棒子就长一截，够得更远。打中4下之后，下一棒变成定海神针，朝敌人砸出去，压到的人都受重伤，还要晕0.7秒。砸完棒子缩回原样，从头长起。',
  i18n:{name:'Sun Wukong', src:'Journey to the West',
    desc:'As-you-will staff: every hit makes his staff longer, so he reaches further. After four hits the next blow turns it into the Sea-Fixing Pillar, crashing down in a line that badly hurts and stuns everyone under it for 0.7s. Then the staff shrinks back and starts growing again.'} });
