// characters/xiaolin.js  萧林《洪荒之子》隐藏角色：没有内力，没有真元力，只有力量。一把巨斧，什么护盾、闪避都不管用
registerSkill('primalForce', {
  ai:'chase', beamColor:'255,140,70', init:(s)=>s.cd*0.5, state:()=>({force:0, last:null, leap:null, cracks:[], roar:0}),
  cd:(f,s)=>({t:f.sk.leap?0:(1-Math.min(1,f.sk.force))*10, total:10}),
  badges:(s,L,T)=>[L('只有力量','Nothing but strength'), L('开山','Mountain Splitter'), L('隐藏角色','Secret hero')],
  // 纯粹的力量：护盾挡不住，也躲不开
  smash(e, v){ const q=e.shield; e.shield=0; hurt(e, v); e.shield=q; },
  tickAlways(f, dt, s){ const k=f.sk; for(const c of k.cracks) c.t-=dt; k.cracks=k.cracks.filter(c=>c.t>0); if(k.roar>0) k.roar-=dt; },
  tick(f, dt, s){
    const k=f.sk, p=k.leap; if(k.last!==null && f.hp<k.last) k.force+=(k.last-f.hp)/f.maxHp*s.rage; k.last=f.hp; const u=Math.min(1,k.force); f.dmgMult=1+u*s.might;
    if(p){ p.t+=dt; f.dodgeT=Math.max(f.dodgeT,0.05); const q=Math.min(1,p.t/s.air); f.x=p.x0+(p.x1-p.x0)*q; f.y=p.y0+(p.y1-p.y0)*q; if(q>=1){ k.leap=null; k.force=0; k.t=s.cd; const D=tier('dmg',s.dmg)*(1+s.might), a=p.a; k.cracks.push({x:f.x,y:f.y,a,t:1.1}); for(const e of f.enemies()){ const near=Math.hypot(e.x-f.x,e.y-f.y)<s.crash+e.r, line=segDist(e.x,e.y,f.x,f.y,f.x+Math.cos(a)*s.rift,f.y+Math.sin(a)*s.rift)<20+e.r; if(near || line){ this.smash(e, rollDmg(D*(near?s.split:s.split*0.6), f)); if(!e.c.unstoppable){ e.stunT=Math.max(e.stunT,s.daze); } } } k.last=f.hp; } return; }
    const e=f.nearestEnemy(); if(k.force>=1 && e && Math.hypot(e.x-f.x,e.y-f.y)<s.jump && okCast(f)){ if(f.player) f.castQueued=false; const a=Math.atan2(e.y-f.y,e.x-f.x), d=Math.max(0,Math.hypot(e.x-f.x,e.y-f.y)-e.r-f.r); clampPos(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,f.r); k.leap={x0:f.x,y0:f.y,x1:CLAMP[0],y1:CLAMP[1],a,t:0}; return; }
    if(k.beam && (k.beam.t-=dt)<=0) k.beam=null; k.t-=dt; if(k.t>0) return; if(!e || Math.hypot(e.x-f.x,e.y-f.y)>s.reach+e.r || !okCast(f)){ if(!f.player) k.t=0.1; return; }
    if(f.player) f.castQueued=false; k.t=s.cd; const a=Math.atan2(e.y-f.y,e.x-f.x); k.beam={x:e.x,y:e.y,t:0.18,fin:u>0.6?1:0}; k.force+=s.gain;
    for(const v of f.enemies()){ let g=Math.atan2(v.y-f.y,v.x-f.x)-a; while(g>Math.PI) g-=6.2832; while(g<-Math.PI) g+=6.2832; if(Math.abs(g)<1.1 && Math.hypot(v.x-f.x,v.y-f.y)<s.reach+v.r) this.smash(v, rollDmg(tier('dmg',s.dmg)*f.dmgMult, f)); }
  },
  draw(f, ctx, s){ const u=Math.min(1,f.sk.force); if(u>0){ ctx.beginPath(); ctx.arc(f.x,f.y,f.r+7,-1.571,-1.571+6.283*u); ctx.strokeStyle=u>=1?'rgb(255,226,120)':'rgb(240,120,50)'; ctx.lineWidth=3.6; ctx.stroke(); } }
});
registerHero({ id:'xiaolin', hidden:true, color:'#8a4b2c', emblem:'primalaxe', name:'萧林', src:'洪荒之子',
  size:'大', hp:'中', speed:'中', contact:'中',
  skill:{type:'primalForce', dmg:'中', cd:1.1, reach:98, gain:0.12, rage:1.1, might:0.5, jump:210, air:0.42, crash:78, rift:250, split:1.9, daze:0.6},
  desc:'只有力量：没有内力，也没有真元力，就凭一把巨斧，横着一扫，前面的人全中。护盾挡不住，闪避也没用。出手和挨打都会攒力，力越足打得越重，最多多五成。攒满就跳起来一斧劈下，这一招叫开山：地面裂开一道长缝，砸中的人晕0.6秒，然后重新攒力。',
  i18n:{name:'Xiao Lin', src:'Son of the Primordial Wild',
    desc:'Nothing but strength: no inner energy, no true essence, only a giant axe that sweeps everyone in front of him. Shields do not stop it and it cannot be dodged. Swinging and being hit both build force, up to 50% more damage. At full force he leaps and brings the axe down, Mountain Splitter: a long crack tears through the ground, those hit are stunned for 0.6s, and he starts building again.'} });
