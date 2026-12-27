// js/mapmaker.js  自制地图：画出来，或者用代码写（自己写、让 AI 写、从文件导入）。存在这台设备上，能下载、能发链接，联机房间也能用。
// 一张地图就是一份数据：大小、形状、柱子和方块（obstacles）、熔岩（hazards）、治疗泉 / 泥沼 / 加速带（zones）、带电边界（edgeDamage）、对称方式（sym）。
// 代码由 js/script.js 自己的解释器来跑，只能算数和拼数据，碰不到网页，所以别人发来的可以放心导入。
const MAPMAKER=(function(){
  const KEY='ctdz_maps', LIM={w:[320,760], h:[320,760], n:36, r:[10,130], side:[14,320], lava:[20,220], dps:[1,40], heal:[1,30], slow:[0.3,0.9], haste:[1.1,2], edge:[0,40]};
  const g=id=>document.getElementById(id), num=(v,[a,b],d)=>{ v=Number(v); return Number.isFinite(v) ? Math.max(a,Math.min(b,Math.round(v*100)/100)) : d; }, txt=(v,n)=>typeof v==='string' ? v.replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n) : '';
  const el=(tag,p,kids)=>{ const e=document.createElement(tag); for(const k in p||{}){ if(k==='style') e.style.cssText=p[k]; else if(k==='text') e.textContent=p[k]; else e[k]=p[k]; } for(const c of kids||[]) if(c) e.append(c); return e; };
  const hash=s=>{ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0).toString(36); };
  let defs=[];

  /* ---------- 数据 ---------- */
  // 收拾一份定义：只留认识的字段，数字收进范围。id 按内容算，同一张图在谁那里都是同一个 id
  function clean(o){
    if(!o || typeof o!=='object') return null; const w=Math.round(num(o.w,LIM.w,460)), h=Math.round(num(o.h,LIM.h,560)), arr=a=>Array.isArray(a) ? a.filter(x=>x && typeof x==='object').slice(0,LIM.n) : [], at=x=>({x:num(x.x,[0,w],w/2), y:num(x.y,[0,h],h/2)});
    const d={ name:txt(o.name,12), desc:txt(o.desc,120), w, h, shape:['circle','diamond'].includes(o.shape)?o.shape:'rect', sym:['lr','tb','quad','rot'].includes(o.sym)?o.sym:'',
      obstacles:arr(o.obstacles).map(x=>x.r!==undefined ? {...at(x), r:num(x.r,LIM.r,30)} : {...at(x), w:num(x.w,LIM.side,60), h:num(x.h,LIM.side,60)}),
      hazards:arr(o.hazards).map(x=>({...at(x), r:num(x.r,LIM.lava,50), dps:num(x.dps,LIM.dps,10)})),
      zones:arr(o.zones).filter(x=>['heal','slow','haste'].includes(x.kind)).map(x=>({...at(x), r:num(x.r,LIM.lava,50), kind:x.kind, v:num(x.v,LIM[x.kind],{heal:8,slow:0.55,haste:1.5}[x.kind])})), edgeDamage:num(o.edgeDamage,LIM.edge,0) };
    d.id='m_'+hash(JSON.stringify(d)); return d; }
  // 对称：编辑时只存一份，用的时候按对称方式补齐
  function twins(x, d){ const W=d.w, H=d.h, P={ '':[], lr:[[W-x.x,x.y]], tb:[[x.x,H-x.y]], rot:[[W-x.x,H-x.y]], quad:[[W-x.x,x.y],[x.x,H-x.y],[W-x.x,H-x.y]] }[d.sym], out=[x]; for(const [a,b] of P) if(!out.some(o=>Math.hypot(o.x-a,o.y-b)<2)) out.push({...x,x:a,y:b}); return out; }
  const spread=(l,d)=>l.flatMap(x=>twins(x,d));
  // 用哪张内置地图的平衡表：挑最像的
  const like=m=>m.shape==='circle' ? 'round' : m.shape==='diamond' ? 'diamond' : m.edgeDamage ? 'edge' : m.w<380 ? 'corridor' : m.obstacles.length>5 ? 'cross' : m.obstacles.length ? 'pillars' : m.hazards.length ? 'lava' : 'arena';
  function build(d){ const m={ id:d.id, name:d.name||L('未命名','Unnamed'), desc:d.desc, w:d.w, h:d.h, shape:d.shape, obstacles:spread(d.obstacles,d), hazards:spread(d.hazards,d), zones:spread(d.zones,d), custom:true, def:d }; if(d.edgeDamage) m.edgeDamage=d.edgeDamage; m.bal=like(m); return m; }
  // 走得通吗：把最大的角色放得下的地方连一遍，不能断成几块，也不能太挤
  function check(d){ const m=build(d), s=10, inside=(x,y,r)=>{ const cx=m.w/2, cy=m.h/2; if(m.shape==='circle') return Math.hypot(x-cx,y-cy)<=Math.min(m.w,m.h)/2-r; if(m.shape==='diamond') return Math.abs(x-cx)/(m.w/2)+Math.abs(y-cy)/(m.h/2)<=1-r*(2/m.w+2/m.h); return x>=r && y>=r && x<=m.w-r && y<=m.h-r; };
    const free=(x,y,r)=>inside(x,y,r) && !m.obstacles.some(o=>o.r!==undefined ? Math.hypot(x-o.x,y-o.y)<o.r+r : Math.abs(x-o.x)<o.w/2+r && Math.abs(y-o.y)<o.h/2+r);
    for(const r of [34,19]){ const nx=Math.ceil(m.w/s), ny=Math.ceil(m.h/s), F=[]; let all=0, best=0; for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++){ const v=free(i*s,j*s,r); F.push(v?1:0); if(v) all++; }
      for(let k=0;k<F.length;k++) if(F[k]===1){ let n=0; const q=[k]; F[k]=2; while(q.length){ const c=q.pop(), i=c%(nx+1); n++; for(const t of [i?c-1:-1, i<nx?c+1:-1, c-nx-1, c+nx+1]) if(t>=0 && t<F.length && F[t]===1){ F[t]=2; q.push(t); } } best=Math.max(best,n); }
      if(all<260) return L('太挤了，空地不够打。去掉一些障碍，或者把场地放大','Too cramped. Remove some obstacles or enlarge the arena');
      if(best<all*0.9) return L('有地方走不通，大个子会被隔开。把通道留宽一点（至少 70）','Part of the arena is cut off for big heroes. Leave wider gaps (at least 70)'); }
    return ''; }
  function put(d, remote){ const i=MAPS.findIndex(m=>m.id===d.id); if(i>=0){ if(!remote) delete MAPS[i].remote; return MAPS[i]; } const m=build(d); if(remote) m.remote=true; MAPS.push(m); return m; }
  const adopt=raw=>{ const d=clean(raw); return d ? put(d,true) : null; };                       // 别人的地图（房间、分享链接）：只在这次用，不进自己的列表
  const save=()=>{ try{ localStorage.setItem(KEY, JSON.stringify(defs)); }catch(e){} };
  function drop(id){ const i=MAPS.findIndex(m=>m.id===id && m.custom); if(i<0) return; const was=curMap===MAPS[i]; MAPS.splice(i,1); if(was) applyMap(MAPS[0]); }
  function keep(d, oldId){ if(oldId && oldId!==d.id){ const i=defs.findIndex(x=>x.id===oldId); drop(oldId); if(i>=0) defs.splice(i,1,d); else defs.push(d); } else if(!defs.some(x=>x.id===d.id)) defs.push(d); defs=defs.filter((x,i)=>defs.findIndex(y=>y.id===x.id)===i); save(); const m=put(d); renderMaps(); return m; }
  function remove(id){ defs=defs.filter(d=>d.id!==id); save(); drop(id); renderMaps(); }
  function load(){ try{ defs=(JSON.parse(localStorage.getItem(KEY))||[]).map(clean).filter(Boolean).slice(0,60); }catch(e){ defs=[]; } defs.forEach(d=>put(d)); if(defs.length) renderMaps(); }

  /* ---------- 文件和代码 ---------- */
  const toCode=d=>{ const f=x=>'{ '+Object.keys(x).map(k=>k+':'+(typeof x[k]==='string'?"'"+x[k]+"'":x[k])).join(', ')+' }', l=(k,a)=>a.length ? '  '+k+': [\n'+a.map(x=>'    '+f(x)).join(',\n')+'\n  ],\n' : '', q=s=>"'"+s.replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"'";
    return 'map({\n  name: '+q(d.name)+',\n'+(d.desc?'  desc: '+q(d.desc)+',\n':'')+'  w: '+d.w+', h: '+d.h+", shape: '"+d.shape+"',\n"+(d.sym?"  sym: '"+d.sym+"',\n":'')+l('obstacles',d.obstacles)+l('hazards',d.hazards)+l('zones',d.zones)+(d.edgeDamage?'  edgeDamage: '+d.edgeDamage+',\n':'')+'});'; };
  function fromText(s){ s=String(s).replace(/\r\n?/g,'\n'); const m=/```[a-zA-Z]*\n([\s\S]*?)```/.exec(s); s=(m?m[1]:s).trim(); let o=null; if(s[0]==='{'){ try{ o=JSON.parse(s); }catch(e){} } if(o && o.map) o=o.map; if(!o) o=SCRIPT.mapOf(s); const d=clean(o); if(!d) throw new Error(L('这不是一张地图','That is not a map')); return d; }
  function download(d){ const a=el('a',{download:(d.name||'map').replace(/[^\w\u4e00-\u9fff-]+/g,'_')+'.map.js', href:URL.createObjectURL(new Blob([toCode(d)+'\n'],{type:'text/javascript'}))}); document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),2000); }
  function copyText(s,done){ const old=()=>{ const t=el('textarea',{value:s,style:'position:fixed;opacity:0'}); document.body.append(t); t.select(); let ok=false; try{ ok=document.execCommand('copy'); }catch(e){} t.remove(); done(ok); }; if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(()=>done(true),old); else old(); }
  const EX="// 中间一圈小石头，圆心是治疗泉\nconst stones = [];\nfor (let i = 0; i < 6; i++) {\n  const a = i * Math.PI / 3;\n  stones.push({ x: 280 + Math.cos(a) * 130, y: 280 + Math.sin(a) * 130, r: 16 });\n}\nmap({\n  name: '石环',\n  desc: '一圈石头围着治疗泉，想回血就得进去抢。',\n  w: 560, h: 560, shape: 'rect',\n  obstacles: stones,\n  zones: [{ x: 280, y: 280, r: 52, kind: 'heal', v: 8 }],\n});";
  const prompt=()=>L(`你要给网页小游戏「超时空对战」设计一张地图。两边的角色是会自己移动、撞击、放技能的圆球（半径 19 到 34），俯视视角，打到一方血量归零。按最后面我描述的地图来写，只回复一个代码块，不要解释。

【写法】
- 语法是 JavaScript 的一小部分：let/const、function、if else for while、数组和对象、Math.xxx。没有随机数，没有网页功能。
- 先算好数据，最后调用一次 map({...})。左上角是 (0,0)，x 向右，y 向下，坐标都是中心点。

【map 里写什么】
name 名字（12 字内）；desc 一句说明（120 字内，不用破折号）
w、h 场地宽高，320 到 760；shape：'rect' 方形、'circle' 圆形（直径是宽高里短的那个）、'diamond' 菱形
obstacles 障碍，挡人也挡子弹：圆柱 {x, y, r}（r 10 到 130），方块 {x, y, w, h}（边长 14 到 320）
hazards 熔岩，站进去持续掉血：{x, y, r, dps}（r 20 到 220，dps 每秒掉血 1 到 40）
zones 特殊地面：{x, y, r, kind, v}。kind:'heal' 治疗泉，v 是每秒回血 1 到 30；kind:'slow' 泥沼，v 是速度倍率 0.3 到 0.9；kind:'haste' 加速带，v 是速度倍率 1.1 到 2
edgeDamage 带电边界，每次撞墙掉多少血，0 到 40，不要就不写
sym 对称，只写一份，其他的自动补上：'lr' 左右、'tb' 上下、'quad' 四角、'rot' 转半圈，不要就不写

【注意】
- 两队一左一右出生，在宽度的 22% 和 78% 附近，那里别放障碍和熔岩，两边尽量公平。
- 角色不会找路，只会直着走再滑开。障碍之间、障碍和墙之间要么完全堵死，要么留至少 80 宽，别做迷宫和死胡同。
- 每种东西最多 ${LIM.n} 个，通常 3 到 12 个就够。

【例子】
\`\`\`js
${EX}
\`\`\`

【我想要的地图】
（在这里描述）`,`Design a map for the web game "Cross-Dimension Duel". Heroes are balls (radius 19 to 34) that move, ram and cast on their own, seen from above, until one side runs out of HP. Follow the description at the end and answer with one code block only.

[Syntax]
- A small part of JavaScript: let/const, function, if else for while, arrays and objects, Math.xxx. No randomness and no web features.
- Compute the data first, then call map({...}) once. (0,0) is the top left, x goes right, y goes down, and every position is a centre point.

[What goes in map]
name (up to 12 characters); desc one sentence (up to 120 characters)
w, h arena size, 320 to 760; shape: 'rect', 'circle' (diameter is the shorter side) or 'diamond'
obstacles block heroes and bullets: pillars {x, y, r} (r 10 to 130) or blocks {x, y, w, h} (sides 14 to 320)
hazards are lava that burns anyone inside: {x, y, r, dps} (r 20 to 220, dps 1 to 40 per second)
zones are special ground: {x, y, r, kind, v}. kind:'heal' heals v HP per second (1 to 30); kind:'slow' multiplies speed by v (0.3 to 0.9); kind:'haste' multiplies speed by v (1.1 to 2)
edgeDamage electrified walls, HP lost per wall hit, 0 to 40; leave out if unwanted
sym mirrors everything you write: 'lr' left-right, 'tb' top-bottom, 'quad' four corners, 'rot' half turn; leave out if unwanted

[Notes]
- Teams start left and right, around 22% and 78% of the width. Keep obstacles and lava away from there and keep both sides fair.
- Heroes do not find paths; they walk straight and slide along. Gaps between obstacles or walls should be closed or at least 80 wide. No mazes or dead ends.
- At most ${LIM.n} of each kind; 3 to 12 is usually enough.

[Example]
\`\`\`js
${EX}
\`\`\`

[The map I want]
(describe it here)`);

  /* ---------- 试跑：随机两两对打，看打得完打不完 ---------- */
  async function trial(d, prog){ const m0=curMap, all=ROSTER.filter(c=>!c.custom), N=40; let n=0,t=0,late=0; applyMap(build(d));
    try{ for(;n<N;){ const a=all[Math.floor(Math.random()*all.length)], b=all[Math.floor(Math.random()*all.length)]; if(a===b) continue; runHeadlessMatch(a.id,b.id,1); n++; t+=battleT; if(battleT>=MATCH_MAX-0.1) late++; if(n%4===0){ prog(Math.round(n/N*100)+'%'); await new Promise(r=>setTimeout(r,0)); } } }
    finally { fighters=[]; if(m0) applyMap(m0); renderMaps(); } return { t:t/n, late:Math.round(late/n*100) }; }
  const said=r=>L('试打 40 局：平均 '+r.t.toFixed(0)+' 秒一局，','40 test matches: '+r.t.toFixed(0)+'s each on average, ')+(r.late ? L(r.late+'% 到时间都没打完',r.late+'% ran out of time')+(r.late>12 ? L('，有点多，可能是角色卡住了，把通道留宽一点',', which is a lot; heroes may be getting stuck, so widen the gaps') : '') : L('都能打完','all of them finished'))+L('。','.');

  /* ---------- 界面 ---------- */
  let msg='', onkey=null;
  const box=()=>g('mapbox');
  function open(){ msg=''; list(); g('mappanel').style.display='flex'; }
  function close(){ g('mappanel').style.display='none'; }
  function thumb(m, px){ const c=el('canvas',{width:px*2,height:Math.round(px*2*m.h/m.w)}), k=px*2/m.w, x=c.getContext('2d'); c.style.cssText='width:'+px+'px;border-radius:6px;flex:0 0 auto'; x.scale(k,k); x.fillStyle=pal().bg; x.fillRect(0,0,m.w,m.h); paintMap(x,m); return c; }
  function list(){ const b=box(); b.innerHTML='';
    b.append(el('h2',{className:'sethead'},[el('span',{text:L('自制地图','Custom maps')}), el('button',{text:L('关闭','Close'),onclick:close})]));
    b.append(el('div',{className:'note',text:L('直接画，或者用代码写。不会写代码也行：复制提示词给任意一个 AI，把它回复的粘贴回来。做好的地图存在这台设备上，也能在联机房间里用。','Draw one, or write it as code. No coding needed: copy the prompt into any AI and paste its answer back. Maps are saved on this device and work in online rooms too.')}));
    const file=el('input',{type:'file',accept:'.js,.json,.txt',multiple:true,style:'display:none',onchange:async()=>{ let ok=0, bad=[]; for(const f of [...file.files].slice(0,30)){ try{ if(f.size>60000) throw 0; const d=fromText(await f.text()), e=check(d); if(e) throw new Error(e); if(!d.name) d.name=f.name.replace(/(\.map)?\.\w+$/,'').slice(0,12); keep(clean(d)); ok++; }catch(e){ bad.push(f.name+(e && e.message?'（'+e.message+'）':'')); } } msg=(ok?L('导入了 '+ok+' 张。','Imported '+ok+'. '):'')+(bad.length?L('没导进来：','Skipped: ')+bad.slice(0,4).join('；'):''); list(); }});
    b.append(el('div',{className:'mrow'},[ el('button',{className:'primary',text:L('画一张','Draw a map'),onclick:()=>draw(null)}), el('button',{className:'primary',text:L('写代码','Write code'),onclick:()=>code(null)}), el('button',{text:L('从文件导入','Import file'),onclick:()=>file.click()}), file ]));
    if(msg) b.append(el('div',{className:'note',style:'color:var(--gold)',text:msg}));
    if(!defs.length) b.append(el('div',{className:'note',style:'margin-top:10px',text:L('还没有自制地图。','No custom maps yet.')}));
    for(const d of defs){ const m=build(d); b.append(el('div',{className:'item'},[ thumb(m,64), el('div',{style:'flex:1;min-width:0'},[el('div',{className:'nm',text:m.name}), el('div',{className:'sub',text:d.desc||(d.w+' × '+d.h)})]),
      el('button',{text:L('用这张','Use'),onclick:()=>{ randMap=false; applyMap(put(d)); renderMaps(); close(); }}), el('button',{text:L('编辑','Edit'),onclick:()=>draw(d)}), el('button',{text:L('下载','Download'),onclick:()=>download(d)}), window.SHARE ? el('button',{text:L('分享链接','Share link'),onclick:()=>SHARE.map(d)}) : null,
      el('button',{text:L('删除','Delete'),onclick:()=>{ if(confirm(L('删除「'+m.name+'」？','Delete "'+m.name+'"?'))){ remove(d.id); msg=''; list(); } }}) ])); }
    b.append(el('div',{className:'sec'},[el('div',{className:'mrow'},[el('span',{className:'note',text:L('拿现成的改：','Start from: ')}), ...MAPS.filter(m=>!m.custom).map(m=>el('button',{text:mName(m),onclick:()=>draw({...clean({...m, name:'', desc:''}), id:null})}))])])); }

  // 工具：[名字, 放下去是什么]
  const TOOL={ move:['移动','Move'], pillar:['圆柱','Pillar'], block:['方块','Block'], lava:['熔岩','Lava'], heal:['治疗泉','Spring'], slow:['泥沼','Mud'], haste:['加速带','Speed pad'] };
  function draw(orig, given){
    let d=JSON.parse(JSON.stringify(given || orig || clean({w:460,h:560}))), tool=orig||given?'move':'pillar', sel=null, note='', busy=false, undo=[]; delete d.id; const oldId=orig && orig.id;
    const snap=()=>{ undo.push(JSON.stringify(d)); if(undo.length>60) undo.shift(); }, kindOf=(k,o)=>k==='obstacles' ? (o.r!==undefined?'pillar':'block') : k==='hazards' ? 'lava' : o.kind;
    const b=box(); b.innerHTML=''; const cv=el('canvas',{id:'mapcv'}), side=el('div'), tools=el('div',{className:'mrow'}), out=el('div',{className:'note',id:'mapnote'}); let k=1, dpr=Math.min(2,window.devicePixelRatio||1);
    const fit=()=>{ const wide=Math.min(b.clientWidth-36, 460, innerHeight*0.5*d.w/d.h); k=wide/d.w; cv.width=Math.round(d.w*k*dpr); cv.height=Math.round(d.h*k*dpr); cv.style.width=Math.round(d.w*k)+'px'; };
    const paint=()=>{ const x=cv.getContext('2d'); x.setTransform(k*dpr,0,0,k*dpr,0,0); x.fillStyle=pal().bg; x.fillRect(0,0,d.w,d.h); paintMap(x,build(clean(d)));
      x.setLineDash([3,5]); x.lineWidth=1; for(const [px,c] of [[0.22,'#4ea1ff'],[0.78,'#ff5a6a']]){ x.strokeStyle=c; x.globalAlpha=0.5; x.beginPath(); x.moveTo(d.w*px,8); x.lineTo(d.w*px,d.h-8); x.stroke(); } x.globalAlpha=1; x.setLineDash([]);      // 两队出生的那一列
      if(sel){ const o=d[sel.k][sel.i]; for(const [n,t] of twins(o,d).entries()){ x.strokeStyle='#ffd45e'; x.globalAlpha=n?0.4:1; x.lineWidth=2; x.beginPath(); if(o.r!==undefined) x.arc(t.x,t.y,o.r+3,0,6.283); else x.rect(t.x-o.w/2-3,t.y-o.h/2-3,o.w+6,o.h+6); x.stroke(); } x.globalAlpha=1; const [hx,hy]=grip(o); x.fillStyle='#ffd45e'; x.beginPath(); x.arc(hx,hy,7,0,6.283); x.fill(); } };
    const grip=o=>o.r!==undefined ? [o.x+o.r*0.71,o.y+o.r*0.71] : [o.x+o.w/2,o.y+o.h/2];
    const slider=(label,get,set,lo,hi,step,unit)=>{ const v=el('span',{className:'val',text:get()+(unit||'')}), r=el('input',{type:'range',min:lo,max:hi,step,value:get(),onpointerdown:snap,oninput:()=>{ set(Number(r.value)); v.textContent=get()+(unit||''); paint(); }}); return el('div',{className:'mrow'},[el('span',{className:'mlab',text:label}), r, v]); };
    const pick=(opts,v,fn)=>{ const s=el('select',{onchange:()=>{ snap(); fn(s.value); all(); }}); for(const [a,zh,en] of opts) s.append(el('option',{value:a,text:L(zh,en),selected:a===v})); return s; };
    const drawTools=()=>{ tools.innerHTML=''; for(const t in TOOL) tools.append(el('button',{className:t===tool?'primary':'',text:L(TOOL[t][0],TOOL[t][1]),onclick:()=>{ tool=t; if(t!=='move') sel=null; all(); }})); tools.append(el('button',{text:L('撤销','Undo'),disabled:!undo.length,onclick:()=>{ if(undo.length){ d=JSON.parse(undo.pop()); sel=null; fit(); all(); } }})); };
    const drawSide=()=>{ side.innerHTML='';
      if(sel){ const o=d[sel.k][sel.i], t=kindOf(sel.k,o); side.append(el('div',{className:'mrow'},[el('b',{text:L(TOOL[t][0],TOOL[t][1])}), el('button',{text:L('复制一个','Duplicate'),disabled:d[sel.k].length>=LIM.n,onclick:()=>{ snap(); d[sel.k].push({...o,x:Math.min(d.w,o.x+30),y:Math.min(d.h,o.y+30)}); sel={k:sel.k,i:d[sel.k].length-1}; all(); }}), el('button',{text:L('删掉','Delete'),onclick:del})]));
        const R=sel.k==='obstacles'?LIM.r:LIM.lava; if(o.r!==undefined) side.append(slider(L('半径','Radius'),()=>o.r,v=>{ o.r=v; },R[0],R[1],1)); else side.append(slider(L('宽','Width'),()=>o.w,v=>{ o.w=v; },LIM.side[0],LIM.side[1],2), slider(L('高','Height'),()=>o.h,v=>{ o.h=v; },LIM.side[0],LIM.side[1],2));
        if(t==='lava') side.append(slider(L('每秒掉血','Damage per second'),()=>o.dps,v=>{ o.dps=v; },1,40,1)); if(t==='heal') side.append(slider(L('每秒回血','Healing per second'),()=>o.v,v=>{ o.v=v; },1,30,1)); if(t==='slow'||t==='haste') side.append(slider(L('速度','Speed'),()=>Math.round(o.v*100),v=>{ o.v=v/100; },LIM[t][0]*100,LIM[t][1]*100,5,'%')); }
      else side.append(el('div',{className:'note',text:tool==='move' ? L('点一个东西选中它，拖动来移动，拖黄点改大小。','Click something to select it, drag to move it, drag the yellow dot to resize.') : L('在图上点一下放一个，按住往外拖可以直接拉大小。蓝线和红线是两队出生的地方。','Click the map to place one; press and drag outward to size it. The blue and red lines are where the teams start.')})); };
    const conf=el('div'), drawConf=()=>{ conf.innerHTML=''; const name=el('input',{type:'text',value:d.name,maxLength:12,placeholder:L('地图名字','Map name'),oninput:()=>{ d.name=name.value; }}), desc=el('input',{type:'text',value:d.desc,maxLength:120,placeholder:L('一句说明（可不填）','One-line description (optional)'),style:'flex:1',oninput:()=>{ d.desc=desc.value; }}); for(const i of [name,desc]) i.onkeydown=e=>e.stopPropagation();
      conf.append(el('div',{className:'mrow'},[name,desc]), el('div',{className:'mrow'},[ pick([['rect','方形','Rectangle'],['circle','圆形','Circle'],['diamond','菱形','Diamond']],d.shape,v=>{ d.shape=v; }), pick([['','不对称','No symmetry'],['lr','左右对称','Mirror left-right'],['tb','上下对称','Mirror top-bottom'],['quad','四角对称','Mirror four ways'],['rot','转半圈对称','Half-turn symmetry']],d.sym,v=>{ d.sym=v; }) ]));
      const size=(key,zh,en)=>slider(L(zh,en),()=>d[key],v=>{ const q=v/d[key]; for(const l of [d.obstacles,d.hazards,d.zones]) for(const o of l){ if(key==='w') o.x=Math.round(o.x*q); else o.y=Math.round(o.y*q); } d[key]=v; fit(); },LIM[key][0],LIM[key][1],10);
      conf.append(size('w','场地宽','Arena width'), size('h','场地高','Arena height'), slider(L('带电边界（撞墙掉血）','Electrified walls (damage per hit)'),()=>d.edgeDamage,v=>{ d.edgeDamage=v; },0,40,1)); };
    const all=()=>{ drawTools(); drawSide(); drawConf(); paint(); out.textContent=note; };
    const del=()=>{ if(!sel) return; snap(); d[sel.k].splice(sel.i,1); sel=null; all(); };
    // 指着哪个：先看黄点，再从上往下找；点到对称出来的那个也算
    const hit=(x,y)=>{ for(const kk of ['obstacles','zones','hazards']) for(let i=d[kk].length-1;i>=0;i--){ const o=d[kk][i]; for(const t of twins(o,d)) if(o.r!==undefined ? Math.hypot(x-t.x,y-t.y)<=o.r+4 : Math.abs(x-t.x)<=o.w/2+4 && Math.abs(y-t.y)<=o.h/2+4) return {k:kk,i,sx:t.x===o.x?1:-1,sy:t.y===o.y?1:-1}; } return null; };
    const pos=e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)/k,(e.clientY-r.top)/k]; }, g5=v=>Math.round(v/5)*5; let drag=null;
    cv.style.cssText+=';display:block;margin:8px auto;border-radius:8px;touch-action:none;cursor:crosshair';
    cv.onpointerdown=e=>{ if(busy) return; e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(_){} const [x,y]=pos(e); note='';
      if(sel){ const [hx,hy]=grip(d[sel.k][sel.i]); if(Math.hypot(x-hx,y-hy)<14/k){ snap(); drag={how:'size'}; return; } }
      const h=hit(x,y); if(h && (tool==='move' || h.k!=='zones' && h.k!=='hazards')){ sel={k:h.k,i:h.i}; const o=d[h.k][h.i]; snap(); drag={how:'move',x,y,ox:o.x,oy:o.y,sx:h.sx,sy:h.sy}; all(); return; }
      if(tool==='move'){ sel=null; all(); return; }
      const kk=tool==='pillar'||tool==='block'?'obstacles':tool==='lava'?'hazards':'zones'; if(d[kk].length>=LIM.n){ note=L('这种最多放 '+LIM.n+' 个','At most '+LIM.n+' of these'); all(); return; }
      snap(); const o={x:g5(x),y:g5(y)}; if(tool==='block'){ o.w=60; o.h=60; } else o.r=tool==='pillar'?28:50; if(tool==='lava') o.dps=10; if(kk==='zones'){ o.kind=tool; o.v={heal:8,slow:0.55,haste:1.5}[tool]; } d[kk].push(o); sel={k:kk,i:d[kk].length-1}; drag={how:'new',x,y}; all(); };
    cv.onpointermove=e=>{ if(!drag || !sel) return; const [x,y]=pos(e), o=d[sel.k][sel.i], R=sel.k==='obstacles'?LIM.r:LIM.lava, cl=(v,[a,c])=>Math.max(a,Math.min(c,v));
      if(drag.how==='move'){ o.x=Math.max(0,Math.min(d.w,g5(drag.ox+(x-drag.x)*drag.sx))); o.y=Math.max(0,Math.min(d.h,g5(drag.oy+(y-drag.y)*drag.sy))); }
      else { if(drag.how==='new' && Math.hypot(x-drag.x,y-drag.y)<12) return; if(o.r!==undefined) o.r=cl(Math.round(Math.hypot(x-o.x,y-o.y)),R); else { o.w=cl(g5(Math.abs(x-o.x)*2),LIM.side); o.h=cl(g5(Math.abs(y-o.y)*2),LIM.side); } } paint(); };
    cv.onpointerup=cv.onpointercancel=()=>{ if(drag){ drag=null; all(); } };
    onkey=e=>{ if(g('mappanel').style.display!=='flex' || !cv.isConnected || /INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName) && e.target.type!=='range') return; if(e.key==='Delete'||e.key==='Backspace'){ e.preventDefault(); del(); } else if((e.metaKey||e.ctrlKey) && e.key==='z' && undo.length){ e.preventDefault(); d=JSON.parse(undo.pop()); sel=null; fit(); all(); } };
    const good=()=>{ const c=clean(d), e=check(c); if(e){ note=e; all(); return null; } if(!c.name){ note=L('先给地图起个名字','Give the map a name first'); all(); return null; } return c; };
    const store=()=>{ const c=good(); return c ? keep(c,oldId) : null; };
    b.append(el('h2',{text:orig && orig.id ? L('编辑地图','Edit map') : L('画地图','Draw a map')}), tools, cv, side, el('div',{className:'sec'},[conf]), out, el('div',{className:'mrow',style:'margin-top:10px'},[
      el('button',{className:'primary',text:L('保存','Save'),onclick:()=>{ if(busy) return; const m=store(); if(m){ msg=L('已保存「'+m.name+'」','Saved "'+m.name+'"'); list(); } }}),
      el('button',{text:L('保存并打一场看看','Save and watch a match'),onclick:()=>{ if(busy) return; const m=store(); if(!m) return; close(); randMap=false; applyMap(m); renderMaps(); watch(); }}),
      el('button',{text:L('试跑','Test it'),onclick:async()=>{ if(busy) return; const c=clean(d), e=check(c); if(e){ note=e; all(); return; } busy=true; note=L('正在对打…','Running matches…'); all(); try{ note=said(await trial(c,s=>{ out.textContent=L('正在对打… ','Running matches… ')+s; })); }catch(x){ note=''; } busy=false; if(cv.isConnected) all(); }}),
      el('button',{text:L('看代码','As code'),onclick:()=>{ if(!busy) code(orig,toCode(clean(d))); }}), el('button',{text:L('取消','Cancel'),onclick:()=>{ if(!busy){ msg=''; list(); } }}) ]));
    fit(); all(); }
  addEventListener('keydown',e=>{ if(onkey) onkey(e); });
  function watch(){ const o=ROSTER.filter(c=>!c.custom), r=()=>o[Math.floor(Math.random()*o.length)].id; if(!teams.L.length) teams.L=[r()]; if(!teams.R.length) teams.R=[r()]; renderTeam('L'); renderTeam('R'); renderList('L'); renderList('R'); refreshStart(); startMatch(); }

  const DRAFT='ctdz_map_code';
  function code(orig, text){
    let s=text, idea='', note='', bad='', busy=false; if(s===undefined){ try{ const o=JSON.parse(localStorage.getItem(DRAFT))||{}; s=o.s||''; idea=o.idea||''; }catch(e){ s=''; } } const oldId=orig && orig.id, hold=()=>{ if(!text) try{ localStorage.setItem(DRAFT, JSON.stringify({s,idea})); }catch(e){} };
    const read=()=>{ bad=''; if(!s.trim()){ bad=L('还没有代码','There is no code yet'); return null; } try{ const d=fromText(s); bad=check(d); return bad ? null : d; }catch(e){ bad=e.line!==undefined ? SCRIPT.say(e) : e.message; return null; } };
    const show=()=>{ const b=box(), top=b.scrollTop; b.innerHTML=''; const told=el('span',{className:'note'});
      b.append(el('h2',{text:L('用代码写地图','Write a map as code')}), el('div',{className:'sec',text:L('1. 想要什么地图','1. What map do you want?')}));
      const ide=el('textarea',{value:idea,maxLength:1000,placeholder:L('例如：一座火山，中间一大片熔岩，四周有石柱能躲，角落里有治疗泉，想回血就得绕远路。','For example: a volcano with a big lava pool in the middle, pillars around it for cover, and healing springs in the corners.'),oninput:()=>{ idea=ide.value; hold(); }}); ide.onkeydown=e=>e.stopPropagation();
      b.append(ide, el('div',{className:'mrow'},[ el('button',{className:'primary',text:L('复制给 AI 的提示词','Copy the AI prompt'),onclick:()=>copyText(idea.trim() ? prompt().replace(/（在这里描述）$|\(describe it here\)$/,()=>idea.trim()) : prompt(), ok=>{ told.textContent=ok?L('复制好了，去粘贴给 AI','Copied. Paste it into an AI'):L('复制不了','Could not copy'); })}), el('button',{text:L('看一个例子','Load an example'),onclick:()=>{ if(s.trim() && !confirm(L('会盖掉现在的代码，继续？','This replaces the current code. Continue?'))) return; s=EX; bad=note=''; hold(); show(); }}), told ]), el('div',{className:'sec',text:L('2. 代码','2. Code')}));
      const ta=el('textarea',{value:s,spellcheck:false,placeholder:'map({ name: ..., w: ..., h: ..., obstacles: [...] });',style:'height:230px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;white-space:pre;overflow:auto',oninput:()=>{ s=ta.value; hold(); }}); ta.onkeydown=e=>e.stopPropagation(); b.append(ta);
      const d=s.trim() ? (()=>{ try{ return fromText(s); }catch(e){ return null; } })() : null; if(d){ const t=thumb(build(d),220); t.style.display='block'; t.style.margin='10px auto'; b.append(t); }
      const out=el('div',{className:'note',id:'mapnote',text:bad||note||L('粘贴之后点「检查」，会画出来给你看。','Paste the code, then press "Check" to see it drawn.')}); if(bad) out.style.color='var(--red,#ff6b7a)'; b.append(out);
      const store=()=>{ const d=read(); if(!d){ show(); return null; } if(!d.name){ bad=L('代码里没有写名字（name）','The code has no name'); show(); return null; } try{ if(!text) localStorage.removeItem(DRAFT); }catch(e){} return keep(d,oldId); };
      b.append(el('div',{className:'mrow',style:'margin-top:10px'},[ el('button',{className:'primary',text:L('检查','Check'),disabled:busy,onclick:async()=>{ note=''; const d=read(); if(!d){ show(); return; } busy=true; note=L('正在对打…','Running matches…'); show(); try{ note=said(await trial(d,x=>{ const e=g('mapnote'); if(e) e.textContent=L('正在对打… ','Running matches… ')+x; })); }catch(e){ note=''; } busy=false; show(); }}),
        el('button',{className:'primary',text:L('保存','Save'),disabled:busy,onclick:()=>{ const m=store(); if(m){ msg=L('已保存「'+m.name+'」','Saved "'+m.name+'"'); list(); } }}), el('button',{text:L('保存并打一场看看','Save and watch a match'),disabled:busy,onclick:()=>{ const m=store(); if(m){ close(); randMap=false; applyMap(m); renderMaps(); watch(); } }}),
        el('button',{text:L('放到画板上改','Edit by drawing'),disabled:busy,onclick:()=>{ const d=read(); if(d) draw(orig,d); else show(); }}), bad && s.trim() ? el('button',{text:L('复制错误给 AI','Copy the error for the AI'),onclick:()=>copyText(L('你写的地图代码有问题：','The map code has a problem: ')+bad+L('\n请改好，只回复完整的一个代码块。现在的代码：\n','\nFix it and answer with the full code in one block. Current code:\n')+'```js\n'+s+'\n```', ok=>{ told.textContent=ok?L('复制好了','Copied'):''; })}) : null,
        el('button',{text:L('取消','Cancel'),disabled:busy,onclick:()=>{ msg=''; list(); }}) ])); b.scrollTop=top; };
    show(); }

  g('mapmake').onclick=open; g('mappanel').addEventListener('pointerdown', e=>{ if(e.target===g('mappanel')) close(); });
  { const _boot=boot; boot=function(){ load(); _boot(); }; }
  return { open, close, clean, build, check, adopt, keep, fromText, toCode, list:()=>defs.slice(), prompt, trial };
})();
