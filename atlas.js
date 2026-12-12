// Simplified city sketches. Markers use the same lat/lng pairs as the street map.
// The drawings show relative positions, not turn-by-turn routes.
function atlas(places, requestedRegion) {
  const regions = [...new Set(places.map(p=>p.region))];
  const region = regions.length === 1 ? regions[0] : regions.includes(requestedRegion) ? requestedRegion : 'kansai';
  const views = {
    osaka:[34.6937,135.5189,5300,'大阪','OSAKA'],
    kobe:[34.69370,135.19233,94000,'神户','SANNOMIYA'],
    himeji:[34.872,134.676,3700,'姬路','HIMEJI'],
    kansai:[34.778,135.09,615,'关西','KANSAI']
  };
  const [lat,lon,scale,city,latin] = views[region];
  const coords = ([y,x])=>[360+(x-lon)*scale,230-(y-lat)*scale/Math.cos(lat*Math.PI/180)];
  const position = ([x,y])=>'left:'+x/7.2+'%;top:'+y/4.6+'%';
  const pins = region === 'kansai' ? regions.map(key=>{
    const group = places.filter(p=>p.region===key);
    const center = group.map(p=>coords(p.coords)).reduce((a,p)=>[a[0]+p[0]/group.length,a[1]+p[1]/group.length],[0,0]);
    return '<button class="cluster" data-zoom-region="'+key+'" style="'+position(center)+'"><b>'+group.length+
      '</b>'+views[key][3]+'<span>›</span></button>';
  }).join('') : places.map((p,i)=>{
    if (p.region !== region) return '';
    const xy = coords(p.coords);
    const labels = {shibaken:'Shibaken',setsugetsuka:'雪月花',ishida:'石田屋',engyoji:'圆教寺'};
    const side = xy[0] > 350 ? 'left' : 'right';
    return '<button class="guide-pin '+side+'" data-pin="'+p.id+'" aria-label="查看'+p.name+'" style="'+position(xy)+'">'+
      '<span class="pin-head '+(p.kind?'':'landmark')+'"><b>'+(i+1)+'</b></span><span class="pin-title">'+
      (labels[p.id]||p.name)+'</span></button>';
  }).join('');
  const back = regions.length > 1 && region !== 'kansai' ?
    '<button class="map-back" data-zoom-region="">‹ 全部城市</button>' : '';
  return '<div class="atlas '+region+'" role="region" aria-label="'+city+'地点示意图">' +
    '<svg viewBox="0 0 720 460" preserveAspectRatio="none" aria-hidden="true">' + atlasDrawing(region) +
    '</svg><span class="atlas-title">'+latin+'</span><span class="north" aria-hidden="true">N</span>' + back + pins +
    '<small class="atlas-caption">'+(region==='kansai'?'点城市展开地点':'位置示意')+'</small></div>';
}

