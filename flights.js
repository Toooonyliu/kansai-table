// Only the event at the Japanese airport belongs on this shared calendar.
// Both arrival and departure clocks are already in JST. Never convert to device time.
window.Flights=(()=>{
  const airport='大阪关西 T1';
  const events=[
    {date:'2026-12-30',time:'16:45',from:'旧金山'},
    {date:'2026-12-30',time:'20:55',from:'上海'},
    {date:'2026-12-31',time:'20:40',from:'上海',estimate:'20:14'},
    {date:'2027-01-04',time:'21:55',to:'上海'},
    {date:'2027-01-06',time:'22:10',to:'上海'}
  ];
  function plane(arrival){
    // Two cut-paper liveries, angled on approach and takeoff respectively.
    return '<svg class="air-illustration" viewBox="0 0 48 40" aria-hidden="true">'+
      '<path d="M4 37h38" stroke="#cbd4de" stroke-width="1.7" stroke-linecap="round"/>'+
      '<g transform="rotate('+(arrival?17:-20)+' 24 20)">'+
      '<path fill="currentColor" d="M6 22 2 10l5 .3 8 10zm19-2L13 4l6-1 15 16z"/>'+
      '<path fill="#e6eff3" d="M4 21q0-3 5-3h26q5 0 10 5 3 4-5 4H16Q6 27 4 21Z"/>'+
      '<path fill="currentColor" d="M6 23h40q0 4-7 4H15z"/>'+
      '<path fill="#244865" d="M36 19h3l4 3h-5zM16 20h2v2h-2zm4 0h2v2h-2zm4 0h2v2h-2zm4 0h2v2h-2z"/>'+
      '<path fill="#89b8ca" d="M25 23h10L18 35l-6-1z"/></g></svg>';
  }
  function list(rows){
    return '<ul class="air-list">'+rows.map(({date,time,from,to})=>{
      const label=from?'抵达':'起飞';
      return '<li class="'+(from?'landing':'takeoff')+'">'+plane(!!from)+
        '<span class="air-route">'+(from||airport)+'<span aria-hidden="true"> → </span><span class="visually-hidden">至</span>'+(to||airport)+'</span>'+
        '<span class="air-event"><time datetime="'+date+'T'+time+':00+09:00">'+time+'</time>'+label+'</span></li>';
    }).join('')+'</ul>';
  }
  function summary(day){
    const rows=events.filter(r=>r.date===day.id);
    if(!rows.length)return '';
    return '<section class="air-day" aria-label="当天航班"><header><h2>航班</h2><small>计划 · 日本时间</small>'+
      '<button type="button" class="minor" data-flights>全部航班'+icon('next')+'</button></header>'+list(rows)+'</section>';
  }
  function overview(){
    sheetContent('<h2 class="book-title" id="detail-title">全部航班</h2>'+
      '<p>大阪关西机场 T1 · 日本当地计划时间</p>'+
      days.map(day=>{
        const rows=events.filter(r=>r.date===day.id);
        if(!rows.length)return '';
        const estimate=rows.find(r=>r.estimate)?.estimate;
        return '<section class="air-group"><h3>'+longDate(day.id)+'<small>周'+day.weekday+'</small></h3>'+list(rows)+
          (estimate?'<p>截图预估 '+estimate+' 抵达，非实时动态。</p>':'')+'</section>';
      }).join(''));
  }
  document.addEventListener('click',e=>{if(e.target.closest('button[data-flights]'))overview()});
  return {summary,overview};
})();
