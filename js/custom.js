// js/custom.js  自制角色：选一个现有角色的机制当模板，改名字、外观、数值，存在本机；可以下载成文件，也可以从文件导入。
// 自制角色只有数据，没有代码：文件里写的是"用哪个模板 + 各项数值"，导入时逐项核对，
// 模板里没有的字段一律不认，每个数值只能在模板原值的 0.5 到 2 倍之间。所以别人发来的角色文件不会在你这里执行任何东西。
// 联机时把队伍里用到的自制角色定义一起发给对方，对方只在那一局里用，不会存进对方的名单。
const CUSTOM=(function(){
  const KEY='ctdz_custom', TKEY='ctdz_tour_custom';
  const TIER={ size:['小','中','大'], speed:['慢','中','快'], contact:['低','中','高'] };
  const HP=[40,500], BAL=[0.4,2.5], DODGE=0.25;
  let defs=[];                                   // 本机保存的自制角色（定义，不是 ROSTER 里的角色对象）
  const builtin=()=>ROSTER.filter(c=>!c.custom);
  const txt=(v,n,d)=>{ const s=String(v===undefined||v===null ? '' : v).replace(/[<>&"'`\\\u0000-\u001f]/g,'').trim().slice(0,n); return s || d || ''; };
  const num=(v,lo,hi,d)=>{ v=Number(v); if(!isFinite(v)) v=d; return Math.round(Math.min(hi,Math.max(lo,v))*1000)/1000; };
  const baseHp=b=>Math.round((b.hpRaw!==undefined ? b.hpRaw : M.hp[b.hp])*(b.hpMul||1));
  const bounds=b=>{ const lo=Math.min(b*0.5,b*2), hi=Math.max(b*0.5,b*2); return [lo,hi]; };
  // 某个文字型参数（比如 dmg:'高'）可以取哪些值：只认现有角色用过的
  let _opts=null;
  function strOpts(key){ if(!_opts){ _opts={}; for(const c of builtin()) for(const k in c.skill){ const v=c.skill[k]; if(k!=='type' && typeof v==='string') (_opts[k]=_opts[k]||new Set()).add(v); }
      for(const k in _opts){ const s=_opts[k]; for(const fam of [['低','中','高'],['小','中','大'],['慢','中','快']]) if([...s].every(v=>fam.includes(v)) && [...s].some(v=>v!=='中')){ fam.forEach(v=>s.add(v)); break; } } }
    const ORD='低小慢中高大快'; return _opts[key] ? [..._opts[key]].sort((x,y)=>ORD.indexOf(x)-ORD.indexOf(y)) : []; }      // 从小到大排
  function hash(s){ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0).toString(36); }

  /* 把任何来路的数据（表单、文件、联机对方发来的）整理成一份干净的定义；不合格返回 null */
  function clean(raw){
    if(!raw || typeof raw!=='object') return null;
    const b=builtin().find(c=>c.id===raw.base); if(!b) return null;
    const name=txt(raw.name,14); if(!name) return null;
    const d={ v:1, base:b.id, name, src:txt(raw.src,18,L('自制','Custom')), desc:txt(raw.desc,260,b.desc),
      color:/^#[0-9a-fA-F]{6}$/.test(raw.color) ? String(raw.color).toLowerCase() : (b.color||'#8d99ae'),
      emblem:(typeof raw.emblem==='string' && Object.prototype.hasOwnProperty.call(EMBLEMS,raw.emblem) && typeof EMBLEMS[raw.emblem]==='function') ? raw.emblem : b.emblem,
      size:TIER.size.includes(raw.size) ? raw.size : b.size, speed:TIER.speed.includes(raw.speed) ? raw.speed : b.speed,
      contact:TIER.contact.includes(raw.contact) ? raw.contact : (b.contact||'中'),
      hp:num(raw.hp,HP[0],HP[1],baseHp(b)), params:{},
      revive:!b.revive && raw.revive===true, unstoppable:!b.unstoppable && raw.unstoppable===true,
      dodge:b.luckDodge ? 0 : num(raw.dodge,0,DODGE,0), balance:num(raw.balance,BAL[0],BAL[1],1) };
    const rp=(raw.params && typeof raw.params==='object') ? raw.params : {};
    for(const k in b.skill){ if(k==='type') continue; const v=b.skill[k];
      if(typeof v==='number'){ const [lo,hi]=bounds(v); d.params[k]=num(rp[k],lo,hi,v); }
      else if(typeof v==='string') d.params[k]=strOpts(k).includes(rp[k]) ? rp[k] : v; }
    d.id='u_'+hash(JSON.stringify(d));           // 编号由内容算出来：内容一样编号就一样，联机两边才对得上
    return d;
  }
  /* 定义 → 真正上场的角色对象：整份照抄模板，再把允许改的那几样换掉 */
  function build(d){
    const b=builtin().find(c=>c.id===d.base), h=JSON.parse(JSON.stringify(b));
    h.id=d.id; h.custom=true; h.base=d.base; delete h.pack; delete h.short; delete h.hp; delete h.hpMul;
    h.name=d.name; h.src=d.src; h.desc=d.desc; h.color=d.color; h.emblem=d.emblem; h.size=d.size; h.speed=d.speed; h.hpRaw=d.hp;
    if(h.contactRaw===undefined) h.contact=d.contact;
    for(const k in d.params) h.skill[k]=d.params[k];
    if(d.revive) h.revive={hpFrac:0.4, times:1}; if(d.unstoppable) h.unstoppable=true; if(d.dodge>0) h.luckDodge=d.dodge;
    h.i18n={name:d.name, src:d.src, desc:d.desc};
    return h;
  }
  function register(d, remote){
    const old=ROSTER.find(c=>c.id===d.id); if(old){ if(!remote) old.remote=false; return; }
    const h=build(d); h.remote=!!remote; ROSTER.push(h);
    BALANCE_HP[d.id]=d.balance; if(AI_PICK[d.base]) AI_PICK[d.id]=AI_PICK[d.base];
    for(const k in HERO_TAGS) if(HERO_TAGS[k].includes(d.base) && !HERO_TAGS[k].includes(d.id)) HERO_TAGS[k].push(d.id);
  }
  function unregister(id){
    const i=ROSTER.findIndex(c=>c.id===id && c.custom); if(i>=0) ROSTER.splice(i,1);
    delete BALANCE_HP[id]; delete AI_PICK[id]; for(const k in HERO_TAGS){ const j=HERO_TAGS[k].indexOf(id); if(j>=0) HERO_TAGS[k].splice(j,1); }
    for(const s of ['L','R']) teams[s]=teams[s].filter(x=>x!==id);
  }
  const save=()=>{ try{ localStorage.setItem(KEY, JSON.stringify(defs)); }catch(e){} };
  function refresh(){ matchupWR=null; strengthRank=null; renderFilters(); renderTeam('L'); renderTeam('R'); renderList('L'); renderList('R'); refreshStart();
    const row=document.getElementById('tourcustomrow'); if(row) row.style.display=defs.length ? '' : 'none'; }
  function load(){
    let arr=[]; try{ arr=JSON.parse(localStorage.getItem(KEY))||[]; }catch(e){}
    defs=[]; for(const r of (Array.isArray(arr)?arr:[])){ const d=clean(r); if(d && !defs.some(x=>x.id===d.id)){ defs.push(d); register(d,false); } }
    const cb=document.getElementById('tourcustom'); if(cb){ try{ cb.checked=localStorage.getItem(TKEY)==='1'; }catch(e){} cb.onchange=()=>{ try{ localStorage.setItem(TKEY, cb.checked?'1':'0'); }catch(e){} }; }
    refresh();
  }
  // 保存一份（新建或修改）。oldId：被它替换掉的那一份
  function upsert(raw, oldId){
    const d=clean(raw); if(!d) return null;
    if(oldId && oldId!==d.id){ const i=defs.findIndex(x=>x.id===oldId); if(i>=0) defs.splice(i,1); const inL=teams.L.map(x=>x===oldId?d.id:x), inR=teams.R.map(x=>x===oldId?d.id:x); unregister(oldId); register(d,false); teams.L=inL; teams.R=inR; }
    else register(d,false);
    if(!defs.some(x=>x.id===d.id)) defs.push(d);
    save(); refresh(); return d;
  }
  function remove(id){ defs=defs.filter(x=>x.id!==id); unregister(id); save(); refresh(); }
  function download(d){
    const body=JSON.stringify({game:'cross-dimension-duel', kind:'hero', v:1, hero:d}, null, 2);
    const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([body],{type:'application/json'}));
    a.download=d.name.replace(/[\\/:*?"<>|\s]+/g,'_')+'.hero.json'; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  // 从文件内容导入：一个文件里可以是一个角色，也可以是一组。返回 [成功几个, 失败几个]
  function importText(text){
    let o=null; try{ o=JSON.parse(text); }catch(e){ return [0,1]; }
    const list=Array.isArray(o) ? o : Array.isArray(o && o.heroes) ? o.heroes : [o && o.hero ? o.hero : o];
    let ok=0, bad=0; for(const r of list.slice(0,50)){ if(upsert(r)) ok++; else bad++; } return [ok,bad];
  }
  // 联机：这几个编号里属于自制角色的定义
  const defsFor=ids=>{ const out=[]; for(const id of new Set(ids||[])){ const c=ROSTER.find(x=>x.id===id && x.custom); if(c){ const d=defs.find(x=>x.id===id) || c._def; if(d) out.push(d); } } return out; };
  // 联机：收下对方发来的定义（重新核对一遍），只在对局里用
  function adopt(list){ if(!Array.isArray(list)) return; for(const r of list.slice(0,20)){ const d=clean(r); if(!d) continue; register(d,true); const c=ROSTER.find(x=>x.id===d.id); if(c) c._def=d; } }
  const tourOn=()=>{ const cb=document.getElementById('tourcustom'); return !!(cb && cb.checked && defs.length); };

  /* 自动平衡：让它和每个内置角色各打几局，把血量倍率调到整体胜率 50% 左右。回调 prog(文字) */
  async function autoBalance(raw, prog){
    let d=clean(raw); if(!d) return null;
    const m0=curMap, sT={L:teams.L.slice(), R:teams.R.slice()}, opp=builtin().map(c=>c.id), REP=4;
    applyMap(MAPS[0]); register(d,true);
    let bal=d.balance, wr=0.5;
    try{
      for(let it=0; it<6; it++){
        BALANCE_HP[d.id]=bal; let w=0, n=0;
        for(let i=0;i<opp.length;i++){ for(let r=0;r<REP;r++){ const x=(r%2) ? runHeadlessMatch(opp[i],d.id,1) : runHeadlessMatch(d.id,opp[i],1); if(x===d.id) w++; n++; }
          if(i%6===5){ prog(L('第 '+(it+1)+' 轮：'+Math.round((i+1)/opp.length*100)+'%','Round '+(it+1)+': '+Math.round((i+1)/opp.length*100)+'%')); await new Promise(r=>setTimeout(r,0)); } }
        wr=w/n; if(Math.abs(wr-0.5)<=0.04) break;
        bal=num(bal*(1+0.9*(0.5-wr)), BAL[0], BAL[1], 1);
      }
    } finally {
      const c=ROSTER.find(x=>x.id===d.id); if(c && c.remote && !defs.some(x=>x.id===d.id)) unregister(d.id); else BALANCE_HP[d.id]=d.balance;
      fighters=[]; teams.L=sT.L; teams.R=sT.R; if(m0) applyMap(m0); renderMaps();
    }
    return {balance:bal, wr};
  }

  /* ---------------- 界面 ---------------- */
  const LABEL={ cd:['冷却（秒）','Cooldown (s)'], dmg:['伤害','Damage'], range:['范围','Range'], dur:['持续（秒）','Duration (s)'], count:['数量','Count'], reach:['攻击距离','Reach'],
    life:['存在时间（秒）','Lifetime (s)'], gain:['增长','Gain'], max:['上限','Max'], mul:['倍率','Multiplier'], radius:['半径','Radius'], atkCD:['出手间隔（秒）','Attack interval (s)'],
    castRange:['施放距离','Cast range'], heal:['回复','Heal'], haste:['加速','Haste'], power:['增伤','Power'], stun:['眩晕（秒）','Stun (s)'], slow:['减速','Slow'], burn:['灼烧','Burn'],
    len:['长度','Length'], bonus:['加成','Bonus'], knock:['击退','Knockback'], back:['后撤','Step back'], speed:['速度','Speed'], rise:['每次增强','Gain per rise'], every:['间隔（秒）','Interval (s)'],
    dmgUp:['伤害成长','Damage growth'], spdUp:['速度成长','Speed growth'], hpUp:['血量成长','HP growth'], ramp:['成长速度','Ramp'], width:['宽度','Width'], dodge:['闪避','Dodge'],
    armor:['减伤','Armor'], fireCD:['射击间隔（秒）','Fire interval (s)'], bulletSpeed:['子弹速度','Bullet speed'], dps:['每秒伤害','Damage per second'], fill:['回填','Refill'], gap:['间距','Gap'] };
  const lab=k=> LABEL[k] ? L(LABEL[k][0],LABEL[k][1])+' · '+k : k;
  const el=(tag,props,kids)=>{ const e=document.createElement(tag); if(props) for(const k in props){ if(k==='style') e.style.cssText=props[k]; else if(k==='text') e.textContent=props[k]; else e[k]=props[k]; }
    for(const c of (kids||[])) if(c) e.appendChild(typeof c==='string' ? document.createTextNode(c) : c); return e; };
  const row=(label,...kids)=>el('div',{className:'mrow'},[el('span',{className:'mlab',text:label}),...kids]);
  const box=()=>document.getElementById('makerbox');
  let msg='';
  function open(){ document.getElementById('makerpanel').style.display='flex'; msg=''; list(); }
  function close(){ document.getElementById('makerpanel').style.display='none'; }

  function list(){
    const b=box(); b.innerHTML='';
    b.appendChild(el('h2',{text:L('自制角色','Custom heroes')}));
    b.appendChild(el('div',{className:'note',text:L('选一个现有角色的机制当模板，改名字、外观和数值。做好的角色存在这台设备上，可以下载成文件发给别人，也可以导入别人的文件。',
      'Pick an existing hero\'s mechanic as a template, then change the name, look and numbers. Heroes are saved on this device; download one as a file to share it, or import someone else\'s file.')}));
    const file=el('input',{type:'file',accept:'.json,application/json',multiple:true,style:'display:none'});
    file.onchange=()=>{ const fs=[...file.files]; let ok=0, bad=0, left=fs.length; if(!left) return;
      fs.forEach(f=>{ const r=new FileReader(); r.onload=()=>{ const [a,c]=importText(String(r.result||'')); ok+=a; bad+=c; if(--left===0){ msg=L('导入 '+ok+' 个'+(bad?'，'+bad+' 个文件认不出来':''),'Imported '+ok+(bad?', '+bad+' not recognised':'')); list(); } };
        r.onerror=()=>{ bad++; if(--left===0) list(); }; r.readAsText(f); }); };
    b.appendChild(el('div',{className:'mrow'},[ el('button',{className:'primary',text:L('新建角色','New hero'),onclick:()=>edit(null)}),
      el('button',{text:L('从文件导入','Import file'),onclick:()=>file.click()}), file, el('button',{text:L('关闭','Close'),onclick:close}), el('span',{className:'note',text:msg}) ]));
    if(!defs.length) b.appendChild(el('div',{className:'note',style:'margin-top:10px',text:L('还没有自制角色。','No custom heroes yet.')}));
    for(const d of defs){ const c=ROSTER.find(x=>x.id===d.id), t=builtin().find(x=>x.id===d.base);
      b.appendChild(el('div',{className:'item'},[ c ? heroAvatar(c,34) : null,
        el('div',{style:'flex:1;min-width:0'},[ el('div',{className:'nm',text:d.name}), el('div',{className:'sub',text:L('模板：','Template: ')+(t?cName(t):d.base)+' · '+L('血量 ','HP ')+Math.round(d.hp*d.balance)}) ]),
        el('button',{text:L('编辑','Edit'),onclick:()=>edit(d)}), el('button',{text:L('下载','Download'),onclick:()=>download(d)}),
        el('button',{text:L('删除','Delete'),onclick:()=>{ if(confirm(L('删除「'+d.name+'」？','Delete "'+d.name+'"?'))){ remove(d.id); msg=''; list(); } }}) ])); }
  }

  // 以某个内置角色为模板起一份草稿（名字和出处沿用正在编辑的那份）
  function draft(id, prev){ const t=builtin().find(c=>c.id===id); const p={}; for(const k in t.skill){ const v=t.skill[k]; if(k!=='type' && (typeof v==='number'||typeof v==='string')) p[k]=v; }
    return { base:t.id, name:prev?prev.name:'', src:prev?prev.src:'', desc:t.desc, color:t.color||'#8d99ae', emblem:t.emblem, size:t.size, speed:t.speed, contact:t.contact||'中', hp:baseHp(t), params:p, revive:false, unstoppable:false, dodge:0, balance:1 }; }
  const firstBase=()=>builtin().slice().sort((a,b)=>heroSortKey(a).localeCompare(heroSortKey(b)))[0].id;
  const toText=d=>JSON.stringify({game:'cross-dimension-duel', kind:'hero', v:1, hero:d});      // 一行文字版：没法传文件的地方（小游戏）用它复制粘贴
  function edit(orig){
    let w = orig ? JSON.parse(JSON.stringify(orig)) : null;      // 正在编辑的草稿
    const fromBase=id=>draft(id, w);
    if(!w) w=fromBase(firstBase());
    let busy=false, note='';
    const draw=()=>{
      const b=box(), t=builtin().find(c=>c.id===w.base); b.innerHTML='';
      b.appendChild(el('h2',{text:orig ? L('编辑角色','Edit hero') : L('新建角色','New hero')}));
      const sel=el('select',{onchange:()=>{ w=fromBase(sel.value); draw(); }});
      for(const c of builtin().slice().sort((a,b)=>heroSortKey(a).localeCompare(heroSortKey(b)))) sel.appendChild(el('option',{value:c.id,text:cName(c)+'（'+cSrc(c)+'）',selected:c.id===w.base}));
      b.appendChild(row(L('模板机制','Template'), sel));
      b.appendChild(el('div',{className:'note',text:L('模板的说明：','Template: ')+cDesc(t)}));
      const name=el('input',{type:'text',value:w.name,maxLength:14,placeholder:L('角色名字','Hero name'),oninput:()=>{ w.name=name.value; }});
      const src=el('input',{type:'text',value:w.src,maxLength:18,placeholder:L('出处（可不填）','Source (optional)'),oninput:()=>{ w.src=src.value; }});
      b.appendChild(row(L('名字 / 出处','Name / source'), name, src));
      const prev=el('span',{}), paint=()=>{ prev.innerHTML=''; prev.appendChild(heroAvatar({color:w.color, emblem:w.emblem}, 40)); };
      const col=el('input',{type:'color',value:w.color,oninput:()=>{ w.color=col.value; paint(); }});
      const embs=el('div',{className:'embs'});
      for(const k of Object.keys(EMBLEMS)){ if(typeof EMBLEMS[k]!=='function' || k==='dot') continue; const cv=heroAvatar({color:'#2a3242', emblem:k}, 30); const g=cv.getContext('2d');
        g.clearRect(0,0,30,30); g.beginPath(); g.arc(15,15,14,0,6.283); g.fillStyle='#cfd6e4'; g.fill(); drawEmblem(g,k,15,15,9.5,'rgba(15,18,26,.85)');
        if(k===w.emblem) cv.className='on'; cv.title=k; cv.onclick=()=>{ w.emblem=k; for(const o of embs.children) o.className=''; cv.className='on'; paint(); }; embs.appendChild(cv); }
      paint(); b.appendChild(row(L('颜色 / 图腾','Colour / emblem'), col, prev)); b.appendChild(embs);
      const pick=(key,opts)=>{ const s=el('select',{onchange:()=>{ w[key]=s.value; }}); for(const o of opts) s.appendChild(el('option',{value:o,text:tierL(o),selected:w[key]===o})); return s; };
      b.appendChild(row(L('体型 / 速度 / 撞击','Size / speed / ram'), pick('size',TIER.size), pick('speed',TIER.speed), t.contactRaw===undefined ? pick('contact',TIER.contact) : null));
      const slider=(label,get,set,lo,hi,step)=>{ const v=el('span',{className:'val',text:String(get())}), r=el('input',{type:'range',min:lo,max:hi,step:step,value:get(),oninput:()=>{ set(Number(r.value)); v.textContent=String(get()); }}); return row(label,r,v); };
      b.appendChild(slider(L('血量','HP'),()=>w.hp,v=>{ w.hp=v; },HP[0],HP[1],5));
      b.appendChild(el('div',{className:'sec',text:L('机制数值（每项只能在模板原值的一半到两倍之间）','Mechanic numbers (each between half and double the template\'s value)')}));
      for(const k in t.skill){ if(k==='type') continue; const v=t.skill[k];
        if(typeof v==='number' && v!==0){ const [lo,hi]=bounds(v), step=Math.abs(hi-lo)/60; b.appendChild(slider(lab(k),()=>w.params[k],x=>{ w.params[k]=Math.round(x*1000)/1000; },lo,hi,step)); }
        else if(typeof v==='string'){ const s=el('select',{onchange:()=>{ w.params[k]=s.value; }}); for(const o of strOpts(k)) s.appendChild(el('option',{value:o,text:tierL(o),selected:w.params[k]===o})); b.appendChild(row(lab(k),s)); } }
      b.appendChild(el('div',{className:'sec',text:L('额外的本事','Extras')}));
      const chk=(label,key,off)=>{ const c=el('input',{type:'checkbox',checked:!!w[key],disabled:off,onchange:()=>{ w[key]=c.checked; }}); return el('label',{className:'toggle'},[c,' '+label]); };
      b.appendChild(el('div',{className:'mrow'},[ chk(L('倒下后复活一次（四成血）','Revives once (40% HP)'),'revive',!!t.revive), chk(L('不吃控制','Immune to control'),'unstoppable',!!t.unstoppable) ]));
      if(!t.luckDodge) b.appendChild(slider(L('闪避几率','Dodge chance'),()=>w.dodge,v=>{ w.dodge=v; },0,DODGE,0.01));
      b.appendChild(el('div',{className:'sec',text:L('说明（显示在角色卡和开场卡上）','Description (shown on the card and the intro)')}));
      const desc=el('textarea',{value:w.desc,maxLength:260,oninput:()=>{ w.desc=desc.value; }}); b.appendChild(desc);
      const balTxt=el('span',{className:'note',text:note || L('平衡倍率 ×','Balance ×')+w.balance+L('（上场血量 ','(HP in play ')+Math.round(w.hp*w.balance)+L('）',')')});
      const need=()=>{ if(!txt(w.name,14)){ note=L('先给角色起个名字','Give the hero a name first'); draw(); return false; } return true; };
      const auto=el('button',{text:L('自动平衡','Auto-balance'),disabled:busy,onclick:async()=>{ if(!need()) return; busy=true; note=L('正在对打…','Running matches…'); draw();
        const r=await autoBalance(w, s=>{ const e=document.getElementById('mkprog'); if(e) e.textContent=s; }); busy=false;
        if(r){ w.balance=r.balance; note=L('调好了：倍率 ×'+r.balance+'，对全体内置角色的胜率约 '+Math.round(r.wr*100)+'%','Done: ×'+r.balance+', about '+Math.round(r.wr*100)+'% against all built-in heroes'); } else note=L('没跑成','Could not run'); draw(); }});
      b.appendChild(el('div',{className:'sec'},[ el('div',{className:'mrow'},[auto, balTxt, el('span',{className:'note',id:'mkprog'})]),
        el('div',{className:'note',text:L('自动平衡会让它和每个内置角色各打 4 局，调血量倍率直到整体胜率接近 50%。改了数值之后最好重新跑一次。','Auto-balance plays 4 matches against every built-in hero and adjusts the HP multiplier until the overall win rate is near 50%. Run it again after changing numbers.')}) ]));
      const saveIt=dl=>{ if(busy || !need()) return; const d=upsert(w, orig?orig.id:null); if(!d){ note=L('保存不了：检查名字和模板','Could not save: check the name and template'); draw(); return; } if(dl) download(d); msg=L('已保存「'+d.name+'」','Saved "'+d.name+'"'); list(); };
      b.appendChild(el('div',{className:'mrow',style:'margin-top:12px'},[ el('button',{className:'primary',text:L('保存','Save'),disabled:busy,onclick:()=>saveIt(false)}),
        el('button',{text:L('保存并下载','Save and download'),disabled:busy,onclick:()=>saveIt(true)}), el('button',{text:L('取消','Cancel'),disabled:busy,onclick:()=>{ msg=''; list(); }}) ]));
    };
    draw();
  }

  // 接到页面上：按钮、开局时加载存档
  const btn=document.getElementById('maker'); if(btn) btn.onclick=open;
  { const _boot=boot; boot=function(){ _boot(); load(); }; }
  return { load, clean, upsert, remove, download, importText, defsFor, adopt, tourOn, autoBalance, open, close, list:()=>defs.slice(),
           draft, firstBase, toText, bounds, strOpts, label:lab, TIER, HP, DODGE, builtin };
})();
