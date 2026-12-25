const hit=.48, done=u>=hit, press=Math.max(0,1-Math.abs(u-hit)*19)
const pop=cl((u-hit)*4), bounce=Math.sin(Math.PI*pop)*(1-pop)
c.translate(540,1310+210*(1-a))
const scale=.88+.12*a-.09*press+.13*bounce
c.scale(scale,scale)
c.shadowColor='#08031980';c.shadowBlur=34;c.shadowOffsetY=18
box(-423,-99,846,198,66,ink)
c.shadowColor='transparent'
label(p.cuenta,-208,0,45,cream,356)
const rgb=[1,3,5].map(i=>parseInt(gold.slice(i,i+2),16))
const fg=rgb[0]*.299+rgb[1]*.587+rgb[2]*.114>145?ink:'#ffffff'
box(-4,-78,404,156,50,done?gold:cream)
label(done?p.despues:p.antes,198,0,58,done?fg:ink,344)
if(done){
 for(let i=0;i<7;i++){
   c.save();c.translate(202,-82);c.rotate((i-3)*.4)
   box(-6,-45-105*pop,12,43*(1-pop),6,gold);c.restore()
 }
}
c.globalAlpha*=ease((u-.17)*5)*(1-ease((u-.55)*6))
c.translate(303+175*(1-ease((u-.17)*3.3)),28+193*(1-ease((u-.17)*3.3)))
c.lineJoin='round';c.lineWidth=8;c.strokeStyle=ink;c.fillStyle='white'
const pointer=new Path2D('M0 0 L19 95 L40 70 L63 108 L86 94 L62 56 L95 49 Z')
c.fill(pointer);c.stroke(pointer)
