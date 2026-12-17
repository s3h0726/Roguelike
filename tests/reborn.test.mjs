import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(script);
const start=script.indexOf('function makeEngine(random=');
assert.ok(start>=0);
const makeEngine=vm.runInNewContext('('+script.slice(start,script.lastIndexOf(');'))+')');
const E=makeEngine(()=>.23);
test('fresh run resets every skill except starter',()=>{const s=E.fresh();assert.equal(s.level,1);assert.equal(s.wave,1);assert.equal(Object.keys(s.build).join(),'bolt');assert.equal(s.build.bolt,1)});
test('level-up offers distinct choices and rejects invalid abilities',()=>{const s=E.fresh();s.xp=E.need(s);E.gain(s);assert.equal(s.mode,'choice');assert.equal(new Set(s.choices).size,s.choices.length);assert.ok(s.choices.length>=2);assert.equal(E.choose(s,'invalid'),false);assert.ok(E.choose(s,s.choices[0]));assert.equal(s.mode,'playing')});
test('dash moves player and enters cooldown',()=>{const s=E.fresh();const x=s.p.x;E.step(s,.05,{x:1,dash:true});assert.ok(s.p.x>x+100);assert.ok(s.p.dash>0)});
test('fifth wave spawns boss and advances on victory',()=>{const s=E.fresh();s.wave=5;E.step(s,.05);assert.equal(s.enemies[0].kind,'boss');E.hurt(s,s.enemies[0],9999);for(let i=0;i<120;i++){if(s.mode==='choice')E.choose(s,s.choices[0]);E.step(s,.05)}assert.equal(s.wave,6)});
test('final wave leads to victory',()=>{const s=E.fresh();s.wave=10;s.spawned=E.quota(10);for(let i=0;i<90;i++)E.step(s,.05);assert.equal(s.mode,'won')});
test('maxed skill cannot be offered',()=>{const s=E.fresh();s.build.bolt=5;s.xp=E.need(s);E.gain(s);assert.ok(!s.choices.includes('bolt'))});

test('all eight dungeons have distinct configuration and boss progression',()=>{assert.equal(E.dungeons.length,8);assert.equal(new Set(E.dungeons.map(d=>d.id)).size,8);for(const d of E.dungeons){let s=E.fresh(d.id);assert.equal(s.dungeon,d.id);E.step(s,.05);assert.equal(s.enemies.length,1);s=E.fresh(d.id);s.wave=Math.floor(d.waves/2);E.step(s,.05);assert.equal(s.enemies[0].kind,'boss');E.hurt(s,s.enemies[0],1e6);for(let i=0;i<120;i++){if(s.mode==='choice')E.choose(s,s.choices[0]);E.step(s,.05)}assert.equal(s.wave,Math.floor(d.waves/2)+1);s=E.fresh(d.id);s.wave=d.waves;s.spawned=E.quota(s.wave,d.id);for(let i=0;i<90;i++)E.step(s,.05);assert.equal(s.mode,'won')}});
test('skill tree has forty-two abilities and requires parent rank two',()=>{assert.equal(E.skills.length,42);assert.equal(E.branches.length,6);const s=E.fresh();s.xp=E.need(s);E.gain(s);assert.ok(!s.choices.includes('blade'));assert.equal(E.choose(s,'blade'),false);assert.equal(E.choose(s,'bolt'),true);s.xp=E.need(s);E.gain(s);assert.ok(s.choices.includes('blade'));assert.ok(E.choose(s,'blade'));assert.equal(s.build.blade,1)});
test('new skills have effects and fresh runs discard the build',()=>{const s=E.fresh('abyss');s.build={bolt:1,flame:2,frost:2,venom:2,meteor:2,renew:2};s.p.hp=40;E.step(s,.05);assert.ok(s.p.hp>40);assert.ok(s.enemies.length===0||s.enemies[0].poison>0);assert.equal(Object.keys(E.fresh('crypt').build).join(),'bolt')});

test('special dungeons reward their target currency and settle only once',()=>{for(const id of ['gold','ore','soul']){const p=E.normalizeProfile(),s=E.fresh(id,p,42);E.step(s,.05);E.hurt(s,s.enemies[0],99999);assert.ok(s.loot[id]>=8);s.mode='lost';assert.ok(E.settle(s,p));assert.ok(p.wallet[id]>=8);assert.equal(E.settle(s,p),false)}});
test('profile upgrade purchase is charged and affects next run',()=>{const p=E.normalizeProfile({wallet:{gold:100,ore:30,soul:20}});assert.ok(E.buy(p,'power'));assert.ok(E.buy(p,'armor'));assert.ok(E.buy(p,'spirit'));assert.ok(p.wallet.gold<100);const s=E.fresh('meadow',p);assert.ok(s.meta.power>1&&s.p.max>100&&s.meta.crit>.08)});
test('seeded run is reproducible',()=>{const a=E.fresh('gold',E.normalizeProfile(),123),b=E.fresh('gold',E.normalizeProfile(),123);for(let i=0;i<120;i++){E.step(a,.016,{strike:true});E.step(b,.016,{strike:true})}assert.equal(JSON.stringify(a),JSON.stringify(b))});
test('elite route selection changes room risk',()=>{const s=E.fresh();s.wave=2;s.spawned=E.quota(2);for(let i=0;i<90;i++)E.step(s,.05);assert.equal(s.mode,'route');assert.equal(E.chooseRoute(s,'bad'),false);assert.ok(E.chooseRoute(s,'elite'));assert.equal(s.route,'elite')});
test('direct strike hits nearby enemy and boss changes phase',()=>{let s=E.fresh();E.step(s,.05);s.enemies[0].x=s.p.x+50;s.enemies[0].y=s.p.y;E.step(s,.05,{strike:true});assert.ok(s.kills>0||s.enemies[0].hp<s.enemies[0].max);s=E.fresh();s.wave=5;E.step(s,.05);s.enemies[0].hp=s.enemies[0].max*.2;E.step(s,.05);assert.equal(s.enemies[0].phase,3)});
test('maxed abilities stress run stays finite and respects particle budgets',()=>{const s=E.fresh('gold',E.normalizeProfile(),19);s.build=Object.fromEntries(E.skills.map(k=>[k.id,5]));for(let i=0;i<3600&&s.mode==='playing';i++){E.step(s,1/60,{x:Math.sin(i/90),y:Math.cos(i/90),strike:true,heavy:i%150===0,burst:i%500===0,dash:i%90===0});assert.ok(Number.isFinite(s.p.hp)&&s.particles.length<=480&&s.numbers.length<=100)}});
