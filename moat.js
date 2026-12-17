// The Himeji panel uses a 1254-wide coordinate system. Keep the waterline
// fixed while the bodies and droplets pass through it.
window.Moat = (() => {
  const {sin, PI} = Math;
  const fish = [
    {x:225, reach:275, y:394, height:156, start:.095, span:.394, scale:1, ink:'#ec4b20', fin:'#ff914e'},
    {x:164, reach:226, y:399, height:127, start:.326, span:.385, scale:.82, ink:'#e67e12', fin:'#ffbc38'}
  ];
  const ivory = '#fff9e4';
  function paint(c, color) {
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }

  // Draw in the fish's moving frame, nose to the right. The forked fin
  // follows the bend in the spine with a small delay.
  function koi(c, u, {ink, fin}) {
    const phase = u * 3.5 * PI, bend = 5 + 7 * sin(phase);
    c.save();
    c.translate(-34, bend);
    c.rotate(-bend * .018 + .29 * sin(phase - .85));
    c.beginPath();
    c.moveTo(3, -3);
    c.bezierCurveTo(-7,-6, -10,-19, -29,-17);
    c.quadraticCurveTo(-16,-8, -15,0);
    c.quadraticCurveTo(-17,9, -27,15);
    c.bezierCurveTo(-11,16, -5,6, 3,3);
    paint(c, fin);
    c.restore();

    c.beginPath();
    c.moveTo(-23,-6);
    c.quadraticCurveTo(-20,-20, -8,-24);
    c.lineTo(5,-13);
    paint(c, fin);
    c.beginPath();
    c.moveTo(-36,bend-4);
    c.bezierCurveTo(-11,-20, 17,-26, 35,-4);
    c.quadraticCurveTo(39,1, 32,6);
    c.bezierCurveTo(11,22, -11,12, -36,bend+4);
    paint(c, ivory);
    c.save();
    c.strokeStyle = '#b7522baf';
    c.lineWidth = 2;
    c.stroke();
    c.clip();
    c.fillStyle = ink;
    for (const [x,y,rx,ry] of [[24,-12,13,16],[-5,-12,10,13],[-14,-7,8,11],[-30,bend-3,8,8]]) {
      c.beginPath(); c.ellipse(x,y,rx,ry,-.35,0,2*PI); c.fill();
    }
    c.beginPath();
    c.moveTo(-36,bend);
    c.quadraticCurveTo(-2,12, 36,1);
    c.lineTo(26,22); c.lineTo(-36,16);
    paint(c, '#bb56262b');
    c.restore();
    c.beginPath();
    c.moveTo(9,3); c.quadraticCurveTo(5,12, -11,19 + 3*sin(phase));
    c.quadraticCurveTo(-10,3, 9,3);
    paint(c, fin);
    c.beginPath(); c.arc(24,-4,4.4,0,2*PI); paint(c, ivory);
    c.beginPath(); c.arc(25,-4,3,0,2*PI); paint(c, '#353944');
  }

  function splash(c,x,y,t,scale) {
    if (t<=0 || t>=1) return;
    c.save();
    c.translate(x,y);
    c.scale(scale,scale);
    const alpha = c.globalAlpha;
    for (const lag of [0,.2]) {
      const u = (t-lag)/(1-lag);
      if (u<=0) continue;
      c.globalAlpha = alpha * sin(PI * Math.sqrt(u)) * .9;
      c.beginPath();
      c.ellipse(0,0, 10+74*u, 2+12*u, 0,0,2*PI);
      c.lineWidth = 4-2*u;
      c.strokeStyle = lag ? '#aae9e6' : '#ffffed';
      c.stroke();
    }
    for (let i=0;i<6;i++) {
      const u = t / (.47 + (i%3)*.08);
      if (u>=1) continue;
      const dx = (i-2.4)*24, rise = 52 - 9*Math.abs(i-2.5) + (i%2)*13;
      c.globalAlpha = alpha * sin(PI*u);
      c.beginPath();
      c.ellipse(dx*(.15+u), -4*rise*u*(1-u), 3.7, 8-4*u,
        Math.atan2(dx,4*rise*(1-2*u)),0,2*PI);
      paint(c, i%2 ? '#9de3e6' : '#fffcde');
    }
    c.restore();
  }

  function jump(ctx,t) {
    if (t<=0 || t>=1) return;
    for (const f of fish) {
      const u = (t-f.start)/f.span;
      const x = f.x+f.reach*u, rise = 4*f.height*u*(1-u);
      if (u>-.12 && u<1.12) {
        ctx.save();
        if(u>0 && u<1){
          ctx.beginPath(); ctx.ellipse(x,f.y+4,32*f.scale,4,0,0,2*PI);
          ctx.fillStyle = '#075450';
          ctx.save();
          ctx.globalAlpha *= .38*sin(PI*u);
          ctx.fill();
          ctx.restore();
        }
        ctx.beginPath(); ctx.rect(0,0,1254,f.y); ctx.clip();
        ctx.translate(x,f.y-rise);
        ctx.rotate(Math.atan2(4*f.height*(2*u-1),f.reach));
        ctx.scale(f.scale,f.scale);
        koi(ctx,u,f);
        ctx.restore();
      }
      splash(ctx,f.x,f.y,(u+.19)/.65,f.scale*.86);
      splash(ctx,f.x+f.reach,f.y,(u-.94)/.77,f.scale);
    }
  }
  return {jump};
})();
