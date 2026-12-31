// js/emblems.js —— 角色图腾：每个主角一个独有符号，视频里一眼认出谁是谁
// 每个函数在球心 (0,0) 绘制，半径参数 r 已缩放好；调用方负责 translate 和描边色
const EMBLEMS = {
  // 基石：方岩
  rock(c,r){ c.beginPath(); c.rect(-r*.55,-r*.5,r*1.1,r); c.fill(); },
  // 苏铭：烛火
  candle(c,r){ c.fillRect(-r*.24,-r*.05,r*.48,r*.95); c.fillRect(-r*.6,r*.78,r*1.2,r*.18);
    c.beginPath(); c.moveTo(0,-r); c.quadraticCurveTo(r*.42,-r*.38,0,-r*.14); c.quadraticCurveTo(-r*.42,-r*.38,0,-r); c.fill(); },
  // 石昊：他我（两个交叠的圆，一虚一实）
  twin(c,r){ c.beginPath(); c.arc(-r*.28,0,r*.52,0,6.283); c.fill(); c.beginPath(); c.arc(r*.36,0,r*.55,0,6.283); c.stroke(); },
  // 林雷：地火水风四系（方块、三角、水滴、风旋）
  elements(c,r){ const k=r*.52, q=r*.36;
    c.fillRect(-k-q,-k-q,q*2,q*2);
    c.beginPath(); c.moveTo(k,-k-q*1.2); c.lineTo(k+q*1.15,-k+q); c.lineTo(k-q*1.15,-k+q); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-k,k-q*1.4); c.quadraticCurveTo(-k+q*1.7,k+q*1.1,-k,k+q*1.1); c.quadraticCurveTo(-k-q*1.7,k+q*1.1,-k,k-q*1.4); c.fill();
    c.beginPath(); c.arc(k,k,q,0.4,5.2); c.stroke(); c.beginPath(); c.arc(k,k,q*.4,0,6.283); c.fill(); },
  // 纪宁：六剑环
  sword(c,r){ for(let i=0;i<6;i++){ const a=i*Math.PI/3;
    c.beginPath(); c.moveTo(Math.cos(a)*r*.3,Math.sin(a)*r*.3);
    c.lineTo(Math.cos(a)*r,Math.sin(a)*r); c.stroke(); } },
  // 萧炎：火焰
  flame(c,r){ c.beginPath(); c.moveTo(0,-r);
    c.quadraticCurveTo(r*.75,-r*.1, 0,r*.85);
    c.quadraticCurveTo(-r*.75,-r*.1, 0,-r); c.fill(); },
  // 韩立：重剑
  blade(c,r){ c.beginPath(); c.moveTo(0,-r); c.lineTo(r*.3,-r*.2);
    c.lineTo(r*.16,r*.9); c.lineTo(-r*.16,r*.9); c.lineTo(-r*.3,-r*.2); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-r*.6,-r*.15); c.lineTo(r*.6,-r*.15); c.stroke(); },
  // 石昊：太阳
  sun(c,r){ c.beginPath(); c.arc(0,0,r*.45,0,6.283); c.fill();
    for(let i=0;i<8;i++){ const a=i*Math.PI/4; c.beginPath();
      c.moveTo(Math.cos(a)*r*.62,Math.sin(a)*r*.62);
      c.lineTo(Math.cos(a)*r,Math.sin(a)*r); c.stroke(); } },
  // 唐三：蓝银草（缠绕藤蔓）
  silk(c,r){ for(const s of [-1,1]){ c.beginPath(); c.moveTo(0,-r);
    c.bezierCurveTo(s*r,-r*.4, -s*r,r*.4, 0,r); c.stroke(); } },
  // 罗峰：爆星
  starburst(c,r){ c.beginPath();
    for(let i=0;i<10;i++){ const a=i*Math.PI/5, rr=i%2? r*.36:r;
      i? c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr) : c.moveTo(Math.cos(a)*rr,Math.sin(a)*rr); }
    c.closePath(); c.fill(); },
  // 克莱恩：左轮弹巢
  gun(c,r){ c.beginPath(); c.arc(0,0,r*.85,0,6.283); c.stroke();
    for(let i=0;i<6;i++){ const a=i*Math.PI/3; c.beginPath();
      c.arc(Math.cos(a)*r*.5,Math.sin(a)*r*.5,r*.2,0,6.283); c.fill(); } },
  // 磐岳：岩盾（六边形）
  shield(c,r){ c.beginPath();
    for(let i=0;i<6;i++){ const a=i*Math.PI/3-Math.PI/2;
      i? c.lineTo(Math.cos(a)*r,Math.sin(a)*r) : c.moveTo(Math.cos(a)*r,Math.sin(a)*r); }
    c.closePath(); c.fill(); },
  // 赵千夜：獠牙
  fang(c,r){ for(const s of [-1,1]){ c.beginPath();
    c.moveTo(s*r*.5,-r*.6); c.lineTo(s*r*.2,r*.9); c.lineTo(s*r*.75,-r*.1); c.closePath(); c.fill(); } },
  // 林雷：闪电
  bolt(c,r){ c.beginPath(); c.moveTo(r*.25,-r); c.lineTo(-r*.4,r*.1);
    c.lineTo(r*.05,r*.1); c.lineTo(-r*.25,r); c.lineTo(r*.45,-r*.15);
    c.lineTo(0,-r*.15); c.closePath(); c.fill(); },
  // 方里：直死魔眼
  eye(c,r){ c.beginPath(); c.moveTo(-r,0); c.quadraticCurveTo(0,-r*.85,r,0);
    c.quadraticCurveTo(0,r*.85,-r,0); c.stroke();
    c.beginPath(); c.arc(0,0,r*.32,0,6.283); c.fill(); },
  // 叶凡：圣体（同心环）
  orb(c,r){ c.beginPath(); c.arc(0,0,r*.4,0,6.283); c.fill();
    c.beginPath(); c.arc(0,0,r*.75,0,6.283); c.stroke(); },
  // 秦牧：牧灵（叶）
  leaf(c,r){ c.beginPath(); c.moveTo(0,-r);
    c.quadraticCurveTo(r*.8,0, 0,r); c.quadraticCurveTo(-r*.8,0, 0,-r); c.fill();
    c.beginPath(); c.moveTo(0,-r); c.lineTo(0,r); c.stroke(); },
  // 王林：逆天箭
  arrow(c,r){ c.beginPath(); c.moveTo(0,-r); c.lineTo(r*.55,-r*.15);
    c.lineTo(r*.2,-r*.15); c.lineTo(r*.2,r); c.lineTo(-r*.2,r);
    c.lineTo(-r*.2,-r*.15); c.lineTo(-r*.55,-r*.15); c.closePath(); c.fill(); },
  // 古尘沙：符诏
  talisman(c,r){ c.beginPath(); c.rect(-r*.5,-r,r,r*2); c.stroke();
    c.beginPath(); c.moveTo(-r*.25,-r*.45); c.lineTo(r*.25,-r*.45);
    c.moveTo(0,-r*.45); c.lineTo(0,r*.5);
    c.moveTo(-r*.3,r*.5); c.lineTo(r*.3,r*.5); c.stroke(); },
  // 陆离：龙鳞
  dragon(c,r){ for(let i=0;i<3;i++){ c.beginPath();
    c.arc(0,r*.5-i*r*.5, r*.55, Math.PI, 0); c.stroke(); } },
  // 李七夜：不死（骷冠）
  skull(c,r){ c.beginPath(); c.arc(0,-r*.15,r*.62,Math.PI,0); c.fill();
    c.beginPath(); c.rect(-r*.45,-r*.15,r*.9,r*.55); c.fill();
    c.fillStyle='rgba(0,0,0,.75)';
    c.beginPath(); c.arc(-r*.22,-r*.2,r*.15,0,6.283); c.fill();
    c.beginPath(); c.arc(r*.22,-r*.2,r*.15,0,6.283); c.fill(); },
  // 时宇：兽爪
  paw(c,r){ c.beginPath(); c.arc(0,r*.3,r*.45,0,6.283); c.fill();
    for(let i=0;i<3;i++){ const a=-Math.PI/2+(i-1)*0.6;
      c.beginPath(); c.arc(Math.cos(a)*r*.6,Math.sin(a)*r*.6,r*.2,0,6.283); c.fill(); } },
  // 张衍：反震（对镜三角）
  mirror(c,r){ c.beginPath(); c.moveTo(0,-r); c.lineTo(r*.8,r*.1); c.lineTo(-r*.8,r*.1); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(0,r); c.lineTo(r*.8,-r*.1); c.lineTo(-r*.8,-r*.1); c.closePath(); c.stroke(); },
  // 苏铭：魔印
  rune(c,r){ c.beginPath(); c.arc(0,0,r*.8,0,6.283); c.stroke();
    c.beginPath(); c.moveTo(-r*.45,-r*.45); c.lineTo(r*.45,r*.45);
    c.moveTo(r*.45,-r*.45); c.lineTo(-r*.45,r*.45); c.stroke();
    c.beginPath(); c.arc(0,0,r*.22,0,6.283); c.fill(); },
  // 江南：教主冠
  crown(c,r){ c.beginPath(); c.moveTo(-r,r*.5); c.lineTo(-r*.7,-r*.6);
    c.lineTo(-r*.3,r*.05); c.lineTo(0,-r*.85); c.lineTo(r*.3,r*.05);
    c.lineTo(r*.7,-r*.6); c.lineTo(r,r*.5); c.closePath(); c.fill(); },
  // 方寒：永生（无限符）
  infinity(c,r){ c.beginPath(); c.arc(-r*.42,0,r*.42,0,6.283); c.stroke();
    c.beginPath(); c.arc(r*.42,0,r*.42,0,6.283); c.stroke(); },
  // 李越：时钟
  clock(c,r){ c.beginPath(); c.arc(0,0,r*.85,0,6.283); c.stroke();
    c.beginPath(); c.moveTo(0,0); c.lineTo(0,-r*.6);
    c.moveTo(0,0); c.lineTo(r*.45,r*.2); c.stroke(); },
  // 古月方源：春秋蝉
  cicada(c,r){ c.beginPath(); c.ellipse(0,r*.1,r*.32,r*.75,0,0,6.283); c.fill();
    for(const s of [-1,1]){ c.beginPath();
      c.ellipse(s*r*.5,-r*.05,r*.25,r*.6,s*0.5,0,6.283); c.stroke(); }
    c.beginPath(); c.arc(0,-r*.7,r*.22,0,6.283); c.fill(); },
  // 细胞博士：有丝分裂——两个正在分开的细胞，各带细胞核
  cell(c,r){ for(const s of [-1,1]){
    c.beginPath(); c.arc(s*r*.42,0,r*.55,0,6.283); c.stroke();   // 细胞膜
    c.beginPath(); c.arc(s*r*.42,0,r*.2,0,6.283); c.fill(); } }, // 细胞核
  // 孟浩：封印符——方框里一个叉
  seal(c,r){ c.beginPath(); c.rect(-r*.75,-r*.75,r*1.5,r*1.5); c.stroke();
    c.beginPath(); c.moveTo(-r*.45,-r*.45); c.lineTo(r*.45,r*.45);
    c.moveTo(r*.45,-r*.45); c.lineTo(-r*.45,r*.45); c.stroke(); },
  // 宁缺：弓与箭
  bow(c,r){ c.beginPath(); c.arc(-r*.25,0,r*.9,-Math.PI/2.6,Math.PI/2.6); c.stroke();
    c.beginPath(); c.moveTo(-r*.85,0); c.lineTo(r*.95,0); c.stroke();
    c.beginPath(); c.moveTo(r*.95,0); c.lineTo(r*.55,-r*.28); c.lineTo(r*.55,r*.28); c.closePath(); c.fill(); },
  // 林动：吞噬漩涡
  vortex(c,r){ for(let k=0;k<3;k++){ const a0=k*2.094; c.beginPath();
      for(let i=0;i<=10;i++){ const t=i/10, a=a0+t*2.6, rr=r*(0.15+0.85*t);
        i? c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr) : c.moveTo(Math.cos(a)*rr,Math.sin(a)*rr); }
      c.stroke(); } },
  // 白小纯：丹炉
  cauldron(c,r){ c.beginPath(); c.arc(0,r*.05,r*.68,0,Math.PI); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-r*.9,r*.05); c.lineTo(r*.9,r*.05); c.stroke();
    c.beginPath(); c.moveTo(-r*.4,r*.6); c.lineTo(-r*.55,r*.95); c.moveTo(r*.4,r*.6); c.lineTo(r*.55,r*.95); c.stroke();
    c.beginPath(); c.arc(0,-r*.5,r*.22,0,6.283); c.fill(); },
  // 李火旺：三道伤痕
  scar(c,r){ for(const k of [-1,0,1]){ c.beginPath();
      c.moveTo(k*r*.5-r*.25,-r*.85); c.lineTo(k*r*.5+r*.25,r*.85); c.stroke(); } },
  // 陈平安：养剑葫
  gourd(c,r){ c.beginPath(); c.arc(0,r*.38,r*.56,0,6.283); c.fill();
    c.beginPath(); c.arc(0,-r*.38,r*.36,0,6.283); c.fill();
    c.beginPath(); c.moveTo(0,-r*.7); c.lineTo(0,-r); c.stroke(); },
  /* ---------- 第二弹 ---------- */
  // 韩东：牢笼栅栏
  bars(c,r){ c.beginPath(); c.rect(-r*.8,-r*.8,r*1.6,r*1.6); c.stroke();
    for(const k of [-.4,0,.4]){ c.beginPath(); c.moveTo(k*r,-r*.8); c.lineTo(k*r,r*.8); c.stroke(); } },
  // 高文：炮台
  tower(c,r){ c.beginPath(); c.rect(-r*.5,-r*.1,r,r*.9); c.fill();
    c.beginPath(); c.moveTo(-r*.75,-r*.1); c.lineTo(0,-r*.95); c.lineTo(r*.75,-r*.1); c.closePath(); c.fill(); },
  // 陈长生：三把下落的剑
  swords3(c,r){ for(const k of [-.55,0,.55]){ c.beginPath(); c.moveTo(k*r,-r*.9); c.lineTo(k*r,r*.75); c.stroke();
      c.beginPath(); c.moveTo(k*r-r*.18,-r*.45); c.lineTo(k*r+r*.18,-r*.45); c.stroke(); } },
  // 楚风：断开的锁链
  chain(c,r){ c.beginPath(); c.ellipse(-r*.42,0,r*.42,r*.26,0,0,6.283); c.stroke();
    c.beginPath(); c.ellipse(r*.42,0,r*.42,r*.26,0,0.9,5.4); c.stroke(); },
  // 张若尘：沙漏
  hourglass(c,r){ c.beginPath(); c.moveTo(-r*.6,-r*.85); c.lineTo(r*.6,-r*.85); c.lineTo(-r*.6,r*.85); c.lineTo(r*.6,r*.85); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(-r*.3,r*.85); c.lineTo(0,r*.3); c.lineTo(r*.3,r*.85); c.closePath(); c.fill(); },
  // 莫凡：三系三点
  tri(c,r){ for(let i=0;i<3;i++){ const a=-1.571+i*2.094; c.beginPath(); c.arc(Math.cos(a)*r*.6,Math.sin(a)*r*.6,r*.3,0,6.283); c.fill(); } },
  // 秦羽：流星泪
  tear(c,r){ c.beginPath(); c.moveTo(0,-r); c.quadraticCurveTo(r*.8,r*.2,0,r*.85); c.quadraticCurveTo(-r*.8,r*.2,0,-r); c.stroke();
    c.beginPath(); c.arc(0,r*.3,r*.22,0,6.283); c.fill(); },
  // 滕青山：拳劲（三道同心弧）
  fist(c,r){ for(const k of [.35,.65,.95]){ c.beginPath(); c.arc(-r*.5,0,r*k,-0.9,0.9); c.stroke(); } },
  // 东伯雪鹰：雪花
  snow(c,r){ for(let i=0;i<3;i++){ const a=i*1.047; c.beginPath();
      c.moveTo(-Math.cos(a)*r,-Math.sin(a)*r); c.lineTo(Math.cos(a)*r,Math.sin(a)*r); c.stroke(); } },
  // 辰南：墓碑
  tomb(c,r){ c.beginPath(); c.moveTo(-r*.55,r*.85); c.lineTo(-r*.55,-r*.3); c.arc(0,-r*.3,r*.55,Math.PI,0); c.lineTo(r*.55,r*.85); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(0,-r*.35); c.lineTo(0,r*.35); c.moveTo(-r*.25,-r*.1); c.lineTo(r*.25,-r*.1); c.stroke(); },
  // 张小凡：烧火棍
  stick(c,r){ c.beginPath(); c.moveTo(-r*.55,r*.85); c.lineTo(r*.4,-r*.6); c.stroke();
    c.beginPath(); c.arc(r*.52,-r*.72,r*.24,0,6.283); c.fill(); },
  // 许七安：铜钱
  coin(c,r){ c.beginPath(); c.arc(0,0,r*.85,0,6.283); c.stroke(); c.beginPath(); c.rect(-r*.28,-r*.28,r*.56,r*.56); c.stroke(); },
  // 周元：天元笔
  brush(c,r){ c.save(); c.translate(r*.02,-r*.08); c.rotate(2.25);        // 毛笔：细杆、笔斗、鼓肚子的笔毛，笔锋往一边弯；下面拖一道墨
    c.beginPath(); c.rect(-r*1.12,-r*.1,r*1.12,r*.2); c.fill(); c.beginPath(); c.rect(r*.07,-r*.2,r*.13,r*.4); c.fill();
    c.beginPath(); c.moveTo(r*.27,-r*.19); c.bezierCurveTo(r*.45,-r*.44,r*.8,-r*.3,r*1.14,-r*.2); c.bezierCurveTo(r*1.0,r*.12,r*.55,r*.42,r*.27,r*.19); c.closePath(); c.fill(); c.restore();
    c.save(); c.lineWidth*=0.8; c.beginPath(); c.moveTo(-r*.42,r*.92); c.quadraticCurveTo(r*.1,r*.62,r*.72,r*.86); c.stroke(); c.restore(); },
  // 林铭：长枪
  spear(c,r){ c.beginPath(); c.moveTo(0,r*.95); c.lineTo(0,-r*.35); c.stroke();
    c.beginPath(); c.moveTo(0,-r); c.lineTo(r*.3,-r*.3); c.lineTo(-r*.3,-r*.3); c.closePath(); c.fill(); },
  // 杜维：郁金香
  tulip(c,r){ c.beginPath(); c.moveTo(-r*.5,-r*.75); c.quadraticCurveTo(-r*.6,r*.2,0,r*.2); c.quadraticCurveTo(r*.6,r*.2,r*.5,-r*.75);
    c.lineTo(r*.2,-r*.35); c.lineTo(0,-r*.8); c.lineTo(-r*.2,-r*.35); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(0,r*.2); c.lineTo(0,r*.95); c.stroke(); },
  // 吕树：小树
  tree(c,r){ c.beginPath(); c.arc(0,-r*.3,r*.6,0,6.283); c.fill(); c.beginPath(); c.moveTo(0,r*.2); c.lineTo(0,r*.95); c.stroke(); },
  // 李长寿：纸人
  paperman(c,r){ c.beginPath(); c.arc(0,-r*.62,r*.26,0,6.283); c.fill();
    c.beginPath(); c.moveTo(0,-r*.35); c.lineTo(0,r*.35); c.moveTo(-r*.6,-r*.1); c.lineTo(r*.6,-r*.1);
    c.moveTo(0,r*.35); c.lineTo(-r*.45,r*.95); c.moveTo(0,r*.35); c.lineTo(r*.45,r*.95); c.stroke(); },
  // 宋书航：聊天气泡
  chat(c,r){ c.beginPath(); c.moveTo(-r*.85,-r*.6); c.lineTo(r*.85,-r*.6); c.lineTo(r*.85,r*.3); c.lineTo(-r*.1,r*.3); c.lineTo(-r*.55,r*.85); c.lineTo(-r*.45,r*.3); c.lineTo(-r*.85,r*.3); c.closePath(); c.stroke();
    for(const k of [-.4,0,.4]){ c.beginPath(); c.arc(k*r,-r*.15,r*.1,0,6.283); c.fill(); } },
  // 秦问天：三颗星魂
  stars3(c,r){ for(let k=0;k<3;k++){ const a0=-1.571+k*2.094, cx=Math.cos(a0)*r*.55, cy=Math.sin(a0)*r*.55; c.beginPath();
      for(let i=0;i<8;i++){ const a=i*0.785, rr=i%2? r*.14:r*.36; i? c.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr) : c.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr); }
      c.closePath(); c.fill(); } },
  // 林枫：盘龙
  serpent(c,r){ c.beginPath(); c.moveTo(-r*.7,-r*.75); c.bezierCurveTo(r*1.1,-r*.9, -r*1.1,r*.3, r*.6,r*.75); c.stroke();
    c.beginPath(); c.arc(-r*.7,-r*.75,r*.2,0,6.283); c.fill(); },
  // 钟岳：眉心竖眼
  eye3(c,r){ c.beginPath(); c.moveTo(0,-r); c.quadraticCurveTo(r*.8,0,0,r); c.quadraticCurveTo(-r*.8,0,0,-r); c.stroke();
    c.beginPath(); c.arc(0,0,r*.26,0,6.283); c.fill(); },
  // 孟奇：一半魔一半佛
  halves(c,r){ c.beginPath(); c.arc(0,0,r*.85,0,6.283); c.stroke(); c.beginPath(); c.arc(0,0,r*.85,-1.571,1.571); c.closePath(); c.fill(); },
  // ---- 第二弹追加 ----
  plus(c,r){ c.lineWidth=Math.max(2.5,r*.26); c.beginPath(); c.moveTo(-r*.7,0); c.lineTo(r*.7,0); c.moveTo(0,-r*.7); c.lineTo(0,r*.7); c.stroke(); },
  bead(c,r){ c.beginPath(); c.arc(0,0,r*.8,0,6.283); c.stroke(); c.beginPath(); c.arc(0,0,r*.32,0,6.283); c.fill(); },
  seer(c,r){ c.beginPath(); c.moveTo(-r*.9,0); c.quadraticCurveTo(0,-r*.8,r*.9,0); c.quadraticCurveTo(0,r*.8,-r*.9,0); c.stroke(); c.beginPath(); c.arc(0,0,r*.28,0,6.283); c.fill(); },
  sun(c,r){ c.beginPath(); c.arc(0,0,r*.42,0,6.283); c.fill(); for(let k=0;k<8;k++){ const a=k*.7854; c.beginPath(); c.moveTo(Math.cos(a)*r*.6,Math.sin(a)*r*.6); c.lineTo(Math.cos(a)*r*.95,Math.sin(a)*r*.95); c.stroke(); } },
  blood(c,r){ c.beginPath(); c.moveTo(0,-r*.9); c.quadraticCurveTo(r*.85,r*.15,0,r*.85); c.quadraticCurveTo(-r*.85,r*.15,0,-r*.9); c.fill(); },
  hexarmor(c,r){ c.beginPath(); for(let k=0;k<6;k++){ const a=-1.571+k*1.0472; c[k?'lineTo':'moveTo'](Math.cos(a)*r*.85,Math.sin(a)*r*.85); } c.closePath(); c.stroke(); c.beginPath(); c.moveTo(0,-r*.4); c.lineTo(0,r*.4); c.moveTo(-r*.35,0); c.lineTo(r*.35,0); c.stroke(); },
  palace(c,r){ c.beginPath(); c.moveTo(-r*.9,-r*.2); c.lineTo(0,-r*.85); c.lineTo(r*.9,-r*.2); c.closePath(); c.fill(); for(const x of [-r*.55,0,r*.55]){ c.beginPath(); c.moveTo(x,-r*.1); c.lineTo(x,r*.6); c.stroke(); } c.beginPath(); c.moveTo(-r*.85,r*.75); c.lineTo(r*.85,r*.75); c.stroke(); },
  chip(c,r){ c.strokeRect(-r*.5,-r*.5,r,r); c.fillRect(-r*.18,-r*.18,r*.36,r*.36); for(const t of [-r*.25,r*.25]){ c.beginPath(); c.moveTo(t,-r*.5); c.lineTo(t,-r*.85); c.moveTo(t,r*.5); c.lineTo(t,r*.85); c.moveTo(-r*.5,t); c.lineTo(-r*.85,t); c.moveTo(r*.5,t); c.lineTo(r*.85,t); c.stroke(); } },
  ghosteye(c,r){ c.beginPath(); c.moveTo(0,-r*.9); c.quadraticCurveTo(r*.75,0,0,r*.9); c.quadraticCurveTo(-r*.75,0,0,-r*.9); c.stroke(); c.beginPath(); c.ellipse(0,0,r*.14,r*.42,0,0,6.283); c.fill(); },
  // ---- 第三弹 ----
  guillotine(c,r){ c.beginPath(); for(const k of [-1,1]){ c.moveTo(k*r*.62,-r*.85); c.lineTo(k*r*.62,r*.8); } c.moveTo(-r*.8,-r*.85); c.lineTo(r*.8,-r*.85); c.moveTo(-r*.62,r*.5); c.lineTo(r*.62,r*.5); c.stroke(); c.beginPath(); c.moveTo(-r*.5,-r*.55); c.lineTo(r*.5,-r*.55); c.lineTo(r*.5,-r*.18); c.lineTo(-r*.5,r*.16); c.closePath(); c.fill(); },
  tophat(c,r){ c.fillRect(-r*.42,-r*.75,r*.84,r*.95); c.beginPath(); c.moveTo(-r*.85,r*.25); c.lineTo(r*.85,r*.25); c.stroke(); c.beginPath(); c.arc(0,r*.6,r*.14,0,6.283); c.fill(); },
  cells(c,r){ for(const [x,y,q] of [[-.35,-.25,.42],[.4,-.1,.34],[-.05,.45,.36]]){ c.beginPath(); c.arc(x*r,y*r,q*r,0,6.283); c.stroke(); c.beginPath(); c.arc(x*r,y*r,q*r*.3,0,6.283); c.fill(); } },
  knife(c,r){ c.beginPath(); c.moveTo(-r*.15,-r*.9); c.lineTo(r*.3,r*.2); c.lineTo(-r*.15,r*.2); c.closePath(); c.fill(); c.fillRect(-r*.35,r*.2,r*.75,r*.14); c.fillRect(-r*.12,r*.34,r*.3,r*.5); },
  cosmos(c,r){ c.beginPath(); c.arc(0,0,r*.8,0,6.283); c.stroke(); c.beginPath(); c.ellipse(0,0,r*.8,r*.3,-0.5,0,6.283); c.stroke(); c.beginPath(); c.arc(0,0,r*.2,0,6.283); c.fill(); },
  rows(c,r){ for(const y of [-.5,0,.5]){ c.beginPath(); c.moveTo(-r*.75,y*r); c.lineTo(r*.75,y*r); c.stroke(); } c.beginPath(); c.moveTo(r*.45,-r*.8); c.lineTo(r*.85,-r*.5); c.lineTo(r*.45,-r*.2); c.stroke(); },
  phoenix(c,r){ c.beginPath(); c.moveTo(0,r*.8); c.quadraticCurveTo(-r*.9,r*.2,-r*.5,-r*.7); c.quadraticCurveTo(-r*.2,-r*.1,0,-r*.9); c.quadraticCurveTo(r*.2,-r*.1,r*.5,-r*.7); c.quadraticCurveTo(r*.9,r*.2,0,r*.8); c.fill(); },
  bell(c,r){ c.beginPath(); c.moveTo(-r*.7,r*.45); c.quadraticCurveTo(-r*.6,-r*.8,0,-r*.8); c.quadraticCurveTo(r*.6,-r*.8,r*.7,r*.45); c.closePath(); c.stroke(); c.beginPath(); c.arc(0,r*.65,r*.16,0,6.283); c.fill(); },
  jar(c,r){ c.beginPath(); c.moveTo(-r*.35,-r*.8); c.lineTo(r*.35,-r*.8); c.moveTo(-r*.3,-r*.8); c.quadraticCurveTo(-r*1.0,r*.1,-r*.4,r*.8); c.lineTo(r*.4,r*.8); c.quadraticCurveTo(r*1.0,r*.1,r*.3,-r*.8); c.stroke(); c.beginPath(); c.arc(0,r*.15,r*.22,0,6.283); c.fill(); },
  mindeye(c,r){ c.beginPath(); c.moveTo(-r*.9,0); c.quadraticCurveTo(0,-r*.75,r*.9,0); c.quadraticCurveTo(0,r*.75,-r*.9,0); c.stroke(); c.beginPath(); c.arc(0,0,r*.3,0,6.283); c.stroke(); for(let k=0;k<3;k++){ const a=-1.571+(k-1)*.6; c.beginPath(); c.moveTo(Math.cos(a)*r*.6,Math.sin(a)*r*.6-r*.1); c.lineTo(Math.cos(a)*r*.95,Math.sin(a)*r*.95-r*.1); c.stroke(); } },
  grid9(c,r){ for(const t of [-.3,.3]){ c.beginPath(); c.moveTo(t*r,-r*.8); c.lineTo(t*r,r*.8); c.moveTo(-r*.8,t*r); c.lineTo(r*.8,t*r); c.stroke(); } c.beginPath(); c.arc(0,0,r*.16,0,6.283); c.fill(); },
  flysword(c,r){ c.save(); c.rotate(-Math.PI/4); c.beginPath(); c.moveTo(r*1.05,0); c.lineTo(r*.75,-r*.17); c.lineTo(-r*.35,-r*.17); c.lineTo(-r*.35,r*.17); c.lineTo(r*.75,r*.17); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-r*.4,-r*.5); c.lineTo(-r*.4,r*.5); c.moveTo(-r*.4,0); c.lineTo(-r*.95,0); c.stroke(); c.restore(); },
  gust(c,r){ for(const [y,w] of [[-.45,.8],[0,1],[.45,.6]]){ c.beginPath(); c.moveTo(-r*.85,y*r); c.quadraticCurveTo(0,y*r-r*.25,r*.85*w,y*r); c.stroke(); } },
  bolt(c,r){ c.beginPath(); c.moveTo(r*.2,-r*.9); c.lineTo(-r*.45,r*.1); c.lineTo(0,r*.1); c.lineTo(-r*.2,r*.9); c.lineTo(r*.5,-r*.15); c.lineTo(r*.05,-r*.15); c.closePath(); c.fill(); },
  lantern(c,r){ c.strokeRect(-r*.4,-r*.45,r*.8,r*1.0); c.beginPath(); c.moveTo(-r*.25,-r*.45); c.lineTo(0,-r*.9); c.lineTo(r*.25,-r*.45); c.stroke(); c.beginPath(); c.moveTo(0,r*.35); c.quadraticCurveTo(r*.3,0,0,-r*.25); c.quadraticCurveTo(-r*.3,0,0,r*.35); c.fill(); },
  scope(c,r){ c.beginPath(); c.arc(0,0,r*.7,0,6.283); c.stroke(); c.beginPath(); c.moveTo(-r*.95,0); c.lineTo(-r*.3,0); c.moveTo(r*.3,0); c.lineTo(r*.95,0); c.moveTo(0,-r*.95); c.lineTo(0,-r*.3); c.moveTo(0,r*.3); c.lineTo(0,r*.95); c.stroke(); },
  mech(c,r){ c.strokeRect(-r*.5,-r*.35,r,r*.85); c.fillRect(-r*.3,-r*.8,r*.6,r*.4); c.beginPath(); c.moveTo(-r*.5,0); c.lineTo(-r*.9,r*.35); c.moveTo(r*.5,0); c.lineTo(r*.9,r*.35); c.stroke(); },
  pagoda(c,r){ for(const [y,w] of [[-.55,.35],[-.1,.6],[.35,.85]]){ c.beginPath(); c.moveTo(-w*r,y*r+r*.3); c.lineTo(0,y*r-r*.1); c.lineTo(w*r,y*r+r*.3); c.closePath(); c.fill(); } },
  vial(c,r){ c.beginPath(); c.moveTo(-r*.25,-r*.85); c.lineTo(r*.25,-r*.85); c.moveTo(-r*.18,-r*.85); c.lineTo(-r*.18,-r*.25); c.lineTo(-r*.65,r*.6); c.quadraticCurveTo(0,r*1.0,r*.65,r*.6); c.lineTo(r*.18,-r*.25); c.lineTo(r*.18,-r*.85); c.stroke(); c.beginPath(); c.moveTo(-r*.45,r*.25); c.lineTo(-r*.65,r*.6); c.quadraticCurveTo(0,r*1.0,r*.65,r*.6); c.lineTo(r*.45,r*.25); c.closePath(); c.fill(); },
  genelock(c,r){ c.beginPath(); c.arc(0,-r*.2,r*.38,3.1416,0); c.stroke(); c.fillRect(-r*.6,-r*.2,r*1.2,r*.95); },
  // ---- 2026-12-27 加的一批（第三弹后半和第四弹） ----
  quarter(c,r){ for(let i=0;i<4;i++){ const a=i*1.571-1.571; c.beginPath(); c.moveTo(Math.cos(a+.785)*r*.12,Math.sin(a+.785)*r*.12); c.arc(0,0,r*.88,a+.1,a+1.47); c.closePath(); i?c.stroke():c.fill(); } },
  razor(c,r){ c.save(); c.rotate(-.7); c.beginPath(); c.moveTo(-r*.05,-r*.22); c.lineTo(r*.9,-r*.3); c.lineTo(r*.95,r*.12); c.lineTo(-r*.05,r*.12); c.closePath(); c.fill(); c.restore(); c.save(); c.rotate(.75); c.fillRect(-r*.95,-r*.12,r*.95,r*.24); c.restore(); c.beginPath(); c.arc(0,0,r*.16,0,6.283); c.stroke(); },
  crownfire(c,r){ c.beginPath(); c.moveTo(-r*.8,r*.6); c.lineTo(-r*.85,-r*.35); c.quadraticCurveTo(-r*.45,-r*.1,-r*.42,r*.05); c.quadraticCurveTo(-r*.35,-r*.5,0,-r*.95); c.quadraticCurveTo(r*.35,-r*.5,r*.42,r*.05); c.quadraticCurveTo(r*.45,-r*.1,r*.85,-r*.35); c.lineTo(r*.8,r*.6); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-r*.8,r*.85); c.lineTo(r*.8,r*.85); c.stroke(); },
  eclipse(c,r){ c.beginPath(); c.arc(0,0,r*.55,0,6.283); c.fill(); c.beginPath(); c.arc(0,0,r*.78,-.6,3.7); c.stroke(); for(const a of [.2,1.2,2.2,3.2]){ c.beginPath(); c.moveTo(Math.cos(a)*r*.85,Math.sin(a)*r*.85); c.lineTo(Math.cos(a+.25)*r*1.02,Math.sin(a+.25)*r*1.02); c.stroke(); } },
  river(c,r){ for(const y of [-.45,0,.45]){ c.beginPath(); c.moveTo(-r*.9,y*r); c.bezierCurveTo(-r*.4,y*r-r*.4,r*.1,y*r+r*.4,r*.9,y*r-r*.05); c.stroke(); } for(const [x,y] of [[-.35,-.75],[.45,.2],[-.3,.8]]){ c.beginPath(); c.moveTo(x*r,y*r-r*.2); c.lineTo(x*r+r*.16,y*r); c.lineTo(x*r,y*r+r*.2); c.lineTo(x*r-r*.16,y*r); c.closePath(); c.fill(); } },
  greataxe(c,r){ c.beginPath(); c.moveTo(0,-r*.95); c.lineTo(0,r*.95); c.stroke(); for(const k of [-1,1]){ c.beginPath(); c.moveTo(k*r*.1,-r*.65); c.quadraticCurveTo(k*r*.5,-r*.6,k*r*.8,-r*.95); c.quadraticCurveTo(k*r*1.05,-r*.35,k*r*.8,r*.25); c.quadraticCurveTo(k*r*.5,-r*.1,k*r*.1,-r*.05); c.closePath(); c.fill(); } },
  mountain(c,r){ c.beginPath(); c.moveTo(-r*.95,r*.75); c.lineTo(-r*.3,-r*.2); c.lineTo(0,r*.2); c.lineTo(r*.3,-r*.35); c.lineTo(r*.95,r*.75); c.closePath(); c.fill(); c.beginPath(); c.arc(-r*.3,-r*.62,r*.2,0,6.283); c.fill(); },
  spine(c,r){ for(let i=0;i<5;i++){ const y=-r*.78+i*r*.39; c.fillRect(-r*.16,y-r*.13,r*.32,r*.26); for(const k of [-1,1]){ c.beginPath(); c.moveTo(k*r*.16,y); c.quadraticCurveTo(k*r*.6,y-r*.12,k*r*(.75-i*.06),y+r*.2); c.stroke(); } } },
  handwave(c,r){ c.beginPath(); c.moveTo(-r*.4,r*.85); c.lineTo(-r*.5,r*.05); for(const [x,y] of [[-.42,-.65],[-.12,-.88],[.18,-.8],[.45,-.5]]){ c.lineTo((x-.1)*r,y*r); c.quadraticCurveTo(x*r,(y-.16)*r,(x+.1)*r,y*r); c.lineTo((x+.1)*r,-r*.02); } c.lineTo(r*.8,r*.1); c.lineTo(r*.4,r*.55); c.lineTo(r*.35,r*.85); c.closePath(); c.fill(); },
  dollsword(c,r){ c.beginPath(); c.arc(0,-r*.55,r*.3,0,6.283); c.fill(); c.beginPath(); c.moveTo(0,-r*.2); c.lineTo(0,r*.4); c.moveTo(-r*.6,-r*.02); c.lineTo(r*.6,-r*.02); c.moveTo(0,r*.4); c.lineTo(-r*.35,r*.9); c.moveTo(0,r*.4); c.lineTo(r*.35,r*.9); c.stroke(); c.beginPath(); c.moveTo(r*.6,-r*.75); c.lineTo(r*.6,r*.5); c.stroke(); },
  undying(c,r){ for(let i=0;i<6;i++){ c.save(); c.rotate(i*1.047); c.beginPath(); c.moveTo(0,-r*.3); c.quadraticCurveTo(r*.3,-r*.62,0,-r*.98); c.quadraticCurveTo(-r*.3,-r*.62,0,-r*.3); c.fill(); c.restore(); } c.beginPath(); c.arc(0,0,r*.2,0,6.283); c.stroke(); },
  nineturn(c,r){ c.beginPath(); for(let i=0;i<=54;i++){ const a=i*.3, q=r*(.08+i/54*.82); c[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q); } c.stroke(); c.beginPath(); c.arc(0,0,r*.13,0,6.283); c.fill(); },
  atom(c,r){ for(let i=0;i<3;i++){ c.save(); c.rotate(i*1.047); c.beginPath(); c.ellipse(0,0,r*.95,r*.36,0,0,6.283); c.stroke(); c.restore(); } c.beginPath(); c.arc(0,0,r*.2,0,6.283); c.fill(); },
  twelve(c,r){ for(let i=0;i<12;i++){ c.save(); c.rotate(i*.5236); c.beginPath(); c.moveTo(0,-r*.98); c.lineTo(r*.09,-r*.5); c.lineTo(-r*.09,-r*.5); c.closePath(); c.fill(); c.restore(); } c.beginPath(); c.arc(0,0,r*.24,0,6.283); c.stroke(); },
  warhorn(c,r){ c.beginPath(); c.moveTo(-r*.85,r*.15); c.quadraticCurveTo(-r*.1,r*1.0,r*.5,-r*.1); c.lineTo(r*.85,-r*.75); c.lineTo(r*.05,-r*.6); c.quadraticCurveTo(-r*.1,r*.25,-r*.7,-r*.05); c.closePath(); c.fill(); for(const d of [.2,.42]){ c.beginPath(); c.arc(r*.45,-r*.7,r*d+r*.2,-1.5,-.1); c.stroke(); } },
  anvil(c,r){ c.beginPath(); c.moveTo(-r*.95,-r*.35); c.lineTo(r*.8,-r*.35); c.lineTo(r*.8,-r*.05); c.quadraticCurveTo(r*.3,r*.05,r*.25,r*.4); c.lineTo(r*.6,r*.8); c.lineTo(-r*.6,r*.8); c.lineTo(-r*.25,r*.4); c.quadraticCurveTo(-r*.3,0,-r*.95,-r*.35); c.closePath(); c.fill(); c.beginPath(); c.moveTo(0,-r*.55); c.lineTo(0,-r*.95); c.moveTo(-r*.3,-r*.55); c.lineTo(-r*.5,-r*.85); c.moveTo(r*.3,-r*.55); c.lineTo(r*.5,-r*.85); c.stroke(); },
  beasthead(c,r){ c.beginPath(); c.moveTo(-r*.75,-r*.95); c.lineTo(-r*.3,-r*.5); c.lineTo(r*.3,-r*.5); c.lineTo(r*.75,-r*.95); c.lineTo(r*.7,r*.05); c.lineTo(r*.25,r*.8); c.lineTo(-r*.25,r*.8); c.lineTo(-r*.7,r*.05); c.closePath(); c.stroke(); for(const k of [-1,1]){ c.beginPath(); c.moveTo(k*r*.5,-r*.18); c.lineTo(k*r*.15,r*.05); c.lineTo(k*r*.48,r*.1); c.closePath(); c.fill(); } c.beginPath(); c.moveTo(-r*.14,r*.45); c.lineTo(r*.14,r*.45); c.lineTo(0,r*.62); c.closePath(); c.fill(); },
  fatstar(c,r){ c.beginPath(); for(let j=0;j<10;j++){ const a=j*.6283-1.571, q=j%2?r*.55:r*.98; c[j?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q); } c.closePath(); c.fill(); },
  atlas(c,r){ for(const k of [-1,1]){ c.beginPath(); c.moveTo(0,-r*.45); c.quadraticCurveTo(k*r*.45,-r*.75,k*r*.92,-r*.5); c.lineTo(k*r*.92,r*.5); c.quadraticCurveTo(k*r*.45,r*.3,0,r*.6); c.closePath(); c.stroke(); } c.beginPath(); c.arc(-r*.47,-r*.05,r*.17,0,6.283); c.fill(); c.beginPath(); c.moveTo(r*.3,r*.15); c.lineTo(r*.47,-r*.3); c.lineTo(r*.66,r*.15); c.closePath(); c.fill(); },
  stargate(c,r){ c.beginPath(); c.moveTo(-r*.62,r*.9); c.lineTo(-r*.62,-r*.15); c.arc(0,-r*.15,r*.62,3.1416,0); c.lineTo(r*.62,r*.9); c.stroke(); c.beginPath(); for(let j=0;j<8;j++){ const a=j*.7854-1.571, q=j%2?r*.12:r*.42; c[j?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q+r*.1); } c.closePath(); c.fill(); },
  joker(c,r){ c.beginPath(); c.moveTo(-r*.7,r*.3); c.quadraticCurveTo(-r*.95,-r*.5,-r*.75,-r*.7); c.quadraticCurveTo(-r*.35,-r*.55,-r*.25,-r*.1); c.quadraticCurveTo(-r*.15,-r*.75,0,-r*.95); c.quadraticCurveTo(r*.15,-r*.75,r*.25,-r*.1); c.quadraticCurveTo(r*.35,-r*.55,r*.75,-r*.7); c.quadraticCurveTo(r*.95,-r*.5,r*.7,r*.3); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-r*.7,r*.6); c.lineTo(r*.7,r*.6); c.stroke(); for(const [x,y] of [[-.75,-.82],[0,-1.02],[.75,-.82]]){ c.beginPath(); c.arc(x*r,y*r,r*.12,0,6.283); c.fill(); } },
  d20(c,r){ c.beginPath(); for(let j=0;j<6;j++){ const a=j*1.0472-1.571; c[j?'lineTo':'moveTo'](Math.cos(a)*r*.95,Math.sin(a)*r*.95); } c.closePath(); c.stroke(); c.beginPath(); for(let j=0;j<3;j++){ const a=j*2.0944-1.571; c[j?'lineTo':'moveTo'](Math.cos(a)*r*.58,Math.sin(a)*r*.58); } c.closePath(); c.fill(); for(let j=0;j<3;j++){ const a=j*2.0944-1.571; for(const d of [-1.0472,0,1.0472]){ c.beginPath(); c.moveTo(Math.cos(a)*r*.58,Math.sin(a)*r*.58); c.lineTo(Math.cos(a+d)*r*.95,Math.sin(a+d)*r*.95); c.stroke(); } } },
  // 召唤物通用：小圆点
  // 萧林：双刃巨斧
  primalaxe(c,r){ c.beginPath(); c.moveTo(0,-r); c.lineTo(0,r); c.stroke(); for(const k of [-1,1]){ c.beginPath(); c.moveTo(k*r*.1,-r*.55); c.quadraticCurveTo(k*r*.55,-r*.55,k*r*.8,-r*.98); c.quadraticCurveTo(k*r*1.12,-r*.3,k*r*.8,r*.35); c.quadraticCurveTo(k*r*.55,-r*.05,k*r*.1,-r*.05); c.closePath(); c.fill(); } },
  // 许景明：头盔和目镜，一杆枪斜过去
  visor(c,r){ c.beginPath(); c.arc(0,0,r*.72,2.6,6.82); c.stroke(); c.beginPath(); c.moveTo(-r*.6,-r*.2); c.lineTo(r*.6,-r*.2); c.lineTo(r*.45,r*.18); c.lineTo(-r*.45,r*.18); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-r*.85,r*.95); c.lineTo(r*.6,r*.4); c.stroke(); c.beginPath(); c.moveTo(r,r*.25); c.lineTo(r*.55,r*.24); c.lineTo(r*.68,r*.56); c.closePath(); c.fill(); },
  // 李杨：一片秋叶，叶脉是一把刀
  leafknife(c,r){ c.beginPath(); c.moveTo(0,-r); c.quadraticCurveTo(r*.95,-r*.3,r*.3,r*.55); c.lineTo(0,r*.7); c.lineTo(-r*.3,r*.55); c.quadraticCurveTo(-r*.95,-r*.3,0,-r); c.stroke(); c.beginPath(); c.moveTo(0,-r*.7); c.lineTo(r*.15,r*.1); c.lineTo(-r*.15,r*.1); c.closePath(); c.fill(); c.fillRect(-r*.08,r*.1,r*.16,r*.9); },
  // 张星峰：山峰顶上一颗星
  starpeak(c,r){ c.beginPath(); c.moveTo(-r*.95,r*.85); c.lineTo(-r*.25,-r*.1); c.lineTo(0,r*.2); c.lineTo(r*.3,-r*.2); c.lineTo(r*.95,r*.85); c.closePath(); c.fill(); c.beginPath(); for(let i=0;i<8;i++){ const a=i*.7854-1.571, q=i%2?r*.14:r*.44; c[i?'lineTo':'moveTo'](r*.02+Math.cos(a)*q,-r*.6+Math.sin(a)*q); } c.closePath(); c.fill(); },
  // 摩罗撒：张开的大口，里面是星空
  maw(c,r){ c.beginPath(); c.arc(0,0,r*.92,0,6.283); c.stroke(); for(let i=0;i<8;i++){ const a=i*.7854; c.beginPath(); c.moveTo(Math.cos(a-.26)*r*.9,Math.sin(a-.26)*r*.9); c.lineTo(Math.cos(a)*r*.4,Math.sin(a)*r*.4); c.lineTo(Math.cos(a+.26)*r*.9,Math.sin(a+.26)*r*.9); c.closePath(); c.fill(); } c.beginPath(); c.arc(0,0,r*.14,0,6.283); c.fill(); },
  // 孙悟空：紧箍，两头卷起
  goldband(c,r){ c.beginPath(); c.arc(0,r*.25,r*.8,3.5,5.93); c.stroke(); for(const k of [-1,1]){ c.beginPath(); c.arc(k*r*.2,-r*.5,r*.24,0,6.283); c.stroke(); } c.beginPath(); c.moveTo(-r*.9,r*.55); c.lineTo(r*.9,r*.55); c.stroke(); },
  // 哪吒：风火轮
  firewheel(c,r){ c.beginPath(); c.arc(0,0,r*.42,0,6.283); c.stroke(); for(let i=0;i<6;i++){ const a=i*1.047; c.beginPath(); c.moveTo(Math.cos(a)*r*.5,Math.sin(a)*r*.5); c.quadraticCurveTo(Math.cos(a+.2)*r,Math.sin(a+.2)*r,Math.cos(a+.75)*r,Math.sin(a+.75)*r); c.quadraticCurveTo(Math.cos(a+.7)*r*.6,Math.sin(a+.7)*r*.6,Math.cos(a+.6)*r*.5,Math.sin(a+.6)*r*.5); c.fill(); } },
  // 武松：酒碗
  winebowl(c,r){ c.beginPath(); c.arc(0,-r*.1,r*.85,0,3.1416); c.closePath(); c.fill(); c.fillRect(-r*.35,r*.7,r*.7,r*.2); for(const x of [-.4,0,.4]){ c.beginPath(); c.arc(x*r,-r*.55,r*.13,0,6.283); c.fill(); } },
  // 克苏鲁：章鱼头，一对眼，底下全是触须
  cthulhu(c,r){ c.beginPath(); c.moveTo(-r*.72,r*.05); c.quadraticCurveTo(-r*.8,-r*.98,0,-r*.98); c.quadraticCurveTo(r*.8,-r*.98,r*.72,r*.05); for(let i=0;i<5;i++){ const x=r*(.72-i*.29); c.quadraticCurveTo(x+r*.02,r*(i%2?.7:1),x-r*.145,r*(i%2?.72:.96)); c.quadraticCurveTo(x-r*.12,r*.45,x-r*.29,r*.18); } c.closePath(); for(const k of [-1,1]){ c.moveTo(k*r*.34+r*.2,-r*.28); c.ellipse(k*r*.34,-r*.28,r*.2,r*.13,k*.45,0,6.283); } c.fill('evenodd'); },
  // 药尘：纳戒，里面住着一缕魂火
  soulring(c,r){ c.beginPath(); c.arc(0,r*.25,r*.65,0,6.283); c.stroke(); c.beginPath(); c.moveTo(0,-r); c.quadraticCurveTo(r*.36,-r*.45,0,-r*.3); c.quadraticCurveTo(-r*.36,-r*.45,0,-r); c.fill(); c.beginPath(); c.arc(0,r*.25,r*.26,0,6.283); c.fill(); },
  // 萧峰：一只推出去的掌
  dragonpalm(c,r){ c.beginPath(); c.moveTo(-r*.55,r*.95); c.lineTo(-r*.5,r*.1); for(let i=0;i<4;i++){ const x=-r*.5+i*r*.29, h=[-.62,-.95,-.9,-.6][i]*r; c.lineTo(x,h+r*.1); c.quadraticCurveTo(x+r*.12,h-r*.05,x+r*.24,h+r*.1); c.lineTo(x+r*.25,-r*.1); } c.lineTo(r*.6,r*.2); c.lineTo(r*.86,-r*.12); c.quadraticCurveTo(r*1.02,-r*.05,r*.95,r*.12); c.lineTo(r*.5,r*.95); c.closePath(); c.fill(); },
  // 阿蒙：单片眼镜
  monocle(c,r){ c.beginPath(); c.arc(-r*.12,-r*.15,r*.68,0,6.283); c.stroke(); c.beginPath(); c.arc(-r*.12,-r*.15,r*.2,0,6.283); c.fill(); c.beginPath(); c.moveTo(r*.5,r*.15); c.quadraticCurveTo(r*.95,r*.4,r*.6,r); c.stroke(); },
  // 黑皇：侧脸的狗头，竖耳朵，龇着牙
  hound(c,r){ c.beginPath(); c.moveTo(-r*.95,r*.95); c.quadraticCurveTo(-r*.98,r*.05,-r*.55,-r*.35); c.lineTo(-r*.5,-r*1.08); c.lineTo(-r*.12,-r*.58); c.lineTo(r*.08,-r*.98); c.lineTo(r*.2,-r*.42); c.lineTo(r*.95,-r*.12); c.quadraticCurveTo(r*1.1,0,r*.98,r*.14); c.lineTo(r*.72,r*.16); c.lineTo(r*.64,r*.32); c.lineTo(r*.5,r*.14); c.lineTo(r*.38,r*.32); c.lineTo(r*.24,r*.16); c.lineTo(r*.2,r*.36); c.lineTo(r*.74,r*.5); c.quadraticCurveTo(r*.62,r*.72,r*.25,r*.66); c.quadraticCurveTo(r*.05,r*.7,r*.05,r*.98); c.closePath(); c.moveTo(r*.18,-r*.16); c.ellipse(r*.07,-r*.18,r*.12,r*.075,.35,0,6.283); c.fill('evenodd'); },
  // 令狐冲：九道剑光
  ninesword(c,r){ for(let i=0;i<9;i++){ const g=-1.571+(i-4)*.36, L=r*(i===4?1.05:.9-Math.abs(i-4)*.05); c.beginPath(); c.moveTo(Math.cos(g)*L,r*.5+Math.sin(g)*L*1.4); c.lineTo(Math.cos(g+1.571)*r*.07,r*.5+Math.sin(g+1.571)*r*.07); c.lineTo(Math.cos(g-1.571)*r*.07,r*.5+Math.sin(g-1.571)*r*.07); c.closePath(); c.fill(); } c.beginPath(); c.arc(0,r*.62,r*.2,0,6.283); c.fill(); },
  // 胡八一：罗盘
  compass(c,r){ c.beginPath(); c.arc(0,0,r*.9,0,6.283); c.stroke(); c.beginPath(); c.moveTo(r*.45,-r*.45); c.lineTo(r*.14,r*.14); c.lineTo(-r*.14,-r*.14); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-r*.45,r*.45); c.lineTo(r*.14,r*.14); c.lineTo(-r*.14,-r*.14); c.closePath(); c.stroke(); },
  // 罗辑：旋臂星系
  galaxy(c,r){ for(const k of [0,3.1416]){ c.beginPath(); for(let i=0;i<=12;i++){ const u=i/12, a=k+u*3.6, d=r*(.18+u*.8), x=Math.cos(a)*d, y=Math.sin(a)*d; i?c.lineTo(x,y):c.moveTo(x,y); } c.stroke(); } c.beginPath(); c.arc(0,0,r*.24,0,6.283); c.fill(); },
  // 楚子航：竖着的黄金瞳
  goldeneye(c,r){ c.beginPath(); c.moveTo(-r,0); c.quadraticCurveTo(0,-r*.95,r,0); c.quadraticCurveTo(0,r*.95,-r,0); c.stroke(); c.beginPath(); c.ellipse(0,0,r*.17,r*.52,0,0,6.283); c.fill(); },
  // 李寻欢：三寸七分的飞刀
  throwknife(c,r){ c.save(); c.rotate(.785); c.beginPath(); c.moveTo(0,-r); c.quadraticCurveTo(r*.42,-r*.4,r*.2,r*.2); c.lineTo(-r*.2,r*.2); c.quadraticCurveTo(-r*.3,-r*.4,0,-r); c.fill(); c.fillRect(-r*.12,r*.3,r*.24,r*.7); c.restore(); },
  // 陆小凤：四条眉毛
  mustache(c,r){ for(const [y,s] of [[-.45,1],[.35,-1]]) for(const k of [-1,1]){ c.beginPath(); c.moveTo(k*r*.12,y*r); c.quadraticCurveTo(k*r*.5,y*r-s*r*.42,k*r*.95,y*r+s*r*.12); c.quadraticCurveTo(k*r*.5,y*r-s*r*.05,k*r*.12,y*r+r*.02); c.fill(); } },
  // 张无忌：太极
  yinyang(c,r){ c.beginPath(); c.arc(0,0,r*.9,0,6.283); c.stroke(); c.beginPath(); c.arc(0,0,r*.9,-1.571,1.571); c.arc(0,r*.45,r*.45,1.571,-1.571,true); c.arc(0,-r*.45,r*.45,1.571,-1.571); c.fill(); },
  // 段誉：六道剑气
  sixfingers(c,r){ for(let i=0;i<6;i++){ const a=-1.571+(i-2.5)*.4; c.beginPath(); c.moveTo(Math.cos(a)*r*.3,r*.6+Math.sin(a)*r*.3); c.lineTo(Math.cos(a)*r*1.35,r*.6+Math.sin(a)*r*1.35); c.stroke(); } c.beginPath(); c.arc(0,r*.65,r*.24,0,6.283); c.fill(); },
  // 福尔摩斯：放大镜
  magnifier(c,r){ c.beginPath(); c.arc(-r*.2,-r*.2,r*.58,0,6.283); c.stroke(); c.lineWidth=r*.3; c.beginPath(); c.moveTo(r*.26,r*.26); c.lineTo(r*.85,r*.85); c.stroke(); },
  // 德古拉：蝙蝠
  bat(c,r){ c.beginPath(); c.moveTo(0,-r*.2); c.lineTo(r*.14,-r*.5); c.lineTo(r*.2,-r*.2); c.quadraticCurveTo(r*.6,-r*.75,r,-r*.3); c.quadraticCurveTo(r*.72,-r*.1,r*.7,r*.3); c.quadraticCurveTo(r*.4,r*.02,r*.26,r*.35); c.lineTo(0,r*.75); c.lineTo(-r*.26,r*.35); c.quadraticCurveTo(-r*.4,r*.02,-r*.7,r*.3); c.quadraticCurveTo(-r*.72,-r*.1,-r,-r*.3); c.quadraticCurveTo(-r*.6,-r*.75,-r*.2,-r*.2); c.lineTo(-r*.14,-r*.5); c.closePath(); c.fill(); },
  // 堂吉诃德：风车
  windmill(c,r){ c.beginPath(); c.moveTo(-r*.4,r); c.lineTo(-r*.2,-r*.1); c.lineTo(r*.2,-r*.1); c.lineTo(r*.4,r); c.closePath(); c.stroke(); for(let i=0;i<4;i++){ c.save(); c.translate(0,-r*.2); c.rotate(.785+i*1.571); c.fillRect(r*.1,-r*.12,r*.75,r*.24); c.restore(); } },
  dot(c,r){ c.beginPath(); c.arc(0,0,r*.5,0,6.283); c.fill(); },
};
function drawEmblem(ctx, name, x, y, r, color){
  const fn = EMBLEMS[name]; if(!fn) return;
  ctx.save(); ctx.translate(x,y);
  ctx.fillStyle = color; ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, r*0.16); ctx.lineCap='round';
  fn(ctx, r); ctx.restore();
}
