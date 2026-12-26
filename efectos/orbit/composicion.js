for(const front of [false,true]){
 p.items.forEach((s,i)=>{
 const angle=(i/6+u*.89)*2*Math.PI,z=Math.sin(angle)
 if((z>=0)!==front)return
 c.save();c.translate(540+(391+lateral)*Math.cos(angle),885+315*z)
 const k=(.89+.27*z)*a
 c.scale(k,k);c.rotate(.14*Math.cos(angle))
 box(-97,-141,194,282,19,front?gold:cream)
 photo(i,-88,-132,176,220)
 label(s,0,113,31,front?sobre:ink,164)
 c.restore()
 })
 if(!front)cut()
}
