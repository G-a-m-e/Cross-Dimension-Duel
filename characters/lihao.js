// characters/lihao.js  李皓《星门》九锻劲：一剑带着好几道劲，一道接一道，满九道以后下一剑是时光剑
registerSkill('nineForge', {
  ai:'chase', beamColor:'150,190,255', init:(s)=>s.cd*0.5, state:(s)=>({n:s.start||1, waves:[], idle:0, last:false, stop:null}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('劲力一道接一道','Stacked force'), L('九道之后时光剑','Then the Sword of Time')],
  tickAlways(f, dt, s){                                                     // 已经打进去的劲，他停手了也照样发作
    const k=f.sk; if(!f.alive()){ k.waves=[]; return; }
    for(const w of k.waves){ if(!w.e.alive()){ w.left=0; continue; } w.t-=dt; while(w.t<=0 && w.left>0){ w.t+=s.gap; w.left--; w.hit=0.12; hitSingle(w.e, s.each*f.dmgMult, f); } if(w.hit>0) w.hit-=dt; } k.waves=k.waves.filter(w=>w.left>0 || w.hit>0);
  },
  tick(f, dt, s){
    const k=f.sk; if(k.stop && (k.stop.t-=dt)<=0) k.stop=null; k.idle+=dt; if(k.idle>s.hold && k.n>(s.start||1)){ k.n=Math.max(s.start||1,k.n-2); k.idle=s.hold-1; }
    const fin=k.n>9, tg=basicAttack(f, dt, s, fin?{dmg:tier('dmg','高')*s.final, range:tier('range',s.range)*1.5}:{dmg:tier('dmg',s.dmg)}); if(!tg) return;
    k.idle=0; k.last=fin; if(fin){ k.n=s.again||3; k.beam.fin=1; if(!tg.c.unstoppable){ tg.stunT=Math.max(tg.stunT,(s.stun||0.8)); k.stop={e:tg,t:(s.stun||0.8)}; } return; }      // 时光剑：把对手定在原地
    k.waves.push({e:tg,left:k.n,t:s.gap,hit:0}); k.n+=s.step||1;
  },
  draw(f, ctx, s){
    const k=f.sk; for(let i=0;i<9;i++){ const g=-2.6+i*0.26, on=i<k.n; ctx.beginPath(); ctx.arc(f.x+Math.cos(g)*(f.r+10),f.y+Math.sin(g)*(f.r+10),on?3.2:2.2,0,6.283); ctx.fillStyle=k.n>9?'rgba(255,255,255,1)':on?'rgba(130,180,255,1)':'rgba(125,130,150,.4)'; ctx.fill(); }
  },
  drawOver(f, ctx, s){ for(const w of f.sk.waves) if(w.hit>0 && w.e.alive()){ const p=1-w.hit/0.12, g=w.left*2.4; ctx.beginPath(); ctx.arc(w.e.x,w.e.y,w.e.r*0.5+p*18,g,g+3.6); ctx.strokeStyle=`rgba(170,205,255,${1-p*0.6})`; ctx.lineWidth=3; ctx.stroke(); }
    const q=f.sk.stop; if(q && q.e.alive()){ const e=q.e, r=e.r+9, a=Math.min(1,q.t/0.2); ctx.save(); ctx.globalAlpha=a; ctx.translate(e.x,e.y); ctx.beginPath(); ctx.arc(0,0,r,0,6.283); ctx.fillStyle='rgba(150,190,255,.2)'; ctx.fill(); ctx.strokeStyle='rgb(120,165,245)'; ctx.lineWidth=3; ctx.stroke(); for(let i=0;i<12;i++){ const g=i*0.5236; ctx.beginPath(); ctx.moveTo(Math.cos(g)*(r-(i%3?4:8)),Math.sin(g)*(r-(i%3?4:8))); ctx.lineTo(Math.cos(g)*r,Math.sin(g)*r); ctx.lineWidth=i%3?1.4:2.6; ctx.stroke(); } ctx.lineCap='round'; ctx.strokeStyle='rgb(235,244,255)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,-r*0.72); ctx.moveTo(0,0); ctx.lineTo(r*0.45,r*0.2); ctx.stroke(); ctx.restore(); } }
});
registerHero({ id:'lihao', pack:4, color:'#86a8f0', emblem:'stargate', name:'李皓', src:'星门',
  size:'中', hp:'中', speed:'中', contact:'低',
  skill:{type:'nineForge', dmg:'中', range:'中', cd:0.85, start:5, step:2, again:5, each:1.6, gap:0.1, final:1.3, stun:0.8, hold:3.5},
  desc:'九锻劲：第一剑就带五道劲，打中一次下一剑就多两道，一直叠到九道，每一道都在敌人身体里再炸一次。九道打出去之后，下一剑是时光剑：打得更远，打中的人被定住0.8秒，然后再从五道叠起。3.5秒没打中会慢慢往下掉。',
  i18n:{name:'Li Hao', src:'Star Gate',
    desc:'Nine Forges: his first cut carries five waves of force, and every hit adds two more to the next, up to nine; each wave bursts again inside the enemy. After the cut with nine comes the Sword of Time: longer reach, and whoever it hits is frozen for 0.8s. Then he starts over from five. Going 3.5s without a hit slowly loses waves.'} });
