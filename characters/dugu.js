// characters/dugu.js  独孤败天《不死不灭》逆乱八式一招重过一招，打完一轮，逆天九转就转一圈
registerSkill('ninthTurn', {
  ai:'chase', beamColor:'235,70,80', init:(s)=>s.cd*0.5, state:()=>({step:0, turn:0, rest:0, flash:0}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('逆乱八式','Eight strikes'), L('逆天九转','Nine turns')],
  onRevive(f, s){ f.sk.flash=0.8; f.sk.turn=Math.min(9, f.sk.turn+1); },
  tick(f, dt, s){
    const k=f.sk; if(k.flash>0) k.flash-=dt; if(k.step>0){ k.rest+=dt; if(k.rest>s.hold){ k.step=0; k.rest=0; } }        // 断了招就从第一式重来
    f.dmgMult=1+k.turn*s.gain; const last=k.step===7, tg=basicAttack(f, dt, s, {dmg:tier('dmg',s.dmg)*(last?s.final:1+k.step*s.more)}); if(!tg) return;
    k.rest=0; if(!last){ k.step++; return; }
    k.step=0; k.turn=Math.min(9,k.turn+1); k.flash=0.6; f.hp=Math.min(f.maxHp, f.hp+f.maxHp*s.heal); if(!tg.c.unstoppable) knockback(tg, Math.atan2(tg.y-f.y,tg.x-f.x), 90, 0.22);
  },
  draw(f, ctx, s){
    const k=f.sk; for(let i=0;i<8;i++){ const g=-1.571+i*0.7854; ctx.beginPath(); ctx.arc(f.x,f.y,f.r+7,g+0.08,g+0.7); ctx.strokeStyle=i<k.step?'rgba(255,90,80,.98)':'rgba(120,110,120,.35)'; ctx.lineWidth=i<k.step?3.6:2; ctx.stroke(); }
    if(k.turn>0){ ctx.font='bold 11px sans-serif'; ctx.textAlign='center'; ctx.fillStyle='rgba(255,150,120,.98)'; ctx.fillText(L(k.turn+'转','Turn '+k.turn), f.x, f.y-f.r-18); }
    if(k.flash>0){ ctx.beginPath(); ctx.arc(f.x,f.y,f.r+8+(0.7-k.flash)*50,0,6.283); ctx.strokeStyle=`rgba(235,70,80,${Math.min(1,k.flash/0.6)})`; ctx.lineWidth=4; ctx.stroke(); }
  }
});
registerHero({ id:'dugu', pack:3, color:'#d85662', emblem:'nineturn', name:'独孤败天', short:'独孤', src:'不死不灭',
  size:'中', hpRaw:115, speed:'中', contact:'中', revive:{hpFrac:0.35, times:1},
  skill:{type:'ninthTurn', dmg:'低', range:'中', cd:0.5, more:0.135, final:2.8, hold:3.5, gain:0.2, heal:0.07},
  desc:'逆乱八式：一共八招，一招比一招重，最后一招最重，还会把人打飞。3.5秒没打中就要从第一招重来。八招打完，逆天九转转一圈：伤害再多两成，回一点血，最多九转。不灭神躯：被打倒一次后，会带着三成半的血再站起来，顺便转一圈。',
  i18n:{name:'Dugu Baitian', short:'Dugu', src:'Undying and Indestructible',
    desc:'Eight Chaos Strikes: eight blows, each heavier than the last, and the final one sends the target flying. Miss for 3.5s and he starts over. Finishing all eight completes one of his Nine Turns: 20% more damage and a little HP, up to nine. Undying body: the first time he falls he rises at 35% HP, one turn stronger.'} });
