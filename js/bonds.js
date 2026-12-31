// js/bonds.js  羁绊：原作里并肩作战过的人（同一本书，或同一个作者的书里互相客串）在同一队时，各自的血量和伤害都加一点。
// 同队有 1 个有羁绊的人 +4%，2 个或更多 +7%。只算上场时的阵容；大乱斗各打各的，没有羁绊；自制角色不参加。
// 加一组：在 LIST 里加一行 [名字, 英文名, [角色 id...]]。
const BONDS=(function(){
  const LIST=[
    ['共抗诡异','Against the Strange',['shihao','yefan','chufeng','wushi','henren']],
    ['遮天','Shrouding the Heavens',['yefan','henren','wushi','luangu','heihuang']],
    ['大千世界','The Great Thousand World',['xiaoyan','lindong','muchen','buxiu']],
    ['浑源领主','Hunyuan Lords',['luofeng','yuan','xueying']],
    ['吞噬星空','Swallowed Star',['luofeng','yuanzu','hundun','jufu','zuoshan','moluosa']],
    ['鸿蒙掌控者','Masters of Hongmeng',['linlei','qinyu']],
    ['三界剑仙','Sword Immortals',['jining','qinyun']],
    ['同赴煌天','To the Radiant Heaven',['wanglin','suming','menghao','baixiaochun','wangbaole']],
    ['黑纸海','Sea of Black Paper',['wanglin','xuqing']],
    ['唐门','Tang Sect',['tangsan','huoyuhao','xiaowu']],
    ['天道圣院','Heavenly Dao Academy',['linfeng','qinwentian']],
    ['宅猪三部曲','The Zhaizhu Trilogy',['jiangnan','zhongyue','qinmu']],
    ['终末的绅士','Gentlemen of the End',['william','yichen','yichen2','myers']],
    ['龙族','Dragon Raja',['lumingfei','angre','nuodun','shangshanyue','chuzihang']],
    ['人间如狱','Hell on Earth',['yangjian','zhangdong','yezhen']],
    ['征天之路','War on the Heavens',['chennan','dugu']],
    ['时光三部曲','The Star Gate Trilogy',['fangping','lihao','suyu']],
    ['肘子三部曲','The Elbow Trilogy',['lvshu','renxiaosu','qingchen']],
    ['天地双极','Heaven and Mountain',['tianyan','panyue']],
    ['斗破苍穹','Battle Through the Heavens',['xiaoyan','yaochen','medusa']],
    ['洪荒','Primordial Wild',['zhangxingfeng','xiaolin']],
    ['青云门','Qingyun Sect',['zhangxiaofan','luxueqi']],
    ['诡秘之主','Lord of Mysteries',['klein','amon']],
    ['哈利原创','Harry\'s Originals',['drcell','mrwind']] ];
  // 这一队里 id 有哪些羁绊伙伴
  function mates(id, ids){ const s=new Set(); for(const [,,g] of LIST) if(g.includes(id)) for(const x of ids) if(x!==id && g.includes(x)) s.add(x); return [...s]; }
  const mult=n=> n>=2 ? 1.07 : n===1 ? 1.04 : 1;
  // 这一队凑成了哪几组（给选人界面看）
  function active(ids){ const s=new Set(ids); return LIST.map(([zh,en,g])=>({zh, en, ids:g.filter(x=>s.has(x))})).filter(b=>b.ids.length>1); }
  return { LIST, mates, mult, active };
})();