function atlasDrawing(region) {
  const blocks = '<defs><pattern width="87" height="72" patternUnits="userSpaceOnUse" id="blocks">'+
    '<path d="M0 0H87V72H0Z M32 0V72 M0 26H87 M32 52H87" fill="none" stroke="#fffdf7" stroke-width="2"/>'+
    '<path fill="#e9e5d9" d="M35 3H84V23H35Z M3 29H29V69H3Z"/></pattern></defs>';
  const path = (d,fill)=>'<path d="'+d+'" fill="'+fill+'"/>';
  const line = (d,width,stroke,dash='')=>'<path d="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="'+width+
    '" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="'+(dash||'none')+'"/>';
  const text = (x,y,s,fill='#857e70')=>'<text x="'+x+'" y="'+y+'" fill="'+fill+
    '" text-anchor="middle" font-size="19" letter-spacing="3" font-weight="600">'+s+'</text>';
  const water='#b6d9dc', park='#c5d8bf', white='#fffefa', main='#f4d8a7';
  const grid = angle=>'<rect x="-260" y="-280" width="1240" height="1100" transform="rotate('+angle+' 360 230)" fill="url(#blocks)"/>';
  const rail = d=>line(d,7,'#c5beac')+line(d,3,white,'9 7');
  if (region==='osaka') return blocks + grid(7) +
    path('M387 237l74-20 25 68-76 17-29-28Z M131 95l44 6-10 35-38-7Z M560 12l59 4-3 37-61-6Z',park) +
    line('M-10 107Q74 93 129 63T267 9L327 -14',35,water) +
    line('M408 -15Q386 46 415 90C455 168 347 211 331 222S170 228 137 248S4 296 -8 292',17,water) +
    line('M374 194Q402 222 448 211L725 171M97 236L96 467M207 240L209 456M207 385L362 397L385 190M0 411L95 372L205 385',8,water) +
    line('M-8 265Q68 236 147 225T319 210L370 186',6,water) +
    line('M28 -2L24 173L89 210L721 100 M248 -2L244 200L222 463M313 -5L303 207L279 461M-22 320L719 399M385 302L478 82L721 48',8,white) +
    line('M-8 187L169 172L257 184L356 244L377 314L358 480M-4 354L245 376L720 298',6,main) +
    rail('M-9 213Q130 160 213 149L321 131Q375 122 385 167L484 238L488 464') +
    text(169,133,'梅田')+text(464,269,'大阪城','#69846a')+text(159,343,'心斋桥')+text(539,157,'都岛')+
    text(72,171,'淀川','#54919a');
  if (region==='kobe') return blocks+grid(-21)+
    path('M0 0H205L158 69L60 85L0 115Z M598 346L719 305V413L638 449Z',park)+
    line('M-15 282L729 4M-14 363L727 84M2 155L227 62L489 -32M134 473L-68 -4M260 475L66 -4M390 472L198 -9M595 471L410 -14M732 458L592 60',9,white)+
    line('M536 -6L678 197L735 241M-4 407L531 207L722 142',13,white)+
    line('M528 -12L598 83L735 192M-4 407L531 207L722 142',5,main)+
    rail('M-4 475L735 190')+rail('M38 488L729 215')+
    path('M383 330L585 251L606 292L401 371Z','#d5cdbd')+
    '<g transform="rotate(-21 494 314)">'+text(494,317,'神户三宫站','#706654')+'</g>'+
    text(175,163,'北野坂')+text(193,395,'生田路')+text(560,83,'三宫')+
    text(541,419,'三宫町');
  if (region==='himeji') return blocks+grid(-5)+
    path('M0 0H720V138L592 192L536 135L482 207L400 153L334 211L262 172L214 262L142 225L112 310L0 337Z',park)+
    path('M0 0H720V81L625 146L550 118L482 162L429 92L329 164L253 120L164 168L122 244L0 215Z','#b5ceb0')+
    line('M2 189Q47 123 97 149T190 104T270 58M9 204Q47 136 105 165T202 109T309 43M498 41Q553 97 601 74T716 81',2,'#9ebd98')+
    line('M372 -8Q355 67 291 149T237 280L185 461M594 -3L553 175Q512 310 543 353T556 468',13,water)+
    line('M98 469L221 295L341 170L512 224L721 266M-10 412L725 415M454 464L458 289L375 127L298 57',9,white)+
    line('M-10 410L731 452M355 478L356 296L432 211L727 267',6,main)+
    path('M394 327L463 323L493 359L469 402L387 392Z',park)+
    rail('M-6 424L329 433L444 431L732 375')+
    text(158,105,'书写山','#648660')+text(436,270,'姬路市')+text(257,400,'梦前川','#54919a');
  return blocks + grid(-9)+
    path('M0 0H720V128L643 118L561 174L506 144L435 235L365 237L268 206L186 247L123 181L20 207L0 233Z',park)+
    path('M0 0H720V48L631 81L572 115L491 96L387 174L316 163L267 112L177 183L103 131L0 169Z','#b3cdae')+
    path('M0 263L85 248L133 233L172 264L267 288L289 328L350 334L428 302L543 287L587 329L540 412L501 469H-4Z',water)+
    path('M359 352L311 368L239 441L197 467H326L372 386Z','#c7d9c0')+
    line('M-12 197L101 175L240 256L306 306L400 275L493 231L618 259L725 204M539 464L652 260L701 67',9,white)+
    line('M-14 200L101 171L239 250L306 303L384 276L489 228L620 257L721 206',4,main)+
    rail('M-4 218L109 185L186 239L307 316L417 289L509 253L626 281L721 270')+
    text(462,388,'大阪湾','#518a91')+text(309,148,'六甲山地','#668363');
}
