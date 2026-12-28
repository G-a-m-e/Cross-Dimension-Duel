// characters/yichen2.js  易辰《终末的绅士》不死杀人魔：和威廉分开以后的他。每一刀留下一道死亡印记，刻满四道就斩首；戴着死人妆，倒下一次还会站起来
registerSkill('beheading', {
  ai:'stall', beamColor:'200,214,232', init:(s)=>s.cd, state:()=>({marks:[], cut:null}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L(s.need+'道印记斩首','Beheads at '+s.need+' marks'), L('斩杀线'+Math.round(s.threshold*100)+'%','Kills under '+Math.round(s.threshold*100)+'%')],
  tick(f, dt, s){
    const k=f.sk; k.marks=k.marks.filter(m=>{ if(!m.who.alive()){ k.left=Math.max(k.left||0,m.n); return false; } return (m.t-=dt)>0; });
    if(k.cut){ k.cut.t-=dt; if(k.cut.t<=0) k.cut=null; }
    const dmg=tier('dmg',s.dmg), tg=basicAttack(f, dt, s, {dmg, range:s.reach}); if(!tg || !tg.alive()) return;       // 挥空、被闪开都不留印记
    let m=k.marks.find(q=>q.who===tg); if(!m){ m={who:tg, n:Math.min(s.need-1,k.left||0), t:0}; k.left=0; k.marks.push(m); }
    m.n++; m.t=s.keep; if(m.n<s.need) return;
    k.marks=k.marks.filter(q=>q!==m); k.cut={who:tg, t:0.6};
    if(tg.hp<=tg.maxHp*s.threshold) hurt(tg, 99999);                                  // 斩首：护盾也挡不住
    else hitSingle(tg, dmg*s.heavy*f.dmgMult, f);
  },
  drawOver(f, ctx, s){                                                                // 印记画在敌人头上：黑色的短刻痕，外面一圈冷光
    for(const m of f.sk.marks){ const e=m.who; if(!e.alive()) continue; const y=e.y-e.r-24;
      for(let i=0;i<s.need;i++){ const x=e.x+(i-(s.need-1)/2)*8, on=i<m.n; ctx.beginPath(); ctx.moveTo(x+2,y-5); ctx.lineTo(x-2,y+5); ctx.lineCap='round';
        ctx.strokeStyle=on?'rgba(206,222,244,.95)':'rgba(130,140,160,.35)'; ctx.lineWidth=on?5:2.4; ctx.stroke(); if(on){ ctx.strokeStyle='rgb(14,16,24)'; ctx.lineWidth=2.4; ctx.stroke(); } ctx.lineCap='butt'; } }
  }
});
registerHero({ id:'yichen2', pack:3, color:'#8fa3bd', emblem:'guillotine', name:'易辰', src:'终末的绅士',
  size:'中', hpRaw:165, speed:'中', contact:'中', revive:{hpFrac:0.4, times:1},
  skill:{type:'beheading', dmg:'中', cd:1.25, reach:85, need:3, keep:6, threshold:0.3, heavy:1.5},
  desc:'不死杀人魔：每次命中都在对方身上刻一道死亡印记，6秒内不续上就会消失；人先倒下了，印记会转到他下一个砍中的人身上。刻满3道就斩首：血量不到三成的直接人头落地，护盾也挡不住；血量还多的，挨一记1.5倍的重击。他被打倒一次后，会带着四成血再站起来。',
  i18n:{name:'Yi Chen', src:'The Gentleman of the End',
    desc:'The undying killer: every hit carves a mark of death that fades after 6s unless renewed; if the marked enemy falls first, the marks move to the next one he hits. At 3 marks he beheads: anyone under 30% HP dies on the spot, shields included, and anyone above that takes a blow worth 1.5 hits. Knocked down once, he gets back up at 40% HP.'} });
