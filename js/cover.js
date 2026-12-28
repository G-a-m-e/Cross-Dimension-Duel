// js/cover.js  封面：第一次进来时显示，背景是用游戏引擎真的在打的一局。设置里可以改成每次进来都显示，点左上角标题也能再打开。
// 显示不显示由 index.html 开头那一小段先决定（不用等游戏下完）；这里负责让它动起来。对战数据不记战绩、不出音效。
(function(){
  const g=id=>document.getElementById(id), root=g('cover'), pic=g('coverpic'), app=g('app'), KEY='ctdz_cover', SEEN='ctdz_cover_seen';
  const get=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }, put=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} };
  const CAST=['wangbaole','angre','lihao','zhaoqianye','shangshanyue','xufengnian','chenchangsheng','huaishi','jiangnan','nuodun','lumingfei','linfeng','qinmu','yeqinghan','william','liyue','zhouyuan','panyue','dugu','yefan'];      // 大招好看的角色，每次随机抽两个
  let bag=[], just=[];
  function draw2(){                                         // 像发牌：全都上过一次才重复
    if(bag.length<2){ bag=CAST.filter(id=>ROSTER.some(c=>c.id===id)); for(let i=bag.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [bag[i],bag[j]]=[bag[j],bag[i]]; } bag=bag.filter(id=>just.includes(id)).concat(bag.filter(id=>!just.includes(id))); }      // 刚上过的两个排到最后
    const a=bag.pop(); let i=bag.length-1; while(i>0 && lopsided(a,bag[i])) i--; return just=[a, bag.splice(i,1)[0]]; }
  const calm=()=>!!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let on=false, was=null, raf=0, last=0, acc=0, over=0, gc=null, k=1, ox=0, dirty=0;

  // 画布铺满整屏，场地只占没有字的那一块：宽屏在字的右边，竖屏在字的上面。画多大就多清楚
  function fit(){
    const w=Math.max(280,root.clientWidth), h=Math.max(280,root.clientHeight), t=root.querySelector('.ct').getBoundingClientRect(), d=Math.min(2, window.devicePixelRatio||1), tall=h>=w;
    const x=tall?0:Math.min(w*0.62,t.right+w*0.02), fw=w-x, fh=tall?Math.max(h*0.3,t.top+8):h, z=Math.max(0.6, Math.min(fw,fh)/430);
    pic.width=Math.round(w*d); pic.height=Math.round(h*d); gc=pic.getContext('2d'); k=d*z; ox=x*d; root.style.setProperty('--cut', Math.round(tall?h-fh:x)+'px');
    applyMap({id:'cover', bal:'arena', name:'', w:Math.round(fw/z), h:Math.round(fh/z)-PT-PB, shape:'rect', obstacles:[], hazards:[]}); }
  // 封面的格子铺满整屏，不画场地边框
  function grid(c){ const L=-ox/k, R=W, T=-PT, B=pic.height/k; c.strokeStyle=pal().grid; c.lineWidth=1; c.beginPath(); for(let x=Math.ceil(L/44)*44;x<R;x+=44){ c.moveTo(x,T); c.lineTo(x,B); } for(let y=0;y<B;y+=44){ c.moveTo(L,y); c.lineTo(R,y); } c.stroke(); }
  function wipe(){ fighters=[]; projectiles=[]; swords=[]; explosions=[]; meteors=[]; bullets=[]; bolts=[]; pendingSpawns=[]; worldHist=[]; _histN=0; floaters=[]; if(HOOK.reset) HOOK.reset(); battleT=0; tailT=0; tailLeft=0; ko=null; behind={}; }
  function deal(){
    wipe(); ffa=null; over=0; acc=0;
    const pair=draw2().map(id=>ROSTER.find(c=>c.id===id)).filter(Boolean); if(pair.length<2) return false;
    pair.forEach((c,i)=>{ const f=new Fighter(c, i?'R':'L', W*(i?0.74:0.26), H*(i?0.36:0.64)); fighters.push(f); });
    UDL.hl=1; try{ applyMatchup(); } finally { UDL.hl=0; }
    for(const f of fighters){ f.maxHp*=1.6; f.hp=f.maxHp; }                // 多打一会儿，好让大招都放出来
    return true; }
  function step(){ headless=true; try{ update(1/60); } finally { headless=false; } }      // 不结算、不记战绩、不出声
  function paint(){ const keep=ctx, map=paintMap; ctx=gc; gc.setTransform(1,0,0,1,0,0); gc.fillStyle=pal().bg; gc.fillRect(0,0,pic.width,pic.height); gc.setTransform(k,0,0,k,ox,0); paintMap=grid; try{ draw(); } finally { ctx=keep; paintMap=map; } }
  function frame(t){
    if(!on) return; raf=requestAnimationFrame(frame);
    const dt=Math.min(0.05,(t-last)/1000||0); last=t;
    if(dirty && t>dirty){ dirty=0; const w0=W, h0=H; fit(); if(Math.abs(W-w0)>3 || Math.abs(H-h0)>30) deal(); }
    try{
      if(over>0){ over-=dt; tailStep(dt); if(over<=0) deal(); }
      else { acc+=dt; let n=0; while(acc>=1/60 && n++<4){ step(); acc-=1/60; if(!teamAlive('L') || !teamAlive('R') || battleT>40){ over=1.4; break; } } }
      paint();
    }catch(e){ cancelAnimationFrame(raf); wipe(); } }                      // 背景出错就停在那儿，按钮照样能点
  function open(){
    if(on || g('select').style.display==='none') return;
    on=true; put(SEEN,'1'); was=curMap; root.classList.toggle('en',LANG==='en'); root.style.display='flex'; app.inert=true; document.documentElement.classList.add('covered');
    g('covern').textContent=LANG==='en' ? ROSTER.length+' heroes from novels. Pick two sides and watch them fight.' : ROSTER.length+' 个角色，选两边，看他们自己打。';
    root.querySelectorAll('button').forEach(b=>{ b.disabled=false; }); root.focus({preventScroll:true});
    fit(); if(!deal()) return; last=performance.now();
    if(calm()){ try{ for(let i=0;i<170;i++) step(); paint(); }catch(e){} } else raf=requestAnimationFrame(frame); }
  function close(){
    if(!on) return; on=false; cancelAnimationFrame(raf); wipe(); if(was) applyMap(was); was=null;
    root.style.display='none'; app.inert=false; document.documentElement.classList.remove('covered'); }
  function lucky(){
    close(); const ids=activeRoster().filter(c=>!c.custom).map(c=>c.id), any=()=>ids[Math.floor(Math.random()*ids.length)]; if(ids.length<2) return;
    let a=any(), b=any(); for(let i=0;i<60 && (a===b || lopsided(a,b));i++){ a=any(); b=any(); } if(a===b) b=ids.find(x=>x!==a);
    ffaOn=false; g('ffamode').checked=false; teams.L=[a]; teams.R=[b]; renderTeam('L'); renderTeam('R'); renderList('L'); renderList('R'); refreshStart(); startMatch(); }
  g('covergo').onclick=lucky; g('coverpick').onclick=close;
  addEventListener('resize', ()=>{ if(on) dirty=performance.now()+250; });
  addEventListener('keydown', e=>{ if(!on) return; if(e.key==='Escape'){ e.stopPropagation(); return close(); } if(e.key==='Enter' && document.activeElement===root){ e.preventDefault(); lucky(); } e.stopPropagation(); }, true);
  const h=g('home'); h.onclick=open; h.onkeydown=e=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); open(); } };
  const box=g('setcover'); box.checked=get(KEY)==='1'; box.onchange=()=>put(KEY, box.checked?'1':'0');
  window.COVER={ open, close, start(){ if(root.style.display==='flex') open(); }, get on(){ return on; } };
})();
