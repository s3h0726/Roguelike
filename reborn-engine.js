globalThis.ChaosEngine = function makeEngine(random=Math.random){
 const W=1280,H=800;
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
 const gearTypes=[
 {id:'astral',slot:'weapon',name:'성운 단검',starter:'bolt',perk:'관통 +1 (희귀), 추가 발사 (전설)'},
 {id:'sun',slot:'weapon',name:'태양 대검',starter:'flame',perk:'범위 증가 (희귀), 화염 피해 증가 (전설)'},
 {id:'void',slot:'weapon',name:'공허 지팡이',starter:'shade',perk:'재사용 감소 (희귀), 관통 강화 (전설)'},
 {id:'storm',slot:'weapon',name:'폭풍 석궁',starter:'spark',perk:'추가 발사 (희귀), 감전 피해 강화 (전설)'},
 {id:'amulet',slot:'neck',name:'별의 목걸이',perk:'경험치 획득 증가'},
 {id:'gauntlet',slot:'hands',name:'심판의 장갑',perk:'치명타 확률 증가, 전설 처치 폭발'},
 {id:'plate',slot:'body',name:'불멸의 갑주',perk:'방어 증가, 전설 1회 부활'},
 {id:'sash',slot:'waist',name:'차원의 허리띠',perk:'피격 후 무적 시간 증가'},
 {id:'greaves',slot:'feet',name:'유성의 장화',perk:'이동 속도 증가, 전설 대시 폭발'}];
 const slots=[{id:'weapon',name:'무기'},{id:'neck',name:'목걸이'},{id:'hands',name:'장갑'},{id:'body',name:'갑옷'},{id:'waist',name:'허리띠'},{id:'feet',name:'신발'}];
 function normalizeProfile(v){const out={wallet:{gold:0,ore:0,soul:0},upgrades:{power:0,armor:0,spirit:0},items:[],equip:null,equipment:{},schema:2};if(!v||typeof v!=='object')return out;for(const k of currencies)out.wallet[k.id]=Math.max(0,Math.min(1e9,Math.floor(Number(v.wallet?.[k.id])||0)));for(const u of upgrades)out.upgrades[u.id]=Math.max(0,Math.min(20,Math.floor(Number(v.upgrades?.[u.id])||0)));if(Array.isArray(v.items))out.items=v.items.filter(i=>i&&typeof i.id==='string'&&typeof i.name==='string'&&Number.isInteger(i.rarity)&&i.rarity>=0&&i.rarity<6&&Number.isFinite(i.power)&&Number.isFinite(i.hp)).slice(-160).map(i=>{const g=gearTypes.find(t=>t.id===i.type)||gearTypes.find(t=>t.id===(i.name.includes('반지')?'amulet':i.name.includes('부적')?'plate':'astral'));return {...i,type:g.id,slot:g.slot,lv:Math.max(0,Math.min(20,Math.floor(Number(i.lv)||0))),power:Math.max(0,Math.min(100,i.power)),hp:Math.max(0,Math.min(100,i.hp))}});for(const sl of slots){const eq=out.items.find(i=>i.slot===sl.id&&i.id===v.equipment?.[sl.id]);if(eq)out.equipment[sl.id]=eq.id;}const old=out.items.find(i=>i.id===v.equip);if(old&&!out.equipment[old.slot])out.equipment[old.slot]=old.id;out.equip=out.equipment.weapon||null;return out;}
 function equipItem(p,id){const item=p.items.find(i=>i.id===id);if(!item)return false;p.equipment[item.slot]=id;p.equip=p.equipment.weapon||null;return true;}
 function equipped(p){return p.items.filter(i=>p.equipment?.[i.slot]===i.id);}
 const gearCost=i=>Math.ceil(4*(i.rarity+1)*Math.pow(1.25,i.lv));
 function enhanceItem(p,id){const i=p.items.find(x=>x.id===id);if(!i||i.lv>=20||p.wallet.ore<gearCost(i))return false;p.wallet.ore-=gearCost(i);i.lv++;return true;}
 function mergeItem(p,id){const i=p.items.find(x=>x.id===id);if(!i||i.rarity>=5)return false;const others=p.items.filter(x=>x.id!==id&&x.type===i.type&&x.rarity===i.rarity&&!Object.values(p.equipment).includes(x.id)).slice(0,2);if(others.length!==2)return false;p.items=p.items.filter(x=>!others.includes(x));i.rarity++;i.power=Math.min(100,i.power+5);i.hp=Math.min(100,i.hp+6);i.name=rarities[i.rarity].name+' '+gearTypes.find(x=>x.id===i.type).name;return true;}
 function gearStats(p){const items=equipped(p),weapon=items.find(i=>i.slot==='weapon'),bonus=(id,min=0)=>items.some(i=>i.type===id&&i.rarity>=min);return {starter:gearTypes.find(x=>x.id===weapon?.type)?.starter||'bolt',power:items.reduce((a,i)=>a+i.power+i.lv*2,0),hp:items.reduce((a,i)=>a+i.hp+i.lv*3,0),crit:bonus('gauntlet')?.04:0,range:bonus('sun',2)?.18:0,cd:bonus('void',2)?.12:0,armor:bonus('plate')?.08:0,xp:bonus('amulet')?.2:0,speed:bonus('greaves')?.1:0,inv:bonus('sash')?.2:0,extra:bonus('storm',2)||bonus('astral',4)?1:0,pierce:bonus('astral',2)||bonus('void',4)?1:0,fire:bonus('sun',4)?1.35:1,shock:bonus('storm',4)?1.3:1,killBurst:bonus('gauntlet',4),revive:bonus('plate',4),dashBurst:bonus('greaves',4)};}
 const rng=s=>{let x=s.rng>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0;return s.rng/4294967296;};
 const upgradeCost=(p,id)=>Math.ceil((id==='power'?35:id==='armor'?14:9)*Math.pow(1.42,p.upgrades[id]));
 function buy(p,id){const u=upgrades.find(x=>x.id===id);if(!u||p.upgrades[id]>=20)return false;const cost=upgradeCost(p,id);if(p.wallet[u.currency]<cost)return false;p.wallet[u.currency]-=cost;p.upgrades[id]++;return true;}
 function rollItem(s){const d=dungeon(s.dungeon),r=rng(s),rarity=r<.005+(d.rare||0)*.01?5:r<.035+(d.rare||0)*.035?4:r<.12?3:r<.30?2:r<.65?1:0;const g=gearTypes[Math.floor(rng(s)*gearTypes.length)];return {id:s.seed+'-'+s.wave+'-'+s.kills+'-'+Math.floor(rng(s)*1e8),type:g.id,slot:g.slot,lv:0,name:rarities[rarity].name+' '+g.name,rarity,power:4+rarity*5+Math.floor(rng(s)*5),hp:rarity*5+Math.floor(rng(s)*10)};}
 function settle(s,p){if(s.settled||!['won','lost'].includes(s.mode))return false;s.settled=true;if(s.mode==='won'){const d=dungeon(s.dungeon);for(const k of currencies)s.loot[k.id]+=d.farm===k.id?35:3;}for(const k of currencies)p.wallet[k.id]+=s.loot[k.id];p.items.push(...s.drops);for(const i of s.drops)if(!p.equipment[i.slot])equipItem(p,i.id);const keep=new Set(Object.values(p.equipment));p.items=[...p.items.filter(i=>keep.has(i.id)),...p.items.filter(i=>!keep.has(i.id)).slice(-Math.max(0,160-keep.size))];return true;}
 const dungeon=id=>dungeons.find(d=>d.id===id)||dungeons[0];
 const isBoss=s=>s.wave%5===0;
 const isMajor=s=>s.wave%10===0;
 const comboTier=s=>s.streak>=100?4:s.streak>=50?3:s.streak>=25?2:s.streak>=10?1:0;
 const comboBonus=s=>[0,.05,.10,.18,.25][comboTier(s)];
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
 const supplies=[
 {id:'focus',name:'집중 수정',icon:'◈',color:'#f3c487',desc:'모든 피해 +8% / Lv.',kind:'passive',max:5},
 {id:'coolant',name:'시간 결정',icon:'◷',color:'#a9e6ff',desc:'모든 자동 공격 재사용 시간 감소',kind:'passive',max:5},
 {id:'scope',name:'확장 렌즈',icon:'◎',color:'#b9d3f9',desc:'공격 범위 +12% / Lv.',kind:'passive',max:5},
 {id:'magnet',name:'흡인 부적',icon:'∪',color:'#8cebbb',desc:'경험치 수집 반경 +40 / Lv.',kind:'passive',max:5},
 {id:'scholar',name:'고대 서책',icon:'▤',color:'#e1bcff',desc:'경험치 +10% / Lv.',kind:'passive',max:5},
 {id:'arsenal',name:'탄창 마도구',icon:'✦',color:'#ffd7a0',desc:'투사체 추가 발사 / Lv.',kind:'passive',max:5},
 {id:'barrier',name:'방벽 룬',icon:'◇',color:'#a2b7ff',desc:'받는 피해 감소 및 회피 보조',kind:'passive',max:5},
 {id:'fortune',name:'행운의 인장',icon:'✷',color:'#ffe190',desc:'골드와 장비 드롭 확률 증가',kind:'passive',max:5}];
 const weapons=[
 {id:'boomer',name:'월광 부메랑',icon:'☾',color:'#8cecff',desc:'회귀하는 관통 칼날',max:5},
 {id:'drone',name:'수호 비행체',icon:'✥',color:'#a7d5ff',desc:'주변을 순환하며 유도탄 발사',max:5},
 {id:'mine',name:'룬 지뢰',icon:'⊙',color:'#ffac73',desc:'발밑에 설치, 적 접근 시 폭발',max:5},
 {id:'orb',name:'반사 구체',icon:'●',color:'#f6afeb',desc:'벽에서 반사되는 연속 타격 구체',max:5},
 {id:'well',name:'공허 함정',icon:'◉',color:'#b69bff',desc:'적을 끌어들이는 지속 피해 영역',max:5}];
 skills.push(...extraSkills,...supplies,...weapons);
 const passive=k=>k.kind==='passive'||k.kind==='trigger'||['vital','haste','guard','renew'].includes(k.id);
 const loadout=s=>{const active=skills.filter(k=>rank(s,k.id)>0&&!passive(k)).length,support=skills.filter(k=>rank(s,k.id)>0&&passive(k)).length;return {active,support,energy:active*2+support,capacity:14+Math.floor((s.level-1)/8)};};
 const rank=(s,id)=>s.build[id]||0;
 const eligible=(s,k)=>rank(s,k.id)<k.max&&(!k.req||rank(s,k.req)>=2)&&(rank(s,k.id)>0||loadout(s).energy+(passive(k)?1:2)<=loadout(s).capacity);
 const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const need=s=>Math.floor(4+(s.level-1)*2.2+Math.pow(s.level-1,1.08)*.8);
 function fresh(id='meadow',profile=normalizeProfile(),seed=Math.floor(random()*1e9)){const gear=gearStats(profile),hp=100+profile.upgrades.armor*12+gear.hp;return {seed:seed>>>0,rng:(seed>>>0)||1,loot:{gold:0,ore:0,soul:0},drops:[],settled:false,route:'normal',routeChoices:[],meta:{gear,power:1+profile.upgrades.power*.08+gear.power/100,armor:profile.upgrades.armor*.02+gear.armor,crit:.08+profile.upgrades.spirit*.015+gear.crit},particles:[],particlePool:[],visualRng:((seed>>>0)^0x9e3779b9)>>>0||1,emitters:[],trails:[],numbers:[],gems:[],streak:0,streakTime:0,peakStreak:0,comboPulse:0,levelPulse:0,bossPulse:0,completed:0,evolved:{},shake:0,freeze:0,hitEvent:0,lastCrit:false,dungeon:dungeon(id).id,mode:'playing',wave:1,level:1,xp:0,kills:0,time:0,p:{x:W/2,y:H/2,hp,max:hp,dash:0,inv:0,dx:1,dy:0,strike:0,heavy:0,burst:0,combo:0,comboTime:0,charge:0,buffer:0},build:{[gear.starter]:1},mastery:{},bossHazards:[],bossPattern:'',cool:{},hazards:[],rerolls:2,offers:[],chests:0,resonance:0,resonanceReady:false,enemies:[],shots:[],fx:[],spawned:0,spawnTimer:0,inter:0,choices:[],pending:false};}
 const MAX_ENEMIES=200, CELL=48;
 const quota=(w,id='meadow')=>{const d=dungeon(id);return w%5===0?1:Math.ceil(Math.min(650,65+w*15)*d.count*(id==='gold'?1.3:1))};
 function spatial(entities){const map=new Map();for(const e of entities){if(e.hp<=0)continue;const x=Math.floor(e.x/CELL),y=Math.floor(e.y/CELL),key=x+','+y;let bucket=map.get(key);if(!bucket){bucket=[];map.set(key,bucket)}bucket.push(e)}return {near(x,y,r=40){const result=[];for(let i=Math.floor((x-r)/CELL);i<=Math.floor((x+r)/CELL);i++)for(let j=Math.floor((y-r)/CELL);j<=Math.floor((y+r)/CELL);j++){const bucket=map.get(i+','+j);if(bucket)result.push(...bucket)}return result}}}
 function spawnHorde(s){const d=dungeon(s.dungeon),remaining=quota(s.wave,s.dungeon)-s.spawned,room=MAX_ENEMIES-s.enemies.length;if(remaining<=0||room<=0)return;const initial=s.spawned===0,burst=isBoss(s)?1:initial?Math.ceil((28+s.wave*2)*d.count):Math.ceil((12+s.wave)*d.count);const count=Math.min(remaining,room,burst);const side=Math.floor(rng(s)*4);for(let i=0;i<count;i++)spawn(s,(side+i)%4);}

 function spawn(s,side){
   const d=dungeon(s.dungeon),boss=isBoss(s);let edge=side??Math.floor(rng(s)*4),inset=8+rng(s)*34,x=edge===0?inset:edge===1?W-inset:30+rng(s)*(W-60),y=edge===2?inset:edge===3?H-inset:30+rng(s)*(H-60);
   const kind=boss?'boss':rng(s)<d.brute&&s.wave>=2?'brute':rng(s)<d.caster&&s.wave>=2?'caster':rng(s)<d.swift&&s.wave>=2?'swift':'normal';
   const max=Math.round((s.route==='elite'?1.38:1)*d.hp*(boss?((isMajor(s)?1050:380)*(1+Math.max(0,s.wave-5)*.095)):(10+s.wave*3.7)*(kind==='brute'?2.25:kind==='swift'?.7:kind==='caster'?.9:1)));
   s.enemies.push({x,y,hp:max,max,r:boss?42:kind==='brute'?16:9,speed:d.speed*(boss?54:kind==='swift'?107:kind==='brute'?43:kind==='caster'?58:67+s.wave*2),kind,slow:0,hit:0,atk:0,shot:1.5+rng(s)*2.5,poison:0,poisonDps:0,tele:0,aim:0,phase:1,stagger:0,patternIndex:0,patternClock:1.4,pattern:null});
   s.spawned++;
 }
 const masteries=[{id:'ascendPower',name:'초월 · 파괴',icon:'✦',color:'#ffb98a',desc:'기본 공격 배율 +0.12'},{id:'ascendLife',name:'초월 · 생명',icon:'♡',color:'#93edbf',desc:'최대 체력 +25, 체력 50 회복'},{id:'ascendTempo',name:'초월 · 시간',icon:'◷',color:'#a5dfff',desc:'공격 속도 배율 +0.05, 이동 속도 +1% (이동 최대 +100%)'}];
 function pick(s){return skills.filter(k=>eligible(s,k)).map(k=>k.id);}
 function offer(s){const pool=s.choices.slice(),out=[];const owned=pool.filter(id=>rank(s,id)>0);if(owned.length){const id=owned[Math.floor(rng(s)*owned.length)];out.push(id);pool.splice(pool.indexOf(id),1);}while(out.length<3&&pool.length)out.push(pool.splice(Math.floor(rng(s)*pool.length),1)[0]);s.offers=out;return out;}
 function reroll(s){if(s.mode!=='choice'||s.rerolls<=0)return false;s.rerolls--;offer(s);return true;}
 function gain(s){
   if(s.mode!=='playing')return;
   if(s.xp>=need(s)){s.xp-=need(s);s.level++;s.levelPulse=1;const options=pick(s);s.choices=options.length?options:masteries.map(k=>k.id);s.mode='choice';offer(s);}
 }
 function choose(s,id){if(s.mode!=='choice'||!s.choices.includes(id))return false;const mastery=masteries.find(k=>k.id===id);if(mastery){s.mastery[id]=(s.mastery[id]||0)+1;if(id==='ascendPower')s.meta.power+=.12;if(id==='ascendLife'){s.p.max+=25;s.p.hp=Math.min(s.p.max,s.p.hp+50);}}else{const k=skills.find(k=>k.id===id);if(!k||!eligible(s,k))return false;s.build[id]=rank(s,id)+1;checkEvolution(s);}
  if(id==='vital'){s.p.max+=20;s.p.hp=Math.min(s.p.max,s.p.hp+35)}
  s.choices=[];s.offers=[];s.mode='playing';gain(s);return true;
 }
 const evolutions=[{id:'bolt',support:'haste',name:'성운 탄막'},{id:'flame',support:'vital',name:'태양 핵'},{id:'blade',support:'guard',name:'천상의 검륜'},{id:'storm',support:'spark',name:'뇌신의 심판'},{id:'meteor',support:'venom',name:'종말 유성우'},{id:'boomer',support:'arsenal',name:'쌍월 회귀'},{id:'drone',support:'coolant',name:'천공 함대'},{id:'mine',support:'scope',name:'연쇄 지뢰밭'},{id:'orb',support:'focus',name:'무한 반사'},{id:'well',support:'magnet',name:'사건의 지평선'},{id:'frost',support:'barrier',name:'절대영도'},{id:'spark',support:'scholar',name:'광속 전격'}];
 const resonances=s=>[rank(s,'flame')&&rank(s,'blade')?'forge':null,rank(s,'frost')&&rank(s,'shade')?'eclipse':null,rank(s,'fang')&&rank(s,'vital')?'blood':null].filter(Boolean);
 function checkEvolution(s){for(const v of evolutions)if(rank(s,v.id)>=5&&rank(s,v.support)>=2&&!s.evolved[v.id]){s.evolved[v.id]=true;ring(s,s.p.x,s.p.y,220,'#ffe7a1');particles(s,s.p.x,s.p.y,'#ffe7a1',70);}}
 const visualRandom=s=>{let x=s.visualRng>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;s.visualRng=x>>>0;return s.visualRng/4294967296;};
 function particles(s,x,y,color,n=10,kind='spark'){for(let i=0;i<n&&s.particles.length<700;i++){const a=visualRandom(s)*Math.PI*2,v=30+visualRandom(s)*(kind==='smoke'?80:360),t=.18+visualRandom(s)*(kind==='smoke'?.85:.55);const p=s.particlePool.pop()||{};Object.assign(p,{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t,max:t,size:1+visualRandom(s)*(kind==='smoke'?12:4),color,kind});s.particles.push(p);}}
 function emitter(s,x,y,color,count=36){if(s.emitters.length<32)s.emitters.push({x,y,color,left:count,t:.55,delay:0});}
 function hurt(s,e,dmg,kind='normal'){if(e.hp<=0)return;const tick=kind==='dot',crit=!tick&&rng(s)<Math.min(.65,s.meta.crit+rank(s,'overload')*.04),actual=dmg*s.meta.power*(1+comboBonus(s))*(1+rank(s,'focus')*.08)*(crit?1.8:1)*(e.shock>0?1+rank(s,'conductor')*.07:1)*(tick?1+rank(s,'hemorrhage')*.12:1)*(s.p.hp/s.p.max<.4?1+rank(s,'bloodpact')*.12:1)/(e.kind==='brute'?1.12:1);e.hp-=actual;e.hit=.14;if(!tick){if(rank(s,'leech'))s.p.hp=Math.min(s.p.max,s.p.hp+Math.min(3,actual*rank(s,'leech')*.008));s.hitEvent++;s.lastCrit=crit;if(s.numbers.length<100)s.numbers.push({x:e.x,y:e.y-12,t:.65,text:Math.round(actual),crit});particles(s,e.x,e.y,crit?'#ffd27c':'#bcddff',crit?14:5);s.shake=Math.max(s.shake,crit?5:1.5);if(crit&&s.time>=(s.nextCritFreeze||0)){s.freeze=Math.max(s.freeze,.022);s.nextCritFreeze=s.time+.18;}if(kind==='slash'||kind==='heavy'){const a=Math.atan2(e.y-s.p.y,e.x-s.p.x);e.x=clamp(e.x+Math.cos(a)*(kind==='heavy'?45:20),15,W-15);e.y=clamp(e.y+Math.sin(a)*(kind==='heavy'?45:20),15,H-15);e.stagger=kind==='heavy'?.35:.12;}}if(e.hp<=0){s.kills++;const prior=comboTier(s);s.streak=s.streakTime>0?s.streak+1:1;s.streakTime=3.5;s.peakStreak=Math.max(s.peakStreak,s.streak);const tier=comboTier(s);s.resonance=Math.min(100,s.resonance+(e.kind==='boss'?45:2)*(1+comboBonus(s)*2));s.resonanceReady=s.resonance>=100;if(tier>prior){s.comboPulse=1;emitter(s,s.p.x,s.p.y,'#ffdf8c',45);}if(e.kind==='boss'){s.bossHazards=[];s.bossPattern='';s.shots=s.shots.filter(b=>!b.boss);s.xp+=isMajor(s)?24:18;s.chests++;ring(s,e.x,e.y,100,'#ffd576');}else if(s.gems.length<400)s.gems.push({x:e.x,y:e.y,value:1.2*(1+comboBonus(s)),age:0});else s.xp+=1.2*(1+comboBonus(s));const d=dungeon(s.dungeon);for(const k of currencies){const base=k.id==='gold'?(s.kills%2===0?1+Math.floor(rank(s,'fortune')/2):0):k.id==='ore'?(s.kills%8===0?1:0):(s.kills%12===0?1:0);s.loot[k.id]+=Math.ceil(((d.farm===k.id?(k.id==='gold'?5:2):base)+(e.kind==='boss'?5:0))*(s.route==='elite'?1.7:1));}if(e.kind==='boss'||(!d.farm&&rng(s)<(s.route==='elite'?.02:.008)+rank(s,'fortune')*.003))s.drops.push(rollItem(s));particles(s,e.x,e.y,d.accent,e.kind==='boss'?65:12,'shard');if(e.kind==='boss'){emitter(s,e.x,e.y,d.accent,90);particles(s,e.x,e.y,d.accent,18,'smoke');}if(e.kind==='boss'){s.shake=12;s.freeze=.07;}if(s.meta.gear.killBurst&&kind!=='gearProc'&&s.time>=(s.gearProcAt||0)){s.gearProcAt=s.time+.35;ring(s,e.x,e.y,85,'#ffc78c');for(const o of s.enemies)if(o!==e&&dist(e,o)<85+o.r)hurt(s,o,24,'gearProc');}if(s.fx.length<160)s.fx.push({kind:'death',x:e.x,y:e.y,r:e.kind==='boss'?95:25,t:.45,max:.45,color:e.kind==='boss'?'#ffdc8c':'#e9d7a4'});}}
 function playerHit(s,amount){if(s.p.inv>0)return;s.p.hp=Math.max(0,s.p.hp-amount*Math.max(.18,1-rank(s,'guard')*.09-s.meta.armor-rank(s,'fortify')*.045-rank(s,'barrier')*.04));s.p.inv=.48+s.meta.gear.inv;if(rank(s,'counter')&&(!s.counterAt||s.time-s.counterAt>1.5)){s.counterAt=s.time;ring(s,s.p.x,s.p.y,110,'#d4ebff');for(const e of s.enemies)if(dist(e,s.p)<110+e.r)hurt(s,e,30+rank(s,'counter')*9,'heavy')}if(!s.p.hp){if((rank(s,'rebirth')||s.meta.gear.revive)&&!s.revived){s.revived=true;s.p.hp=s.p.max*(.25+rank(s,'rebirth')*.08);s.p.inv=2;ring(s,s.p.x,s.p.y,160,'#a6e4c5')}else s.mode='lost';}}
 function ring(s,x,y,r,color){if(s.fx.length<180)s.fx.push({kind:'nova',x,y,r,t:.65,max:.65,color});particles(s,x,y,color,Math.min(50,Math.ceil(r/4)));if(r>=100)emitter(s,x,y,color,Math.min(60,Math.ceil(r/4)));}
 const bossPatterns=[
 {id:'fan',name:'성운 산탄',hint:'부채꼴 사격 · 측면으로 이동'},
 {id:'spiral',name:'나선 성운',hint:'회전 탄막 사이로 이동'},
 {id:'gate',name:'차원 장벽',hint:'빈 통로를 통과'},
 {id:'meteor',name:'낙성 심판',hint:'붉은 원에서 벗어나기'},
 {id:'cross',name:'십자 단층',hint:'십자 광선 밖으로 이동'},
 {id:'still',name:'정지의 문장',hint:'판정 순간 이동을 멈춰!'},
 {id:'flow',name:'유동의 문장',hint:'판정 순간 계속 움직여!'},
 {id:'ring',name:'붕괴 고리',hint:'안전 원 안으로 피하기'}];
 const patternOrders={meadow:['fan','meteor','gate','spiral','cross','ring','still','flow'],crypt:['gate','cross','meteor','ring','fan','still','spiral','flow'],frost:['still','gate','spiral','flow','ring','meteor','cross','fan'],abyss:['spiral','ring','cross','gate','flow','still','meteor','fan'],gold:['fan','gate','meteor','cross','spiral','ring','flow','still'],ore:['cross','meteor','gate','ring','still','fan','flow','spiral'],soul:['flow','spiral','still','gate','meteor','ring','fan','cross'],sanctum:['ring','cross','still','spiral','flow','gate','meteor','fan']};
 function bossBullet(s,x,y,a,speed,damage,color){if(s.shots.length>=850)return;s.shots.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:7,hostile:true,boss:true,damage,color});}
 function beginPattern(s,e,id){const info=bossPatterns.find(k=>k.id===id),p=s.p,major=isMajor(s),phase=e.phase,damage=Math.min(65,(12+s.wave*.65)*dungeon(s.dungeon).damage),duration=id==='spiral'?2.6:id==='gate'?2.6:.55;const a=Math.atan2(p.y-e.y,p.x-e.x);const pat={id,age:0,windup:id==='still'||id==='flow'?1.5:id==='ring'?1.6:1.05,duration,damage,phase,major,x:clamp(p.x,100,W-100),y:clamp(p.y,100,H-100),aim:a,shotAt:0,fired:false};if(id==='gate'){pat.vertical=e.patternIndex%2===0;pat.gap=pat.vertical?clamp(p.y,100,H-100):clamp(p.x,100,W-100);}if(id==='meteor'){pat.circles=Array.from({length:phase+2},(_,i)=>({x:clamp(p.x+Math.cos(i*2.4)*i*80,55,W-55),y:clamp(p.y+Math.sin(i*2.4)*i*80,55,H-55),r:75+phase*9}));}e.pattern=pat;s.bossPattern=info.name+' · '+info.hint;return pat;}
 function bossAI(s,e,dt){if(!e.pattern){e.patternClock-=dt;if(e.patternClock<=0){const order=patternOrders[s.dungeon]||patternOrders.meadow;const unlocked=e.phase===1?3:e.phase===2?6:8;const id=order[e.patternIndex%unlocked];e.patternIndex++;beginPattern(s,e,id);}return;}const a=e.pattern;a.age+=dt;if(a.age<a.windup)return;const elapsed=a.age-a.windup,damage=a.damage,phase=a.phase,p=s.p;
 if(a.id==='fan'&&elapsed>=a.shotAt&&a.shotAt<.55){for(let i=-3-phase;i<=3+phase;i++)bossBullet(s,e.x,e.y,a.aim+i*.16+a.shotAt*.4,235+phase*22,damage,'#ff9a78');a.shotAt+=.22;}
 if(a.id==='spiral'&&elapsed>=a.shotAt&&a.shotAt<2.6){for(let i=0;i<4+phase;i++)bossBullet(s,e.x,e.y,i*Math.PI*2/(4+phase)+a.shotAt*2.3,205+phase*17,damage,'#d8a5ff');a.shotAt+=.17;}
 if(a.id==='gate'&&elapsed>=a.shotAt&&a.shotAt<2.4){const length=a.vertical?H:W,gap=clamp(a.gap+Math.sin(a.shotAt*2)*65,95,length-95);for(let j=22;j<length;j+=35){if(Math.abs(j-gap)<95)continue;const side=Math.floor(a.shotAt/.65)%2;bossBullet(s,a.vertical?(side?W-5:5):j,a.vertical?j:(side?H-5:5),a.vertical?(side?Math.PI:0):(side?-Math.PI/2:Math.PI/2),250+phase*18,damage,'#ffc778');}a.shotAt+=.65;}
 if(!a.fired&&['meteor','cross','still','flow','ring'].includes(a.id)){a.fired=true;s.shake=Math.max(s.shake,8);if(a.id==='meteor'){for(const z of a.circles){ring(s,z.x,z.y,z.r,'#ff735f');if(dist(p,z)<z.r+10)playerHit(s,damage);}}if(a.id==='cross'){if(Math.abs(p.x-a.x)<36||Math.abs(p.y-a.y)<36)playerHit(s,damage);s.bossHazards.push({kind:'cross',x:a.x,y:a.y,t:.4,max:.4});}if(a.id==='ring'){if(dist(p,a)>150)playerHit(s,damage);ring(s,a.x,a.y,150,'#ffe2a1');s.bossHazards.push({kind:'ring',x:a.x,y:a.y,t:.4,max:.4});}if(a.id==='still'&&s.moving||a.id==='flow'&&!s.moving)playerHit(s,damage);if(a.id==='still'||a.id==='flow')ring(s,p.x,p.y,95,a.id==='still'?'#79d8ff':'#ffa05d');}
 if(elapsed>=a.duration){e.pattern=null;e.patternClock=Math.max(.65,1.8-phase*.22-(a.major?.25:0));s.bossPattern='';}}
 function step(s,dt,input={}){
  if(s.mode!=='playing')return;
  dt=clamp(dt,0,.05);s.shake=Math.max(0,s.shake-dt*30);for(let i=s.particles.length-1;i>=0;i--){const v=s.particles[i];v.x+=v.vx*dt;v.y+=v.vy*dt;v.vx*=.97;v.vy*=.97;v.t-=dt;if(v.t<=0){s.particles[i]=s.particles[s.particles.length-1];s.particles.pop();if(s.particlePool.length<700)s.particlePool.push(v);}}for(const em of s.emitters){em.t-=dt;em.delay-=dt;if(em.delay<=0&&em.left>0){const n=Math.min(8,em.left);particles(s,em.x,em.y,em.color,n,'spark');em.left-=n;em.delay=.055;}}s.emitters=s.emitters.filter(em=>em.t>0&&em.left>0);for(const tr of s.trails)tr.t-=dt;s.trails=s.trails.filter(tr=>tr.t>0);for(const key of ['comboPulse','levelPulse','bossPulse'])s[key]=Math.max(0,s[key]-dt);for(const n of s.numbers){n.t-=dt;n.y-=36*dt}s.numbers=s.numbers.filter(n=>n.t>0);const p=s.p,d=dungeon(s.dungeon);if(input.strike)p.buffer=.18;if(input.heavy&&p.heavy<=0){p.charge=.24;p.heavy=2.3;}if(input.burst&&p.burst<=0){const charged=s.resonanceReady;p.burst=charged?5:7;const r=charged?410:280;const combo=charged?resonances(s):[];ring(s,p.x,p.y,r,charged?'#ffe3a1':'#d8a8ff');particles(s,p.x,p.y,charged?'#ffe3a1':'#d8a8ff',64);for(const e of s.enemies)if(dist(p,e)<r+e.r){hurt(s,e,charged?180:105,'heavy');if(e.hp>0&&combo.includes('eclipse')){e.slow=4;e.shock=4;}if(e.hp>0&&combo.includes('forge')){e.poison=4;e.poisonDps=30;}}if(charged){s.resonance=0;s.resonanceReady=false;s.lastResonance=combo;if(combo.includes('blood'))p.hp=Math.min(p.max,p.hp+p.max*.3);}s.shake=charged?15:10;s.freeze=.06;}if(s.freeze>0){s.freeze-=dt;return;}s.time+=dt;s.streakTime=Math.max(0,s.streakTime-dt);if(!s.streakTime)s.streak=0;for(const id of ['strike','heavy','burst','comboTime','buffer'])p[id]=Math.max(0,p[id]-dt);if(rank(s,'renew'))p.hp=Math.min(p.max,p.hp+rank(s,'renew')*1.4*dt);
  p.dash=Math.max(0,p.dash-dt);p.inv=Math.max(0,p.inv-dt);
  const beforeX=p.x,beforeY=p.y;let dx=input.x||0,dy=input.y||0,mag=Math.hypot(dx,dy);
  if(mag>0){dx/=mag;dy/=mag;p.dx=dx;p.dy=dy;const speed=(195+rank(s,'haste')*15)*(1+s.meta.gear.speed+Math.min(1,(s.mastery.ascendTempo||0)*.01));p.x+=dx*speed*dt;p.y+=dy*speed*dt;}
  if(input.dash&&p.dash<=0){const ox=p.x,oy=p.y;p.x+=p.dx*115;p.y+=p.dy*115;s.trails.push({x:ox,y:oy,tx:p.x,ty:p.y,t:.35,max:.35,color:'#9defff'});p.dash=1.4;p.inv=.40;p.charge=0;p.strike=0;particles(s,p.x,p.y,'#8edfff',22);ring(s,p.x,p.y,35,'#8edfff');if(s.meta.gear.dashBurst){ring(s,p.x,p.y,100,'#f4d49e');for(const e of s.enemies)if(dist(e,p)<100+e.r)hurt(s,e,35,'gearProc')}}
  p.x=clamp(p.x,15,W-15);p.y=clamp(p.y,15,H-15);s.moving=Math.hypot(p.x-beforeX,p.y-beforeY)>.05;for(const h of s.bossHazards)h.t-=dt;s.bossHazards=s.bossHazards.filter(h=>h.t>0);
  const slash=(heavy=false)=>{const nearest=s.enemies.filter(e=>e.hp>0).sort((a,b)=>dist(a,p)-dist(b,p))[0],a=nearest?Math.atan2(nearest.y-p.y,nearest.x-p.x):Math.atan2(p.dy,p.dx),r=heavy?200:135;const t=.25;s.fx.push({kind:'slash',x:p.x,y:p.y,r,angle:a,t,max:t,color:heavy?'#ffbd86':'#9bdaff'});particles(s,p.x+Math.cos(a)*55,p.y+Math.sin(a)*55,heavy?'#ffbd86':'#9bdaff',heavy?30:12);for(const e of s.enemies){const delta=Math.atan2(Math.sin(Math.atan2(e.y-p.y,e.x-p.x)-a),Math.cos(Math.atan2(e.y-p.y,e.x-p.x)-a));if(dist(e,p)<r+e.r&&Math.abs(delta)<(heavy?1.7:1.25))hurt(s,e,heavy?74:24+p.combo*10,heavy?'heavy':'slash')}if(heavy){s.shake=Math.max(s.shake,6);ring(s,p.x,p.y,100,'#ffbd86')}};if(p.charge>0){p.charge-=dt;if(p.charge<=0)slash(true);}if(p.buffer>0&&p.strike<=0&&p.charge<=0){p.combo=p.comboTime>0?p.combo%3+1:1;p.comboTime=.75;p.strike=.24;p.buffer=0;slash();}
  if(s.spawned<quota(s.wave,s.dungeon)){s.spawnTimer-=dt;if(s.spawnTimer<=0){spawnHorde(s);s.spawnTimer=isBoss(s)?1:Math.max(.45,1.05*d.spawn);}}
  const grid=spatial(s.enemies);
  for(const e of s.enemies){if(e.hp<=0)continue;if(e.poison>0){hurt(s,e,e.poisonDps*dt,'dot');e.poison-=dt;if(e.hp<=0)continue;}e.hit=Math.max(0,e.hit-dt);e.stagger=Math.max(0,e.stagger-dt);e.shock=Math.max(0,(e.shock||0)-dt);if(e.kind==='boss'){const phase=e.hp/e.max<=.33?3:e.hp/e.max<=.66?2:1;if(phase>e.phase){e.phase=phase;e.shot=.5;ring(s,e.x,e.y,95,'#ff9a87');particles(s,e.x,e.y,'#ff9a87',36)}}e.slow=Math.max(0,e.slow-dt);e.atk=Math.max(0,e.atk-dt);const d=dist(e,p)||1;const speed=e.speed*(e.slow>0?.45:1)*(e.stagger>0?0:1)*(e.kind==='boss'?1+(e.phase-1)*.15:1);
    if(d>(e.kind==='caster'?160:e.r+12)){e.x+=(p.x-e.x)/d*speed*dt;e.y+=(p.y-e.y)/d*speed*dt;}
    if(e.kind!=='caster'&&d<=e.r+14&&e.atk<=0&&e.stagger<=0){playerHit(s,(e.kind==='boss'?23:4+s.wave*.75)*dungeon(s.dungeon).damage);e.atk=.85;}
    if(e.kind!=='boss'&&e.stagger<=0){let ax=0,ay=0,n=0;for(const o of grid.near(e.x,e.y,32)){if(o===e||o.hp<=0)continue;const dx=e.x-o.x,dy=e.y-o.y,dd=dx*dx+dy*dy,space=e.r+o.r+3;if(dd>0.01&&dd<space*space){const r=Math.sqrt(dd),force=(space-r)/space;ax+=dx/r*force;ay+=dy/r*force;if(++n>=8)break}}e.x=clamp(e.x+clamp(ax,-2,2)*54*dt,8,W-8);e.y=clamp(e.y+clamp(ay,-2,2)*54*dt,8,H-8);}
    if(e.kind==='boss'){bossAI(s,e,dt);}else if(e.kind==='caster'){e.shot-=dt;if(e.tele>0){e.tele-=dt;if(e.tele<=0){const cfg=dungeon(s.dungeon),spread=e.kind==='boss'?cfg.spread+e.phase-1:0;for(let i=-spread;i<=spread;i++){const angle=e.aim+i*.19;s.shots.push({x:e.x,y:e.y,vx:Math.cos(angle)*(185+e.phase*12),vy:Math.sin(angle)*(185+e.phase*12),life:5,hostile:true,damage:(e.kind==='boss'?12+s.wave:7+s.wave*.6)*cfg.damage});}e.shot=e.kind==='caster'?3.1:(isMajor(s)?1.8:2.4)*cfg.interval/(1+(e.phase-1)*.2);}}else if(e.shot<=0){e.aim=Math.atan2(p.y-e.y,p.x-e.x);e.tele=e.kind==='boss'?.65:.42;}}
  }
  let sorted=null;const living=()=>{if(!sorted)sorted=s.enemies.filter(e=>e.hp>0).sort((a,b)=>(a.x-p.x)**2+(a.y-p.y)**2-((b.x-p.x)**2+(b.y-p.y)**2));return sorted.filter(e=>e.hp>0)};
  const attack=(id,period,fn)=>{const n=rank(s,id);if(!n)return;s.cool[id]=(s.cool[id]||0)-dt*(1+rank(s,'haste')*.10+rank(s,'coolant')*.12+s.meta.gear.cd+(s.mastery.ascendTempo||0)*.05);if(s.cool[id]<=0){const es=living();if(es.length){s.cool[id]=period;fn(n,es);}}};
  attack('bolt',s.evolved.bolt?.16:.34,(n,es)=>{for(const e of es.slice(0,(s.evolved.bolt?12:n>=4?5:n>=2?3:2)+rank(s,'arsenal')+s.meta.gear.extra)){const a=Math.atan2(e.y-p.y,e.x-p.x);s.shots.push({x:p.x,y:p.y,vx:Math.cos(a)*570,vy:Math.sin(a)*570,life:1.8,hostile:false,damage:(12+n*7)*(s.evolved.bolt?1.6:1),skill:'bolt',pierce:(s.evolved.bolt?4:n>=3?1:0)+s.meta.gear.pierce,hitIds:new Set()});}});
  attack('flame',s.evolved.flame?.55:1.05,(n,es)=>{const r=(115+n*22)*(s.evolved.flame?1.55:1)*(1+rank(s,'scope')*.12+s.meta.gear.range);ring(s,p.x,p.y,r,'#ff9364');for(const e of es)if(dist(p,e)<r+e.r)hurt(s,e,(14+n*12)*(s.evolved.flame?1.5:1)*s.meta.gear.fire);});
  attack('frost',s.evolved.frost?1.1:2.8,(n,es)=>{const r=(145+n*24)*(s.evolved.frost?1.5:1)*(1+rank(s,'scope')*.12);ring(s,p.x,p.y,r,'#8eeaff');for(const e of es)if(dist(p,e)<r+e.r){e.slow=s.evolved.frost?3.5:1.8;hurt(s,e,(10+n*7)*(s.evolved.frost?2:1))}});
  attack('storm',s.evolved.storm?.6:1.45,(n,es)=>{for(const e of es.slice(0,s.evolved.storm?22:n+3)){hurt(s,e,14+n*11);s.fx.push({kind:'beam',x:p.x,y:p.y,tx:e.x,ty:e.y,t:.19,max:.19,color:'#e9d27c'});ring(s,e.x,e.y,30,'#e9d27c');}});
  attack('blade',s.evolved.blade?.12:.22,(n,es)=>{const r=(64+n*7)*(s.evolved.blade?1.6:1);for(const e of es)if(Math.abs(dist(p,e)-r)<e.r+20)hurt(s,e,(4+n*3)*(s.evolved.blade?2:1));});
  attack('nova',3.6,(n,es)=>{const r=185+n*20;ring(s,p.x,p.y,r,'#fff0bd');for(const e of es)if(dist(p,e)<r+e.r)hurt(s,e,32+n*18);});
  attack('venom',2.2,(n,es)=>{for(const e of es.slice(0,n+2)){e.poison=3;e.poisonDps=6+n*5;ring(s,e.x,e.y,20,'#a5f58b');}});
  attack('meteor',s.evolved.meteor?1.8:3.6,(n,es)=>{const targets=s.evolved.meteor?es.filter((_,i)=>i%Math.max(1,Math.floor(es.length/4))===0).slice(0,4):[es.reduce((a,b)=>a.hp>b.hp?a:b)];for(const target of targets){const r=100+n*14;ring(s,target.x,target.y,r,'#ffab81');for(const e of es)if(dist(target,e)<r+e.r)hurt(s,e,50+n*20);}});
  function status(e,k,n){if(e.hp<=0)return;switch(k.status){case'burn':case'bleed':e.poison=Math.max(e.poison,2.5);e.poisonDps=Math.max(e.poisonDps,5+n*4);break;case'freeze':e.slow=2.2;e.stagger=.35;break;case'slow':e.slow=2.2;break;case'shock':e.shock=3;break;case'pull':{const a=Math.atan2(p.y-e.y,p.x-e.x);e.x=clamp(e.x+Math.cos(a)*35,15,W-15);e.y=clamp(e.y+Math.sin(a)*35,15,H-15);break;}case'leech':p.hp=Math.min(p.max,p.hp+1+n*.8);break;case'knock':e.stagger=.2;break;}}
  for(const k of extraSkills){if(k.kind==='passive'||k.kind==='trigger')continue;attack(k.id,k.id==='spark'&&s.evolved.spark?k.period*.4:k.period,(n,es)=>{const damage=k.damage+n*7,target=es.reduce((a,b)=>a.hp>b.hp?a:b),range=(k.range+n*8)*(1+rank(s,'scope')*.12+s.meta.gear.range);
    if(k.kind==='projectile'){const angle=Math.atan2(es[0].y-p.y,es[0].x-p.x);for(let j=0;j<(k.status==='pierce'||k.status==='shock'?2:1)+(n===5?1:0)+Math.min(3,rank(s,'arsenal'))+s.meta.gear.extra+(k.id==='spark'&&s.evolved.spark?3:0);j++){const a=angle+(j-.5)*.14;s.shots.push({x:p.x,y:p.y,vx:Math.cos(a)*500,vy:Math.sin(a)*500,life:2,hostile:false,damage:damage*(k.status==='shock'?s.meta.gear.shock:1),skill:k.id,pierce:(k.status==='pierce'?2:0)+s.meta.gear.pierce,hitIds:new Set()});}particles(s,p.x,p.y,k.color,8);return;}
    let hits=[];if(k.kind==='chain'){hits=es.slice(0,(k.id==='tempest'?6:3)+Math.floor(n/2));let from=p;for(const e of hits){s.fx.push({kind:'beam',x:from.x,y:from.y,tx:e.x,ty:e.y,t:.2,max:.2,color:k.color});from=e;}}
    else if(k.kind==='slash'){const a=Math.atan2(es[0].y-p.y,es[0].x-p.x);s.fx.push({kind:'slash',x:p.x,y:p.y,r:range,angle:a,t:.3,max:.3,color:k.color});hits=es.filter(e=>dist(e,p)<range+e.r&&Math.abs(Math.atan2(Math.sin(Math.atan2(e.y-p.y,e.x-p.x)-a),Math.cos(Math.atan2(e.y-p.y,e.x-p.x)-a)))<1.4);}
    else{const origin=k.kind==='target'?target:p;hits=es.filter(e=>dist(e,origin)<range+e.r);ring(s,origin.x,origin.y,range,k.color);particles(s,origin.x,origin.y,k.color,20+n*3);}
    for(const e of hits){hurt(s,e,damage,k.status==='knock'?'slash':'normal');status(e,k,n);}
  });}
  const launch=(x,y,a,damage,skill,opts={})=>s.shots.push({x,y,vx:Math.cos(a)*(opts.speed||430),vy:Math.sin(a)*(opts.speed||430),life:opts.life||2,age:0,hostile:false,damage,skill,pierce:opts.pierce??0,hitIds:new Set(),returning:opts.returning,bounce:opts.bounce||0});
  attack('boomer',s.evolved.boomer?.8:1.7,(n,es)=>{const a=Math.atan2(es[0].y-p.y,es[0].x-p.x),count=(s.evolved.boomer?5:1+Math.floor(n/2));for(let j=0;j<count;j++)launch(p.x,p.y,a+(j-(count-1)/2)*.32,20+n*8,'boomer',{life:2.3,pierce:99,returning:true,speed:360});});
  attack('drone',s.evolved.drone?.23:.65,(n,es)=>{const count=s.evolved.drone?5:1+Math.floor(n/2);for(let j=0;j<count;j++){const a=s.time*2+j*6.283/count,x=p.x+Math.cos(a)*62,y=p.y+Math.sin(a)*62,target=es[j%es.length];launch(x,y,Math.atan2(target.y-y,target.x-x),12+n*5,'drone',{speed:610,life:1.6,pierce:1});}});
  attack('mine',s.evolved.mine?.55:1.4,(n)=>{const count=s.evolved.mine?3:1;for(let j=0;j<count&&s.hazards.length<60;j++)s.hazards.push({kind:'mine',x:p.x+Math.cos(j*2.1+s.time)*28,y:p.y+Math.sin(j*2.1+s.time)*28,r:(62+n*12)*(1+rank(s,'scope')*.12),life:8,damage:35+n*14,color:'#ffac73'});});
  attack('orb',s.evolved.orb?.65:1.6,(n,es)=>{const count=s.evolved.orb?6:1+Math.floor(n/2),a=Math.atan2(es[0].y-p.y,es[0].x-p.x);for(let j=0;j<count;j++)launch(p.x,p.y,a+j*6.283/count,15+n*7,'orb',{life:5,pierce:99,bounce:s.evolved.orb?10:4,speed:300});});
  attack('well',s.evolved.well?1.5:3.4,(n,es)=>{const e=es[Math.min(es.length-1,2)];if(s.hazards.length<60)s.hazards.push({kind:'well',x:e.x,y:e.y,r:(75+n*14)*(s.evolved.well?1.6:1)*(1+rank(s,'scope')*.12),life:s.evolved.well?5:3,tick:0,damage:7+n*4,color:'#b69bff'});});
  for(const h of s.hazards){h.life-=dt;if(h.kind==='mine'){if(s.enemies.some(e=>e.hp>0&&dist(e,h)<h.r*.55)){ring(s,h.x,h.y,h.r,h.color);for(const e of s.enemies)if(dist(e,h)<h.r+e.r)hurt(s,e,h.damage);h.life=0;}}else{h.tick-=dt;for(const e of s.enemies)if(e.hp>0&&dist(e,h)<h.r){const a=Math.atan2(h.y-e.y,h.x-e.x);e.x+=Math.cos(a)*85*dt;e.y+=Math.sin(a)*85*dt;if(h.tick<=0)hurt(s,e,h.damage,'dot');}if(h.tick<=0)h.tick=.35;}}s.hazards=s.hazards.filter(h=>h.life>0);
  const projectileGrid=spatial(s.enemies);
  for(const b of s.shots){if(b.life<=0)continue;b.age=(b.age||0)+dt;if(b.returning&&b.age>.65){const a=Math.atan2(p.y-b.y,p.x-b.x);b.vx=Math.cos(a)*390;b.vy=Math.sin(a)*390;if(dist(b,p)<18){b.life=0;continue;}}b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(b.bounce>0&&(b.x<10||b.x>W-10||b.y<10||b.y>H-10)){if(b.x<10||b.x>W-10)b.vx*=-1;if(b.y<10||b.y>H-10)b.vy*=-1;b.x=clamp(b.x,10,W-10);b.y=clamp(b.y,10,H-10);b.bounce--;b.hitIds.clear();}if(b.hostile){if(dist(b,p)<19){playerHit(s,b.damage);b.life=0}}else for(const e of projectileGrid.near(b.x,b.y,40)){if(e.hp>0&&dist(b,e)<e.r+5&&!b.hitIds?.has(e)){hurt(s,e,b.damage);if(b.skill){const k=extraSkills.find(x=>x.id===b.skill);if(k)status(e,k,rank(s,k.id));}if(b.pierce>0){b.hitIds.add(e);b.pierce--;}else{b.life=0;break;}}}}
  s.enemies=s.enemies.filter(e=>e.hp>0);for(const g of s.gems){g.age+=dt;const distance=dist(g,p);if(distance<20){s.xp+=g.value*(1+rank(s,'scholar')*.1+s.meta.gear.xp);g.value=0;}else if(distance<230+rank(s,'magnet')*40||!s.enemies.length&&s.spawned===quota(s.wave,s.dungeon)||g.age>7){const v=Math.min(distance,(260+g.age*25)*dt);g.x+=(p.x-g.x)/distance*v;g.y+=(p.y-g.y)/distance*v;}}s.gems=s.gems.filter(g=>g.value>0);s.shots=s.shots.filter(b=>b.life>0&&b.x>-20&&b.x<W+20&&b.y>-20&&b.y<H+20);for(const f of s.fx)f.t-=dt;s.fx=s.fx.filter(f=>f.t>0).slice(-180);
  if(s.mode!=='playing')return;
  gain(s);if(s.mode!=='playing')return;
  if(s.spawned===quota(s.wave,s.dungeon)&&!s.enemies.length&&!s.gems.length){s.inter+=dt;if(s.inter>=1.1){s.completed=s.wave;if(isBoss(s)){for(const k of currencies)s.loot[k.id]+=d.farm===k.id?(isMajor(s)?70:35):3;}s.wave++;if(isBoss(s))s.bossPulse=2;s.spawned=0;s.spawnTimer=.4;s.inter=0;s.shots=[];s.bossHazards=[];s.bossPattern='';p.hp=Math.min(p.max,p.hp+Math.max(15,p.max*.08));s.route='normal';if(!d.farm&&s.wave%3===0&&!isBoss(s)){s.routeChoices=['normal','elite','rest'];s.mode='route';}}}
 }
 function chooseRoute(s,id){if(s.mode!=='route'||!s.routeChoices.includes(id))return false;s.route=id==='elite'?'elite':'normal';if(id==='rest')s.p.hp=Math.min(s.p.max,s.p.hp+35);s.routeChoices=[];s.mode='playing';return true;}
 return {chooseRoute,masteries,bossPatterns,beginPattern,isMajor,comboTier,comboBonus,evolutions,checkEvolution,resonances,supplies,weapons,loadout,passive,offer,reroll,slots,gearTypes,equipItem,enhanceItem,mergeItem,gearCost,gearStats,MAX_ENEMIES,W,H,skills,branches,dungeons,dungeon,isBoss,eligible,fresh,step,choose,need,quota,rank,gain,hurt,currencies,upgrades,rarities,normalizeProfile,upgradeCost,buy,settle};
};
