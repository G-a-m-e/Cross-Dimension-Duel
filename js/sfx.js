// js/sfx.js  打击音效：全部用 Web Audio 现场合成，不带任何音频文件。每个技能一种声音（CAST）。
// 什么时候响由 js/fx.js 决定（它已经在找「刚发生了什么」）；这里只管怎么响。不用 Math.random（对局靠它的顺序重放）。
// 实时对局：直接播。极速录制：先记下每一声的时间，录完再离线合成、编成 AAC 放进视频。
(function(){
  const KEY='ctdz_sfx', RATE=48000;
  let on=(()=>{ try{ return localStorage.getItem(KEY)!=='0'; }catch(e){ return true; } })();
  let ac=null, out=null, noise=null, last={}, recent=[], turn=0;
  const noiseOf=c=>{ const b=c.createBuffer(1, c.sampleRate, c.sampleRate), d=b.getChannelData(0); let q=7; for(let i=0;i<d.length;i++){ q=(q*16807)%2147483647; d[i]=q/1073741823.5-1; } return b; };
  const master=c=>{ const g=c.createGain(), k=c.createDynamicsCompressor(); g.gain.value=0.55; k.threshold.value=-14; k.ratio.value=6; k.attack.value=0.002; k.release.value=0.12; g.connect(k); return [g,k]; };
  function ready(){
    try{ const s=BGM.shared(); if(!s) return false; if(!ac){ const [g,k]=master(s.ac); k.connect(s.bus); out=g; noise=noiseOf(s.ac); ac=s.ac; } return true; }catch(e){ return false; } }

  // 一声 = 几层：音（频率从 f0 滑到 f1）和噪声（滤波从 f0 滑到 f1）。[类型, f0, f1, 时长, 音量, 延迟, 起音]
  const S={
    thud: [['sine',170,55,0.11,0.55,0],['lowpass',900,200,0.07,0.35,0]],
    clang:[['triangle',1250,980,0.14,0.16,0],['bandpass',3800,2600,0.05,0.22,0]],
    slash:[['bandpass',5200,1300,0.13,0.42,0],['triangle',2100,900,0.06,0.07,0.02]],
    gun:  [['highpass',2600,700,0.09,0.5,0],['sine',210,48,0.12,0.6,0]],
    zap:  [['sawtooth',1500,190,0.13,0.14,0],['bandpass',4200,1800,0.11,0.28,0]],
    fire: [['lowpass',420,1700,0.28,0.45,0],['lowpass',1700,300,0.2,0.25,0.12]],
    beam: [['sawtooth',620,340,0.16,0.09,0],['sine',930,510,0.16,0.14,0]],
    boom: [['sine',125,32,0.45,0.9,0],['lowpass',1500,110,0.42,0.7,0]],
    down: [['sine',240,42,0.38,0.7,0],['lowpass',2200,160,0.26,0.4,0]],
    ko:   [['sine',98,27,1.35,1,0],['lowpass',3000,70,0.9,0.75,0],['triangle',330,110,0.7,0.16,0.02]] };

  /* ---------- 每个技能自己的声音（按 skill.type，自制角色借用哪个技能就是哪个声音）。第 7 个数是起音时间，不写就是一下子响 ---------- */
  const CAST={
    // 撞人型：没有出手动作，撞上的那一下响
    none:[['sine',120,38,0.22,0.9,0],['lowpass',700,120,0.14,0.6,0],['triangle',240,90,0.08,0.2,0]],                                     // 基石：一堵墙撞过来
    gale:[['bandpass',900,4200,0.2,0.6,0,0.06],['sine',190,60,0.12,0.5,0.06]],                                                       // 风先生：风声灌进来再撞
    soulSword:[['triangle',2900,2450,0.32,0.17,0],['sine',4350,4300,0.24,0.08,0.01],['highpass',7000,3000,0.06,0.3,0]],             // 秦云：雨丝一样细的剑尖
    // 剑、刀、枪
    orbitSwords:[0,1,2,3,4,5].map(i=>['sine',1568*Math.pow(1.122,i),1568*Math.pow(1.122,i)*1.01,0.2,0.1,i*0.045]).concat([['bandpass',3000,6500,0.3,0.2,0,0.1]]),     // 纪宁：六把剑一把接一把
    swordArray:[0,1,2,3].map(i=>['triangle',2350-i*330,2250-i*330,0.3,0.1,i*0.07]).concat([['sine',98,82,0.45,0.35,0.05,0.05]]),      // 陈长生：剑一把把插进地里
    skySplit:[['highpass',1200,9000,0.5,0.5,0],['sine',82,30,0.6,0.8,0.03],['triangle',3500,420,0.38,0.12,0]],                       // 陈平安：把天劈开
    fortune:[['bandpass',2600,600,0.2,0.6,0],['sine',2093,2093,0.32,0.12,0.09],['sine',2637,2637,0.36,0.1,0.15],['sine',130,60,0.12,0.4,0.04]],      // 许七安：重刀，落下来一声铜钱响
    groupChat:[['sine',988,988,0.11,0.17,0],['sine',1319,1319,0.2,0.17,0.09],['bandpass',3600,900,0.16,0.4,0.05]],                   // 宋书航：群消息提示音加一刀
    palace:[['square',523,523,0.06,0.07,0],['square',784,784,0.09,0.07,0.06],['bandpass',4600,1500,0.12,0.4,0.02]],                  // 任小粟：任务提示加一刀
    slasher:[['highpass',5200,8800,0.09,0.55,0],['sawtooth',1240,1180,0.14,0.07,0],['lowpass',500,160,0.12,0.5,0.05]],               // 麦尔斯：菜刀
    meleeSwing:[['lowpass',260,1500,0.24,0.7,0,0.09],['sawtooth',1900,240,0.12,0.1,0.14],['bandpass',5200,2600,0.1,0.25,0.15]],      // 韩立：重剑抡起来，带辟邪神雷
    execute:[['sine',3520,3500,0.42,0.12,0],['sine',3729,3700,0.34,0.08,0],['sine',62,44,0.24,0.7,0.05]],                             // 方里：一根线划过去
    spearThrust:[['bandpass',1500,5200,0.1,0.5,0],['sawtooth',1300,130,0.18,0.16,0.07],['sine',150,48,0.18,0.7,0.08]],               // 林铭：捅出去，枪尖炸雷
    heartDomain:[['sine',3136,3120,0.3,0.1,0.04],['sine',4186,4150,0.26,0.07,0.07],['bandpass',2300,7200,0.13,0.45,0]],              // 东伯雪鹰：冰枪
    pierce:[['square',2400,300,0.2,0.09,0],['sine',1200,150,0.24,0.32,0]],                                                            // 李七夜：一指
    thunderDash:[['highpass',3000,700,0.16,0.7,0],['sawtooth',2300,70,0.24,0.14,0],['lowpass',900,90,0.45,0.5,0.07]],                // 孟川：雷光一闪，雷声跟上
    beheading:[['highpass',5200,1500,0.13,0.5,0],['triangle',2350,2250,0.16,0.12,0.01],['sine',95,42,0.3,0.55,0.05]],                  // 易辰：黑刀一划，底下一声闷响
    painChain:[['bandpass',1800,500,0.14,0.55,0],['triangle',1500,1450,0.06,0.13,0.1],['triangle',1720,1680,0.06,0.13,0.14],['triangle',1390,1350,0.08,0.13,0.18],['sine',140,60,0.14,0.5,0.03]],      // 易辰：斧头加铁链
    lieyuan:[0,1,2,3].map(i=>['square',880+i*180,840+i*180,0.045,0.08,i*0.035]).concat([['bandpass',3000,1600,0.18,0.3,0]]),         // 元：并排几道
    // 拳脚和身体
    selfDharma:[['sine',392,392,0.5,0.24,0,0.03],['sine',397,401,0.55,0.24,0.03,0.03],['sine',784,790,0.4,0.1,0.02,0.02],['sine',110,70,0.2,0.4,0]],      // 石昊：两个自己，两个快要重合的音
    nova:[['sine',165,55,0.32,0.75,0],['triangle',659,640,0.38,0.14,0.02],['triangle',988,960,0.32,0.1,0.02],['lowpass',1800,300,0.24,0.4,0]],      // 叶凡：气血炸开
    berserk:[['sawtooth',98,58,0.4,0.24,0,0.05],['bandpass',420,240,0.4,0.6,0,0.05],['sine',150,50,0.14,0.5,0]],                      // 陆离：龙吼
    shackles:[0,1,2].map(i=>['triangle',1100+i*260,900+i*200,0.07,0.15,i*0.04]).concat([['sine',170,45,0.2,0.85,0.02]]),              // 楚风：一拳，锁链跟着响
    hiddenForce:[['sine',95,80,0.12,0.6,0],['sine',78,40,0.3,0.75,0.15],['lowpass',300,90,0.2,0.4,0.15]],                              // 滕青山：先闷一下，再闷一下
    qixue:[['sine',72,50,0.14,0.8,0],['sine',66,44,0.2,0.9,0.17],['lowpass',220,90,0.14,0.4,0]],                                       // 方平：心跳
    goldenBody:[['sine',262,258,0.8,0.32,0],['sine',711,705,0.55,0.13,0],['sine',1245,1238,0.35,0.07,0],['lowpass',1200,200,0.07,0.5,0]],      // 牧尘：敲在金身上
    breakBead:[['highpass',4000,2200,0.05,0.4,0],['sine',523,1047,0.2,0.24,0.03],['sine',150,60,0.12,0.45,0]],                        // 魏合：珠子碎，气往上走
    deepBlue:[0,1,2,3].map(i=>['square',660*Math.pow(1.26,i),660*Math.pow(1.26,i),0.04,0.07,i*0.04]).concat([['sine',160,55,0.14,0.6,0]]),      // 路胜：加点
    geneLock:[['square',1800,1700,0.02,0.16,0],['square',1200,1150,0.03,0.16,0.06],['bandpass',900,2600,0.16,0.6,0.06],['sine',120,50,0.14,0.5,0.06]],      // 郑吒：咔哒，锁开了
    demon:[['sawtooth',82,62,0.34,0.24,0,0.03],['sawtooth',87,65,0.34,0.2,0,0.03],['bandpass',900,300,0.24,0.5,0]],                   // 孟奇入魔
    buddha:[['sine',440,438,0.65,0.24,0],['sine',1188,1184,0.4,0.09,0],['sine',130,70,0.14,0.45,0]],                                   // 孟奇转佛：木鱼和磬
    painPower:[['lowpass',2400,500,0.12,0.6,0],['sawtooth',130,72,0.3,0.18,0.02],['bandpass',700,1600,0.14,0.4,0.05]],               // 李火旺：撕开
    // 火、雷、冰、毒
    projectileAoe:[['lowpass',300,1300,0.4,0.6,0,0.16],['sine',294,440,0.36,0.17,0,0.08],['sine',588,880,0.3,0.06,0.04,0.08]],        // 萧炎：火莲离手
    spiritFire:[['lowpass',520,1900,0.3,0.5,0,0.06],['sine',620,930,0.34,0.13,0.02,0.05],['sine',655,985,0.34,0.1,0.02,0.05]],       // 邓肯：幽绿的火，带一点走音
    abyssSun:[['sine',55,49,0.9,0.7,0,0.25],['sawtooth',110,98,0.8,0.09,0,0.3],['lowpass',500,200,0.7,0.3,0,0.2]],                    // 槐诗：烈日升起来
    defiant:[['sawtooth',196,294,0.3,0.12,0,0.05],['lowpass',600,2200,0.26,0.5,0,0.05],['sine',130,55,0.16,0.5,0.05]],               // 乱古：越烧越高
    mark:[['highpass',3000,5000,0.05,0.4,0],['sine',330,322,0.6,0.2,0.03,0.05],['sine',495,480,0.5,0.09,0.05,0.08]],                  // 苏铭：点着一支烛火
    fire:[['lowpass',420,1700,0.28,0.45,0],['lowpass',1700,300,0.2,0.25,0.12]],
    crystalArmor:[['sine',2637,2600,0.28,0.12,0],['sine',3951,3900,0.22,0.1,0.02],['sine',5274,5200,0.16,0.07,0.04],['bandpass',6000,3000,0.08,0.4,0],['sine',140,70,0.1,0.4,0]],      // 李耀：晶片撞在一起
    lingeringPoison:[['highpass',6000,3500,0.34,0.24,0,0.04],['sine',240,420,0.07,0.2,0.05],['sine',290,520,0.07,0.17,0.14]],        // 许青：嘶嘶冒泡
    chain:[['lowpass',400,1500,0.13,0.45,0],['sine',420,780,0.1,0.2,0.09],['bandpass',1500,4500,0.12,0.35,0.17],['sine',95,55,0.16,0.6,0.25]],      // 林雷：火水风地，四声
    shadow:[['bandpass',1400,300,0.22,0.45,0,0.05],['sine',370,185,0.26,0.24,0,0.04]],                                                      // 莫凡的影系：往暗处一缩（火和雷用通用的）
    // 摄魂、空间、时间
    drain:[['bandpass',500,2300,0.32,0.5,0,0.18],['sine',180,420,0.32,0.22,0,0.14]],                                                    // 赵千夜：吸
    devourHeaven:[['bandpass',2600,260,0.45,0.5,0,0.05],['sine',220,55,0.5,0.42,0,0.05],['sine',233,58,0.5,0.24,0,0.05]],             // 狠人：全都吸进去
    devour:[['sine',160,38,0.7,0.6,0,0.1],['lowpass',900,110,0.7,0.5,0,0.12],['sawtooth',80,40,0.6,0.07,0.05,0.1]],                   // 林动：黑洞张开
    soulDevour:[['sine',700,1150,0.4,0.13,0,0.1],['sine',745,1210,0.4,0.1,0,0.1],['triangle',420,380,0.06,0.42,0]],                   // 张小凡：木棍敲下去，魂飘出来
    ghostRealm:[['sine',330,155,0.6,0.22,0,0.1],['sine',349,165,0.6,0.18,0,0.1],['bandpass',600,250,0.5,0.4,0,0.1]],                  // 杨戬：沉进鬼域
    blink:[['highpass',900,7000,0.13,0.45,0,0.1],['sine',300,75,0.14,0.75,0.13],['bandpass',2400,900,0.07,0.4,0.13]],                // 王林：先收进去，再从你身后打出来
    spacetime:[['sine',1400,350,0.26,0.17,0],['sine',1400,350,0.26,0.09,0.13],['sine',1400,350,0.26,0.05,0.26],['highpass',3000,6000,0.09,0.25,0]],      // 张若尘：一声带两次回响
    rewind:[['bandpass',5000,700,0.4,0.35,0,0.3],['square',1000,1000,0.015,0.13,0],['square',1000,1000,0.015,0.13,0.08],['square',1000,1000,0.015,0.13,0.15],['square',1000,1000,0.015,0.13,0.21]],      // 李越：秒针倒着走
    chronoCicada:[0,1,2,3,4,5,6,7].map(i=>['triangle',4200,3900,0.03,0.12,i*0.045]).concat([['sine',880,440,0.45,0.12,0,0.1]]),       // 方源：蝉鸣
    prophet:[['sine',740,880,0.36,0.17,0,0.06],['sine',1109,1318,0.32,0.08,0.03,0.06]],                                                 // 伊恩：远处的笛声
    spiritShock:[['sine',520,880,0.1,0.22,0],['sine',880,480,0.1,0.22,0.08],['sine',480,840,0.1,0.18,0.16],['sine',840,420,0.14,0.16,0.24]],      // 霍雨浩：晃得头晕
    // 封印、锁链、牢笼
    seal:[['sine',190,65,0.13,0.85,0],['lowpass',1400,300,0.05,0.6,0],['sine',1175,1165,0.45,0.12,0.05]],                              // 孟浩：盖一个章
    skyChain:[0,1,2,3,4].map(i=>['triangle',1250+(i%2)*330,1200+(i%2)*330,0.05,0.16,i*0.05]).concat([['bandpass',2000,5000,0.2,0.3,0]]),      // 辰南：锁链甩出去
    prison:[['lowpass',700,1600,0.1,0.5,0],['triangle',310,300,0.34,0.24,0.08],['triangle',467,455,0.28,0.15,0.08],['lowpass',900,200,0.12,0.5,0.08]],      // 韩东：触手，铁笼子
    entangle:[['sawtooth',130,185,0.16,0.12,0,0.05],['sawtooth',185,120,0.2,0.12,0.14,0.05],['bandpass',1200,2600,0.34,0.24,0,0.08]],      // 唐三：藤蔓绞紧
    originWill:[['sine',110,175,0.36,0.52,0,0.1],['bandpass',300,900,0.3,0.4,0,0.1]],                                                   // 原祖：往外一推
    counter:[['triangle',900,860,0.05,0.42,0],['sine',1760,1755,0.5,0.14,0.04],['sine',2217,2210,0.4,0.07,0.06]],                      // 张衍：落子
    deduce:[['triangle',760,720,0.04,0.42,0],['triangle',1010,960,0.04,0.42,0.09],['bandpass',1600,3000,0.14,0.22,0.04]],             // 天衍：两颗子
    // 光环、成长、治疗、丹药
    aura:[['triangle',392,392,0.7,0.12,0,0.15],['triangle',494,494,0.7,0.1,0,0.15],['triangle',587,587,0.7,0.1,0,0.15],['sine',130,65,0.18,0.45,0]],      // 江南：教众齐声
    eternal:[['sine',147,146,1,0.38,0],['sine',370,368,0.7,0.13,0],['sine',588,586,0.45,0.07,0]],                                      // 方寒：一口很远的钟
    wushiBell:[['sine',196,194,1.2,0.5,0],['sine',470,467,0.9,0.19,0],['sine',762,758,0.6,0.12,0],['sine',1180,1175,0.35,0.07,0],['lowpass',2000,300,0.05,0.7,0]],      // 无始：钟就在面前
    enshrine:[['sine',880,876,0.55,0.16,0.05],['sine',1320,1314,0.4,0.08,0.05],['highpass',2500,4500,0.1,0.35,0]],                    // 古尘沙：展开诏书
    meteorTear:[0,1,2,3].map(i=>['sine',2794/Math.pow(1.19,i),2750/Math.pow(1.19,i),0.18,0.12,i*0.055]),                               // 秦羽：往下掉的星星
    astralGuard:[['sine',1319,1319,0.32,0.13,0],['sine',1661,1661,0.32,0.13,0.05],['sine',1976,1976,0.4,0.13,0.1]],                   // 秦问天：三颗星
    alchemy:[['sine',300,900,0.06,0.42,0],['sine',420,700,0.06,0.2,0.1],['sine',500,860,0.06,0.17,0.17],['sine',620,1040,0.07,0.14,0.23]],      // 白小纯：拔塞子，咕嘟咕嘟
    grudge:[['sine',240,760,0.07,0.48,0],['triangle',1047,1047,0.07,0.15,0.07],['triangle',1397,1397,0.1,0.15,0.12]],                 // 吕树：啵，果子到手
    // 召唤
    summon:[['sawtooth',220,220,0.42,0.09,0,0.06],['sawtooth',330,330,0.42,0.07,0.02,0.06],['lowpass',800,300,0.34,0.3,0,0.05]],      // 秦牧：吹号
    petEvolve:[['triangle',900,1700,0.1,0.22,0],['triangle',1500,1050,0.12,0.2,0.11],['bandpass',700,350,0.2,0.4,0.04]],              // 时宇：打个呼哨
    paperman:[['highpass',3500,6500,0.07,0.42,0],['highpass',5500,3500,0.08,0.4,0.09],['bandpass',2600,3600,0.09,0.24,0.16]],        // 李长寿：抖开一张纸
    nineDragons:[['sawtooth',150,68,0.6,0.19,0,0.08],['sawtooth',226,103,0.6,0.1,0,0.08],['bandpass',900,300,0.55,0.5,0,0.08]],       // 林枫：龙吟
    homestead:[['square',240,220,0.04,0.16,0],['square',330,300,0.04,0.16,0.1],['triangle',820,800,0.2,0.15,0.18],['lowpass',900,300,0.1,0.4,0.18]],      // 高文：叮叮当当，架好了
    williamCells:[['lowpass',500,1700,0.12,0.7,0],['sine',130,230,0.1,0.34,0.02],['lowpass',1500,400,0.14,0.5,0.1]],                   // 威廉：湿乎乎的一下
    cellRanged:[['sine',360,900,0.07,0.32,0],['sine',900,520,0.06,0.17,0.06]],                                                            // 细胞博士：吐个泡
    // 枪、炮、魔法、科技
    revolver:[['highpass',2600,700,0.09,0.55,0],['sine',210,48,0.12,0.6,0],['square',2100,1900,0.015,0.1,0.13]],                      // 克莱恩：左轮，转一格
    snipe:[['highpass',1500,500,0.14,0.8,0],['sine',260,36,0.26,0.8,0],['lowpass',1500,120,0.75,0.4,0.05]],                            // 范闲：重狙，回声很长
    mecha:[['lowpass',1500,280,0.14,0.6,0],['sine',150,45,0.16,0.7,0],['lowpass',1400,260,0.14,0.5,0.09],['sine',140,42,0.16,0.6,0.09],['square',95,80,0.1,0.07,0]],      // 韩萧：双炮
    thirteenArrows:[['triangle',330,180,0.12,0.42,0],['highpass',2000,6500,0.2,0.4,0.03]],                                                // 宁缺：弓弦
    rapidCast:[['sine',900,2200,0.09,0.22,0],['triangle',1350,3300,0.08,0.08,0.01],['bandpass',3000,5000,0.07,0.2,0]],               // 杜维：魔法飞弹
    chargeNuke:[['sawtooth',900,70,0.6,0.15,0],['sine',110,28,0.8,1,0.04],['lowpass',2600,90,0.7,0.8,0.03]],                            // 罗峰：一刀秒杀
    chipScan:[['square',1568,1568,0.03,0.08,0],['square',1568,1568,0.03,0.08,0.07],['square',2093,2093,0.07,0.08,0.14],['sine',500,900,0.2,0.12,0]],      // 雷林：滴滴，分析完成
    runeMines:[['highpass',2200,3600,0.16,0.24,0,0.05],['sine',784,784,0.24,0.14,0.12],['sine',1175,1175,0.24,0.1,0.16]],             // 周元：一笔画完，亮了
    shield:[['lowpass',340,120,0.35,0.8,0,0.04],['sine',75,48,0.32,0.65,0],['triangle',180,150,0.08,0.28,0.12]],                       // 磐岳：石头挪动
    thirdEye:[['sine',660,900,0.5,0.14,0,0.12],['sine',664,912,0.5,0.12,0,0.12],['bandpass',2500,4500,0.4,0.2,0,0.12]],                    // 钟岳：神眼睁开，光束亮起
    // 2026-12-27 加的一批
    lifeDeal:[['bandpass',900,3600,0.16,0.5,0],['sine',523,520,0.4,0.13,0.03],['sine',784,780,0.4,0.09,0.05],['sine',110,50,0.18,0.5,0]],      // 路明非：刀声里有一声教堂的铃
    timeZero:[['highpass',7000,9500,0.06,0.5,0],['triangle',3300,3250,0.1,0.13,0.01],['square',1000,1000,0.012,0.12,0.1]],                     // 昂热：折刀弹开，秒针停一下
    candleDragon:[['lowpass',420,2200,0.24,0.6,0,0.05],['sawtooth',160,70,0.24,0.16,0.02],['triangle',1900,1500,0.12,0.12,0.05]],              // 诺顿：烧红的铁出鞘
    blackSunPull:[['highpass',4600,7200,0.08,0.45,0],['highpass',7200,4600,0.08,0.45,0.1],['sine',90,40,0.34,0.4,0.05]],                        // 上杉越：两刀，一来一回
    treasureRiver:[0,1,2,3].map(i=>['sine',1047*Math.pow(1.19,i),1040*Math.pow(1.19,i),0.22,0.1,i*0.04]).concat([['lowpass',900,300,0.24,0.4,0,0.04]]),      // 混沌城主：满河的宝贝叮叮当当
    spaceAxe:[['lowpass',1900,130,0.34,0.95,0],['sine',120,30,0.42,0.95,0],['bandpass',700,2600,0.2,0.4,0.04]],                                 // 巨斧：整片空间被劈开
    forgeTreasure:[['triangle',880,860,0.16,0.3,0],['triangle',1320,1300,0.2,0.16,0.02],['lowpass',500,160,0.2,0.5,0.05]],                      // 坐山客：一锤敲定，宝物出炉
    openSpine:[['sawtooth',95,130,0.22,0.24,0,0.03],['sawtooth',190,255,0.22,0.14,0.02,0.03],['lowpass',700,180,0.16,0.7,0]],                   // 罗狄：链锯拉了一下火
    erase:[['bandpass',3000,300,0.34,0.4,0,0.08],['sine',220,90,0.4,0.24,0,0.06],['sine',44,40,0.3,0.5,0.1]],                                   // 张洞：声音被抹掉一块
    deathProxy:[['highpass',5200,8000,0.12,0.35,0],['sine',1480,1390,0.3,0.12,0],['sine',1560,1330,0.3,0.1,0.01]],                              // 叶真：两个快要撞上的音
    undyingLotus:[0,1,2,3,4].map(i=>['triangle',660+i*110,650+i*110,0.1,0.13,i*0.035]).concat([['sine',131,129,0.5,0.35,0.05]]),                // 不朽大帝：神纹一道一道钉进去
    ninthTurn:[['lowpass',1500,220,0.14,0.75,0],['sawtooth',210,80,0.18,0.2,0.01],['sine',130,42,0.24,0.65,0.02]],                              // 独孤败天：一记重招
    eternalBlaze:[['sine',2349,2340,0.3,0.12,0],['sine',3520,3500,0.26,0.07,0.01],['highpass',5200,8200,0.2,0.3,0]],                            // 路西恩：射线，冷得发脆
    saberCut:[['bandpass',1500,4200,0.4,0.16,0],['sawtooth',300,120,0.1,0.09,0.03],['sine',2600,2300,0.12,0.16,0.04]],      // 徐凤年：一刀下去
    feedSwords:[0,1,2,3,4,5,6].map(i=>['sine',2093*Math.pow(1.06,i),2200*Math.pow(1.06,i),0.12,0.08,i*0.028]).concat([['bandpass',3600,7200,0.26,0.26,0,0.08]]),      // 徐凤年：一群小剑离鞘
    warSong:[['sine',118,60,0.24,0.9,0],['lowpass',480,140,0.16,0.6,0],['sawtooth',233,233,0.26,0.07,0.04,0.04],['sawtooth',349,349,0.26,0.06,0.04,0.04]],      // 刘震撼：一声鼓，后面跟着号
    selfForge:[['triangle',1240,1210,0.24,0.32,0],['triangle',2090,2050,0.16,0.16,0],['sine',150,60,0.12,0.6,0]],                               // 罗征：铁锤砸铁砧
    beastFusion:[['sawtooth',150,240,0.1,0.22,0],['sawtooth',240,95,0.2,0.24,0.08],['bandpass',900,420,0.2,0.5,0.04]],                          // 夜轻寒：小黑低吼着咬下去
    sealStars:[['sine',180,62,0.16,0.7,0],['sine',1319,1319,0.12,0.13,0.04],['sine',1760,1760,0.2,0.13,0.1]],                                   // 王宝乐：肉乎乎一拳，亮起一颗星
    raceAtlas:[['highpass',3000,5200,0.1,0.4,0],['bandpass',1500,500,0.2,0.5,0.07],['sine',140,60,0.18,0.45,0.08]],                             // 苏宇：翻一页书
    nineForge:[['highpass',6400,3800,0.08,0.4,0],['sine',1976,1960,0.24,0.12,0],['sine',98,60,0.12,0.4,0.06],['sine',98,55,0.12,0.36,0.14]],    // 李皓：剑尖一点，后劲接着来
    puppetStrings:[['highpass',1300,420,0.16,0.75,0],['sine',220,34,0.3,0.75,0],['triangle',2637,2600,0.1,0.07,0.16]],                          // 庆尘：大狙，弹壳落地
    fateDice:[['triangle',1500,1380,0.03,0.42,0],['triangle',1250,1180,0.03,0.38,0.07],['triangle',1400,1320,0.03,0.32,0.12],['triangle',1180,1120,0.04,0.26,0.16],['sine',130,60,0.14,0.45,0]],      // 陈琦：骰子在桌上滚
    primalForce:[['bandpass',420,1500,0.2,0.7,0,0.07],['sine',95,30,0.36,1,0.06],['lowpass',800,120,0.24,0.7,0.07]],      // 萧林：巨斧扫过去，地都在抖
    phantomStab:[['highpass',3600,9000,0.06,0.6,0],['triangle',1760,1500,0.07,0.16,0.01],['sine',190,70,0.08,0.5,0.02]],      // 许景明：枪尖破空，一声炸响
    autumnKnife:[['bandpass',2600,5200,0.14,0.34,0,0.03],['sine',150,48,0.14,0.8,0.04]],      // 李杨：飞刀带着秋风，一脚沉
    originBreak:[['sine',330,660,0.18,0.26,0,0.05],['sine',660,330,0.18,0.2,0.08,0.05],['lowpass',900,300,0.14,0.3,0.04]],      // 张星峰：阴阳二气一收一放
    worldMaw:[['sawtooth',90,46,0.3,0.3,0,0.04],['lowpass',300,1100,0.26,0.6,0,0.1],['sine',70,38,0.3,0.7,0.02]],      // 摩罗撒：深处一声低吼
    goldCudgel:[['bandpass',700,2400,0.12,0.4,0,0.05],['sine',170,48,0.2,0.8,0.05],['triangle',880,860,0.28,0.14,0.06]],      // 孙悟空：铁棒抡圆了砸下来
    cosmicRing:[['triangle',1568,1480,0.3,0.2,0],['sine',2350,2300,0.24,0.09,0.01],['lowpass',500,1800,0.16,0.4,0]],      // 哪吒：金圈出手，嗡的一声
    drunkFist:[['sine',150,44,0.2,0.9,0],['lowpass',700,140,0.12,0.6,0],['triangle',1980,1900,0.07,0.1,0.08]],      // 武松：闷拳，后面一声酒碗响
    deepOnes:[['sine',90,38,0.34,0.9,0],['bandpass',420,160,0.3,0.4,0.05],['sine',300,120,0.12,0.25,0.12]],      // 克苏鲁：深水里翻上来的一声闷响
    boneFire:[['lowpass',700,2200,0.24,0.42,0,0.05],['triangle',3136,2960,0.12,0.12,0.1],['triangle',3951,3800,0.1,0.09,0.15]],      // 药尘：冷火烧起来，带一点冰裂
    dragonPalms:[['sine',170,48,0.2,0.95,0],['bandpass',700,240,0.16,0.5,0],['sawtooth',120,60,0.18,0.14,0.04]],      // 萧峰：掌风，后面跟一声低吼
    stealFate:[['square',1800,1780,0.02,0.12,0],['square',1500,1480,0.02,0.12,0.06],['sine',880,220,0.22,0.24,0.08]],      // 阿蒙：钟表咔哒一下，东西没了
    flagArray:[['sawtooth',420,210,0.12,0.34,0],['bandpass',1100,600,0.12,0.6,0],['sine',160,70,0.1,0.4,0.02]],      // 黑皇：汪
    nineSwords:[['triangle',3100,2700,0.14,0.2,0],['highpass',6200,3800,0.08,0.4,0]],      // 令狐冲：一声极快的剑鸣
    tombCandle:[['triangle',760,720,0.16,0.3,0],['bandpass',1800,700,0.08,0.5,0],['lowpass',900,300,0.14,0.3,0.05]],      // 胡八一：工兵铲拍上去
    darkForest:[['highpass',2200,600,0.08,0.5,0],['sine',240,60,0.1,0.5,0],['sine',392,388,0.5,0.06,0.06,0.1]],      // 罗辑：手枪一响，后面空荡荡的
    bloodBurst:[['highpass',4200,2200,0.14,0.4,0],['triangle',1900,1700,0.14,0.12,0.02],['lowpass',400,1500,0.2,0.36,0.06]],      // 楚子航：长刀出水
    neverMiss:[['highpass',6200,9000,0.07,0.5,0],['sine',3136,3000,0.2,0.12,0.02]],      // 李寻欢：飞刀离手，只有一声轻响
    twoFingers:[['triangle',2093,2080,0.3,0.24,0],['sine',4186,4150,0.2,0.09,0],['sine',150,80,0.08,0.4,0]],      // 陆小凤：叮，夹住了
    universeShift:[['sine',110,58,0.28,0.8,0,0.02],['bandpass',600,1300,0.22,0.5,0,0.06]],      // 张无忌：掌风浑厚
    sixMeridian:[['sine',1760,880,0.1,0.26,0],['highpass',4800,2600,0.07,0.32,0]],      // 段誉：一道剑气从指尖出去
    deduction:[['triangle',980,900,0.06,0.4,0],['sine',220,90,0.1,0.6,0.01],['triangle',1470,1460,0.18,0.08,0.05]],      // 福尔摩斯：手杖敲中要害
    batSwarm:[['bandpass',1500,900,0.05,0.5,0],['bandpass',1700,900,0.05,0.42,0.07],['bandpass',1400,800,0.05,0.36,0.14],['sawtooth',2600,2200,0.08,0.05,0.03]],      // 德古拉：翅膀扑棱几下
    windmillTilt:[['lowpass',1600,260,0.16,0.8,0],['triangle',420,300,0.08,0.3,0],['bandpass',2600,1200,0.05,0.4,0.05]],      // 堂吉诃德：长矛撞上，木头裂开
    // 不属于哪个技能的
    revive:[['sine',262,523,0.45,0.24,0,0.1],['sine',392,784,0.45,0.17,0.06,0.1],['sine',523,1047,0.5,0.12,0.12,0.1]] };
  Object.assign(S, CAST);
  const OF={ slash:'slash', bigslash:'slash', claw:'slash', knife:'slash', deathline:'slash', paper:'slash', dash:'slash', sky:'slash', muzzle:'gun', tracer:'gun', cannon:'gun', nuke:'boom', bolt:'zap', chain:'zap', flame:'fire', beam:'beam', drain:'beam', rune:'beam', rift:'zap' };
  // 各技能响度差很多，这里拉近一些：小的抬高，大的压低（重狙、大钟、秒杀仍然比别人响）
  const LOUD={ none:0.83, soulSword:1.04, orbitSwords:1.16, swordArray:1.05, skySplit:0.52, fortune:0.95, groupChat:1.07, palace:1.41, meleeSwing:1.41, execute:0.9, spearThrust:0.87, heartDomain:1.12, pierce:0.81, thunderDash:0.65, lieyuan:1.43, selfDharma:0.82, nova:0.66, shackles:0.75, hiddenForce:0.94, goldenBody:0.69, breakBead:0.89, geneLock:1.05, demon:1.13, buddha:0.76, projectileAoe:1.07, abyssSun:0.81, defiant:1.05, mark:0.94, chain:1.14, devourHeaven:0.7, devour:0.69, soulDevour:1.05, ghostRealm:0.77, blink:0.68, rewind:1.52, chronoCicada:1.2, spiritShock:1.14, seal:0.74, skyChain:1.38, entangle:1.73, originWill:0.92, counter:0.94, deduce:1.1, eternal:0.74, wushiBell:0.53, enshrine:0.86, meteorTear:1.26, alchemy:1.26, grudge:1.16, summon:1.58, petEvolve:1.34, nineDragons:1.05, homestead:1.46, williamCells:1.2, cellRanged:1.24, revolver:0.77, snipe:0.5, mecha:0.77, thirteenArrows:0.78, rapidCast:1.32, chargeNuke:0.46, chipScan:1.52, runeMines:1.1, shield:0.95, beheading:0.9 };
  const GAP={ thud:0.07, clang:0.09, slash:0.07, gun:0.06, zap:0.09, fire:0.14, beam:0.12, boom:0.12, down:0.1, ko:0.5 };
  function voice(c, dst, nb, kind, t, vol, pan, pitch){
    let d=dst; if(c.createStereoPanner){ d=c.createStereoPanner(); d.pan.value=pan; d.connect(dst); }
    for(const [ty,f0,f1,len,v,del,att] of S[kind]){ const a=t+del, g=c.createGain(); g.gain.setValueAtTime(0.0001,a); g.gain.exponentialRampToValueAtTime(Math.max(0.0002,v*vol),a+(att||0.004)); g.gain.exponentialRampToValueAtTime(0.0001,a+len); g.connect(d);
      if(ty.endsWith('pass')){ const s=c.createBufferSource(), f=c.createBiquadFilter(); s.buffer=nb; s.loop=true; f.type=ty; f.Q.value=ty==='bandpass'?1.4:0.6; f.frequency.setValueAtTime(f0*pitch,a); f.frequency.exponentialRampToValueAtTime(f1*pitch,a+len); s.connect(f); f.connect(g); s.start(a,(t*0.37)%0.5); s.stop(a+len+0.02); }
      else { const o=c.createOscillator(); o.type=ty; o.frequency.setValueAtTime(f0*pitch,a); o.frequency.exponentialRampToValueAtTime(f1*pitch,a+len); o.connect(g); o.start(a); o.stop(a+len+0.02); } } }

  // 人多的时候一帧几十下：同一种声音隔一小会儿才响一次，一秒最多 22 声，超过的只留重的
  function play(kind, vol, x){
    if(!on || headless || !S[kind]) return;
    const T=turbo, now=T ? T.frames/T.fps : performance.now()/1000;
    if(last[kind]>now || last._t!==T){ last={_t:T}; recent=[]; }
    if(now-(last[kind]===undefined?-9:last[kind])<(GAP[kind]||0.2)) return;
    while(recent.length && recent[0]<now-1) recent.shift();
    if(kind!=='ko' && kind!=='down' && recent.length>=(vol<0.5?12:22)) return;
    last[kind]=now; recent.push(now); turn=(turn+1)%7;
    const e=[kind, Math.max(0.05,Math.min(1,vol)), Math.max(-0.7,Math.min(0.7,((x===undefined?0.5:x)-0.5)*1.4)), 0.92+turn*0.027];
    if(T){ T.snd.push([now,...e]); return; }
    if(document.hidden || !ready()) return;
    try{ voice(ac, out, noise, e[0], ac.currentTime+0.005, e[1], e[2], e[3]); }catch(err){} }
  const hit=(frac, shield, x)=>play(shield?'clang':'thud', 0.22+Math.min(0.78,frac*5), x);
  // 出手：这个技能有自己的声音就用它，没有（代码角色）就按出手的样子挑一种
  const cast=(ty, x)=>{ if(CAST[ty]) play(ty, 0.55*(LOUD[ty]||1), x); return !!CAST[ty]; };
  const strike=(k, x, ty)=>{ if(!CAST[ty] || !cast(ty,x)) play(OF[k]||'beam', 0.45, x); };

  // 实时录像要的那条音轨：音乐、音效哪个开着就有哪个，都关着就没有音轨
  function stream(){ if(!on && !BGM.isOn() && !(window.PLAYER && PLAYER.films())) return null; try{ return BGM.track(); }catch(e){ return null; } }

  // 极速录制收尾：把记下来的声音合成并编成 AAC。分段合成，锦标赛那种很长的录像也不会占太多内存。编不了就返回 null（视频没有声音）
  async function encode(ev, secs){
    const own=window.PLAYER ? PLAYER.film() : null, music=own || BGM.isOn(); if(!on) ev=[];      // own：玩家在放自己的歌，而且要录进视频
    if(!music && !ev.length || !window.AudioEncoder || !window.AudioData || !window.OfflineAudioContext) return null;
    const cfg={ codec:'mp4a.40.2', sampleRate:RATE, numberOfChannels:2, bitrate:128000 };
    try{
      if(!(await AudioEncoder.isConfigSupported(cfg)).supported) return null;
      const R={ samples:[], desc:null, rate:RATE }; let bad=null;
      const enc=new AudioEncoder({ error:e=>{ bad=e; }, output:(c,m)=>{ const d=m && m.decoderConfig && m.decoderConfig.description; if(d) R.desc=new Uint8Array(d.buffer ? d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength) : d.slice(0)); const b=new Uint8Array(c.byteLength); c.copyTo(b); R.samples.push(b); } });
      enc.configure(cfg);
      const song=music && !own ? await BGM.render(RATE) : null, STEP=30, PRE=2, end=Math.round(secs*RATE);
      for(let s=0; s*RATE<end && !bad; s+=STEP){
        const from=Math.max(0,s-PRE), len=Math.min(end, (s+STEP)*RATE)-from*RATE, c=new OfflineAudioContext(2, len, RATE), [g,k]=master(c), nb=noiseOf(c), lim=c.createDynamicsCompressor(); lim.threshold.value=-3; lim.ratio.value=20; lim.attack.value=0.001; lim.release.value=0.08; const top=c.createGain(); top.gain.value=0.9; lim.connect(top); top.connect(c.destination); k.connect(lim); if(song){ const v=c.createGain(); v.gain.value=0.8; v.connect(lim); BGM.put(c, v, song, from); } if(own) await own(c, lim, from, len/RATE);
        for(const [t,kind,v,p,q] of ev) if(t>=from && t<s+STEP) voice(c, g, nb, kind, t-from, v, p, q);
        const buf=await c.startRendering(), skip=(s-from)*RATE, n=len-skip, L0=buf.getChannelData(0), R0=buf.getChannelData(1);
        for(let i=0;i<n;i+=RATE){ const m=Math.min(RATE,n-i), d=new Float32Array(m*2); d.set(L0.subarray(skip+i,skip+i+m),0); d.set(R0.subarray(skip+i,skip+i+m),m);
          const a=new AudioData({ format:'f32-planar', sampleRate:RATE, numberOfFrames:m, numberOfChannels:2, timestamp:Math.round((s*RATE+i)/RATE*1e6), data:d }); enc.encode(a); a.close(); } }
      await enc.flush(); enc.close(); return bad ? null : R;
    }catch(e){ console.warn('turbo-record audio skipped:', e); return null; } }
  window.SFX={ play, hit, strike, cast, kinds:()=>S, stream, encode, isOn:()=>on, set:v=>{ on=!!v; try{ localStorage.setItem(KEY, on?'1':'0'); }catch(e){} if(on){ last={}; play('thud',0.8,0.5); } } };
})();
