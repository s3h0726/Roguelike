/* One-menu navigation: legacy RPG + dimensional expansion. No changes to combat state or save schema. */
(() => {
  'use strict';
  const groups = [
    {id:'home',icon:'🏠',label:'성장',items:[['exp:overview','성장 현황'],['rpg:growth','기본 성장·환생'],['rpg:skills','스킬'],['rpg:armory','무기고'],['log:history','전투 기록']]},
    {id:'battle',icon:'⚔️',label:'전투',items:[['rpg:fields','특별 전장'],['rpg:boss','보스 도전'],['rpg:tower','무한 탑'],['exp:potions','물약']]},
    {id:'industry',icon:'🏗️',label:'산업',items:[['exp:buildings','생산 시설'],['exp:recipes','제작'],['exp:market','시장'],['exp:automation','자동화']]},
    {id:'upgrade',icon:'📚',label:'연구',items:[['exp:research','기술 연구'],['exp:talents','특성'],['exp:relics','유물'],['exp:ascension','차원 순환']]},
    {id:'explore',icon:'🌌',label:'탐사',items:[['exp:expedition','탐사'],['exp:contracts','의뢰'],['exp:factions','세력'],['exp:achievements','업적']]}
  ];
  const $=id=>document.getElementById(id);
  const all=groups.flatMap(group=>group.items.map(([key,label])=>({key,label,group})));
  const known=new Map(all.map(item=>[item.key,item]));
  const groupIndex=new Map(groups.map(g=>[g.id,g]));
  const isMobile=()=>window.matchMedia('(max-width:980px)').matches;
  const memoryKey='chaos-eden-simple-menu-v2';
  let currentGroup='home',currentView='rpg:growth',isOpen=false,lastByGroup={};
  try {
    const saved=JSON.parse(sessionStorage.getItem(memoryKey)||'null');
    if(saved && groupIndex.has(saved.group) && known.has(saved.view) && known.get(saved.view).group.id===saved.group){
      currentGroup=saved.group;currentView=saved.view;
    }
  } catch(_e) {/* Storage may be unavailable; the menu still works. */}
  function persist(){try{sessionStorage.setItem(memoryKey,JSON.stringify({group:currentGroup,view:currentView}));}catch(_e){}}
  // The first screen shows only the everyday gameplay loop.
  const primary={home:['rpg:growth','rpg:skills','rpg:armory'],battle:['rpg:fields','rpg:boss','rpg:tower']};
  const primaryLabel={home:'성장',battle:'도전'};
  const primaryViews=new Set(Object.values(primary).flat());
  const isPrimary=()=>primaryViews.has(currentView);
  function visibleItems(group){return primary[group.id]&&isPrimary()?group.items.filter(([key])=>primary[group.id].includes(key)):group.items;}
  function renderNav(){
    const main=groups.filter(g=>primary[g.id]);
    const groupHtml=g=>`<button type="button" data-group="${g.id}" class="${isPrimary()&&g.id===currentGroup?'active':''}" aria-pressed="${isPrimary()&&g.id===currentGroup}"><span class="u-icon" aria-hidden="true">${g.icon}</span><span>${primaryLabel[g.id]}</span></button>`;
    const more=`<button type="button" data-group="more" class="${!isPrimary()?'active':''}" aria-label="모든 추가 메뉴"><span class="u-icon" aria-hidden="true">⋯</span><span>더보기</span></button>`;
    $('unifiedGroups').innerHTML=main.map(groupHtml).join('')+more;
    $('mobileQuickDock').innerHTML=main.map(groupHtml).join('')+more;
    for(const el of [...$('unifiedGroups').querySelectorAll('button'),...$('mobileQuickDock').querySelectorAll('button')])el.addEventListener('click',()=>el.dataset.group==='more'?openMore():showGroup(el.dataset.group,true));
    const group=groupIndex.get(currentGroup);
    $('unifiedViews').innerHTML=visibleItems(group).map(([key,label])=>`<button type="button" data-view="${key}" class="${key===currentView?'active':''}" aria-pressed="${key===currentView}">${key==='rpg:growth'?'강화':key==='rpg:armory'?'장비':label}</button>`).join('');
    for(const el of $('unifiedViews').querySelectorAll('button'))el.addEventListener('click',()=>select(el.dataset.view));
    const chosen=known.get(currentView);
    $('unifiedCurrentTitle').textContent=currentView==='rpg:growth'?'기본 강화':(chosen?.label||'성장');
  }
  function activate(){
    const [kind,id]=currentView.split(':');
    $('expansionMenuPanel').classList.toggle('ui-pane-hidden',kind!=='exp');
    $('legacyMenuPanel').classList.toggle('ui-pane-hidden',kind!=='rpg');
    $('battleLogPanel').classList.toggle('ui-pane-hidden',kind!=='log');
    if(kind==='exp' && window.ChaosExpansion)window.ChaosExpansion.show(id);
    else if(kind==='rpg' && typeof window.showMainTab==='function')window.showMainTab(id);
    $('unifiedContent').scrollTop=0;
    renderNav();persist();
  }
  function select(key){const next=known.get(key);if(!next)return false;
    currentGroup=next.group.id;currentView=key;lastByGroup[currentGroup]=key;
    closePalette();activate();open();return true;
  }
  function showGroup(id,compact=false){const g=groupIndex.get(id);if(!g)return;
    if(isMobile() && isOpen && id===currentGroup && (!compact||isPrimary())){close();return;}
    const previous=lastByGroup[id] || (currentGroup===id?currentView:null);
    const allowed=compact?primary[id]:null;
    const selected=allowed?(allowed.includes(previous)?previous:allowed[0]):(previous||g.items[0][0]);
    select(selected);
  }
  function openMore(){open();const panel=$('unifiedPalette');if(panel.hidden)palette();else closePalette();}
  function syncOverlay(){
    const show=isMobile()&&isOpen;
    $('unifiedSidebar').classList.toggle('is-open',show);
    $('unifiedBackdrop').classList.toggle('is-open',show);
    $('unifiedSidebar').setAttribute('aria-hidden',isMobile()&&!show?'true':'false');
    document.body.classList.toggle('unified-menu-open',show);
  }
  function open(){isOpen=true;syncOverlay();}
  function close(){isOpen=false;closePalette();syncOverlay();}
  function closePalette(){const el=$('unifiedPalette');if(el)el.hidden=true;}
  function palette(){const panel=$('unifiedPalette');const reveal=panel.hidden;panel.hidden=!reveal;if(!reveal)return;
    const input=$('unifiedPaletteSearch');input.value='';filterPalette('');input.focus();}
  function filterPalette(text){const term=String(text||'').trim().toLocaleLowerCase('ko');
    const results=all.filter(item=>!term || `${item.label} ${item.group.label}`.toLocaleLowerCase('ko').includes(term));
    $('unifiedPaletteResults').innerHTML=results.length?results.map(item=>`<button type="button" data-view="${item.key}">${item.group.icon} ${item.label}</button>`).join(''):'<span>일치하는 메뉴가 없습니다.</span>';
    for(const b of $('unifiedPaletteResults').querySelectorAll('button'))b.addEventListener('click',()=>select(b.dataset.view));
  }
  function onKey(event){
    if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){event.preventDefault();if(isMobile())open();palette();return;}
    if(event.key==='Escape'){if(!$('unifiedPalette').hidden){closePalette();return;}if(isMobile())close();return;}
    if(event.altKey && !event.ctrlKey && !event.metaKey && /^[1-5]$/.test(event.key)){
      event.preventDefault();showGroup(groups[Number(event.key)-1].id);
    }
  }
  function installCompactControls(){
    document.body.classList.add('simple-ui');
    const heading=document.querySelector('.app > section.panel .top h1');
    if(heading)heading.textContent='CHAOS EDEN';
    $('unifiedSearchTrigger').textContent='전체 메뉴';
    function addToggle(target,anchor,cssClass,closedLabel,openLabel){
      if(!target||!anchor)return;
      const button=document.createElement('button');
      button.type='button';button.className='simple-toggle';button.textContent=closedLabel;
      button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls',target.id);
      anchor.insertAdjacentElement('afterend',button);
      button.addEventListener('click',()=>{
        const expanded=target.classList.toggle(cssClass);
        button.textContent=expanded?openLabel:closedLabel;button.setAttribute('aria-expanded',String(expanded));
      });
    }
    addToggle($('resourceBox'),$('resourceBox'),'show-all','재화 · 능력치 더보기','재화 · 능력치 접기');
    const growth=$('growthPanel'),intro=growth?.querySelector('.menu-section');
    addToggle(growth,intro,'show-advanced','고급 강화 · 환생 더보기','고급 강화 · 환생 접기');
    const controls=document.querySelector('.app > section.panel .buttons');
    if(controls){
      const settings=document.createElement('details');settings.className='simple-settings';
      const summary=document.createElement('summary');summary.textContent='설정 · 초기화';settings.append(summary);
      for(const button of [...controls.querySelectorAll('button')]){
        if(button.id==='testButton'||button.getAttribute('onclick')==='resetGame()')settings.append(button);
      }
      controls.insertAdjacentElement('afterend',settings);
    }
    const burst=$('chaosBurstBtn');
    if(burst&&burst.firstChild?.nodeType===3)burst.firstChild.nodeValue='궁극기';
  }
  installCompactControls();
  $('unifiedSearchTrigger').addEventListener('click',openMore);
  $('unifiedPaletteSearch').addEventListener('input',event=>filterPalette(event.target.value));
  $('unifiedPaletteSearch').addEventListener('keydown',event=>{
    if(event.key==='Enter'){$('unifiedPaletteResults').querySelector('button')?.click();event.preventDefault();}
  });
  $('unifiedClose').addEventListener('click',close);
  $('unifiedBackdrop').addEventListener('click',close);
  document.addEventListener('keydown',onKey);
  window.addEventListener('resize',syncOverlay,{passive:true});
  window.UnifiedMenu={groups,select,group:showGroup,open,close,palette,get view(){return currentView;},get category(){return currentGroup;}};
  activate();syncOverlay();
})();
