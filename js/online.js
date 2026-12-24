// js/online.js  联机第一步：两个人各在自己的设备上选一边的队伍，然后两边看到完全相同的一场自动对战
// 做法：不传画面也不传操作。只把房间、队伍、地图和一个随机种子同步过去，
// 两边用同一个种子、同样的队伍、固定的步长各算各的，算出来就是同一场。
// 服务器只当信箱用（创建房间 / 加入 / 留言 / 取信四个接口），打起来之后不再联网。
// 两边要用同一种浏览器内核、同一个版本的游戏，否则可能算出不同的结果（打完会互相核对，不一样会提示）。
const ONLINE={
  url:'https://skybreak-lb.larryzhong.workers.dev',      // 信箱服务（Cloudflare Worker）
  me:null, peers:[], sim:false, acc:0, remote:{L:[],R:[]}, timer:null, busy:false, last:null, theirs:null,
  native:Math.random, seeded:null,
  role(){ return !this.me ? '' : this.me.peer==='h' ? 'host' : this.me.peer==='g1' ? 'guest' : 'watch'; },
  mySide(){ const r=this.role(); return r==='host' ? 'L' : r==='guest' ? 'R' : ''; },
  rng(seed){ let a=seed>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15), t|1); t^=t+Math.imul(t^(t>>>7), t|61); return ((t^(t>>>14))>>>0)/4294967296; }; },
  useSeeded(){ if(this.seeded) Math.random=this.seeded; }, useNative(){ Math.random=this.native; },
  ver(){ return ROSTER.length+'.'+Object.keys(MATCHUP).length+'.'+Object.keys(BALANCE_HP).length+'.'+Object.keys(AI_PICK).length; },
  async call(path, body){
    const r=await fetch(this.url+path, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body||{})});
    const j=await r.json().catch(()=>({})); if(!r.ok) throw new Error(j.error||('HTTP '+r.status)); return j;
  },
  auth(){ return {code:this.me.code, peer:this.me.peer, key:this.me.key}; },
  send(to, msg){ return this.call('/room/send', {...this.auth(), to, data:JSON.stringify(msg)}).catch(()=>{}); },
  cast(msg){ if(this.role()==='host') for(const p of this.peers) this.send(p, msg); else this.send('h', msg); },
  say(zh, en){ const el=document.getElementById('onstat'); if(el) el.textContent=L(zh,en); this.last=[zh,en]; },
  async host(){
    try{ this.me=await this.call('/room/create'); this.peers=[]; this.remote={L:teams.L.slice(), R:[]}; teams.R=[]; this.begin();
      this.say('房间码 '+this.me.code+'，把它发给对方。你选左边的队伍', 'Room '+this.me.code+': send it to the other player. You pick the left team'); }
    catch(e){ this.say('创建失败：'+e.message, 'Could not create: '+e.message); }
  },
  async join(code){
    try{ this.me=await this.call('/room/join', {code:String(code||'').trim().toUpperCase()}); this.remote={L:[], R:[]}; teams.L=[]; teams.R=[]; this.begin();
      await this.send('h', {t:'hello', ver:this.ver()});
      this.say(this.role()==='guest' ? '已加入 '+this.me.code+'。你选右边的队伍，等房主开始' : '已加入 '+this.me.code+'（观战）', this.role()==='guest' ? 'Joined '+this.me.code+'. You pick the right team; the host starts' : 'Joined '+this.me.code+' (watching)'); }
    catch(e){ this.say('加入失败：'+e.message, 'Could not join: '+e.message); }
  },
  begin(){ clearInterval(this.timer); this.timer=setInterval(()=>this.poll(), 1000); controlMode=false; pvpMode=false;
    for(const id of ['ctrlmode','pvpmode']){ const b=document.getElementById(id); if(b){ b.checked=false; b.disabled=true; } }
    this.render(); },
  leave(){ clearInterval(this.timer); this.timer=null; if(this.me) this.cast({t:'bye'}); this.me=null; this.peers=[]; this.sim=false; this.useNative();
    for(const id of ['ctrlmode','pvpmode']){ const b=document.getElementById(id); if(b) b.disabled=false; }
    this.say('', ''); this.render(); },
  async poll(){
    if(!this.me || this.busy || running) return;                 // 打起来之后不取信：两边各算各的，省流量
    this.busy=true;
    try{ const r=await this.call('/room/recv', this.auth()); for(const m of r.messages||[]){ let d=null; try{ d=JSON.parse(m.data); }catch(e){} if(d) this.got(m.from, d); } }
    catch(e){} this.busy=false;
  },
  got(from, d){
    if(d.t==='hello' && this.role()==='host'){ if(!this.peers.includes(from)) this.peers.push(from);
      if(d.ver!==this.ver()) this.say('对方的游戏版本和你不一样，结果可能对不上', 'The other player runs a different game version; results may not match');
      else this.say('对方已加入（'+this.me.code+'）。两边选好后点开始', 'Player joined ('+this.me.code+'). Press Start when both teams are picked');
      this.send(from, {t:'team', side:'L', ids:teams.L, map:curMap? curMap.id : null}); if(teams.R.length) this.send(from, {t:'team', side:'R', ids:teams.R}); }
    else if(d.t==='team' && (d.side==='L'||d.side==='R') && Array.isArray(d.ids) && d.side!==this.mySide()){
      const ids=d.ids.filter(id=>ROSTER.some(c=>c.id===id)).slice(0, MAX_TEAM); this.remote[d.side]=ids; teams[d.side]=ids.slice();
      if(d.map){ const m=MAPS.find(m=>m.id===d.map); if(m && (!curMap || curMap.id!==m.id)){ applyMap(m); renderMaps(); } }
      if(this.role()==='host') for(const p of this.peers) if(p!==from) this.send(p, d);          // 房主转给观战的人
      renderTeam(d.side); renderList(d.side); refreshStart(); }
    else if(d.t==='start' && from==='h') this.run(d);
    else if(d.t==='result'){ this.theirs=d; this.compare(); }
    else if(d.t==='bye'){ this.peers=this.peers.filter(p=>p!==from); if(from==='h'){ this.leave(); this.say('房主离开了，房间已关闭', 'The host left; the room is closed'); } }
  },
  // 本地队伍有变化时调用（refreshStart 里）：自己这边的改动发出去，不归自己管的那边改不了
  sync(){
    if(!this.me || this._in) return; this._in=true;
    const mine=this.mySide();
    for(const s of ['L','R']){
      if(s===mine){ if(JSON.stringify(teams[s])!==JSON.stringify(this.remote[s])){ this.remote[s]=teams[s].slice(); this.cast({t:'team', side:s, ids:teams[s], map:this.role()==='host' && curMap ? curMap.id : null}); } }
      else if(JSON.stringify(teams[s])!==JSON.stringify(this.remote[s])){ teams[s]=this.remote[s].slice(); renderTeam(s); renderList(s); }
    }
    const b=document.getElementById('start');
    if(b){ if(this.role()!=='host'){ b.disabled=true; } else b.disabled=!(teams.L.length && teams.R.length && this.peers.length); }
    this._in=false;
  },
  hostStart(){
    if(this.role()!=='host') return;
    const d={t:'start', seed:(this.native()*4294967296)>>>0, L:teams.L.slice(), R:teams.R.slice(), map:curMap? curMap.id : null, ver:this.ver()};
    for(const p of this.peers) this.send(p, d); this.run(d);
  },
  run(d){
    const m=MAPS.find(m=>m.id===d.map); if(m) applyMap(m);
    teams.L=d.L.slice(); teams.R=d.R.slice(); this.remote={L:d.L.slice(), R:d.R.slice()}; this.theirs=null; this.mine=null;
    this.sim=true; this.acc=0; this.seed=d.seed;
    startMatch();
  },
  // 一局打完：把结果和一个校验数发给对方，对得上才说明两边看的是同一场
  done(winner){
    if(!this.sim) return; this.sim=false; this.useNative();
    let h=Math.round(battleT*1000); for(const f of fighters) h=(h*31 + Math.round(f.hp*10) + Math.round(f.x) + Math.round(f.y))>>>0;
    this.mine={t:'result', winner:String(winner||''), hash:h}; this.cast(this.mine); this.compare();
  },
  compare(){ if(!this.mine || !this.theirs) return;
    if(this.mine.hash===this.theirs.hash) this.say('这一局两边的结果一致', 'Both sides saw the same match');
    else this.say('注意：两边算出来的结果不一样（浏览器或版本不同）', 'Warning: the two sides computed different results (different browser or version)'); },
  render(){
    const box=document.getElementById('online'); if(!box) return; box.innerHTML='';
    const btn=(zh,en,fn)=>{ const b=document.createElement('button'); b.textContent=L(zh,en); b.onclick=fn; box.appendChild(b); return b; };
    if(!this.me){
      btn('创建房间','Create room',()=>this.host());
      const inp=document.createElement('input'); inp.maxLength=4; inp.placeholder=L('房间码','Code'); inp.style.cssText='width:76px;text-transform:uppercase'; inp.className='search'; box.appendChild(inp);
      btn('加入','Join',()=>this.join(inp.value));
    } else { const t=document.createElement('b'); t.textContent=this.me.code; t.style.cssText='letter-spacing:2px;margin-right:4px'; box.appendChild(t); btn('离开','Leave',()=>this.leave()); }
    const st=document.createElement('span'); st.id='onstat'; st.style.cssText='color:var(--dim);font-size:12px;margin-left:6px'; box.appendChild(st);
    if(this.last) st.textContent=L(this.last[0], this.last[1]);
    if(typeof refreshStart==='function') refreshStart();
  }
};
