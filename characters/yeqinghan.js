// characters/yeqinghan.js  夜轻寒《兽破苍穹》战兽小黑：平时各打各的，隔一会儿合体
const XIAOHEI={id:'xiaohei', name:'小黑', src:'', size:'小', hpRaw:70, speed:'快', contact:'低', color:'#6a5fa8', emblem:'dot', skill:{type:'none'}, desc:'', i18n:{name:'Little Black', src:'', desc:''}};
registerSkill('beastFusion', {
  ai:'chase', beamColor:'150,130,255', init:(s)=>s.cd*0.5, state:(s)=>({pet:null, back:0, wait:s.fuseCD*0.4, fused:0, spd:0, flash:0}),
  cd:(f,s)=>({t:f.sk.fused>0?0:f.sk.wait, total:s.fuseCD}),
  badges:(s,L,T)=>[L('战兽小黑','War beast'), L('战兽合体','Beast fusion')],
  tick(f, dt, s){
    const k=f.sk; if(!k.spd) k.spd=f.speed; if(k.flash>0) k.flash-=dt; const live=k.pet && k.pet.alive() && k.pet.team===f.team;
    if(k.fused>0){ k.fused-=dt; if(k.fused<=0){ f.r=tier('size',f.c.size); f.speed=k.spd; f.dmgMult=1; f.shield=0; k.back=0.4; k.wait=s.fuseCD; k.flash=0.5; } }
    else { k.wait-=dt; if(!live){ k.back-=dt; if(k.back<=0){ const p=new Fighter(XIAOHEI, f.team, f.x+(f.strafe||1)*32, f.y+18); p.isSummon=true; p.owner=f; p.dmgMult=f.dmgMult*(f.tb||f.ud||1); p.contact=p.baseContact*p.dmgMult; k.pet=p; fighters.push(p); k.back=s.respawn; } }
      else if(k.wait<=0 && okCast(f)){ if(f.player) f.castQueued=false; const p=k.pet; f.maxShield=Math.max(f.maxShield,s.armor); f.shield=s.armor; p.hp=0; k.pet=null; k.fused=s.dur; k.flash=0.5; f.r=tier('size','大'); f.speed=k.spd*s.rush; f.dmgMult=s.power; f.stunT=0; f.slowT=0; } }
    basicAttack(f, dt, s, {range:tier('range',s.range)*(k.fused>0?1.3:1), cd:k.fused>0?s.cd*0.8:s.cd});
  },
  draw(f, ctx, s){
    const k=f.sk; if(k.fused>0){ const r=f.r, t=battleT; for(const w of [-1,1]){ ctx.beginPath(); ctx.moveTo(f.x+w*r*0.25,f.y-r*0.85); ctx.lineTo(f.x+w*r*0.85,f.y-r*1.65); ctx.lineTo(f.x+w*r*0.95,f.y-r*0.4); ctx.closePath(); ctx.fillStyle='rgba(38,30,64,.98)'; ctx.fill(); ctx.strokeStyle='rgba(150,130,255,.9)'; ctx.lineWidth=1.6; ctx.stroke(); }
        for(let i=0;i<9;i++){ const g=i*0.698+0.2, h=9+4*Math.sin(t*8+i*2); ctx.beginPath(); ctx.moveTo(f.x+Math.cos(g-0.2)*r,f.y+Math.sin(g-0.2)*r); ctx.quadraticCurveTo(f.x+Math.cos(g)*(r+h),f.y+Math.sin(g)*(r+h),f.x+Math.cos(g+0.2)*r,f.y+Math.sin(g+0.2)*r); ctx.fillStyle='rgba(60,46,110,.85)'; ctx.fill(); } }
    if(k.flash>0){ ctx.beginPath(); ctx.arc(f.x,f.y,f.r+(0.5-k.flash)*90,0,6.283); ctx.strokeStyle=`rgba(150,130,255,${k.flash/0.5})`; ctx.lineWidth=4; ctx.stroke(); }
  }
});
registerHero({ id:'yeqinghan', pack:4, color:'#8d80d6', emblem:'beasthead', name:'夜轻寒', src:'兽破苍穹',
  size:'中', hp:'中', speed:'中', contact:'低',
  skill:{type:'beastFusion', dmg:'中', range:'小', cd:0.95, fuseCD:5, dur:4, armor:45, power:1.5, rush:1.25, respawn:2},
  desc:'战兽合体：战兽小黑跟着他一起打，被打倒2秒后再出来。开打2秒后，以及之后每5秒，只要小黑还在，两个就合成一个，持续4秒：体型变大，多一层护盾，跑得更快、打得更远，伤害多五成。时间到了再分开。',
  i18n:{name:'Ye Qinghan', src:'Beast Shatters the Heavens',
    desc:'Beast fusion: his war beast Little Black fights beside him and returns 2s after it falls. 2s into the fight and every 5s after that, if the beast is alive, the two become one for 4s: larger, shielded, faster, with longer reach and 50% more damage. Then they split again.'} });
