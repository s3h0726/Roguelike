globalThis.ChaosEngine = function makeEngine(random=Math.random){
 const W=900,H=600;
 const dungeons=[
 {id:'meadow',name:'잊힌 초원',icon:'♧',difficulty:'보통',desc:'균형형 몬스터 · 기본 전투',waves:10,mid:'숲의 파수꾼',final:'에덴의 수호자',hp:1,speed:1,damage:1,count:1,spawn:1,brute:.22,swift:.35,caster:.05,spread:1,interval:1,bg:'#12291f',grid:'#203b2b',accent:'#8ddd9a'},
 {id:'crypt',name:'망자의 지하묘지',icon:'☠',difficulty:'도전',desc:'중장갑 적 · 높은 체력',waves:8,mid:'망자의 기사',final:'해골 군주',hp:1.5,speed:.84,damage:1.15,count:.9,spawn:1.1,brute:.52,swift:.12,caster:.18,spread:2,interval:1.2,bg:'#211c31',grid:'#332a49',accent:'#c69cf4'},
 {id:'frost',name:'얼어붙은 성채',icon:'❄',difficulty:'어려움',desc:'빠른 적 · 원거리 탄막',waves:10,mid:'서리 마녀',final:'빙결의 왕',hp:1.15,speed:1.2,damage:1.1,count:1.05,spawn:.9,brute:.12,swift:.48,caster:.38,spread:2,interval:.85,bg:'#152b3b',grid:'#244557',accent:'#8deaff'},
 {id:'abyss',name:'혼돈의 심연',icon:'◈',difficulty:'극한',desc:'혼합 적 · 강력한 보스',waves:12,mid:'공허의 심판자',final:'카오스의 심장',hp:1.45,speed:1.17,damage:1.35,count:1.25,spawn:.8,brute:.30,swift:.36,caster:.32,spread:3,interval:.75,bg:'#2a1524',grid:'#45243a',accent:'#fb85bb'}];
 dungeons.push(
 {...dungeons[0],id:'gold',name:'황금 광산',icon:'◈',difficulty:'특수 · 골드',desc:'대량 몬스터 · 골드 집중 · 초대형 무리',waves:6,mid:'황금 골렘',final:'황금 수호자',farm:'gold',count:1.5,spawn:.55,bg:'#322719',grid:'#4b3921',accent:'#ffcf70'},
 {...dungeons[1],id:'ore',name:'강화석 광맥',icon:'◆',difficulty:'특수 · 강화석',desc:'중장갑 적 · 강화석 집중',waves:6,mid:'광맥 파괴자',final:'수정 거신',farm:'ore',hp:1.15,count:1,bg:'#1b2932',grid:'#2b4350',accent:'#a1e6ff'},
 {...dungeons[2],id:'soul',name:'영혼의 제단',icon:'✧',difficulty:'특수 · 영혼',desc:'빠른 적 · 영혼 집중',waves:6,mid:'영혼 포식자',final:'영혼 심판관',farm:'soul',hp:1,count:1.1,bg:'#29213d',grid:'#42325b',accent:'#d0aaff'},
 {...dungeons[3],id:'sanctum',name:'타락한 성역',icon:'✷',difficulty:'고난도',desc:'희귀 장비 확률 상승 · 복합 탄막',waves:10,mid:'타락한 사제',final:'거짓 천사',hp:1.3,bg:'#302a22',grid:'#453d2d',accent:'#f8d7a0',rare:1});
 const currencies=[{id:'gold',name:'골드',icon:'◈'},{id:'ore',name:'강화석',icon:'◆'},{id:'soul',name:'영혼',icon:'✧'}];
 const upgrades=[{id:'power',name:'무기 숙련',currency:'gold',desc:'공격력 +8%'},{id:'armor',name:'방어구 강화',currency:'ore',desc:'최대 체력 +12 · 방어 +2%'},{id:'spirit',name:'영혼 각인',currency:'soul',desc:'치명타 확률 +1.5%'}];
 const rarities=[{name:'일반',color:'#c9d1d8'},{name:'고급',color:'#83dd92'},{name:'희귀',color:'#83b7ff'},{name:'영웅',color:'#c09bff'},{name:'전설',color:'#ffc16a'},{name:'신화',color:'#ff87b8'}];
 function normalizeProfile(v){const out={wallet:{gold:0,ore:0,soul:0},upgrades:{power:0,armor:0,spirit:0},items:[],equip:null};if(!v||typeof v!=='object')return out;for(const k of currencies)out.wallet[k.id]=Math.max(0,Math.min(1e9,Math.floor(Number(v.wallet?.[k.id])||0)));for(const u of upgrades)out.upgrades[u.id]=Math.max(0,Math.min(20,Math.floor(Number(v.upgrades?.[u.id])||0)));if(Array.isArray(v.items))out.items=v.items.filter(i=>i&&typeof i.id==='string'&&typeof i.name==='string'&&Number.isInteger(i.rarity)&&i.rarity>=0&&i.rarity<6&&Number.isFinite(i.power)&&Number.isFinite(i.hp)).slice(-80).map(i=>({...i,power:Math.max(0,Math.min(100,i.power)),hp:Math.max(0,Math.min(100,i.hp))}));if(out.items.some(i=>i.id===v.equip))out.equip=v.equip;return out;}
 const rng=s=>{let x=s.rng>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0;return s.rng/4294967296;};
 const upgradeCost=(p,id)=>Math.ceil((id==='power'?35:id==='armor'?14:9)*Math.pow(1.42,p.upgrades[id]));
 function buy(p,id){const u=upgrades.find(x=>x.id===id);if(!u||p.upgrades[id]>=20)return false;const cost=upgradeCost(p,id);if(p.wallet[u.currency]<cost)return false;p.wallet[u.currency]-=cost;p.upgrades[id]++;return true;}
 function rollItem(s){const d=dungeon(s.dungeon),r=rng(s),rarity=r<.005+(d.rare||0)*.01?5:r<.035+(d.rare||0)*.035?4:r<.12?3:r<.30?2:r<.65?1:0;return {id:s.seed+'-'+s.wave+'-'+s.kills+'-'+Math.floor(rng(s)*1e8),name:rarities[rarity].name+' '+['황혼검','서리 반지','수호 부적'][Math.floor(rng(s)*3)],rarity,power:4+rarity*5+Math.floor(rng(s)*5),hp:rarity*5+Math.floor(rng(s)*10)};}
 function settle(s,p){if(s.settled||!['won','lost'].includes(s.mode))return false;s.settled=true;if(s.mode==='won'){const d=dungeon(s.dungeon);for(const k of currencies)s.loot[k.id]+=d.farm===k.id?35:3;}for(const k of currencies)p.wallet[k.id]+=s.loot[k.id];p.items.push(...s.drops);if(!p.equip&&p.items.length)p.equip=p.items[0].id;p.items=p.items.slice(-80);if(!p.items.some(i=>i.id===p.equip))p.equip=p.items[0]?.id||null;return true;}
 const dungeon=id=>dungeons.find(d=>d.id===id)||dungeons[0];
 const isBoss=s=>s.wave===Math.floor(dungeon(s.dungeon).waves/2)||s.wave===dungeon(s.dungeon).waves;
 const branches=[{name:'공격',ids:['bolt','blade','storm','nova','cleave','pierce','swordrain']},{name:'원소',ids:['flame','frost','venom','meteor','ember','glacier','inferno']},{name:'생존',ids:['vital','haste','guard','renew','fortify','counter','rebirth']},{name:'번개',ids:['spark','arc','overload','thunder','conductor','tempest','judgment']},{name:'암흑·공간',ids:['shade','rift','gravity','voidblade','eclipse','singularity','collapse']},{name:'혈마법',ids:['fang','leech','bloodring','hemorrhage','bloodpact','bloodnova','crimson'] }];
 const skills=[
 {id:'bolt',name:'별빛 화살',icon:'✦',max:5,desc:'가장 가까운 적에게 자동으로 화살 발사.',color:'#a5d8ff'},
 {id:'flame',name:'홍염 고리',icon:'◉',max:5,desc:'주기적으로 주변 적에게 화염 피해.',color:'#ff9364'},
 {id:'frost',req:'flame',name:'서리 파동',icon:'❄',max:5,desc:'넓은 범위에 피해를 주고 적을 느리게 함.',color:'#8eeaff'},
 {id:'storm',req:'blade',name:'연쇄 번개',icon:'ϟ',max:5,desc:'서로 다른 적에게 연속 번개 공격.',color:'#e9d27c'},
 {id:'blade',req:'bolt',name:'회전 검날',icon:'✧',max:5,desc:'주위를 도는 검날로 가까운 적을 공격.',color:'#d3b5ff'},
 {id:'vital',name:'생명의 각인',icon:'♡',max:5,desc:'최대 체력 증가 및 즉시 회복.',color:'#8fe3b0'},
 {id:'haste',req:'vital',name:'질풍',icon:'➤',max:5,desc:'이동 속도와 공격 속도 증가.',color:'#a9f5da'},
 {id:'guard',req:'haste',name:'수호의 문장',icon:'◇',max:5,desc:'받는 피해 감소.',color:'#c5c8ff'},
 {id:'nova',req:'storm',name:'성광 폭발',icon:'✷',max:5,desc:'넓은 범위에 강력한 성광 피해.',color:'#fff0bd'},
 {id:'venom',req:'frost',name:'맹독 각인',icon:'♠',max:5,desc:'적을 중독시켜 지속 피해.',color:'#a5f58b'},
 {id:'meteor',req:'venom',name:'유성 낙하',icon:'☄',max:5,desc:'가장 강한 적 주변에 유성 폭발.',color:'#ffab81'},
 {id:'renew',req:'guard',name:'재생의 축복',icon:'✚',max:5,desc:'매초 체력을 서서히 회복.',color:'#9af1c9'}];
 // Data-driven extension: individual damage, range, cadence, status and trigger profiles.
 const extraSkills=[
 ['cleave','nova','검기','✦','#e9d8b0','slash',1.8,125,28,'knock','근거리 검기와 넉백'],
 ['pierce','cleave','관통 창','➤','#efc998','projectile',1.45,0,30,'pierce','관통 투사체 2발'],
 ['swordrain','pierce','무한검무','✷','#fbe2ab','target',3.4,100,53,'knock','강한 적 주변 검의 폭풍'],
 ['ember','meteor','불씨 확산','✹','#ff8d54','target',1.8,85,18,'burn','주변 적에게 화상'],
 ['glacier','ember','빙하 균열','❄','#a1e9ff','area',3.1,160,26,'freeze','범위 피해와 빙결'],
 ['inferno','glacier','업화 폭풍','☀','#ffbd61','area',3.8,220,50,'burn','넓은 화염 폭풍과 지속 피해'],
 ['fortify','renew','철벽','◇','#a8c1d6','passive',0,0,0,'armor','받는 피해 추가 감소'],
 ['counter','fortify','반격','✧','#d4ebff','trigger',0,110,30,'knock','피격 시 충격파 반격'],
 ['rebirth','counter','불굴','✚','#a6e4c5','passive',0,0,0,'revive','모험당 1회 치명상에서 생존'],
 ['spark',null,'전격탄','ϟ','#d9eaff','projectile',.85,0,14,'shock','빠른 전격탄 2발'],
 ['arc','spark','번개 사슬','ϟ','#b8b1ff','chain',2.1,0,23,'shock','최대 3명에게 감전'],
 ['overload','arc','과부하','✶','#f8e487','passive',0,0,0,'crit','치명타 확률 증가'],
 ['thunder','overload','낙뢰','↯','#f5e6a2','target',2.7,100,45,'shock','가장 강한 적에게 낙뢰'],
 ['conductor','thunder','전도체','◇','#b1c8ff','passive',0,0,0,'conduction','감전된 적에게 추가 피해'],
 ['tempest','conductor','뇌전 폭풍','✷','#a4c8ff','chain',3.0,0,42,'shock','최대 6명에게 연쇄 번개'],
 ['judgment','tempest','천벌','☇','#fff2c6','area',4.4,240,70,'shock','광범위 전격 폭발'],
 ['shade',null,'그림자 칼날','◈','#bf9fea','projectile',1.2,0,22,'pierce','적을 관통하는 암흑 칼날'],
 ['rift','shade','공간 균열','✦','#ca8ef4','target',2.3,95,28,'slow','공간 균열로 감속'],
 ['gravity','rift','중력 구속','◉','#a99efb','target',3.0,135,24,'pull','적들을 한곳으로 끌어당김'],
 ['voidblade','gravity','공허 절단','✧','#d6abff','slash',1.8,155,42,'pierce','넓은 공간 절단'],
 ['eclipse','voidblade','일식','☾','#947ee0','area',3.2,180,44,'slow','암흑 범위 피해와 감속'],
 ['singularity','eclipse','특이점','◎','#bda0ff','target',4.0,175,48,'pull','강력한 중력 폭발'],
 ['collapse','singularity','차원 붕괴','✷','#e4bdff','area',5.0,270,85,'pull','넓은 차원 붕괴'],
 ['fang',null,'피의 송곳니','♦','#f08490','projectile',1.25,0,19,'leech','공격 적중 시 체력 흡수'],
 ['leech','fang','흡혈','♡','#e57d8c','passive',0,0,0,'lifesteal','일반 타격 시 체력 회복'],
 ['bloodring','leech','혈륜','◉','#ec748b','area',2.4,135,29,'bleed','주변 적에게 출혈'],
 ['hemorrhage','bloodring','출혈 증폭','✧','#fb8698','passive',0,0,0,'bleedamp','지속 피해 증가'],
 ['bloodpact','hemorrhage','피의 계약','◇','#f7a7ab','passive',0,0,0,'lowhp','체력이 낮을수록 공격력 증가'],
 ['bloodnova','bloodpact','피의 폭발','✹','#ff9ba5','target',3.4,150,50,'leech','범위 흡혈 폭발'],
 ['crimson','bloodnova','진홍의 심장','♥','#ffb4ba','area',4.5,245,73,'leech','대규모 피해 및 체력 흡수']
 ].map(([id,req,name,icon,color,kind,period,range,damage,status,desc])=>({id,req,name,icon,color,kind,period,range,damage,status,desc,max:5}));
 skills.push(...extraSkills);
 const rank=(s,id)=>s.build[id]||0;
 const eligible=(s,k)=>rank(s,k.id)<k.max&&(!k.req||rank(s,k.req)>=2);
 const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const need=s=>Math.floor(10+(s.level-1)*6+Math.pow(s.level-1,1.3)*1.5);
 function fresh(id='meadow',profile=normalizeProfile(),seed=Math.floor(random()*1e9)){const eq=profile.items.find(i=>i.id===profile.equip),hp=100+profile.upgrades.armor*12+(eq?.hp||0);return {seed:seed>>>0,rng:(seed>>>0)||1,loot:{gold:0,ore:0,soul:0},drops:[],settled:false,route:'normal',routeChoices:[],meta:{power:1+profile.upgrades.power*.08+(eq?.power||0)/100,armor:profile.upgrades.armor*.02,crit:.08+profile.upgrades.spirit*.015+(eq?.rarity>=4?.06:0)},particles:[],numbers:[],gems:[],streak:0,streakTime:0,peakStreak:0,evolved:{},shake:0,freeze:0,hitEvent:0,lastCrit:false,dungeon:dungeon(id).id,mode:'playing',wave:1,level:1,xp:0,kills:0,time:0,p:{x:W/2,y:H/2,hp,max:hp,dash:0,inv:0,dx:1,dy:0,strike:0,heavy:0,burst:0,combo:0,comboTime:0,charge:0,buffer:0},build:{bolt:1},cool:{},enemies:[],shots:[],fx:[],spawned:0,spawnTimer:0,inter:0,choices:[],pending:false};}
 const MAX_ENEMIES=200, CELL=48;
 const quota=(w,id='meadow')=>{const d=dungeon(id);return w===Math.floor(d.waves/2)||w===d.waves?1:Math.ceil((65+w*15)*d.count*(id==='gold'?1.3:1))};
 function spatial(entities){const map=new Map();for(const e of entities){if(e.hp<=0)continue;const x=Math.floor(e.x/CELL),y=Math.floor(e.y/CELL),key=x+','+y;let bucket=map.get(key);if(!bucket){bucket=[];map.set(key,bucket)}bucket.push(e)}return {near(x,y,r=40){const result=[];for(let i=Math.floor((x-r)/CELL);i<=Math.floor((x+r)/CELL);i++)for(let j=Math.floor((y-r)/CELL);j<=Math.floor((y+r)/CELL);j++){const bucket=map.get(i+','+j);if(bucket)result.push(...bucket)}return result}}}
 function spawnHorde(s){const d=dungeon(s.dungeon),remaining=quota(s.wave,s.dungeon)-s.spawned,room=MAX_ENEMIES-s.enemies.length;if(remaining<=0||room<=0)return;const initial=s.spawned===0,burst=isBoss(s)?1:initial?Math.ceil((28+s.wave*2)*d.count):Math.ceil((12+s.wave)*d.count);const count=Math.min(remaining,room,burst);const side=Math.floor(rng(s)*4);for(let i=0;i<count;i++)spawn(s,(side+i)%4);}

 function spawn(s,side){
   const d=dungeon(s.dungeon),boss=isBoss(s);let edge=side??Math.floor(rng(s)*4),inset=8+rng(s)*34,x=edge===0?inset:edge===1?W-inset:30+rng(s)*(W-60),y=edge===2?inset:edge===3?H-inset:30+rng(s)*(H-60);
   const kind=boss?'boss':rng(s)<d.brute&&s.wave>=2?'brute':rng(s)<d.caster&&s.wave>=2?'caster':rng(s)<d.swift&&s.wave>=2?'swift':'normal';
   const max=Math.round((s.route==='elite'?1.38:1)*d.hp*(boss?(s.wave===d.waves?1050:380):(10+s.wave*3.7)*(kind==='brute'?2.25:kind==='swift'?.7:kind==='caster'?.9:1)));
   s.enemies.push({x,y,hp:max,max,r:boss?32:kind==='brute'?16:9,speed:d.speed*(boss?54:kind==='swift'?107:kind==='brute'?43:kind==='caster'?58:67+s.wave*2),kind,slow:0,hit:0,atk:0,shot:1.5+rng(s)*2.5,poison:0,poisonDps:0,tele:0,aim:0,phase:1,stagger:0});
   s.spawned++;
 }
 function pick(s){return branches.flatMap(b=>b.ids).filter(id=>eligible(s,skills.find(k=>k.id===id)));}
 function gain(s){
   if(s.mode!=='playing')return;
   if(s.xp>=need(s)){const options=pick(s);if(options.length){s.xp-=need(s);s.level++;s.choices=options;s.mode='choice';}}
 }
 function choose(s,id){if(s.mode!=='choice'||!s.choices.includes(id))return false;const k=skills.find(k=>k.id===id);if(!k||!eligible(s,k))return false;s.build[id]=rank(s,id)+1;checkEvolution(s);
  if(id==='vital'){s.p.max+=20;s.p.hp=Math.min(s.p.max,s.p.hp+35)}
  s.choices=[];s.mode='playing';gain(s);return true;
 }
 const evolutions=[{id:'bolt',support:'haste',name:'성운 탄막'},{id:'flame',support:'vital',name:'태양 핵'},{id:'blade',support:'guard',name:'천상의 검륜'},{id:'storm',support:'spark',name:'뇌신의 심판'},{id:'meteor',support:'venom',name:'종말 유성우'}];
 function checkEvolution(s){for(const v of evolutions)if(rank(s,v.id)>=5&&rank(s,v.support)>=2&&!s.evolved[v.id]){s.evolved[v.id]=true;ring(s,s.p.x,s.p.y,220,'#ffe7a1');particles(s,s.p.x,s.p.y,'#ffe7a1',70);}}
 function particles(s,x,y,color,n=10){for(let i=0;i<n&&s.particles.length<480;i++){const a=rng(s)*Math.PI*2,v=60+rng(s)*200,t=.2+rng(s)*.4;s.particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t,max:t,size:1+rng(s)*2,color});}}
 function hurt(s,e,dmg,kind='normal'){if(e.hp<=0)return;const tick=kind==='dot',crit=!tick&&rng(s)<Math.min(.65,s.meta.crit+rank(s,'overload')*.04),actual=dmg*s.meta.power*(crit?1.8:1)*(e.shock>0?1+rank(s,'conductor')*.07:1)*(tick?1+rank(s,'hemorrhage')*.12:1)*(s.p.hp/s.p.max<.4?1+rank(s,'bloodpact')*.12:1)/(e.kind==='brute'?1.12:1);e.hp-=actual;e.hit=.14;if(!tick){if(rank(s,'leech'))s.p.hp=Math.min(s.p.max,s.p.hp+Math.min(3,actual*rank(s,'leech')*.008));s.hitEvent++;s.lastCrit=crit;if(s.numbers.length<100)s.numbers.push({x:e.x,y:e.y-12,t:.65,text:Math.round(actual),crit});particles(s,e.x,e.y,crit?'#ffd27c':'#bcddff',crit?14:5);s.shake=Math.max(s.shake,crit?5:1.5);if(crit&&s.time>=(s.nextCritFreeze||0)){s.freeze=Math.max(s.freeze,.022);s.nextCritFreeze=s.time+.18;}if(kind==='slash'||kind==='heavy'){const a=Math.atan2(e.y-s.p.y,e.x-s.p.x);e.x=clamp(e.x+Math.cos(a)*(kind==='heavy'?45:20),15,W-15);e.y=clamp(e.y+Math.sin(a)*(kind==='heavy'?45:20),15,H-15);e.stagger=kind==='heavy'?.35:.12;}}if(e.hp<=0){s.kills++;s.streak=s.streakTime>0?s.streak+1:1;s.streakTime=2.4;s.peakStreak=Math.max(s.peakStreak,s.streak);if(e.kind==='boss')s.xp+=14;else if(s.gems.length<400)s.gems.push({x:e.x,y:e.y,value:1,age:0});else s.xp++;const d=dungeon(s.dungeon);for(const k of currencies){const base=k.id==='gold'?(s.kills%2===0?1:0):k.id==='ore'?(s.kills%8===0?1:0):(s.kills%12===0?1:0);s.loot[k.id]+=Math.ceil(((d.farm===k.id?(k.id==='gold'?5:2):base)+(e.kind==='boss'?5:0))*(s.route==='elite'?1.7:1));}if(e.kind==='boss'||(!d.farm&&rng(s)<(s.route==='elite'?.02:.008)))s.drops.push(rollItem(s));particles(s,e.x,e.y,d.accent,e.kind==='boss'?48:16);if(e.kind==='boss'){s.shake=12;s.freeze=.07;}if(s.fx.length<160)s.fx.push({kind:'death',x:e.x,y:e.y,r:e.kind==='boss'?95:25,t:.45,max:.45,color:e.kind==='boss'?'#ffdc8c':'#e9d7a4'});}}
 function playerHit(s,amount){if(s.p.inv>0)return;s.p.hp=Math.max(0,s.p.hp-amount*Math.max(.18,1-rank(s,'guard')*.09-s.meta.armor-rank(s,'fortify')*.045));s.p.inv=.48;if(rank(s,'counter')&&(!s.counterAt||s.time-s.counterAt>1.5)){s.counterAt=s.time;ring(s,s.p.x,s.p.y,110,'#d4ebff');for(const e of s.enemies)if(dist(e,s.p)<110+e.r)hurt(s,e,30+rank(s,'counter')*9,'heavy')}if(!s.p.hp){if(rank(s,'rebirth')&&!s.revived){s.revived=true;s.p.hp=s.p.max*(.25+rank(s,'rebirth')*.08);s.p.inv=2;ring(s,s.p.x,s.p.y,160,'#a6e4c5')}else s.mode='lost';}}
 function ring(s,x,y,r,color){if(s.fx.length<180)s.fx.push({kind:'nova',x,y,r,t:.65,max:.65,color});particles(s,x,y,color,Math.min(32,Math.ceil(r/5)));}
 function step(s,dt,input={}){
  if(s.mode!=='playing')return;
  dt=clamp(dt,0,.05);s.shake=Math.max(0,s.shake-dt*30);for(const v of s.particles){v.x+=v.vx*dt;v.y+=v.vy*dt;v.vx*=.97;v.vy*=.97;v.t-=dt} s.particles=s.particles.filter(v=>v.t>0);for(const n of s.numbers){n.t-=dt;n.y-=36*dt}s.numbers=s.numbers.filter(n=>n.t>0);const p=s.p,d=dungeon(s.dungeon);if(input.strike)p.buffer=.18;if(input.heavy&&p.heavy<=0){p.charge=.24;p.heavy=2.3;}if(input.burst&&p.burst<=0){p.burst=7;ring(s,p.x,p.y,280,'#d8a8ff');particles(s,p.x,p.y,'#d8a8ff',64);for(const e of s.enemies)if(dist(p,e)<280+e.r)hurt(s,e,105,'heavy');s.shake=10;s.freeze=.06;}if(s.freeze>0){s.freeze-=dt;return;}s.time+=dt;s.streakTime=Math.max(0,s.streakTime-dt);if(!s.streakTime)s.streak=0;for(const id of ['strike','heavy','burst','comboTime','buffer'])p[id]=Math.max(0,p[id]-dt);if(rank(s,'renew'))p.hp=Math.min(p.max,p.hp+rank(s,'renew')*1.4*dt);
  p.dash=Math.max(0,p.dash-dt);p.inv=Math.max(0,p.inv-dt);
  let dx=input.x||0,dy=input.y||0,mag=Math.hypot(dx,dy);
  if(mag>0){dx/=mag;dy/=mag;p.dx=dx;p.dy=dy;const speed=(195+rank(s,'haste')*15);p.x+=dx*speed*dt;p.y+=dy*speed*dt;}
  if(input.dash&&p.dash<=0){p.x+=p.dx*115;p.y+=p.dy*115;p.dash=1.4;p.inv=.40;p.charge=0;p.strike=0;particles(s,p.x,p.y,'#8edfff',22);ring(s,p.x,p.y,35,'#8edfff')}
  p.x=clamp(p.x,15,W-15);p.y=clamp(p.y,15,H-15);
  const slash=(heavy=false)=>{const nearest=s.enemies.filter(e=>e.hp>0).sort((a,b)=>dist(a,p)-dist(b,p))[0],a=nearest?Math.atan2(nearest.y-p.y,nearest.x-p.x):Math.atan2(p.dy,p.dx),r=heavy?200:135;const t=.25;s.fx.push({kind:'slash',x:p.x,y:p.y,r,angle:a,t,max:t,color:heavy?'#ffbd86':'#9bdaff'});particles(s,p.x+Math.cos(a)*55,p.y+Math.sin(a)*55,heavy?'#ffbd86':'#9bdaff',heavy?30:12);for(const e of s.enemies){const delta=Math.atan2(Math.sin(Math.atan2(e.y-p.y,e.x-p.x)-a),Math.cos(Math.atan2(e.y-p.y,e.x-p.x)-a));if(dist(e,p)<r+e.r&&Math.abs(delta)<(heavy?1.7:1.25))hurt(s,e,heavy?74:24+p.combo*10,heavy?'heavy':'slash')}if(heavy){s.shake=Math.max(s.shake,6);ring(s,p.x,p.y,100,'#ffbd86')}};if(p.charge>0){p.charge-=dt;if(p.charge<=0)slash(true);}if(p.buffer>0&&p.strike<=0&&p.charge<=0){p.combo=p.comboTime>0?p.combo%3+1:1;p.comboTime=.75;p.strike=.24;p.buffer=0;slash();}
  if(s.spawned<quota(s.wave,s.dungeon)){s.spawnTimer-=dt;if(s.spawnTimer<=0){spawnHorde(s);s.spawnTimer=isBoss(s)?1:Math.max(.45,1.05*d.spawn);}}
  const grid=spatial(s.enemies);
  for(const e of s.enemies){if(e.hp<=0)continue;if(e.poison>0){hurt(s,e,e.poisonDps*dt,'dot');e.poison-=dt;if(e.hp<=0)continue;}e.hit=Math.max(0,e.hit-dt);e.stagger=Math.max(0,e.stagger-dt);e.shock=Math.max(0,(e.shock||0)-dt);if(e.kind==='boss'){const phase=e.hp/e.max<=.33?3:e.hp/e.max<=.66?2:1;if(phase>e.phase){e.phase=phase;e.shot=.5;ring(s,e.x,e.y,95,'#ff9a87');particles(s,e.x,e.y,'#ff9a87',36)}}e.slow=Math.max(0,e.slow-dt);e.atk=Math.max(0,e.atk-dt);const d=dist(e,p)||1;const speed=e.speed*(e.slow>0?.45:1)*(e.stagger>0?0:1)*(e.kind==='boss'?1+(e.phase-1)*.15:1);
    if(d>(e.kind==='caster'?160:e.r+12)){e.x+=(p.x-e.x)/d*speed*dt;e.y+=(p.y-e.y)/d*speed*dt;}
    if(e.kind!=='caster'&&d<=e.r+14&&e.atk<=0&&e.stagger<=0){playerHit(s,(e.kind==='boss'?23:4+s.wave*.75)*dungeon(s.dungeon).damage);e.atk=.85;}
    if(e.kind!=='boss'&&e.stagger<=0){let ax=0,ay=0,n=0;for(const o of grid.near(e.x,e.y,32)){if(o===e||o.hp<=0)continue;const dx=e.x-o.x,dy=e.y-o.y,dd=dx*dx+dy*dy,space=e.r+o.r+3;if(dd>0.01&&dd<space*space){const r=Math.sqrt(dd),force=(space-r)/space;ax+=dx/r*force;ay+=dy/r*force;if(++n>=8)break}}e.x=clamp(e.x+clamp(ax,-2,2)*54*dt,8,W-8);e.y=clamp(e.y+clamp(ay,-2,2)*54*dt,8,H-8);}
    if(e.kind==='boss'||e.kind==='caster'){e.shot-=dt;if(e.tele>0){e.tele-=dt;if(e.tele<=0){const cfg=dungeon(s.dungeon),spread=e.kind==='boss'?cfg.spread+e.phase-1:0;for(let i=-spread;i<=spread;i++){const angle=e.aim+i*.19;s.shots.push({x:e.x,y:e.y,vx:Math.cos(angle)*(185+e.phase*12),vy:Math.sin(angle)*(185+e.phase*12),life:5,hostile:true,damage:(e.kind==='boss'?12+s.wave:7+s.wave*.6)*cfg.damage});}e.shot=e.kind==='caster'?3.1:(s.wave===cfg.waves?1.8:2.4)*cfg.interval/(1+(e.phase-1)*.2);}}else if(e.shot<=0){e.aim=Math.atan2(p.y-e.y,p.x-e.x);e.tele=e.kind==='boss'?.65:.42;}}
  }
  let sorted=null;const living=()=>{if(!sorted)sorted=s.enemies.filter(e=>e.hp>0).sort((a,b)=>(a.x-p.x)**2+(a.y-p.y)**2-((b.x-p.x)**2+(b.y-p.y)**2));return sorted.filter(e=>e.hp>0)};
  const attack=(id,period,fn)=>{const n=rank(s,id);if(!n)return;s.cool[id]=(s.cool[id]||0)-dt*(1+rank(s,'haste')*.10);if(s.cool[id]<=0){const es=living();if(es.length){s.cool[id]=period;fn(n,es);}}};
  attack('bolt',s.evolved.bolt?.16:.34,(n,es)=>{for(const e of es.slice(0,s.evolved.bolt?12:n>=4?5:n>=2?3:2)){const a=Math.atan2(e.y-p.y,e.x-p.x);s.shots.push({x:p.x,y:p.y,vx:Math.cos(a)*570,vy:Math.sin(a)*570,life:1.8,hostile:false,damage:(12+n*7)*(s.evolved.bolt?1.6:1),skill:'bolt',pierce:s.evolved.bolt?4:n>=3?1:0,hitIds:new Set()});}});
  attack('flame',s.evolved.flame?.55:1.05,(n,es)=>{const r=(115+n*22)*(s.evolved.flame?1.55:1);ring(s,p.x,p.y,r,'#ff9364');for(const e of es)if(dist(p,e)<r+e.r)hurt(s,e,(14+n*12)*(s.evolved.flame?1.5:1));});
  attack('frost',2.8,(n,es)=>{const r=145+n*24;ring(s,p.x,p.y,r,'#8eeaff');for(const e of es)if(dist(p,e)<r+e.r){e.slow=1.8;hurt(s,e,10+n*7)}});
  attack('storm',s.evolved.storm?.6:1.45,(n,es)=>{for(const e of es.slice(0,s.evolved.storm?22:n+3)){hurt(s,e,14+n*11);s.fx.push({kind:'beam',x:p.x,y:p.y,tx:e.x,ty:e.y,t:.19,max:.19,color:'#e9d27c'});ring(s,e.x,e.y,30,'#e9d27c');}});
  attack('blade',s.evolved.blade?.12:.22,(n,es)=>{const r=(64+n*7)*(s.evolved.blade?1.6:1);for(const e of es)if(Math.abs(dist(p,e)-r)<e.r+20)hurt(s,e,(4+n*3)*(s.evolved.blade?2:1));});
  attack('nova',3.6,(n,es)=>{const r=185+n*20;ring(s,p.x,p.y,r,'#fff0bd');for(const e of es)if(dist(p,e)<r+e.r)hurt(s,e,32+n*18);});
  attack('venom',2.2,(n,es)=>{for(const e of es.slice(0,n+2)){e.poison=3;e.poisonDps=6+n*5;ring(s,e.x,e.y,20,'#a5f58b');}});
  attack('meteor',s.evolved.meteor?1.8:3.6,(n,es)=>{const targets=s.evolved.meteor?es.filter((_,i)=>i%Math.max(1,Math.floor(es.length/4))===0).slice(0,4):[es.reduce((a,b)=>a.hp>b.hp?a:b)];for(const target of targets){const r=100+n*14;ring(s,target.x,target.y,r,'#ffab81');for(const e of es)if(dist(target,e)<r+e.r)hurt(s,e,50+n*20);}});
  function status(e,k,n){if(e.hp<=0)return;switch(k.status){case'burn':case'bleed':e.poison=Math.max(e.poison,2.5);e.poisonDps=Math.max(e.poisonDps,5+n*4);break;case'freeze':e.slow=2.2;e.stagger=.35;break;case'slow':e.slow=2.2;break;case'shock':e.shock=3;break;case'pull':{const a=Math.atan2(p.y-e.y,p.x-e.x);e.x=clamp(e.x+Math.cos(a)*35,15,W-15);e.y=clamp(e.y+Math.sin(a)*35,15,H-15);break;}case'leech':p.hp=Math.min(p.max,p.hp+1+n*.8);break;case'knock':e.stagger=.2;break;}}
  for(const k of extraSkills){if(k.kind==='passive'||k.kind==='trigger')continue;attack(k.id,k.period,(n,es)=>{const damage=k.damage+n*7,target=es.reduce((a,b)=>a.hp>b.hp?a:b),range=k.range+n*8;
    if(k.kind==='projectile'){const angle=Math.atan2(es[0].y-p.y,es[0].x-p.x);for(let j=0;j<(k.status==='pierce'||k.status==='shock'?2:1)+(n===5?1:0);j++){const a=angle+(j-.5)*.14;s.shots.push({x:p.x,y:p.y,vx:Math.cos(a)*500,vy:Math.sin(a)*500,life:2,hostile:false,damage,skill:k.id,pierce:k.status==='pierce'?2:0,hitIds:new Set()});}particles(s,p.x,p.y,k.color,8);return;}
    let hits=[];if(k.kind==='chain'){hits=es.slice(0,(k.id==='tempest'?6:3)+Math.floor(n/2));let from=p;for(const e of hits){s.fx.push({kind:'beam',x:from.x,y:from.y,tx:e.x,ty:e.y,t:.2,max:.2,color:k.color});from=e;}}
    else if(k.kind==='slash'){const a=Math.atan2(es[0].y-p.y,es[0].x-p.x);s.fx.push({kind:'slash',x:p.x,y:p.y,r:range,angle:a,t:.3,max:.3,color:k.color});hits=es.filter(e=>dist(e,p)<range+e.r&&Math.abs(Math.atan2(Math.sin(Math.atan2(e.y-p.y,e.x-p.x)-a),Math.cos(Math.atan2(e.y-p.y,e.x-p.x)-a)))<1.4);}
    else{const origin=k.kind==='target'?target:p;hits=es.filter(e=>dist(e,origin)<range+e.r);ring(s,origin.x,origin.y,range,k.color);particles(s,origin.x,origin.y,k.color,20+n*3);}
    for(const e of hits){hurt(s,e,damage,k.status==='knock'?'slash':'normal');status(e,k,n);}
  });}
  const projectileGrid=spatial(s.enemies);
  for(const b of s.shots){if(b.life<=0)continue;b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(b.hostile){if(dist(b,p)<19){playerHit(s,b.damage);b.life=0}}else for(const e of projectileGrid.near(b.x,b.y,40)){if(e.hp>0&&dist(b,e)<e.r+5&&!b.hitIds?.has(e)){hurt(s,e,b.damage);if(b.skill){const k=extraSkills.find(x=>x.id===b.skill);if(k)status(e,k,rank(s,k.id));}if(b.pierce>0){b.hitIds.add(e);b.pierce--;}else{b.life=0;break;}}}}
  s.enemies=s.enemies.filter(e=>e.hp>0);for(const g of s.gems){g.age+=dt;const distance=dist(g,p);if(distance<20){s.xp+=g.value;g.value=0;}else if(distance<150||!s.enemies.length&&s.spawned===quota(s.wave,s.dungeon)||g.age>12){const v=Math.min(distance,(260+g.age*25)*dt);g.x+=(p.x-g.x)/distance*v;g.y+=(p.y-g.y)/distance*v;}}s.gems=s.gems.filter(g=>g.value>0);s.shots=s.shots.filter(b=>b.life>0&&b.x>-20&&b.x<W+20&&b.y>-20&&b.y<H+20);for(const f of s.fx)f.t-=dt;s.fx=s.fx.filter(f=>f.t>0).slice(-180);
  if(s.mode!=='playing')return;
  gain(s);if(s.mode!=='playing')return;
  if(s.spawned===quota(s.wave,s.dungeon)&&!s.enemies.length&&!s.gems.length){s.inter+=dt;if(s.inter>=1.1){if(s.wave===d.waves){s.mode='won';return;}s.wave++;s.spawned=0;s.spawnTimer=.4;s.inter=0;s.shots=[];p.hp=Math.min(p.max,p.hp+15);s.route='normal';if(!d.farm&&s.wave%3===0&&!isBoss(s)){s.routeChoices=['normal','elite','rest'];s.mode='route';}}}
 }
 function chooseRoute(s,id){if(s.mode!=='route'||!s.routeChoices.includes(id))return false;s.route=id==='elite'?'elite':'normal';if(id==='rest')s.p.hp=Math.min(s.p.max,s.p.hp+35);s.routeChoices=[];s.mode='playing';return true;}
 return {chooseRoute,evolutions,checkEvolution,MAX_ENEMIES,W,H,skills,branches,dungeons,dungeon,isBoss,eligible,fresh,step,choose,need,quota,rank,gain,hurt,currencies,upgrades,rarities,normalizeProfile,upgradeCost,buy,settle};
};
