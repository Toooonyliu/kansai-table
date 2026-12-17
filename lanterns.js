// Each painted tier warms once and fades once. Coordinates are local to
// the city strip in cities.webp (1254 units wide).
window.Lanterns = (() => {
  const smooth = u => u <= 0 ? 0 : u >= 1 ? 1 : u*u*(3-2*u);
  const light = (t, delay) => smooth((t-delay)/.17) * smooth((.83+delay*.34-t)/.26);

  // A strand follows the arch of an actual horizontal beam. The little
  // bulbs stay fixed as the light travels up, even on low-frame-rate devices.
  function strand(c, x, y, halfWidth, rise) {
    const n = Math.round(halfWidth/11);
    c.beginPath();
    c.moveTo(x-halfWidth,y+rise);
    c.quadraticCurveTo(x,y-rise,x+halfWidth,y+rise);
    c.lineCap='round';
    c.strokeStyle='#ffb42b';
    c.lineWidth=4.5;
    c.stroke();
    c.fillStyle='#fff6bf';
    c.beginPath();
    for(let i=-n;i<=n;i++){
      const u=i/n;
      c.moveTo(x+u*halfWidth+4.1,y+rise*u*u);
      c.arc(x+u*halfWidth,y+rise*u*u,4.1,0,Math.PI*2);
    }
    c.fill();
  }

  function star(c, t, x, y, r, color) {
    if(t<=0 || t>=1)return;
    const intensity = Math.sin(Math.PI*t);
    c.save();
    c.translate(x,y-31*t);
    c.rotate((t-.5)*.65);
    c.scale(r*intensity*.75,r*intensity);
    c.globalAlpha*=intensity;
    c.fillStyle=color;
    c.beginPath();
    c.moveTo(0,-1);
    c.quadraticCurveTo(.1,-.15,1,0);
    c.quadraticCurveTo(.1,.1,0,1);
    c.quadraticCurveTo(-.1,.15,-1,0);
    c.quadraticCurveTo(-.1,-.1,0,-1);
    c.fill();
    c.restore();
  }

  // x, y, half-width and drop at the outer edge, ordered from base to crown.
  const harbor = [[854,345,61,0],[854,311,52,0],[854,279,44,0],[855,246,36,0],
    [855,210,29,0],[855,171,28,1],[856,130,36,6],[856,97,45,8],
    [857,68,52,9],[857,40,60,10]];
  const capital = [[888,334,80,0],[888,300,64,0],[888,266,46,0],
    [888,235,37,0],[888,210,31,0],[888,150,21,1],[888,108,13,2]];
  function illuminate(c,t,beams) {
    const opacity=c.globalAlpha;
    for(const [x,y,w,drop] of beams) {
      const strength=light(t,(350-y)*.00146);
      if(strength<=0)continue;
      c.globalAlpha=opacity*strength;
      strand(c,x,y,w,drop);
    }
    c.globalAlpha=opacity;
  }
  function kobe(c,t) {
    if(t<=0 || t>=1)return;
    c.save();
    illuminate(c,t,harbor);
    star(c,(t-.25)/.53,765,148,23,'#ffb51f');
    star(c,(t-.36)/.58,969,93,29,'#ffb51f');
    star(c,(t-.47)/.51,1007,136,19,'#159ea9');
    c.restore();
  }
  function tokyo(c,t) {
    if(t<=0 || t>=1)return;
    c.save();
    illuminate(c,t,capital);
    // The two banks of windows tilt down towards the outer edges.
    const opacity=c.globalAlpha;
    for(let i=0;i<5;i++) {
      c.globalAlpha=opacity*light(t,.18+i*.023);
      c.fillStyle='#ffb31c';
      for(const x of [878-i*8.1,893+i*9.5]){
        const y=174+i*1.13;
        c.fillRect(x-3.8,y,7.6,8);
        c.fillRect(x-3.8,y+12,7.6,8);
      }
    }
    c.globalAlpha=opacity;
    star(c,(t-.2)/.54,795,211,25,'#ffb51f');
    star(c,(t-.32)/.58,979,127,26,'#ffb51f');
    star(c,(t-.41)/.54,833,93,18,'#2785cd');
    c.restore();
  }
  return {kobe,tokyo};
})();
