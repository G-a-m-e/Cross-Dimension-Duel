// characters/tianyan.js  天衍（原创）推演：提前算出对面什么时候出手、打算怎么走，然后反着来
registerSkill('deduce', {
  ai:'chase', beamColor:'220,235,255', init:(s)=>s.cd*0.5, state:()=>({cool:0, was:null, flash:0}),
  cd:(f,s)=>({t:f.sk.cool, total:s.readCD}),
  badges:(s,L,T)=>[L('预判闪避','Reads your skill'), L('反着你走','Counters movement')],
  tick(f, dt, s){
    const k=f.sk, e=f.nearestEnemy(); if(k.cool>0) k.cool-=dt; if(k.flash>0) k.flash-=dt;
    if(e){
      // 推演出手：对面的技能马上要好（或者刚放出来）的那一下，提前闪开
      const c=skillCD(e);
      if(c && k.cool<=0 && c.total>=0.8 && (c.t<=s.lead || (k.was!==null && c.t>k.was+0.3))){ f.dodgeT=Math.max(f.dodgeT, s.dodge); k.cool=s.readCD; k.flash=0.4; }
      k.was=c? c.t : null;
      // 推演走位：对面想拉开就贴上去，对面想贴上来就拉开
      const his=e.aiOverride || AI_PICK[e.c.id] || e.c.ai || (SKILLS[e.c.skill.type]||{}).ai || 'chase';
      if(k.sp===undefined) k.sp=f.speed;
      f.aiOverride = (his==='chase' || his==='flank' || his==='cautious') ? 'keep' : 'hunt';
      f.speed = k.sp*(f.aiOverride==='hunt' && !f.player ? 1+s.cut : 1);          // 看穿了退路，抄近道
    }
    basicAttack(f, dt, s);
  },
  draw(f, ctx, s){ const k=f.sk; if(k.flash>0){ ctx.font='bold 11px sans-serif'; ctx.textAlign='center'; ctx.fillStyle=`rgba(220,235,255,${k.flash/0.4})`; ctx.fillText(L('算到了','Foreseen'), f.x, f.y-f.r-18); } }
});
registerHero({ id:'tianyan', pack:3, color:'#dfe9f7', emblem:'grid9', name:'天衍', src:'原创',
  size:'中', hp:'中', speed:'中', contact:'中', kiteDist:120,
  skill:{type:'deduce', dmg:'高', range:'中', cd:1.1, lead:0.12, dodge:0.35, readCD:2.2, cut:0.3},
  desc:'推演：他知道对面打算怎么走，对面想贴上来他就拉开，对面想拉开他就算准退路，抄近道堵到前面，追的时候快三成。对面的技能要出手的那一下他会提前闪开，每2.2秒能算一次。出手快、技能多的对手他算不过来；一招一招慢慢打的最怕他。罗峰那种蓄力秒杀闪不掉，得抢在蓄满之前打完。',
  i18n:{name:'Tianyan', src:'Original',
    desc:'Deduction: he knows how the opponent means to move, so he backs off from those who close in and cuts off the escape of those who back off, moving 30% faster while he hunts. He sidesteps the moment an enemy skill is about to land, once every 2.2s. Fast, frequent attackers outpace his reading; slow, deliberate ones fear him most. A fully charged one-shot like Luo Feng\'s cannot be sidestepped, so he has to win before it is ready.'} });
