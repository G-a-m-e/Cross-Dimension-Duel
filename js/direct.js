// js/direct.js  操控模式的直连：每个人和房主之间拉一条直连（WebRTC），操作不绕服务器，手感更快。全自动，连不上就照旧走服务器。
// 上场的人都和房主连上了，开打时就由房主的设备定节拍：每秒 15 拍，把大家的操作排好发给所有人。
// 每一拍和每一次操作都同时走直连和服务器两条路，谁先到用谁，所以打到一半直连断了也不影响；房主断了由服务器接着定（room-server/worker.js）。
const DIRECT={
  ICE:[{urls:['stun:stun.cloudflare.com:3478','stun:stun.l.google.com:19302']}],
  peers:new Map(), host:0, told:'', beat:null, k:0, next:0, inp:new Map(), fresh:[], seen:new Map(),
  ok(){ return typeof RTCPeerConnection!=='undefined'; },
  tx(m){ ROOMS.tx(m); },
  // 房间有变化时来一次：该连的连上，走了的断开。只有操控模式才连
  sync(R, me){
    if(!this.ok() || R.mode!=='ctrl'){ this.reset(); return; }
    if(this.host!==R.host){ this.reset(); this.host=R.host; }
    if(me===R.host){ for(const n of [...this.peers.keys()]) if(!R.seats.some(s=>s.n===n)) this.drop(n); this.tell(); }
    else if(!this.peers.has(R.host)) this.call(R.host); },
  reset(){ for(const n of [...this.peers.keys()]) this.drop(n); this.host=0; this.told=''; this.stop(); },
  drop(n){ const p=this.peers.get(n); this.peers.delete(n); if(p){ try{ p.pc.close(); }catch(e){} } },
  // 房主告诉服务器现在和谁直连着
  tell(){ if(ROOMS.n!==this.host) return; const ok=[...this.peers].filter(([,p])=>p.open).map(([n])=>n).sort((a,b)=>a-b), s=ok.join(); if(s!==this.told){ this.told=s; this.tx({t:'link', ok}); } },
  make(n){ this.drop(n); const pc=new RTCPeerConnection({iceServers:this.ICE}), p={pc, ch:null, open:false}; this.peers.set(n,p);
    pc.addEventListener('connectionstatechange', ()=>{ if(this.peers.get(n)===p && ['failed','closed','disconnected'].includes(pc.connectionState)) this.lost(n,p); }); return p; },
  lost(n,p){ p.open=false; try{ p.pc.close(); }catch(e){} this.tell(); },      // 断了就留着这一条不再重试，免得一直折腾；下一局开始前会清掉重来（again）
  again(){ for(const [n,p] of [...this.peers]) if(!p.open && p.pc.connectionState!=='new' && p.pc.connectionState!=='connecting') this.drop(n); },
  wire(n,p,ch){ p.ch=ch; const up=()=>{ if(this.peers.get(n)===p){ p.open=true; this.tell(); } };
    ch.addEventListener('open', up); if(ch.readyState==='open') setTimeout(up,0);
    ch.addEventListener('close', ()=>{ if(this.peers.get(n)===p) this.lost(n,p); });
    ch.addEventListener('message', e=>{ let m=null; try{ m=JSON.parse(e.data); }catch(_){} if(!m || this.peers.get(n)!==p) return; if(m.k!==undefined) ROOMS.got(m); else if(m.t==='i' && ROOMS.live && ROOMS.live.order) this.input(ROOMS.live.order.indexOf(n)+1, m); }); },
  gathered(pc){ if(pc.iceGatheringState==='complete') return Promise.resolve();           // 等浏览器把自己的地址找全，一条握手信息就够了
    return new Promise(ok=>{ const t=setTimeout(ok,4000); pc.addEventListener('icegatheringstatechange', ()=>{ if(pc.iceGatheringState==='complete'){ clearTimeout(t); ok(); } }); }); },
  async call(n){ const p=this.make(n), pc=p.pc; try{ this.wire(n,p,pc.createDataChannel('in',{ordered:true})); await pc.setLocalDescription(await pc.createOffer()); await this.gathered(pc); if(this.peers.get(n)===p) this.tx({t:'sig', to:n, d:pc.localDescription}); }catch(e){ if(this.peers.get(n)===p) this.lost(n,p); } },
  async sig(from, d){ if(!this.ok() || !d) return;
    try{
      if(d.type==='offer' && ROOMS.n===this.host){ const p=this.make(from), pc=p.pc; pc.addEventListener('datachannel', e=>this.wire(from,p,e.channel));
        await pc.setRemoteDescription(d); await pc.setLocalDescription(await pc.createAnswer()); await this.gathered(pc); if(this.peers.get(from)===p) this.tx({t:'sig', to:from, d:pc.localDescription}); }
      else if(d.type==='answer' && from===this.host){ const p=this.peers.get(from); if(p && !p.pc.remoteDescription) await p.pc.setRemoteDescription(d); }
    }catch(e){} },
  send(n, s){ const p=this.peers.get(n); if(p && p.open && p.ch.readyState==='open'){ try{ p.ch.send(s); return true; }catch(e){} } return false; },

  /* ---------- 房主定节拍 ---------- */
  start(m){ this.stop(); if(m.seq!==ROOMS.n || m.mode!=='ctrl') return; this.k=0; this.next=performance.now(); this.inp=new Map(); this.fresh=[]; this.seen=new Map(); this.beat=setInterval(()=>this.tick(), 8); },
  stop(){ clearInterval(this.beat); this.beat=null; },
  // 一次操作：p 几号，z 是他的第几次操作（两条路各到一次，只认第一次）
  input(p, m){ if(!this.beat || !(p>=1)) return; if(m.z<=(this.seen.get(p)||0)) return; this.seen.set(p,m.z); const o=this.inp.get(p)||[0,0,0]; this.inp.set(p,[m.x,m.y,m.c||o[2]?1:0]); },
  gone(p){ if(this.beat){ this.fresh.push(p); this.inp.delete(p); } },
  tick(){ const now=performance.now(), STEP=1000/15; if(now-this.next>1000) this.next=now-STEP;          // 卡了很久：不补一大串
    while(this.beat && now>=this.next){ this.next+=STEP; const b={k:this.k++}; if(this.inp.size){ b.i=[...this.inp].map(([p,v])=>[p,...v]); this.inp.clear(); } if(this.fresh.length){ b.g=this.fresh; this.fresh=[]; }
      const s=JSON.stringify({...b, r:ROOMS.live ? ROOMS.live.seed : 0}); for(const n of this.peers.keys()) this.send(n,s); this.tx({t:'b',...b}); ROOMS.got(b); } }
};
// 切到后台，浏览器会把定时器掐慢：马上交给服务器定
document.addEventListener('visibilitychange', ()=>{ if(document.hidden && DIRECT.beat){ DIRECT.stop(); DIRECT.tx({t:'give'}); } });
