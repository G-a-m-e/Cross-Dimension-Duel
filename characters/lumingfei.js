// characters/lumingfei.js  路明非《龙族》四分之一的命：快死的时候和路鸣泽做交易，拿命换一段无敌的力量
registerSkill('lifeDeal', {
  ai:'chase', beamColor:'255,214,120', init:(s)=>s.cd*0.5, state:()=>({deals:0, form:0, unit:0, spd:0, flash:0}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('拿命换力量','Trades life for power'), L('一共四次','Four deals')],
  deal(f, s){ const k=f.sk; k.deals++; if(!k.unit) k.unit=f.maxHp/4;
    if(k.deals<4) f.maxHp=Math.max(1, f.maxHp-k.unit);                                 // 前三次各交出四分之一的命，第四次路鸣泽没有收走
    f.hp=Math.max(f.hp, f.maxHp*s.heal); k.form=s.dur; k.flash=0.8; f.stunT=0; f.silT=0; f.slowT=0; },
  canRevive(f, s){ return f.sk.deals<4; }, onRevive(f, s){ f.c.def.deal(f, s); },
  tick(f, dt, s){
    const k=f.sk; if(!k.spd) k.spd=f.speed; if(k.flash>0) k.flash-=dt;
    if(k.form<=0 && k.deals<4 && f.hp<=f.maxHp*s.line) this.deal(f, s);
    const on=k.form>0; if(on) k.form-=dt;
    f.dmgMult = on ? 1+s.power+s.more*(k.deals-1) : 1; f.speed=k.spd*(on?1.35:1);
    basicAttack(f, dt, s, {cd:on?s.cd*0.6:s.cd});
  },
  draw(f, ctx, s){
    const k=f.sk; for(let i=0;i<4;i++){ const a=-1.571+i*1.571; ctx.beginPath(); ctx.arc(f.x,f.y,f.r+7,a+0.12,a+1.45); ctx.strokeStyle = i>=k.deals ? 'rgba(255,214,120,.95)' : 'rgba(130,130,145,.35)'; ctx.lineWidth=3; ctx.stroke(); }      // 四段：还剩几份命
    if(k.flash>0){ ctx.beginPath(); ctx.arc(f.x,f.y,f.r+10+(0.8-k.flash)*70,0,6.283); ctx.strokeStyle=`rgba(255,214,120,${k.flash/0.8})`; ctx.lineWidth=4; ctx.stroke(); }
  }
});
registerHero({ id:'lumingfei', pack:3, color:'#ffd678', emblem:'quarter', name:'路明非', src:'龙族',
  size:'中', hpRaw:80, speed:'中', contact:'低', revive:{hpFrac:0.01, times:4},
  skill:{type:'lifeDeal', dmg:'中', range:'中', cd:1.05, line:0.3, heal:0.5, dur:3.2, power:0.3, more:0.2},
  desc:'四分之一的命：血量掉到三成，或者被打倒的那一刻，他和路鸣泽做一次交易，血量回到一半，接下来3.2秒跑得更快、出手更快、伤害多三成。一共四次，每次比上次再多两成。前三次每次都要交出四分之一的血量上限，第四次没有收走。',
  i18n:{name:'Ricardo M. Lu', short:'Ricardo', py:'Lu Mingfei', src:'Dragon Raja',
    desc:'A quarter of his life: at 30% HP, or the moment he falls, he strikes a deal with Lu Mingze. HP returns to 50%, and for 3.2s he moves and attacks faster with 30% more damage. He has four deals, each 20% stronger than the last. The first three each cost a quarter of his max HP; the fourth was never collected.'} });
