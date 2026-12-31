// characters/luxiaofeng.js  陆小凤《陆小凤传奇》灵犀一指：两根手指一夹，天下没有他接不住的兵器
registerSkill('twoFingers', {
  ai:'chase', beamColor:'240,205,130', init:(s)=>s.cd*0.5, state:()=>({w:0, had:false, clip:null}),
  cd:(f,s)=>({t:f.sk.had?0:Math.max(0,f.sk.w), total:s.ready}),
  badges:(s,L,T)=>[L('灵犀一指','Spirit-Rhino Finger'), L('夹住再还手','Catch and counter')],
  tick(f, dt, s){
    const k=f.sk; if(k.clip && (k.clip.t-=dt)<=0) k.clip=null;
    if(k.had && !(f.blocks>0)){ k.had=false; k.w=s.ready; const e=f.nearestEnemy(); if(e && Math.hypot(e.x-f.x,e.y-f.y)<s.reach+e.r){ k.clip={e,t:0.55}; hitSingle(e, tier('dmg',s.dmg)*s.snap*f.dmgMult, f); if(!e.c.unstoppable){ e.stunT=Math.max(e.stunT,s.hold); e.silT=Math.max(e.silT,s.hold); } } }
    if(!k.had){ k.w-=dt; if(k.w<=0){ k.had=true; f.blocks=1; } }
    basicAttack(f, dt, s);
  },
  draw(f, ctx, s){
    if(f.sk.had){ const e=f.nearestEnemy(), a=e?Math.atan2(e.y-f.y,e.x-f.x):0; ctx.save(); ctx.translate(f.x+Math.cos(a)*(f.r+10),f.y+Math.sin(a)*(f.r+10)); ctx.rotate(a); for(const q of [-1,1]){ ctx.beginPath(); ctx.moveTo(-8,q*2.4); ctx.lineTo(9,q*4.2); ctx.strokeStyle='rgb(110,66,40)'; ctx.lineWidth=5.6; ctx.lineCap='round'; ctx.stroke(); ctx.strokeStyle='rgb(252,216,180)'; ctx.lineWidth=3.6; ctx.stroke(); } ctx.restore(); ctx.beginPath(); ctx.arc(f.x,f.y,f.r+5,a-0.8,a+0.8); ctx.strokeStyle='rgba(255,226,140,.8)'; ctx.lineWidth=2; ctx.stroke(); }
  },
  drawOver(f, ctx, s){ const c=f.sk.clip; if(!c) return; const e=c.e, a=Math.atan2(e.y-f.y,e.x-f.x), p=c.t/0.55, x=f.x+Math.cos(a)*(f.r+12), y=f.y+Math.sin(a)*(f.r+12), u=1-p; ctx.save(); ctx.globalAlpha=Math.min(1,p*2); for(let i=0;i<10;i++){ const g=i*0.628; ctx.beginPath(); ctx.moveTo(x+Math.cos(g)*(7+u*8),y+Math.sin(g)*(7+u*8)); ctx.lineTo(x+Math.cos(g)*(14+u*24),y+Math.sin(g)*(14+u*24)); ctx.strokeStyle='rgb(255,232,150)'; ctx.lineWidth=2.4; ctx.stroke(); } ctx.font='bold 13px sans-serif'; ctx.textAlign='center'; ctx.lineWidth=3.4; ctx.strokeStyle='rgba(40,24,8,.9)'; const t=L('夹住了','Caught'); ctx.strokeText(t,f.x,f.y-f.r-14); ctx.fillStyle='rgb(255,232,160)'; ctx.fillText(t,f.x,f.y-f.r-14); ctx.restore(); }
});
registerHero({ id:'luxiaofeng', pack:4, color:'#c4473e', emblem:'mustache', name:'陆小凤', src:'陆小凤传奇',
  size:'中', hp:'中', speed:'快', contact:'低',
  skill:{type:'twoFingers', dmg:'中', range:'中', cd:1, ready:2.2, reach:320, snap:1.1, hold:0.7},
  desc:'灵犀一指：两根手指随时准备着，下一次单体攻击不管多重都会被他夹住，一点伤也没有。夹住之后马上还一下，对方0.7秒动不了也放不出技能。接完要过2.2秒才能再接。成片的攻击他夹不住。',
  i18n:{name:'Lu Xiaofeng', src:'The Legend of Lu Xiaofeng',
    desc:'Spirit-Rhino Finger: his two fingers are always ready, and the next single-target attack, however heavy, is simply caught for no damage. He strikes back at once, and the attacker can neither move nor use skills for 0.7s. It takes 2.2s before he can catch again. Area attacks cannot be caught.'} });
