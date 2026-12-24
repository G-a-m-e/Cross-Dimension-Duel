registerSkill('cellRanged', {
  ai:'kite',                  
  init:(s)=>s.fireCD,
  cd:(f,s)=>({t:f.sk.t, total:s.fireCD}),
  badges:(s,L,T)=>[L('远程'+s.bulletDmg,'Ranged '+s.bulletDmg), L('每掉20%血分裂','Splits per 20% HP lost'), L('最多5个细胞','Up to 5 cells')],
  tick(f, dt, s){              
    f.sk.t-=dt;
    if(f.sk.t<=0){
      const tg=f.nearestEnemy();
      if(tg){ const a=Math.atan2(tg.y-f.y,tg.x-f.x), sp=s.bulletSpeed||470;
        bullets.push({x:f.x,y:f.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,
          team:f.team, dmg:s.bulletDmg*f.dmgMult, life:2, speed:sp}); }
      f.sk.t=s.fireCD;
    }
  }
});

registerHero({ id:'drcell', color:'#3b5bdb', emblem:'cell', name:'细胞博士', src:'原创.哈利',
    size:'中', hp:'中', hpRaw:280, contact:'低', contactRaw:0, speed:'中', kiteDist:170,
    mechanic:'mitosis',                                        // 机制写在 mechanics/mitosis.js
    mechParams:{ splitFrac:0.20, maxSplits:4, cap:8, dieHp:2, repel:150 },
    skill:{type:'cellRanged', fireCD:0.9, bulletDmg:8, bulletSpeed:470},
    desc:'细胞分裂：整个菌落每累计掉初始血量的20%，血最多的那个细胞就对半分裂成两个（血量守恒）并互相弹开，最多分裂4次、同时5个细胞。本体280血、8点远程伤害，会正常掉血。群攻一次打中多个，清得快；单体攻击只能一个个点掉。',
    i18n:{name:'Dr. Cell', src:'Original by Harry',
    desc:'Mitosis: every time the colony has lost another 20% of its starting HP, its healthiest cell splits into two (HP is conserved) and the pair repel apart, up to 4 splits, 5 cells at once. 280 HP, 8 ranged damage, and it takes damage normally. AoE hits several cells and clears them fast; single-target attackers have to pick them off one by one.'} });
