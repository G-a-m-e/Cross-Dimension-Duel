// characters/duanyu.js  段誉《天龙八部》六脉神剑时灵时不灵；不灵的时候就用凌波微步跑
registerSkill('sixMeridian', {
  ai:'kite', beamColor:'170,230,255', init:(s)=>s.cd*0.5, state:()=>({shots:0, lap:0, rays:[], step:0, oops:0, bad:0}),
  cd:(f,s)=>({t:f.sk.shots>0?0:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('六脉神剑时灵时不灵','Works only sometimes'), L('凌波微步','Ripple Steps')],
  tick(f, dt, s){
    const k=f.sk; for(const r of k.rays) r.t-=dt; k.rays=k.rays.filter(r=>r.t>0); if(k.oops>0) k.oops-=dt; if(k.step>0){ k.step-=dt; f.dodgeT=Math.max(f.dodgeT,0.05); f.boT=0.1; f.boS=s.quick; f.boP=1; f.boK=1; } const e=f.nearestEnemy();
    if(k.shots>0){ k.lap-=dt; if(k.lap<=0){ k.lap=s.beat; const i=6-k.shots; k.shots--; if(e){ const a=Math.atan2(e.y-f.y,e.x-f.x), hx=f.x+Math.cos(a+(i-2.5)*0.25)*(f.r+4), hy=f.y+Math.sin(a+(i-2.5)*0.25)*(f.r+4); hitSingle(e, tier('dmg',s.dmg)*s.each*f.dmgMult, f); k.rays.push({x:hx,y:hy,x2:e.x,y2:e.y,t:0.2,i}); k.beam={x:e.x,y:e.y,t:0.12}; } } if(k.beam && (k.beam.t-=dt)<=0) k.beam=null; return; }
    k.t-=dt; if(k.beam && (k.beam.t-=dt)<=0) k.beam=null; if(k.t<=0){ if(e && Math.hypot(e.x-f.x,e.y-f.y)<s.reach+e.r && okCast(f)){ if(f.player) f.castQueued=false; k.t=s.cd; if(k.bad>=2 || Math.random()<s.luck){ k.shots=6; k.lap=0; k.bad=0; } else { k.bad++; k.oops=0.8; k.step=s.dance; } } else if(!f.player) k.t=0.12; }
  },
  draw(f, ctx, s){ const k=f.sk; if(k.step>0) for(let i=1;i<6;i++){ const g=battleT*5-i*0.5, x=f.x-f.vx*i*0.06+Math.sin(g)*8, y=f.y-f.vy*i*0.06+Math.cos(g)*8; ctx.beginPath(); ctx.arc(x,y,f.r*(1-i*0.12),0,6.283); ctx.fillStyle=`rgba(170,225,255,${0.3-i*0.045})`; ctx.fill(); ctx.beginPath(); ctx.ellipse(x,y+f.r,8+i*2,2.6,0,0,6.283); ctx.strokeStyle=`rgba(190,235,255,${0.7-i*0.1})`; ctx.lineWidth=1.2; ctx.stroke(); } },
  drawOver(f, ctx, s){
    const k=f.sk, C=['255,120,120','255,190,100','245,235,120','130,235,160','120,200,255','200,150,255']; for(const r of k.rays){ const p=r.t/0.2, c=C[r.i%6]; ctx.beginPath(); ctx.moveTo(r.x,r.y); ctx.lineTo(r.x2,r.y2); ctx.lineCap='round'; ctx.strokeStyle=`rgba(${c},${0.35*p})`; ctx.lineWidth=12; ctx.stroke(); ctx.strokeStyle=`rgba(${c},${p})`; ctx.lineWidth=5; ctx.stroke(); ctx.strokeStyle=`rgba(255,255,255,${p})`; ctx.lineWidth=1.8; ctx.stroke(); ctx.lineCap='butt'; ctx.beginPath(); ctx.arc(r.x2,r.y2,5+(1-p)*13,0,6.283); ctx.strokeStyle=`rgba(${c},${p})`; ctx.lineWidth=2.4; ctx.stroke(); }
    if(k.oops>0){ const t=L('不灵了','Nothing...'), y=f.y-f.r-15-(0.8-k.oops)*10; ctx.font='bold 12px sans-serif'; ctx.textAlign='center'; ctx.globalAlpha=Math.min(1,k.oops/0.3); ctx.lineWidth=3; ctx.strokeStyle='rgba(10,20,34,.85)'; ctx.strokeText(t,f.x,y); ctx.fillStyle='rgb(200,226,245)'; ctx.fillText(t,f.x,y); ctx.globalAlpha=1; }
  }
});
registerHero({ id:'duanyu', pack:4, color:'#a7dbe6', emblem:'sixfingers', name:'段誉', src:'天龙八部',
  size:'中', hp:'中', speed:'中', contact:'低', kiteDist:170,
  skill:{type:'sixMeridian', dmg:'中', cd:1.7, reach:250, luck:0.5, each:0.67, beat:0.11, dance:0.8, quick:1.6},
  desc:'六脉神剑，时灵时不灵：每次出手有一半机会成功，六根手指连着射出六道剑气。不灵的时候什么也打不出来，他就踩着凌波微步溜走，0.8秒内跑得飞快，单体攻击打不中他。连着两次不灵，第三次一定灵。',
  i18n:{name:'Duan Yu', src:'Demi-Gods and Semi-Devils',
    desc:'Six Meridian Swords, when they work: each attempt has a 50% chance to fire six beams of sword energy, one after another. When it fails nothing comes out, and he slips away with Ripple Steps, very fast and untouchable by single-target attacks for 0.8s. After two failures in a row the third always works.'} });
