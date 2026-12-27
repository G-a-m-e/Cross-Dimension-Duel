// characters/luodi.js  罗狄《活人深处》开脊：脊骨喂饱了就打开，变成一把活的链锯
registerSkill('openSpine', {
  ai:'chase', beamColor:'210,60,60', init:(s)=>s.cd*0.5, state:()=>({fed:0, open:0, last:null, spd:0, grind:[]}),
  cd:(f,s)=>({t:(1-Math.min(1,f.sk.fed))*10, total:10}),
  badges:(s,L,T)=>[L('痛苦喂脊骨','Pain feeds the spine'), L('开脊不死','Undying while open')],
  canRevive(f, s){ return f.sk.open>0; }, onRevive(f){ f.dodgeT=0; },                              // 脊骨不坏，人就死不了
  tick(f, dt, s){
    const k=f.sk; if(!k.spd) k.spd=f.speed; const lost=k.last===null?0:Math.max(0,k.last-f.hp); k.last=f.hp; k.grind=[];
    if(k.open>0){ k.open-=dt; f.speed=k.spd*s.rush;
      for(const e of f.enemies()) if(Math.hypot(e.x-f.x,e.y-f.y)<f.r+e.r+s.saw){ const v=s.dps*outMul(f)*dt; hurt(e, v); f.hp=Math.min(f.maxHp, f.hp+v*s.heal); k.last=f.hp; k.grind.push(e); }
      if(k.open<=0){ f.speed=k.spd; k.fed=0; } return; }
    k.fed+=lost/f.maxHp*s.perHurt;
    if(k.fed>=1 && f.enemies().some(e=>Math.hypot(e.x-f.x,e.y-f.y)<150) && okCast(f)){ if(f.player) f.castQueued=false; k.open=s.dur; k.beam=null; return; }
    if(basicAttack(f, dt, s)) k.fed+=s.perHit;
  },
  drawOver(f, ctx, s){
    const k=f.sk, t=battleT, r=f.r; if(k.open<=0){ const q=Math.min(1,k.fed); for(let i=0;i<7;i++){ const y=f.y-r*0.8+i*r*0.27; ctx.fillStyle=i<q*7?'rgba(225,70,66,.98)':'rgba(120,118,125,.6)'; ctx.fillRect(f.x-4,y,8,3.6); } return; }
    const e=k.grind[0]||f.nearestEnemy(), a=e?Math.atan2(e.y-f.y,e.x-f.x):0, L=r+s.saw+16; ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(a);
    ctx.fillStyle='rgb(92,96,108)'; ctx.strokeStyle='rgb(24,24,30)'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(r*0.3,-9); ctx.lineTo(L-6,-7); ctx.quadraticCurveTo(L+4,0,L-6,7); ctx.lineTo(r*0.3,9); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle='rgb(226,226,232)'; for(let i=0;i<11;i++){ const u=((i/11+t*4)%1); for(const w of [-1,1]){ const x=r*0.4+(w>0?u:1-u)*(L-r*0.4-6), y=w*8.5; ctx.beginPath(); ctx.moveTo(x-3.4,y); ctx.lineTo(x+w*2,y+w*6); ctx.lineTo(x+3.4,y); ctx.closePath(); ctx.fill(); } }
    ctx.strokeStyle='rgb(200,40,40)'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(r*0.5,0); ctx.lineTo(L-12,0); ctx.stroke(); ctx.restore();
    for(let i=0;i<8;i++){ const g=i*0.785+0.3, h=8+5*Math.sin(t*17+i*2); ctx.beginPath(); ctx.moveTo(f.x+Math.cos(g-0.16)*r,f.y+Math.sin(g-0.16)*r); ctx.lineTo(f.x+Math.cos(g)*(r+h),f.y+Math.sin(g)*(r+h)); ctx.lineTo(f.x+Math.cos(g+0.16)*r,f.y+Math.sin(g+0.16)*r); ctx.closePath(); ctx.fillStyle='rgba(190,186,190,.95)'; ctx.fill(); }
  }
});
registerHero({ id:'luodi', pack:3, color:'#c25a5a', emblem:'spine', name:'罗狄', src:'活人深处',
  size:'中', hp:'中', speed:'中', contact:'低', revive:{hpFrac:0.02, times:9999},
  skill:{type:'openSpine', dmg:'高', range:'中', cd:1.0, perHurt:2.4, perHit:0.2, dur:3, dps:54, saw:34, rush:1.5, heal:0.5},
  desc:'开脊：挨打和打中人都在喂他的地狱脊骨（身上那排骨节）。喂满以后脊骨打开3秒，变成一把活的链锯：跑得快五成，碰到谁就一直锯谁，锯掉的血有一半变成自己的。脊骨开着的时候他死不了。',
  i18n:{name:'Luo Di', src:'Deep Within the Living',
    desc:'Opened spine: taking and dealing hits both feed his hell spine (the row of bones on him). Once fed, it opens for 3s as a living chainsaw: he runs 50% faster, grinds anyone he touches, and takes back half of the damage as HP. While the spine is open he cannot die.'} });
