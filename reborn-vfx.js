/* Original dark-fantasy Canvas2D renderer: layered emissive trails, shards and shockwaves. */
globalThis.ChaosVFX=(()=>{
const TAU=Math.PI*2;
const circle=(c,x,y,r,fill)=>{c.beginPath();c.arc(x,y,Math.max(.1,r),0,TAU);c.fillStyle=fill;c.fill()};
const line=(c,x,y,a,b,w,color)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()};
function poly(c,x,y,r,n,angle,fill){c.beginPath();for(let i=0;i<n;i++){const a=angle+i*TAU/n,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;i?c.lineTo(px,py):c.moveTo(px,py)}c.closePath();c.fillStyle=fill;c.fill();}
function ring(c,x,y,r,w,color){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(x,y,Math.max(.1,r),0,TAU);c.stroke()}
function glow(c,x,y,r,color,alpha){c.globalAlpha=alpha;const g=c.createRadialGradient(x,y,0,x,y,Math.max(1,r));g.addColorStop(0,color);g.addColorStop(.25,color+'99');g.addColorStop(1,color+'00');circle(c,x,y,r,g);c.globalAlpha=1}
function draw(c,E,s,selected,o){
 const d=E.dungeon(s?.dungeon||selected),W=E.W,H=E.H,t=s?.time||0,q={low:0,medium:1,high:2,ultra:3}[o.quality]??2;
 c.save();c.fillStyle=d.bg;c.fillRect(0,0,W,H);
 const bg=c.createRadialGradient(W/2,H/2,20,W/2,H/2,W*.68);bg.addColorStop(0,d.grid);bg.addColorStop(1,'#080910');c.fillStyle=bg;c.fillRect(0,0,W,H);
 if(s?.arenaShift){c.globalAlpha=.17;c.fillStyle=s.arenaShift.color;c.fillRect(0,0,W,H);c.globalAlpha=1;const pulse=.7+.3*Math.sin(t*6);ring(c,W/2,H/2,Math.min(W,H)*(.25+.04*pulse),5,s.arenaShift.color);c.globalAlpha=.72;c.font='900 28px system-ui';c.textAlign='center';c.fillStyle=s.arenaShift.color;c.fillText(s.arenaShift.name||'영역 변화',W/2,54);c.globalAlpha=1;}c.strokeStyle=d.grid;c.lineWidth=1;c.beginPath();for(let x=-((s?.world.x||0)%54+54)%54;x<W;x+=54){c.moveTo(x,0);c.lineTo(x,H)}for(let y=-((s?.world.y||0)%54+54)%54;y<H;y+=54){c.moveTo(0,y);c.lineTo(W,y)}c.stroke();
 for(let i=0;i<[24,48,80,120][q];i++){const x=((i*137+33+t*(8+i%7)-(s?.world.x||0)*.5)%W+W)%W,y=((i*97+25+t*(5+i%4)-(s?.world.y||0)*.5)%H+H)%H;c.globalAlpha=.14+.1*Math.sin(t*2+i);poly(c,x,y,2+i%4,4,i+t*.2,d.accent);}c.globalAlpha=.13;ring(c,W/2,H/2,Math.min(W,H)*.36,2,d.accent);for(let i=0;i<12;i++){const a=i*TAU/12+t*.025;poly(c,W/2+Math.cos(a)*H*.36,H/2+Math.sin(a)*H*.36,15,4,a,d.accent);}c.globalAlpha=1;
 if(!s){c.restore();return}
 if(o.shake&&s.shake>0)c.translate(Math.sin(t*163)*s.shake,Math.cos(t*149)*s.shake);
 const p=s.p;
 // loot remains clear even underneath explosions
 for(const g of s.gems){const r=4+Math.sin(t*5+g.x)*.8;if(q>=2){c.globalCompositeOperation='lighter';glow(c,g.x,g.y,11,'#55e8ae',.38);c.globalCompositeOperation='source-over'}poly(c,g.x,g.y,r,4,0,'#9affdc');poly(c,g.x,g.y,r*.48,4,0,'#effff9')}
 for(const e of s.enemies){
  const color=e.hit>0?'#fff3e5':e.kind==='boss'?d.accent:e.kind==='brute'?'#ae79c8':e.kind==='swift'?'#eab267':e.kind==='caster'?'#7f9ff7':({warden:'#68b8e5',mirror:'#c4dbf9',charger:'#ff956b',mender:'#78df9b',adaptive:'#b89aee',artillery:'#ff8c65',orbit:'#65d6c3',leaper:'#e9a85d',splitter:'#d88dff',vampire:'#c94f78',frost:'#8be8ff',bomber:'#ff704d',summoner:'#ad92ff',sniper:'#fff0a0',guardian:'#82cfff',shifter:'#c3a0ff',volatile:'#ffb45e'}[e.kind]||'#cf5c79');
  const r=e.r,a=Math.atan2(p.y-e.y,p.x-e.x);
  c.globalAlpha=.45;circle(c,e.x,e.y+r*.6,r*1.1,'#000000');c.globalAlpha=1;
  c.save();c.translate(e.x,e.y);c.rotate(a);if(e.kind==='boss'){poly(c,0,0,r*1.22,8,t*.3,'#34213e');ring(c,0,0,r*1.22,2,d.accent);for(let i=0;i<6;i++)poly(c,Math.cos(i*TAU/6)*r,Math.sin(i*TAU/6)*r,9,3,i*TAU/6,color);const ornaments={meadow:5,crypt:8,frost:4,abyss:9,gold:6,ore:4,soul:7,sanctum:2};const style=ornaments[e.bossDomain]||5;for(let i=0;i<style;i++){const a=i*TAU/style-t*.12;poly(c,Math.cos(a)*r*1.55,Math.sin(a)*r*1.55,r*.22,3,a,color);}}
  poly(c,0,0,r,e.kind==='brute'||e.kind==='guardian'?6:e.kind==='swift'||e.kind==='sniper'?3:e.kind==='splitter'?4:e.kind==='shifter'?8:5,0,color);poly(c,-r*.15,0,r*.59,5,0,'#272137');circle(c,r*.28,-r*.24,Math.max(1.4,r*.12),'#ffe9ba');circle(c,r*.28,r*.24,Math.max(1.4,r*.12),'#ffe9ba');c.restore();
  if(e.shield>0){ring(c,e.x,e.y,r+7,3,e.kind==='mirror'?'#e2edff':'#78cfff');c.strokeStyle='#85e7ff';c.lineWidth=4;c.beginPath();c.arc(e.x,e.y,r+11,-Math.PI/2,-Math.PI/2+TAU*e.shield/e.shieldMax);c.stroke();}if(e.kind==='adaptive'){ring(c,e.x,e.y,r+4,2,'#e1a4ff');if(e.resist>.2){c.fillStyle='#e1a4ff';c.font='bold 11px system-ui';c.textAlign='center';c.fillText('저항 '+Math.round(e.resist*100)+'%',e.x,e.y-r-10)}}if(e.kind==='mender'||e.kind==='summoner')poly(c,e.x,e.y-r-8,5,4,0,e.kind==='mender'?'#9affb4':'#d5b7ff');if(e.kind==='guardian')ring(c,e.x,e.y,r+13,2,'#8cdcff');if(e.kind==='frost')ring(c,e.x,e.y,r+8,2,'#8be8ff');if(e.kind==='artillery'||e.kind==='sniper')ring(c,e.x,e.y,r+5,1.5,e.kind==='artillery'?'#ff986f':'#fff0a0');if(e.kind==='bomber'&&e.patternState===1)ring(c,e.x,e.y,118,3,'#ff704d');if(e.chargeState===1){c.setLineDash([7,5]);line(c,e.x,e.y,e.x+Math.cos(e.chargeAngle)*220,e.y+Math.sin(e.chargeAngle)*220,3,'#ffae75');c.setLineDash([]);}if(e.kind==='boss'||e.hp<e.max){c.fillStyle='#120d19';c.fillRect(e.x-r,e.y-r-7,r*2,4);c.fillStyle='#f47592';c.fillRect(e.x-r,e.y-r-7,r*2*Math.max(0,e.hp/e.max),4)}
  if(e.slow>0)ring(c,e.x,e.y,r+3,1.5,'#a0eaff');if(e.shock>0)ring(c,e.x,e.y,r+4,1,'#e4d5ff');
 }
 for(const h of s.hazards||[]){c.globalAlpha=.75;ring(c,h.x,h.y,h.r,2,h.color);if(h.kind==='mine'){poly(c,h.x,h.y,12,6,t,h.color);ring(c,h.x,h.y,18,2,'#fff1cd')}else{glow(c,h.x,h.y,h.r,h.color,.2);for(let i=0;i<7;i++){const a=i*TAU/7+t*2;line(c,h.x+Math.cos(a)*h.r,h.y+Math.sin(a)*h.r,h.x+Math.cos(a+.6)*h.r*.4,h.y+Math.sin(a+.6)*h.r*.4,4,h.color)}}c.globalAlpha=1;}if(s.build.drone){const count=s.evolved.drone?5:1+Math.floor(s.build.drone/2);for(let j=0;j<count;j++){const a=t*2+j*TAU/count,x=p.x+Math.cos(a)*62,y=p.y+Math.sin(a)*62;poly(c,x,y,12,4,a,'#a7d5ff');poly(c,x,y,5,4,a,'#ffffff')}}if(s.resonanceReady){ring(c,p.x,p.y,32+Math.sin(t*7)*4,3,'#ffe3a1');glow(c,p.x,p.y,48,'#ffe3a1',.3)}
 c.globalCompositeOperation='lighter';
 for(const f of s.fx.slice(-(q===0?45:180))){
  const life=Math.max(0,f.t/f.max),age=1-life,col=f.color||'#ffffff';c.globalAlpha=life;
  if(f.kind==='evolution'){const r=f.r*(.45+.55*age),count=q>=2?18:9;glow(c,f.x,f.y,r,col,life*.35);c.globalAlpha=life;for(let j=0;j<3;j++)ring(c,f.x,f.y,r*(.65+j*.17),3+life*5,j===2?'#ffffff':col);for(let j=0;j<count;j++){const a=j*TAU/count+age*1.4,x=f.x+Math.cos(a)*r,y=f.y+Math.sin(a)*r;poly(c,x,y,9+14*life,f.skill==='frost'?4:3,a,col);if(['storm','spark','drone'].includes(f.skill))line(c,f.x,f.y,x,y,3,col);else if(['meteor','mine','flame'].includes(f.skill))line(c,x,y,x-Math.cos(a)*r*.4,y-Math.sin(a)*r*.4,6,col);else if(f.skill==='well')line(c,x,y,f.x+Math.cos(a+.8)*r*.3,f.y+Math.sin(a+.8)*r*.3,5,col);else ring(c,x,y,8+age*12,2,col);}if(f.skill==='meteor'){line(c,f.x-140,f.y-280,f.x,f.y,26*life,col+'88');line(c,f.x-140,f.y-280,f.x,f.y,9*life,'#fff1c2');}}
  else if(f.kind==='beam'){
   const dx=f.tx-f.x,dy=f.ty-f.y,ang=Math.atan2(dy,dx),len=Math.hypot(dx,dy),pts=[[f.x,f.y]];for(let i=1;i<9;i++){const v=Math.sin(i*15.7+f.x+t*35)*Math.min(20,len*.1);pts.push([f.x+dx*i/9-Math.sin(ang)*v,f.y+dy*i/9+Math.cos(ang)*v])}pts.push([f.tx,f.ty]);
   for(const [w,co] of [[12,col+'44'],[5,col],[1.8,'#ffffff']]){c.strokeStyle=co;c.lineWidth=w*life+.3;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
   if(q>=1)for(let i=2;i<8;i+=2)line(c,pts[i][0],pts[i][1],pts[i][0]+Math.cos(ang+1.1)*26,pts[i][1]+Math.sin(ang+1.1)*26,1.6,col);
  }else if(f.kind==='slash'){
   for(let j=0;j<4;j++){c.strokeStyle=j===3?'#ffffff':col;c.lineWidth=(j===3?2:15-j*3)*life+.5;c.beginPath();c.arc(f.x,f.y,f.r*(.72+.09*j),f.angle-1.45+age*.8-j*.08,f.angle+1.25+age*.8);c.stroke()}
  }else{
   const r=f.r*(.2+.8*Math.sin(age*Math.PI/2));if(q>=1&&f.kind!=='death')glow(c,f.x,f.y,r*.85,col,life*.24);
   c.globalAlpha=life*.85;ring(c,f.x,f.y,r,6*life+1,col);ring(c,f.x,f.y,r*.78,2,col+'99');ring(c,f.x,f.y,r*.97,1.8,'#ffffff');
   const rays=f.kind==='death'?5:q>=2?18:8;for(let i=0;i<rays;i++){const a=i*TAU/rays+f.x*.1+age*.5,rr=r*(.65+(i%3)*.14);line(c,f.x+Math.cos(a)*rr,f.y+Math.sin(a)*rr,f.x+Math.cos(a)*(rr+14*life),f.y+Math.sin(a)*(rr+14*life),2,col)}
   if(f.kind!=='death'&&q>=2){for(let i=0;i<8;i++){const a=i*TAU/8+t*.4;poly(c,f.x+Math.cos(a)*r*.6,f.y+Math.sin(a)*r*.6,7*life,4,a,col)}}
  }c.globalAlpha=1;
 }
 const budget=[120,260,420,700][q];for(const tr of s.trails||[]){c.globalAlpha=tr.t/tr.max;line(c,tr.x,tr.y,tr.tx,tr.ty,20*tr.t/tr.max,tr.color+'55');line(c,tr.x,tr.y,tr.tx,tr.ty,6,tr.color);for(let i=1;i<5;i++)poly(c,tr.x+(tr.tx-tr.x)*i/5,tr.y+(tr.ty-tr.y)*i/5,10,4,i,tr.color+'66');}for(const v of s.particles.slice(-budget)){c.globalAlpha=Math.max(0,v.t/v.max);if(v.kind==='smoke'){c.globalAlpha*=.22;circle(c,v.x,v.y,v.size*(2-v.t/v.max),v.color);}else if(v.kind==='shard'){poly(c,v.x,v.y,v.size*1.5,3,t*9+v.x,v.color);line(c,v.x,v.y,v.x-v.vx*.045,v.y-v.vy*.045,1.5,v.color);}else{line(c,v.x,v.y,v.x-v.vx*(q>=2?.10:.055),v.y-v.vy*(q>=2?.10:.055),v.size*1.3,v.color);if(q>=2)circle(c,v.x,v.y,v.size*.65,'#ffffff');}}c.globalAlpha=1;
 for(const b of s.shots){const col=b.hostile?(b.color||'#ff6b75'):E.skills.find(k=>k.id===b.skill)?.color||'#90d9ff',a=Math.atan2(b.vy,b.vx),r=b.hostile?5:4;line(c,b.x,b.y,b.x-b.vx*.08,b.y-b.vy*.08,r*2.4,col+'66');line(c,b.x,b.y,b.x-b.vx*.055,b.y-b.vy*.055,r,col);poly(c,b.x,b.y,r*2,4,a,'#fff5da');if(q>=2)ring(c,b.x,b.y,r*1.4,1,col);}
 c.globalCompositeOperation='source-over';
 // Persistent weapon silhouettes show evolving attacks.
 if(s.build.flame){const evolved=s.evolved.flame,r=(115+s.build.flame*22)*(evolved?1.85:1);c.globalAlpha=.28;ring(c,p.x,p.y,r,2,evolved?'#ffd06d':'#ff9661');c.globalAlpha=1;for(let i=0;i<(evolved?16:8);i++){const a=i*TAU/(evolved?16:8)+t*.8,x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;poly(c,x,y,6+Math.sin(t*12+i)*2,3,a,'#ff9d5c')}}
 if(s.build.blade){const evolved=s.evolved.blade,r=(64+s.build.blade*7)*(evolved?1.85:1),count=evolved?8:3;for(let i=0;i<count;i++){const a=t*3+i*TAU/count,x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;c.globalAlpha=.5;ring(c,p.x,p.y,r,1,'#c6a6ff');c.globalAlpha=1;line(c,x,y,x-Math.cos(a)*18,y-Math.sin(a)*18,5,'#c6a6ff');poly(c,x,y,evolved?13:9,3,a,'#fff2ff')}}
 if(p.inv>0)ring(c,p.x,p.y,22,3,'#b5f7ff');
 c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.dy,p.dx));poly(c,0,0,17,6,0,'#0c2334');poly(c,0,0,13,5,0,'#75dbf6');poly(c,4,0,9,3,0,'#f2fdff');c.restore();
 if(p.charge>0){ring(c,p.x,p.y,25+35*(.24-p.charge)/.24,4,'#ffce99');if(q>=1)glow(c,p.x,p.y,38,'#ffce99',.4)}
 // Enemy telegraphs drawn last; never buried in the bloom-like pass.
 for(const e of s.enemies)if(e.tele>0){c.setLineDash([7,6]);line(c,e.x,e.y,e.x+Math.cos(e.aim)*300,e.y+Math.sin(e.aim)*300,3,'#ff9e65');c.setLineDash([]);ring(c,e.x,e.y,e.r+6,2,'#ffb76a')}
 // Boss warning geometry is rendered above combat effects.
 for(const e of s.enemies){const a=e.pattern;if(e.kind!=='boss'||!a)continue;const warning=a.age<a.windup,alpha=warning?.48+.22*Math.sin(t*16):.72;c.save();c.globalAlpha=alpha;c.setLineDash(warning?[12,8]:[]);const col=a.id==='still'?'#79d8ff':a.id==='flow'?'#ffa05d':'#ff8b72';
 if(a.id==='meteor'&&warning){for(const z of a.circles){c.fillStyle='#ff493522';circle(c,z.x,z.y,z.r,'#ff493533');ring(c,z.x,z.y,z.r,3,col);ring(c,z.x,z.y,z.r*Math.max(.05,1-a.age/a.windup),2,col);}}
 if(a.id==='cross'&&warning){c.fillStyle='#ff583b33';c.fillRect(a.x-36,0,72,H);c.fillRect(0,a.y-36,W,72);line(c,a.x,0,a.x,H,3,col);line(c,0,a.y,W,a.y,3,col);}
 if(a.id==='ring'&&warning){c.fillStyle='#f1a93422';c.fillRect(0,0,W,H);ring(c,a.x,a.y,150,5,'#aaffcc');circle(c,a.x,a.y,146,'#75e0b133');}
 if(a.id==='gate'&&warning){const side=a.vertical?H:W;for(let j=22;j<side;j+=35){if(Math.abs(j-a.gap)<95)continue;if(a.vertical){line(c,4,j,44,j,5,col);line(c,W-4,j,W-44,j,5,col)}else{line(c,j,4,j,44,5,col);line(c,j,H-4,j,H-44,5,col)}}}
 if(a.id==='fan'&&warning){for(let i=-3;i<=3;i++)line(c,e.x,e.y,e.x+Math.cos(a.aim+i*.22)*380,e.y+Math.sin(a.aim+i*.22)*380,2,col);}
 if(a.id==='spiral'&&warning){for(let i=0;i<6;i++){const angle=t*2+i*TAU/6;line(c,e.x,e.y,e.x+Math.cos(angle)*125,e.y+Math.sin(angle)*125,4,'#d8a5ff');}}
 if(a.id==='still'||a.id==='flow'){c.strokeStyle=col;c.lineWidth=7;c.strokeRect(5,5,W-10,H-10);c.font='900 32px system-ui';c.textAlign='center';c.fillStyle=col;c.fillText(a.id==='still'?'정지하라 · STOP':'계속 움직여라 · MOVE',W/2,115);if(warning)line(c,W*.36,128,W*(.36+.28*Math.max(0,1-a.age/a.windup)),128,6,col);}
 c.restore();}
 for(const h of s.bossHazards||[]){c.save();c.globalAlpha=Math.max(.12,h.t/h.max);if(h.kind==='cross'){line(c,h.x,0,h.x,H,70,'#ff5e7544');line(c,0,h.y,W,h.y,70,'#ff5e7544');line(c,h.x,0,h.x,H,13,'#fff2cc');line(c,0,h.y,W,h.y,13,'#fff2cc');}else if(h.kind==='zone'){glow(c,h.x,h.y,h.r,h.color||'#ff8b72',.28);ring(c,h.x,h.y,h.r,5,h.color||'#ff8b72');ring(c,h.x,h.y,h.r*(.65+.1*Math.sin(t*8)),2,'#fff1d4');}else if(h.kind==='wall'){if(h.vertical){line(c,h.x,0,h.x,h.gap-(h.gapHalf||100),h.width||36,(h.color||'#ff8b72')+'88');line(c,h.x,h.gap+(h.gapHalf||100),h.x,H,h.width||36,(h.color||'#ff8b72')+'88');line(c,h.x,0,h.x,h.gap-(h.gapHalf||100),5,h.color||'#ff8b72');line(c,h.x,h.gap+(h.gapHalf||100),h.x,H,5,h.color||'#ff8b72');}else{line(c,0,h.y,W,h.y,h.width||36,(h.color||'#ff8b72')+'88');ring(c,W/2,h.y,Math.min(W,H)*.2,3,h.color||'#ff8b72');}}else if(h.kind==='pulse'){ring(c,h.x,h.y,h.r*(1-h.t/h.max*.5),12,h.color||'#ff8b72');}else{ring(c,h.x,h.y,150,8,'#ffe2a1');}c.restore();}
 for(const n of s.numbers.slice(-(q===0?30:100))){c.globalAlpha=Math.min(1,n.t/.32);c.font=(n.crit?'bold 23':'bold 14')+'px system-ui';c.textAlign='center';c.strokeStyle='#11111c';c.lineWidth=3;c.strokeText(n.text,n.x,n.y);c.fillStyle=n.crit?'#ffda7f':'#fff4df';c.fillText(n.text,n.x,n.y)}c.globalAlpha=1;
 if(o.flash&&s.freeze>.025){c.globalAlpha=Math.min(.12,s.freeze*1.4);c.fillStyle='#f7e5ff';c.fillRect(0,0,W,H);c.globalAlpha=1}
 if(s.streak>=10){c.font='900 '+Math.min(40,22+s.streak*.08)+'px system-ui';c.textAlign='right';c.fillStyle='#ffda86';c.strokeStyle='#29192c';c.lineWidth=5;c.strokeText(s.streak+' COMBO',W-24,44);c.fillText(s.streak+' COMBO',W-24,44)}
 if(p.hp/p.max<.35){const g=c.createRadialGradient(p.x,p.y,70,W/2,H/2,W*.65);g.addColorStop(0,'#ff334400');g.addColorStop(1,'#ff334477');c.fillStyle=g;c.fillRect(0,0,W,H);}if(s.comboPulse>0||s.bossPulse>0){c.globalAlpha=Math.min(1,Math.max(s.comboPulse,s.bossPulse));c.font='900 36px system-ui';c.textAlign='center';c.fillStyle='#ffe3a1';c.strokeStyle='#24172b';c.lineWidth=5;const msg=s.bossPulse>0?'BOSS APPROACHING':['','RAMPAGE','OVERDRIVE','CATACLYSM','EDEN BREAK'][E.comboTier(s)];c.strokeText(msg,W/2,75);c.fillText(msg,W/2,75);c.globalAlpha=1;}if(s.inter>0){c.font='bold 30px system-ui';c.textAlign='center';c.fillStyle='#e9f7ff';c.fillText('웨이브 완료 · 다음 무리 접근',W/2,H/2-65)}
 c.restore();
}
return {draw};
})();
