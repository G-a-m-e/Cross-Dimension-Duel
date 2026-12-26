// js/online.js  让一局能在别的设备上原样重演：带种子的随机数、固定步长、操作取样。
// 自己看的自动对战（分享链接靠它重放）和联机房间（js/rooms.js）都用这一份。
// 联机不传画面：把阵容、地图、一个随机种子和大家的操作同步过去，每台设备各算各的，算出来就是同一场。
const ONLINE={
  sim:false, acc:0, seed:0, lastHash:null, native:Math.random, seeded:null,        // sim：false 平常；'solo' 自己看、带种子；true 联机
  drv:null, lock:false, in:{}, castLocal:false,                                     // drv：正在打的联机房间（ROOMS）；lock：这一局有真人操控，每一步要等大家的操作到齐
  myNum(){ return this.drv ? this.drv.num : 0; },
  rng(seed){ let a=seed>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15), t|1); t^=t+Math.imul(t^(t>>>7), t|61); return ((t^(t>>>14))>>>0)/4294967296; }; },
  useSeeded(){ if(this.seeded){ Math.random=this.seeded; DMATH.on(); } }, useNative(){ Math.random=this.native; DMATH.off(); },      // 随机数和三角函数一起换（js/dmath.js）
  solo(seed){ this.drv=null; this.lock=false; this.acc=0; this.lastHash=null; this.seed=(seed===undefined ? this.native()*4294967296 : seed)>>>0; this.sim='solo'; },
  ver(){ const own=k=>!k.startsWith('u_'); return ROSTER.filter(c=>!c.custom).length+'.'+MATCHUP.ver+'.'+Object.keys(BALANCE_HP).filter(own).length+'.'+Object.keys(AI_PICK).filter(own).length+(typeof SCRIPT!=='undefined' ? '.s'+SCRIPT.VER : '')+'.b1'; },   // 自制角色不算版本
  sample(){                                              // 本机这一步的操作：键盘（WASD 或方向键）或屏幕摇杆，方向量化成整数，两边算出来才一模一样
    let x=0, y=0;
    if(keyState.w||keyState.arrowup) y-=1; if(keyState.s||keyState.arrowdown) y+=1; if(keyState.a||keyState.arrowleft) x-=1; if(keyState.d||keyState.arrowright) x+=1;
    const tv=touchVec[1]; if(tv && (tv.x||tv.y)){ x=tv.x; y=tv.y; }
    const m=Math.hypot(x,y); if(m>0){ x=Math.round(x/m*100); y=Math.round(y/m*100); }
    const c=this.castLocal?1:0; this.castLocal=false; return [x,y,c]; },
  ready(){ return this.drv.ready(); },
  // 一局打完：算一个校验数。联机时交给房间去核对，自己看的留着分享用
  done(winner){
    if(!this.sim) return; if(this.drv){ this.drv.done(winner); return; } this.sim=false; this.useNative();
    let h=Math.round(battleT*1000); for(const f of fighters) h=(h*31 + Math.round(f.hp*10) + Math.round(f.x) + Math.round(f.y))>>>0;
    this.lastHash=h; },
  quit(){ if(this.drv){ this.drv.quit(); return; } this.sim=false; this.useNative(); }          // 返回选人时
};
