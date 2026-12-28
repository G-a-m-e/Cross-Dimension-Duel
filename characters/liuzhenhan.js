// characters/liuzhenhan.js  刘震撼《兽血沸腾》战争祭祀：一首战歌接一首，全队都听得见
registerSkill('warSong', {
  ai:'chase', beamColor:'255,170,90', init:(s)=>s.cd*0.5, state:()=>({song:0, left:0, notes:0}),
  cd:(f,s)=>({t:f.sk.left, total:s.each}),
  badges:(s,L,T)=>[L('四首战歌轮着唱','Four war songs'), L('全队生效','Whole team')],
  tick(f, dt, s){
    const k=f.sk; if(k.left<=0) k.left=s.each; k.left-=dt; k.notes+=dt; if(k.left<=0){ k.song=(k.song+1)%4; k.left=s.each; }
    for(const a of fighters){ if(!a.alive() || a.team!==f.team || (a!==f && Math.hypot(a.x-f.x,a.y-f.y)>s.radius+a.r)) continue;
      if(k.song===3){ a.hp=Math.min(a.maxHp, a.hp+a.maxHp*s.heal*dt); continue; }
      if(a.boT>0.15) continue; a.boT=0.12; a.boP=k.song===0?1+s.power:1; a.boS=k.song===1?1+s.haste:1; a.boK=k.song===2?1-s.guard:1; }
    basicAttack(f, dt, s, {cd:k.song===1?s.cd*0.75:s.cd});
  },
  draw(f, ctx, s){
    const k=f.sk, C=['255,110,80','110,205,255','230,200,120','120,235,150'][k.song], u=(k.notes*0.7)%1; ctx.beginPath(); ctx.arc(f.x,f.y,f.r+u*(s.radius-f.r),0,6.283); ctx.strokeStyle=`rgba(${C},${0.45*(1-u)})`; ctx.lineWidth=3; ctx.stroke();
    if(k.song===2){ ctx.beginPath(); ctx.ellipse(f.x,f.y,f.r+9,f.r+9,0,0,6.283); ctx.fillStyle=`rgba(${C},.16)`; ctx.fill(); ctx.strokeStyle=`rgba(${C},.9)`; ctx.lineWidth=2; ctx.stroke(); for(let i=0;i<6;i++){ const g=i*1.047; ctx.beginPath(); ctx.moveTo(f.x+Math.cos(g)*f.r*0.95,f.y+Math.sin(g)*f.r*0.95); ctx.lineTo(f.x+Math.cos(g)*(f.r+9),f.y+Math.sin(g)*(f.r+9)); ctx.stroke(); } }
    for(let i=0;i<4;i++){ const w=(k.notes*0.55+i/4)%1, x=f.x+Math.sin(i*2.3+k.notes*2)*f.r*1.3, y=f.y-f.r*0.4-w*34; ctx.fillStyle=ctx.strokeStyle=`rgba(${C},${1-w})`; ctx.lineWidth=1.6; ctx.beginPath(); ctx.ellipse(x,y,3.4,2.5,-0.4,0,6.283); ctx.fill(); ctx.beginPath(); ctx.moveTo(x+3,y-1); ctx.lineTo(x+3,y-11); ctx.lineTo(x+7,y-8); ctx.stroke(); }
  }
});
registerHero({ id:'liuzhenhan', pack:4, color:'#e69a58', emblem:'warhorn', name:'刘震撼', src:'兽血沸腾',
  size:'大', hp:'中', speed:'中', contact:'中',
  skill:{type:'warSong', dmg:'中', range:'中', cd:0.95, each:2.6, radius:170, power:0.7, haste:0.3, guard:0.35, heal:0.08},
  desc:'战歌：四首歌轮着唱，每首2.6秒，自己和身边的队友都有效。第一首伤害多七成；第二首跑得快三成；第三首是龟吸领域，少受三成半的伤害；第四首是元素之泉，一直回血。',
  i18n:{name:'Richard', py:'Liu Zhenhan', src:'Boiling Beast Blood',
    desc:'War songs: he sings four in turn, 2.6s each, and they reach himself and nearby allies. The first adds 70% damage; the second 30% speed; the third is the Turtle Domain, cutting damage taken by 35%; the fourth is the Elemental Spring, healing steadily.'} });
