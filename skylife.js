// Gestures drawn in the local pixel coordinates of each city. No random
// values during playback: each leaf or plume keeps its own trajectory.
window.Skylife = (() => {
  const {PI,sin,cos}=Math;
  const tau=2*PI;
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  function burst(c,x,y,r,t,colors){
    if(t<=0 || t>=1)return;
    const reach=1-(1-t)**3;
    c.save();
    c.translate(x,y+48*t*t);
    c.globalAlpha*=ease(t/.13)*ease((1-t)/.62);
    for(let n=0;n<16;n++){
      const angle=n*tau/16+.16;
      const d=r*(n%2?.69:1),u=reach*d;
      c.save();
      c.rotate(angle);
      c.fillStyle=colors[n%colors.length];
      const end=u-6*t;
      const start=Math.max(0,end-30*sin(PI*t)**.64);
      c.beginPath();
      c.moveTo(start,0);
      c.bezierCurveTo(end-6,-11,end+7,-6,end+5,0);
      c.bezierCurveTo(end+3,8,end-7,9,start,0);
      c.fill();
      if(n%2===0){
        c.beginPath();c.arc(u*1.17,0,3.8*sin(PI*t),0,tau);c.fill();
      }
      c.restore();
    }
    c.restore();
  }
  function fireworks(c,t){
    // A pair of painted blooms answers the one on the shop sign.
    burst(c,854,87,81,t/.66,['#fbb420','#eb5133','#1687ba']);
    burst(c,595,315,84,(t-.26)/.74,['#1968ca','#f8b611','#26acb2','#fa7740']);
  }
  function gulls(c,t){
    // Bank up from the white sails, then glide just over the port.
    for(const [lag,dy,scale] of [[0,0,1],[.064,29,.72],[.13,5,.52]]){
      const u=(t-lag)/.87;
      if(u<=0 || u>=1)continue;
      const x=1150-1110*u;
      const y=190+dy-110*sin(PI*u)+80*u;
      const wing=sin(u*tau*3.2+lag*10);
      c.save();
      c.translate(x,y);c.rotate(.22-.51*u);
      c.scale(scale,scale);
      c.globalAlpha*=ease(u/.13)*ease((1-u)/.1);
      c.lineJoin='round';c.lineCap='round';
      c.strokeStyle='#25638b';c.lineWidth=3;
      c.fillStyle='#fffefa';
      c.beginPath();
      c.moveTo(-45,-8-16*wing);
      c.quadraticCurveTo(-17,-21-12*wing,0,-3);
      c.quadraticCurveTo(19,-31-16*wing,48,-11-24*wing);
      c.quadraticCurveTo(19,-16-10*wing,3,6);
      c.quadraticCurveTo(-2,10,-7,5);
      c.quadraticCurveTo(-23,-13-11*wing,-45,-8-16*wing);
      c.fill();c.stroke();c.restore();
    }
  }
  function petals(c,t){
    // A gust lifts the petals first. They rotate, spread, then drift down.
    for(let n=0;n<17;n++){
      const u=(t-((n*7)%17)*.013)/.79;
      if(u<=0||u>=1)continue;
      const phase=n*2.4, sway=sin(tau*u+phase);
      const x=1165+70*cos(phase)-(430+230*sin(phase))*u+28*sway;
      const y=346+22*sin(phase)-(255+75*cos(phase))*sin(PI*u)+44*u*u+20*cos(phase+tau*u);
      const r=8+4.5*cos(phase);
      c.save();c.translate(x,y);
      c.rotate(phase+3.3*u+sway);
      c.scale(r*(.36+.64*Math.abs(cos(phase+u*5))),r);
      c.globalAlpha*=ease(u/.1)*ease((1-u)/.24);
      c.fillStyle=['#f18bac','#ffc2cd','#f98cac','#ffd1cf'][n%4];
      c.beginPath();
      c.moveTo(0,1.25);
      c.bezierCurveTo(-1.3,.42,-1.15,-1.26,-.29,-1.15);
      c.lineTo(0,-.86);c.lineTo(.28,-1.24);
      c.bezierCurveTo(1,-1.35,1.2,.45,0,1.25);c.fill();
      c.restore();
    }
  }
  return {fireworks,gulls,petals};
})();
