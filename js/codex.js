// js/codex.js  百科：每个角色的描述、应对方法、评价。右上角「百科」打开。
// 角色文件里的 desc 只写技能怎么运作；怎么对付他、好不好用，都写在这里。选人界面默认不显示这两样，设置里可以打开。
// 每行：id:[应对方法中文, 英文, 评价中文, 英文]，没有评价就只写前两个。
const CODEX_TEXT={
  jishi:["别跟他硬撞。用减速、束缚或护盾拖住他，或者保持距离慢慢磨。", "Do not trade rams with him. Slow, bind or shield against him, or keep your distance and wear him down.", "没有技能，全靠身板。", "No skill at all, just raw stats."],
  jining:["齐射打完、六把剑重新长出来之前是空窗，这时候贴上去。血厚的能硬吃一轮，召唤物和分身能替你挡剑。", "Close in after a volley, before the six swords grow back. Tanks can absorb a round, and summons can soak up the blades."],
  xiaoyan:["火莲飞得慢，拐弯也慢，横着走能躲开。队友别站在一起。", "The lotus is slow and turns wide, so move sideways. Do not stand next to your allies."],
  hanli:["他掉到半血会跑去回血，这时候要追得上。跑得快的、远程的、能减速的都合适。", "At half HP he runs off to heal, so bring speed, range or a slow and do not let him go."],
  shihao:["化身存在的4秒里先打掉化身，合一的那口血他就拿不到了。范围伤害能同时打到两个。", "Kill the other self within its 4 seconds and he gets nothing back. Area damage hits both at once."],
  tangsan:["被缠住以后离队友远一点，别传染。能解控的、出手看距离不看走位的不怕他。", "Once bound, stay away from allies so it does not spread. Heroes who cleanse, or who can hit from where they stand, mind it least.", "血厚，人越多越能缠成一片。", "Tanky, and better the bigger the crowd."],
  luofeng:["一开打就全力打他，要在蓄满之前打完。能复活的、单次伤害有上限的、能挡一次攻击的，可以吃下这一刀。", "Go all in from the first second and finish before the charge does. Heroes who revive, cap single hits or block one attack can survive the blow.", "蓄满之前几乎没有威胁，蓄满就是一条命。", "Harmless until the charge is full, then it costs a life."],
  klein:["范围伤害和爆炸不会被他闪掉。单体攻击遇上他闪避的时候先留着，等占卜的光圈消失再打。", "Area damage and explosions ignore his evasion. Hold single-target hits until the ring around him fades."],
  panyue:["要在3秒之内打穿整面护盾，零碎的伤害没有用。能无视护盾的、能打出巨大一击的最合适。看到落岳的圈就走开。", "Break the whole shield inside 3 seconds; chip damage is wasted. Shield-piercing or huge single hits work best. Walk out of the falling peak marker."],
  zhaoqianye:["他要靠近才吸得到血，保持距离他就回不上来。近战的话要一口气打完，别跟他慢慢换血。", "He has to be close to drain, so keep away and he cannot heal. In melee, finish him in one burst instead of trading.", "贴得住人就越打越活。", "The more he can stay on someone, the longer he lives."],
  linlei:["队友之间拉开距离，连锁就传不起来。单挑时他没有额外的好处。", "Spread out so the chain has nowhere to jump. One on one he gets nothing extra.", "单挑一般，人越多越强。", "Average in a duel, stronger with every extra enemy."],
  fangli:["血量别停在35%附近：要么赢在那之前，要么用回血拉上去。能复活的不怕他。", "Do not hover around 35% HP: win before that, or heal back above it. Heroes who revive do not mind him.", "专治残血。", "Made for finishing the wounded."],
  yefan:["爆发以他自己为中心，不靠近就打不到。尽早打完，拖久了伤害翻倍。", "The burst is centred on him, so stay out of it. Finish early, because his damage doubles over time."],
  qinmu:["诸神8秒就散，绕过去直接打他本人。范围伤害能一次清掉两尊。", "The gods vanish after 8s, so go around them and hit him. Area damage clears both at once.", "自己脆，靠随从铺场。", "Fragile himself; he wins by filling the field."],
  wanglin:["他会自己闪到你身边，等他来了再还手。留一手对付复活之后的半条命。", "He will blink to you, so hit back when he lands. Keep something for the second life at half HP."],
  guchensha:["先打他，别让他吃到第一个阵亡。单挑时他叠不起来。", "Focus him before anyone falls. In a duel he never gets to stack.", "人越多越容易滚雪球。", "Snowballs in big fights."],
  luli:["最后那三成血要一口气打掉，别让他在残血的时候慢慢打。背后留点空地，免得被震到墙边。", "Take the last third of his HP in one go instead of letting him fight on low health. Keep open space behind you.", "残血才是他的主场。", "Low HP is where he does his best work."],
  liqiye:["秒杀和大爆发对他没用，用攻速快、次数多的打法。别和队友站成一条线。", "One-shots and burst are wasted on him; use many fast hits. Do not line up with your allies.", "所有一刀流的克星。", "The answer to every one-hit hero."],
  shiyu:["契约兽越活越强，趁早绕过去打他本人。打掉契约兽只能换来6秒。", "The beast grows the longer it lives, so get past it early and hit him. Killing it only buys 6 seconds.", "本体躲在后面指挥。", "He gives orders from the back."],
  zhangyan:["反震窗口开着的2.6秒先别出重手。用小而多的伤害打他，弹回来的也少。", "Hold heavy hits during the 2.6s counter window. Many small hits send back much less.", "对手越猛，他越赚。", "The harder you hit, the more he profits."],
  suming:["烛火亮着的3秒是最危险的时候，离他和他的队友远一点。", "The 3 seconds the candle burns are the dangerous ones; stay away from him and his team.", "混搭队里的伤害放大器。", "A damage amplifier for mixed teams."],
  jiangnan:["先打掉他，全队的加成就没了。或者把对面引到光环外面打。", "Take him out first and the whole team loses the bonus, or pull the fight outside his aura.", "单挑平庸，混搭队里是核心。", "Average alone, the heart of a mixed team."],
  fanghan:["开局就全力打他，血量上限还没涨起来。", "Go all in at the start, before his max HP has grown.", "开局普通，越往后越难杀。", "Ordinary early, very hard to kill late."],
  liyue:["他只能退回4秒前的样子，所以要么一口气打死，要么刚回溯完就接着打。", "He only goes back 4 seconds, so either kill him in one burst or press on right after a rewind.", "会读秒的人才用得好。", "Rewards players who can count seconds."],
  fangyuan:["前十几秒他最弱，要趁早。每次倒流之后马上接着打，他一共只能用五次。", "He is weakest in the first ten-odd seconds, so strike early. Press on after every rewind; he only has five.", "别人一次次被推回去，只有他一路变强。", "Everyone else is pushed back again and again while he keeps growing."],
  drcell:["范围伤害一次能打中好几个。单体攻击就集中打一个，别平均分。", "Area damage hits several cells at once. With single-target attacks, focus one cell at a time."],
  menghao:["靠撞人的角色几乎不受影响。靠技能的要赶在他出手之前先放。", "Rammers barely notice him. Skill users should cast before his strike lands.", "专克靠技能吃饭的角色。", "Shuts down heroes who live by their skill."],
  ningque:["贴脸只有六成伤害，靠近他最安全。躲在柱子后面或者用召唤物挡箭，13支射完他就没有别的手段了。", "Point-blank arrows do only 60%, so close in. Hide behind pillars or let summons take the arrows; after 13 he has nothing left.", "箭射完就只剩一身弱撞击。", "Once the arrows run out, only a weak ram remains."],
  lindong:["黑洞一开就往外跑，跑得快的能挣出去。隔着距离打他，他不好还手。", "Run outward the moment the hole opens; fast heroes break free. Hit him from range, where he answers poorly."],
  baixiaochun:["在他两次吃丹之间集中打，别留时间给他吃到回春丹。看到炸炉就离开他身边。", "Burst him between pills so he cannot count on a Heal. Step away from him in case the furnace blows.", "同一场对局，手气好坏差很多。", "The same matchup swings a lot on luck."],
  lihuowang:["他每次出手都在扣自己的血，拖一拖他自己就残了。最后一段血要一口气打掉，那时候他最疼。", "Every strike costs him HP, so stalling works in your favour. Finish the last stretch quickly, since that is when he hits hardest.", "伤害高，拿命换的。", "High damage, paid for with his own life."],
  chenpingan:["地上的线变红就锁死方向了，这时往旁边走就能躲开。别和队友站成一条线。", "When the line turns red its direction is locked, so step sideways. Do not line up with your allies."],
  handong:["远程被关住也能照样还手。近战要在被关之前就贴住他，让他也站在笼子旁边。", "Ranged heroes can shoot back from inside. Melee heroes should already be on him when the cage rises."],
  gaowen:["别站在炮台堆里打。引他离开阵地，或者等10秒让炮台自己报废。", "Do not fight inside the turret nest. Draw him away, or wait 10s for the turrets to break down.", "守着炮台打阵地战。", "Fights from inside his own gun line."],
  chenchangsheng:["脚下出现剑阵就马上走出去，别站在里面对打。跑得快的吃不了几下。", "Leave the array the moment it appears instead of trading inside it. Fast heroes barely feel it."],
  chufeng:["减速和束缚对他撑不久，断一次枷锁就清掉。最后两档要连着打过去，别停下来。", "Slows and binds do not last; every broken shackle clears them. Push through his last two tiers without a pause.", "越打越凶。", "Gets fiercer as he gets hurt."],
  zhangruochen:["靠撞击、不靠冷却的角色不怕他。躲不开就贴上去，他自己伤害不高。", "Heroes who ram and do not rely on cooldowns ignore his mark. You cannot outrange him, so close in; he hits softly.", "伤害不高，靠拖慢对面的节奏赢。", "Low damage; he wins by slowing you down."],
  mofan:["看他头顶的圆点：影系那一下他会短暂躲开单体攻击，先别交重手。", "Watch the dot above him: after a Shadow cast he briefly dodges single-target hits, so hold your big one."],
  qinyu:["用斩杀和大爆发，一口气打完就没得回。慢慢磨很费劲。", "Executes and burst leave nothing to heal. Slow chip damage is hard work.", "血厚又能回，磨起来很累。", "Tanky and self-mending, a chore to grind down."],
  tengqingshan:["先算上已经打进身体里的劲，别以为自己血还多。拉开距离，别让他连着叠好几层。", "Count the force already inside you before deciding you are healthy. Keep your distance so he cannot stack layers."],
  xueying:["在领域外面打他，减速和减伤都吃不到。近战要么一口气打完，要么别进去。", "Fight from outside the field and neither penalty applies. In melee, finish fast or stay out."],
  chennan:["被拴住就别想着跑，转头跟他打。近战本来就要贴着他，基本不亏。", "Once chained, turn and fight instead of running. Melee heroes lose very little."],
  zhangxiaofan:["速战速决，挨他的次数越少越好。伤害靠毒、靠召唤物的不太怕被偷。", "End it fast and take as few hits as you can. Poison and summons care less about stolen damage.", "拖得越久差距越大。", "The gap widens the longer it lasts."],
  xuqian:["天地一刀斩之后他会脱力0.8秒，这时候打他。单体攻击有两成会落空，范围伤害不会。", "Hit him during the 0.8s of exhaustion after the finishing blade. One in five single-target hits misses; area damage does not.", "同一场对局，运气好坏差很多。", "The same matchup swings a lot on luck."],
  zhouyuan:["远程直接隔着源纹打他。近战绕开地上的纹路，或者让召唤物先踩。", "Shoot him from across the runes. In melee, walk around them or let summons trigger them first.", "追他的人不是绕路就是吃雷。", "Whoever chases him goes around or gets blown up."],
  linming:["别背对墙和柱子站，到空旷的地方打。", "Never stand with a wall or pillar behind you; fight in the open.", "窄图和柱子多的图里特别凶。", "Brutal on narrow maps and maps full of pillars."],
  duwei:["他三发打完要重新攒，这段空窗贴上去打。攒满的时候留在射程外面。", "After three shots he has to recharge, so close in then. While he is full, stay out of reach."],
  lvshu:["尽早打完。零碎的小伤害只会给他攒情绪值，要打就打重的。", "Finish early. Small hits only feed him points, so make each one count.", "开局普通，仗打得越久果实越多。", "Ordinary at first; long fights mean more fruit."],
  lichangshou:["别追着纸人打，也别站在毒雾里。绕过去找他本人，他自己不耐打。", "Ignore the decoys and stay out of the poison. Go around and find him; he cannot take much.", "稳健。", "Steady."],
  songshuhang:["豆豆只待5秒，躲开就行。别站在他和狂刀三浪那一刀的直线上。", "Doudou only stays 5s, so just avoid him. Do not stand in the straight line of Mad Saber's cut.", "来的是谁全看运气。", "Who shows up is pure luck."],
  qinwentian:["用范围伤害和持续伤害，星魂挡不住。单体攻击就先用小的把三颗打掉，再上重的。", "Area and damage-over-time effects go straight through. Otherwise strip the three souls with small hits before the big one.", "专克一刀流。", "A wall against one-big-hit heroes."],
  linfeng:["让召唤物和分身替你挨咬。血少的角色被吞掉的也少。", "Let summons take the bites. Heroes with little HP also lose less.", "血越厚的对手被吞得越多。", "The tankier the target, the more he eats."],
  zhongyue:["时不时跑出射程，或者让队友、召唤物换到前面，光束就得从头照。", "Step out of range now and then, or let an ally or summon take the front, and the beam starts over."],
  mengqi:["入魔时他多挨三成伤害，重手都留在这时候打。半血以下他会回血，别停手。", "In demon form he takes 30% more, so spend your big hits then. Below half he heals, so do not let up.", "前半管血凶，后半管血难啃。", "The first half hits hard, the second half will not die."],
  lusheng:["前十秒必须压着打，这时候他血少、手短、打得慢。", "Press him hard for the first ten seconds, while he is fragile, short-armed and slow.", "前十秒全场最弱，拖久了没人打得过。", "Weakest on the field for ten seconds, a monster after that."],
  weihe:["他破满四次要14秒，要在那之前分出胜负。", "Four breakthroughs take 14 seconds; settle it before then.", "不是慢慢变强，是一档一档地跳。", "He does not grow gradually; he jumps a tier at a time."],
  yien:["看到虚线圈，先用一下轻的把预知骗掉，再出重手。范围伤害和持续伤害他预知不了。", "When the dashed ring is up, spend a light hit on it before the heavy one. Area and damage-over-time effects cannot be foreseen.", "专克出手慢、一下很重的对手。", "Built to beat slow, heavy hitters."],
  huaishi:["躲没有用，直接冲上去打他，越早越好。拖下去只会越烧越疼。", "Hiding does nothing, so go straight at him as early as you can. The burn only gets worse.", "他本人只是个普通近战。", "An ordinary brawler apart from the sun."],
  fangping:["速战速决，开局他只是个普通近战。", "Finish quickly; at the start he is only an ordinary brawler.", "稳定地变强，不看运气。半分钟后血量和伤害都比开局多七成左右。", "Steady growth with no luck involved. Half a minute in, health and damage are both up by about 70%."],
  liyao:["铠碎了以后别停手，3.5秒里只要打中一下，他就得重新等。", "Once the armor breaks, keep hitting. One hit every 3.5s is enough to stop him reforging."],
  renxiaosu:["不停地打中他，他就完不成「2.5秒不掉血」那种任务。拉开距离，他也凑不满三次命中。", "Keep hitting him and he never gets his 2.5s without damage. Keep your distance and he cannot land three in a row.", "任务做得顺就越打越强。", "When the tasks flow, he snowballs."],
  leilin:["让召唤物或队友换到他面前，他就得重新扫。单挑的话趁前2.5秒多打几下。", "Put a summon or ally in front of him and the scan starts over. In a duel, use the first 2.5s.", "单挑占便宜，对一群人吃亏。", "Strong in a duel, weak against a crowd."],
  yangjian:["别让最脆的队友离他最近，他拉的是最近的那个。被拉进去就正面打，跑不出去。", "He takes whoever is nearest, so keep fragile allies back. Once inside, fight; there is no way out.", "专门把一个人单独拎出来打。", "Made to pull one enemy out and fight it alone."],
  xuqing:["毒不会消退，拖下去一定输，开局就要冲上去。别指望靠回血。", "The poison never fades, so stalling always loses. Rush him early and do not count on healing.", "前几秒几乎没威胁，专克靠回血和拖时间的对手。", "Harmless for a few seconds, then deadly to anyone who heals or stalls."],
  yichen:["别用零碎的伤害把他打得半死不活，痛苦攒满那一链要掉两成血。一口气打完，或者隔着距离打。", "Do not leave him half dead on chip damage; at full Pain the lash takes 20% of your HP. Finish in one go or from range."],
  william:["翻面的1.6秒里停手，不然是在给他回血；翻面一结束马上打。用重的一击，别用小刀慢慢割。", "Stop attacking during the 1.6s flip or you heal him, then strike the moment it ends. Use heavy hits, not chip damage.", "慢慢割只会把他越养越大。", "Chip damage only feeds him."],
  myers:["他走得慢，保持距离打。控制技能对他没用，别浪费。记得他会站起来一次。", "He walks slowly, so keep your distance. Do not waste control effects on him, and remember he gets up once.", "跑得过他就能赢，跑不过就没了。", "Outrun him and you win; fail to and you are done."],
  yuanzu:["远程站在场地中间打他。近战要从场地中间的方向贴过去，别被推到墙边。", "Shoot him from the middle of the arena. In melee, approach so that his push does not send you into the wall."],
  yuan:["前几秒他只有两三道，尽早打完。能反伤的很克他，他每一道都算一次命中。", "He has only two or three bolts early on, so finish fast. Reflecting damage works well, since every bolt counts as a hit."],
  luangu:["要在他攒出下一次复活之前连着杀两回。躺着的时候打不着他，站到旁边等他起来。", "Kill him twice before the next revive is banked. Nothing hits him while he is down, so wait beside him.", "开局全场最弱，血少、打人不疼，只是跑得快。由人操控时最多存两次复活。", "The weakest on the field at the start: fragile, soft-hitting, only fast. Under player control he can bank at most two revives."],
  wushi:["站远一点，钟声够不着。近战在8秒快到的时候先退开。", "Stay back and the bell cannot reach you. In melee, step away as the 8s come round.", "贴着他打的近战最吃亏。", "Brawlers in his face suffer most."],
  henren:["别拖，场上掉的血越多她越强。多人局里先集火她。", "Do not stall; every bit of HP lost on the field feeds her. In team fights, focus her first.", "队友越能打，她长得越快。", "The harder her team hits, the faster she grows."],
  huoyuhao:["混乱的时候技能照样能放，别停手。身边别有熔岩，免得自己走进去。", "You can still cast while confused, so keep going. Stay clear of lava so you do not wander into it.", "专门打断追他的人和想保持距离的人。", "Breaks up both chasers and kiters."],
  tianyan:["他2.2秒只能算一次，出手快、次数多的他算不过来。靠撞人的角色没有出手动作，他也读不到。", "He reads one move every 2.2s, so fast, frequent attacks get through. Rammers have no cast for him to read.", "一招一招慢慢打的最怕他。", "Slow, deliberate fighters fear him most."],
  mrwind:["开局他几乎没有伤害，要趁早打完。减速和束缚能打断他的势头。", "He barely hurts at the start, so finish early. Slows and binds take away his momentum.", "前几秒像挠痒，半分钟后是一颗炮弹。由人操控时，4秒没撞到人就暂停加速。", "A tickle at first, a cannonball half a minute in. Under player control he stops accelerating after 4s without touching an enemy."],
  mengchuan:["别追，等他穿过来落地再还手。穿的那一瞬间打不中他。", "Do not chase; hit back when he lands. He cannot be hit during the dash itself.", "他总是出现在你背后，追他的人一直在掉头。", "He is always behind you; whoever chases him keeps turning around."],
  duncan:["别带召唤物去打他。贴上去，他的火只能慢慢烧。", "Do not bring summons. Get in close; his fire only burns slowly.", "对面小弟越多他越强，没有小弟就是个普通远程。", "The more minions you bring, the stronger he is. Against none he is an ordinary ranged hero."],
  fanxian:["躲到柱子后面，或者让召唤物挡在枪线上。看到红线锁住自己有1.2秒可以反应。", "Hide behind a pillar or keep a summon on the line. You have 1.2s to react once the red line locks."],
  hanxiao:["机甲快爆的时候退开。他弹出来的7秒里最脆，追上去打完。", "Back off as the mech is about to break. He is at his weakest for the 7s after ejecting, so chase him down."],
  muchen:["金身的3.5秒里躲开，等收了再打。", "Stay away for the 3.5s of golden body and attack once it ends.", "金身之外只是个普通近战。", "Outside the golden body he is an ordinary brawler."],
  zhengzha:["一口气打掉，别把他打残了又放跑。每解一阶会回5%血，中途停手很亏。", "Burst him down in one go and never leave him wounded and alive. Each stage heals 5%, so pausing costs you.", "开局只是个普通近战，残血时是全场最凶的一个。", "An ordinary brawler at first, the fiercest on the field when nearly dead."],
  qinyun:["别高速冲向他，那是自己往剑尖上撞。开局他弱，用减速和束缚缠住他，尽早打完。", "Do not charge at him; you only add to the stab. He is weak early, so slow or bind him and finish fast.", "前期弱，越拖越强。由人操控时，4秒没戳到人就暂停成长。", "Weak early, stronger the longer it lasts. Under player control growth pauses after 4s without a stab."]
};
const CODEX=(function(){
  const g=id=>document.getElementById(id), read=(k)=>{ try{ return localStorage.getItem(k)==='1'; }catch(e){ return false; } };
  const show={ tip:read('ctdz_tip'), note:read('ctdz_note') };                 // 选人界面上显不显示
  const tip=c=>{ const t=!c.custom && CODEX_TEXT[c.id]; return t ? L(t[0],t[1]) : ''; }, note=c=>{ const t=!c.custom && CODEX_TEXT[c.id]; return t && t[2] ? L(t[2],t[3]) : ''; };
  const el=(t,p,...k)=>{ const e=document.createElement(t); Object.assign(e,p||{}); k.forEach(c=>c&&e.append(c)); return e; };
  const line=(name,text,cls)=>text ? el('div',{className:'cx '+cls}, el('b',{textContent:name}), text) : null;
  const tipLine=c=>line(L('应对','Counter'),tip(c),'tip'), noteLine=c=>line(L('评价','Verdict'),note(c),'say');
  let q='';
  function open(){ q=''; draw(); g('codexpanel').style.display='flex'; }
  function close(){ g('codexpanel').style.display='none'; }
  function draw(){
    const b=g('codexbox'), list=el('div',{className:'cxlist'}), all=ROSTER.filter(c=>!c.remote).sort((x,y)=>heroSortKey(x).localeCompare(heroSortKey(y))); b.innerHTML='';
    const fill=()=>{ list.innerHTML=''; const k=q.trim().toLowerCase(), hit=all.filter(c=>heroMatch(c,k));
      for(const c of hit){ const tags=el('div',{className:'badges'}); tags.innerHTML=badgeRow(c);
        const d=el('div',{className:'cxrow'}, heroAvatar(c,44), el('div',{}, el('div',{}, el('span',{className:'nm',textContent:cName(c)}), el('span',{className:'src',textContent:cSrc(c)})), tags, el('div',{className:'cxd',textContent:cDesc(c).replace(/\*\*/g,'')}), tipLine(c), noteLine(c))); d.dataset.id=c.id; list.append(d); }
      if(!hit.length) list.append(el('div',{className:'note',textContent:L('没有找到这个角色','No heroes match')})); };
    const s=el('input',{type:'text', placeholder:L('搜索名字或书名','Search name or source'), oninput:()=>{ q=s.value; fill(); }}); s.onkeydown=e=>e.stopPropagation();
    b.append(el('h2',{className:'sethead'}, el('span',{textContent:L('百科','Codex')}), el('button',{textContent:L('关闭','Close'), onclick:close})), s, list); fill(); }
  // 选人卡片下面加的那几行
  function card(box, c){ if(show.tip){ const t=tipLine(c); if(t) box.append(t); } if(show.note){ const t=noteLine(c); if(t) box.append(t); } }
  function set(k,v){ show[k]=!!v; try{ localStorage.setItem('ctdz_'+k, v?'1':'0'); }catch(e){} renderList('L'); renderList('R'); }
  g('codex').onclick=open; g('codexpanel').addEventListener('pointerdown', e=>{ if(e.target===g('codexpanel')) close(); });
  addEventListener('keydown', e=>{ if(g('codexpanel').style.display==='flex' && e.key==='Escape'){ close(); e.stopImmediatePropagation(); } }, true);
  return { open, close, card, set, show, tip, note };
})();
