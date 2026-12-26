// js/bans.js  禁令：被禁的角色不出现在选人、随机、锦标赛和强度测试里。名单存在本机（engine.js 的 heroBan）。
// 开联机房间时，这份名单就是房间一开始的禁用名单，进房的人都看得到；之后在房间里改，只影响那一间房。
const BANS=(function(){
  const g=id=>document.getElementById(id), KEEP=2;            // 至少要留两个角色
  const el=(t,p,...k)=>{ const e=document.createElement(t); Object.assign(e,p||{}); k.forEach(c=>c&&e.append(c)); return e; };
  const pool=()=>ROSTER.filter(c=>!c.custom && !c.remote).sort((a,b)=>heroSortKey(a).localeCompare(heroSortKey(b)));
  const names=ids=>ids.map(id=>{ const c=ROSTER.find(x=>x.id===id); return c && cShort(c); }).filter(Boolean).join(L('、',', '));
  let on=null, q='';

  // 选一份名单。o：{ids 现在的名单, title, note, save(ids) 每点一下就存}
  function open(o){ q=''; on={...o, ids:new Set(o.ids)}; draw(); g('banpanel').style.display='flex'; }
  function close(){ on=null; g('banpanel').style.display='none'; }
  function draw(){
    const b=g('banbox'), all=pool(), grid=el('div',{className:'heroes'}), count=el('b'); b.innerHTML='';
    const put=()=>{ count.textContent=on.ids.size ? L('禁了 '+on.ids.size+' 个角色','Barred: '+on.ids.size) : L('没有禁令，谁都能上','Nobody is barred'); clear.disabled=!on.ids.size; };
    const change=()=>{ on.save([...on.ids]); put(); };
    const fill=()=>{ grid.innerHTML=''; const k=q.trim().toLowerCase(); for(const c of all.filter(c=>heroMatch(c,k))){
      const d=el('div',{className:'hero'+(on.ids.has(c.id)?' ban':''), title:cDesc(c), onclick:()=>{ if(on.ids.has(c.id)) on.ids.delete(c.id); else if(all.length-on.ids.size>KEEP) on.ids.add(c.id); else return; d.classList.toggle('ban', on.ids.has(c.id)); change(); }}, heroAvatar(c,38), el('span',{textContent:cShort(c)})); d.dataset.id=c.id; grid.append(d); } };
    const clear=el('button',{textContent:L('全部解除','Clear all'), onclick:()=>{ on.ids.clear(); fill(); change(); }});
    const s=el('input',{type:'text', placeholder:L('搜索名字或书名','Search name or source'), oninput:()=>{ q=s.value; fill(); }}); s.style.cssText='width:100%;margin:10px 0 8px'; s.onkeydown=e=>e.stopPropagation();
    b.append(el('h2',{className:'sethead'}, el('span',{textContent:on.title}), el('button',{textContent:L('完成','Done'), onclick:close})), el('div',{className:'note', textContent:on.note}), s, grid, el('div',{className:'rrow'}, count, clear));
    fill(); put(); }

  // 名单变了以后：已经选上场的被禁角色拿掉，列表重画
  function apply(){ const ban=banNow(); for(const s of ['L','R']) teams[s]=teams[s].filter(id=>!ban.has(id));
    matchupWR=null; strengthRank=null; renderTeam('L'); renderTeam('R'); renderList('L'); renderList('R'); refreshStart(); show(); }
  function show(){ const n=banNow().size, guest=ONLINE.me && ONLINE.role()!=='host', b=g('banbtn'), t=g('banlist'); b.textContent=L('设置禁令','Bar heroes')+(n?' ('+n+')':''); b.disabled=!!guest;
    t.textContent=n ? (guest ? L('房主的禁令：','Barred by the host: ') : L('不许上场：','Barred: '))+names([...banNow()]) : ''; }
  g('banbtn').onclick=()=>open({ ids:heroBan, title:L('禁令','Barred heroes'), note:L('点一下禁止上场，再点一下解除。被禁的角色不出现在选人、锦标赛和强度测试里。你开的联机房间也按这份名单来。','Click to bar a hero, click again to allow. Barred heroes are left out of hero lists, tournaments and the power test. Online rooms you create start with this list.'),
    save(ids){ heroBan=new Set(ids); try{ localStorage.setItem(BAN_KEY, JSON.stringify(ids)); }catch(e){} apply(); if(ONLINE.role()==='host') ONLINE.sendOpt(); } });
  g('banpanel').addEventListener('pointerdown', e=>{ if(e.target===g('banpanel')) close(); });
  addEventListener('keydown', e=>{ if(on && e.key==='Escape'){ close(); e.stopImmediatePropagation(); } }, true);
  show(); renderList('L'); renderList('R');
  return { open, close, apply, show, names };
})();
