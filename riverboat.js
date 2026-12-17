// Osaka canal. Cache the foreground and bridge repair at source resolution.
window.Riverboat = (() => {
  function prepare(image) {
    const hull = new Path2D(
      'M66 599 L83 598 Q87 585 93 579 L89 578 Q93 569 112 568 '+
      'L191 569 Q230 569 235 578 L233 580 Q237 585 238 595 L251 595 '+
      'Q251 601 242 614 L210 615 Q198 620 174 619 L132 622 '+
      'Q118 623 117 626 L98 625 L76 622 Q66 606 66 599 Z');
    function crop(){
      const tile = document.createElement('canvas');
      tile.width=202; tile.height=69;
      const c=tile.getContext('2d');
      c.translate(-60,-562);
      return c;
    }
    const boat=crop(), bank=crop();
    boat.clip(hull);
    boat.drawImage(image,0,0);
    // The other side of the arch supplies the missing curve and river wall.
    bank.clip(new Path2D('M60 571 L83 571 Q100 560 117 563 Q139 557 151 567 '+
      'L220 566 Q238 566 241 592 L257 592 Q255 609 245 616 L212 617 L187 621 '+
      'L134 624 L118 628 Q98 626 75 624 L60 598 Z'));
    for(let x=60;x<258;x+=68)bank.drawImage(image,352,602,58,43,x,590,68,41);
    bank.drawImage(image,0,570,62,27,60,570,60,27);
    bank.clip(new Path2D('M113 558 C84 567 114 575 99 580 Q93 588 94 602 H260 V558 Z'));
    bank.translate(507,0);
    bank.scale(-1,1);
    bank.drawImage(image,254,562,160,33,254,562,160,33);
    bank.drawImage(image,353,595,61,6,353,595,61,6);

    // Ease into and out of a steady cruise. The stern leaves the frame
    // before the bow returns from the right.
    const ramp=.16, lap=1744;
    const travel=t=>t<ramp ? t*t/(2*ramp) :
      t>1-ramp ? 1-ramp-(1-t)**2/(2*ramp) : t-ramp/2;
    return function draw(ctx,t){
      const distance=lap*(travel(t)/(1-ramp));
      const wave=t>0 && t<1 ? Math.sin(Math.PI*t) : 0;
      const phase=t*Math.PI*10;
      ctx.drawImage(bank.canvas,60,562);
      for(const x of [-distance,lap-distance]){
        if(x < -320 || x > 1434)continue;
        ctx.save();
        ctx.translate(156+x,610+wave*(2+1.8*Math.sin(phase)));
        ctx.rotate(.012*wave*Math.sin(phase-.95));
        if(wave){
          ctx.save();ctx.globalAlpha*=.86*wave;
          ctx.lineCap='round';
          for(let n=0;n<3;n++){
            const y=5+n*6, length=61-n*11+10*Math.sin(phase+n);
            ctx.strokeStyle=n===1?'#91e8ff':'#fffdf1';
            ctx.lineWidth=4-n*.7;
            ctx.beginPath();ctx.moveTo(80-12*n,y);
            ctx.quadraticCurveTo(98,y-3,80+length,y+2);
            ctx.stroke();
          }
          ctx.restore();
        }
        ctx.drawImage(boat.canvas,-96,-48);
        ctx.restore();
      }
    };
  }
  return {prepare};
})();
