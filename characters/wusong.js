// characters/wusong.js  武松《水浒传》三碗不过冈，他喝了十八碗：越醉越能打，喝满了就打虎
registerSkill('drunkFist', {
  ai:'chase', beamColor:'225,150,90', init:(s)=>s.cd*0.5, state:(s)=>({bowls:0, w:s.sip, gulp:0, combo:0, who:null}),
  cd:(f,s)=>({t:f.sk.w, total:s.sip}),
  badges:(s,L,T)=>[L('越喝越能打','Stronger with drink'), L('十八碗打虎','Tiger-slaying fists')],
  tick(f, dt, s){
    const k=f.sk; if(k.gulp>0) k.gulp-=dt;
    if(k.combo>0){ k.who=k.who&&k.who.alive()?k.who:f.nearestEnemy(); f.dodgeP=0; f.dmgMult=1; k.t-=dt; if(k.t<=0 && k.who){ const e=k.who, d=Math.hypot(e.x-f.x,e.y-f.y)||1, m=d-e.r-f.r-2; if(m>0 && m<170){ f.x+=(e.x-f.x)/d*m; f.y+=(e.y-f.y)/d*m; } if(m<170){ hitSingle(e, tier('dmg',s.dmg)*s.fist, f); if(!e.c.unstoppable) e.stunT=Math.max(e.stunT,0.22); k.beam={x:e.x,y:e.y,t:0.14,fin:1}; k.t=0.16; if(--k.combo<=0){ k.who=null; k.bowls=s.left; k.t=s.cd; } } else k.t=0.05; } if(k.beam && (k.beam.t-=dt)<=0) k.beam=null; return; }
    k.w-=dt; if(k.w<=0){ k.w=s.sip; k.gulp=0.35; k.bowls++; }
    f.dmgMult=1+k.bowls*s.power; f.dodgeP=k.bowls*s.sway; const tg=f.nearestEnemy();
    if(k.bowls>=18 && tg && Math.hypot(tg.x-f.x,tg.y-f.y)<130+tg.r && okCast(f)){ k.bowls=18; k.combo=s.blows; k.t=0; k.who=tg; return; } if(k.bowls>18) k.bowls=18;
    basicAttack(f, dt, s);
  },
  draw(f, ctx, s){
    const k=f.sk, n=k.bowls; for(let i=0;i<18;i++){ const g=-1.571+(i-8.5)*0.2, on=i<n, x=f.x+Math.cos(g)*(f.r+13), y=f.y+Math.sin(g)*(f.r+13); ctx.beginPath(); ctx.arc(x,y,2.6,0,3.1416); ctx.closePath(); ctx.fillStyle=on?'rgb(232,176,110)':'rgba(130,125,135,.35)'; ctx.fill(); }
    if(k.gulp>0){ const x=f.x+f.r*0.7, y=f.y-f.r*0.3; ctx.save(); ctx.translate(x,y); ctx.rotate(-0.9); ctx.beginPath(); ctx.arc(0,0,8,0,3.1416); ctx.closePath(); ctx.fillStyle='rgb(196,150,100)'; ctx.fill(); ctx.strokeStyle='rgb(80,50,30)'; ctx.lineWidth=1.4; ctx.stroke(); ctx.restore(); }
  }
});
registerHero({ id:'wusong', pack:4, color:'#c98b5a', emblem:'winebowl', name:'武松', src:'水浒传',
  size:'大', hp:'中', speed:'中', contact:'中',
  skill:{type:'drunkFist', dmg:'中', range:'中', cd:0.79, sip:0.75, power:0.035, sway:0.012, blows:7, fist:0.65, left:6},
  desc:'三碗不过冈：每0.75秒喝一碗酒，每碗多3.5%的伤害，脚步也更飘，单体攻击有1.2%打不中他。喝满18碗，一靠近敌人就按住连打七拳，像打虎那样，打的时候对方动不了。打完酒醒一些，从第6碗接着喝。',
  i18n:{name:'Wu Song', src:'Water Margin',
    desc:'Eighteen bowls: he drinks a bowl every 0.75s. Each adds 3.5% damage and makes him sway, so single-target attacks miss 1.2% more often. At eighteen bowls, once an enemy is near he pins it down and lands seven punches in a row, the way he killed the tiger, and it cannot move meanwhile. Then he sobers up to six bowls.'} });
