// All artwork is built from original paths. X and Y are projected ground units.
const scene=(()=>{
const land=document.querySelector('#land'),sea=document.querySelector('#sea');
let ctx,W,H,dpr,scale,ox,oy,tiles=[],hover,chosen,mode,zoom=1,dx=0,dy=0,drag=null;
let seed=1;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const A=.28,K=.71,R=40;
function ground(x,y){return [Math.cos(A)*x-Math.sin(A)*y,(Math.sin(A)*x+Math.cos(A)*y)*K]}
function center(q,r){return ground((q+r/2)*Math.sqrt(3)*R,r*1.5*R)}
function hex(x,y,r=40){return Array.from({length:6},(_,i)=>{let t=i*Math.PI/3-Math.PI/2,[u,v]=ground(r*Math.cos(t),r*Math.sin(t));return [x+u,y+v]})}
function path(p,fill,stroke,w=1){ctx.beginPath();for(let a of p)ctx.lineTo(...a);if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}}
function line(a,b,c,w){path([a,b],null,c,w)}
function oval(x,y,a,b,c){ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
function at(x,y,fn){ctx.save();ctx.translate(x,y);fn();ctx.restore()}
function setup(el){
 el.width=W*dpr;el.height=H*dpr;ctx=el.getContext('2d');ctx.scale(dpr,dpr);
 ctx.lineJoin='round';ctx.lineCap='round';
}
function water(){
 setup(sea);seed=907;
 const g=ctx.createLinearGradient(0,H,W,0);
 g.addColorStop(0,'#134e70');g.addColorStop(.46,'#238c9d');g.addColorStop(1,'#74d6c9');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 for(let i=0;i<W*H/150;i++){
  let x=rand()*W,y=rand()*H,k=rand()*19;
  path([[x-k,y],[x+2,y-k*.18],[x+k,y],[x+4,y+1]],rand()>.5?'#c2fff913':'#00456a0e');
 }
 for(let i=0;i<W*H/1300;i++){
  let x=rand()*W,y=rand()*H,l=2+rand()*11;
  line([x,y],[x+l,y-.6],'#dbfffa52',.5+rand());
  if(i%5==0)line([x+4,y+3],[x+l+5,y+3],'#eaffff54',1)
 }
}
function boat(x,y,s){
 at(x,y,()=>{ctx.scale(s,s);oval(0,5,21,4,'#10527370');
 path([[-52,9],[-15,1],[4,4],[-28,7]],'#b8fff979');
 path([[-20,1],[20,-3],[12,5],[-14,7]],'#224257');
 path([[-20,-2],[20,-5],[13,1],[-15,3]],'#ffedc3');
 line([0,0],[0,-39],'#624b41',1.6);
 path([[-2,-38],[-3,-5],[-18,-4]],'#ff8761');path([[2,-32],[16,-7],[2,-6]],'#fffde2');
 })
}
function box(x,y,w,d,h,top,front,side,z=0){
 const a=[x-w*.5+d*.24,y-w*.105-d*.265-z],b=[a[0]+w,a[1]+w*.21],c=[b[0]-d*.48,b[1]+d*.53],e=[a[0]-d*.48,a[1]+d*.53];
 const u=([x,y])=>[x,y-h];
 path([b,c,u(c),u(b)],side);path([c,e,u(e),u(c)],front);path([u(a),u(b),u(c),u(e)],top);
}
function pine(x,y,h){
 path([[x-4,y+1],[x-h*.68,y+h*.27],[x+3,y+2],[x+1,y-2]],'#194d493e');
 oval(x-h*.2,y,h*.36,h*.13,'#22544a37');
 line([x,y],[x,y-h*.4],'#755847',h*.088);
 let p=h>23?['#23664f','#348558','#62ad61']:['#317d57','#54a35c','#97c85e'];
 for(let i=0;i<3;i++){
  let b=y-h*(.1+i*.19),a=b-h*.48,w=h*(.27-i*.041);
  path([[x-w,b-1],[x,a],[x+w,b-1],[x,b+h*.09]],p[0]);
  path([[x-w,b-1],[x,a],[x,b+h*.09]],p[1]);
  path([[x-w,b-1],[x,a],[x-w*.38,b]],p[2])
 }
}
function building(t){
 let k=t.kind;
 if(k==='Residential'||k==='Commercial'){
  path(hex(0,0,32),k==='Commercial'?'#598fe1aa':'#2db98eaa','#fffadb',1.4);
  ctx.fillStyle='white';ctx.font='bold 17px sans-serif';ctx.textAlign='center';ctx.fillText(k[0],0,5);return
 }
 let reach=k==='Jobs'?38:22;
 path([[-11,-6],[-reach-10,10],[-reach+8,17],[15,8],[16,-5]],'#204c513d');
 path(hex(0,0,31),'#dfd5b6','#f5eacd',1);
 path([[-18,7],[7,15],[27,9],[8,-13],[-29,-8]],'#426a654d');
 const floors=(x,y,w,d,n,roof,glass='#417689')=>{
  box(x,y,w+3,d+3,3,'#d1cfc2','#b0aa91','#978d78');
  box(x,y,w,d,n*8,roof,'#fff5da','#bdc7bd',3);
  for(let i=0;i<n;i++){
   box(x,y,w+.4,d+.4,4,glass,glass,'#285363',5+i*8);
   for(let j=0;j<w-4;j+=6){
    let a=x-w/2-d*.24+j+2,b=y-w*.105+d*.265+(j+2)*.21;
    line([a,b-5-i*8],[a,b-9-i*8],'#e6efe1',1.25)
   }
  }
  box(x,y,w+2,d+2,2.3,roof,'#f8f3df','#ced4c9',n*8+3)
 };
 if(k==='Homes'){
  for(let [x,y,n] of [[-9,-6,2],[12,0,2],[-7,8,1]]){
   floors(x,y,15,12,n,'#e5643d');
   let z=y-n*8-5;
   path([[x-11,z+1],[x-7,z-6],[x+9,z-3],[x+5,z+5]],'#ff9463');
   path([[x+5,z+5],[x+9,z-3],[x+11,z-1]],'#b94932');
   box(x-4,z-3,3,3,5,'#f5ddbe','#edc6a5','#a4604b')
  }
 }else if(k==='Jobs'){
  floors(6,-5,22,19,6,'#a0d6df','#3994aa');box(6,-5,12,9,4,'#e8f3df','#abc3bd','#799893',54);
  line([8,-62],[8,-72],'#365d67',1.5);oval(8,-72,1.5,1.5,'#ff9569');
  floors(-10,6,19,16,3,'#c2ede3','#3b889c')
 }else if(k==='Clinic'){
  floors(0,0,33,21,3,'#fffce8','#559aab');
  box(0,0,15,5,1,'#f35d54','#f35d54','#f35d54',30);box(0,0,5,15,1,'#f35d54','#f35d54','#f35d54',30)
 }else if(k==='School'){
  floors(-1,0,33,21,2,'#fbad3e','#886052');floors(-5,6,11,10,3,'#ffd160');
  line([-4,-22],[-4,-41],'#fdf8d2',1.5);path([[-4,-41],[6,-37],[-4,-34]],'#f35b42')
 }else if(k==='Power'){
  for(let i=0;i<3;i++)box(-9+i*8,7,7,14,4,'#34577e','#659da9','#244466');
  line([7,-4],[7,-45],'#fbfff3',4);line([9,-4],[8,-45],'#b8dbd3',1.8);
  for(let i=0;i<3;i++){let a=2.0944*i+.35,u=Math.cos(a),v=Math.sin(a);path([[7,-45],[7+u*7-v*3,-45+v*7+u*3],[7+u*26,-45+v*26],[7+u*9+v,-45+v*9-u]],'#fffde6','#d1e4d9',.6)}
  oval(7,-45,3.2,3.2,'#ffac48')
 }else if(k==='Water'){
  for(let x of [-7,7])line([x*1.5,5],[x,-25],'#507988',3);
  for(let j=-15;j>=-32;j--)oval(0,j,15,6,j===-32?'#a3ebef':j===-28?'#e7f8e6':'#3898bb');
  path([[-15,-32],[0,-44],[15,-32],[0,-27]],'#64cce2');path([[0,-44],[15,-32],[0,-27]],'#419abc');
  line([0,-44],[0,-48],'#345c6d',2)
 }
 pine(-21,5,14);pine(17,9,11)
}
function shore(){
 for(let [size,color,y] of [[61,'#61d7c7',14],[55,'#91ebcf',15],[50,'#d9ffe2',16],[48,'#92dbc0',16],[44,'#ecd597',15],[41,'#ffe6ab',14]]){
  ctx.beginPath();
  for(let t of tiles){let p=hex(t.x,t.y+y,size);ctx.moveTo(...p[0]);for(let a of p)ctx.lineTo(...a);ctx.closePath()}
  ctx.fillStyle=color;ctx.fill()
 }
 for(let t of tiles){
  let p=hex(t.x,t.y,40);
  for(let i=1;i<4;i++){
   let a=p[i],b=p[i+1],down=([x,y])=>[x,y+13];
   path([a,b,down(b),down(a)],['','#b5865d','#ce9961','#e2bb74'][i]);
   line(a,b,'#658e47',4)
  }
 }
}
function roads(){
 const roads=tiles.filter(t=>t.kind==='Road');
 for(let [w,c] of [[21,'#c5c9ba'],[16,'#435768'],[1.3,'#fff4c4']]){
  ctx.setLineDash(w===1.3?[5,5]:[]);
  for(let t of roads){
   let a=[t.x,t.y];
   if(w!==1.3)oval(...a,w/2,w/2,c);
   if(t.q===-5&&t.r===0)line(a,center(-5.85,0),c,w);
   for(let v of roads)if(v.id>t.id&&Math.max(Math.abs(v.q-t.q),Math.abs(v.r-t.r),Math.abs(v.q+v.r-t.q-t.r))===1)line(a,[v.x,v.y],c,w);
  }
 }
 ctx.setLineDash([]);
 for(let t of roads)if(t.id%3===1)at(t.x,t.y,()=>{box(4,2,11,7,4,'#f0703e','#dd603c','#974538');box(4,2,6,6,2,'#ffe6bc','#4a7281','#385672',4)})
}
function harbor(){
 const [x,y]=center(-5.85,0);
 at(x,y,()=>{
  for(let i=-3;i<=3;i++){
   box(-i*3,i*3.2+6,24,6,5,'#e1ab6e','#a86d44','#885734');
   if(i%3===0)for(let dx of [-11,11])box(-i*3+dx,i*3.2+6+dx*.21,3,4,9,'#ffdf9c','#754937','#57372b')
  }
  line([1,7],[1,-24],'#594b40',2);path([[1,-24],[14,-20],[1,-15]],'#ff8359');
 });
 at(329,204,()=>{
  oval(0,5,35,16,'#9ae2cd');oval(0,4,32,15,'#fff7d8');
  for(let [x,y,w] of [[-12,2,18],[12,1,21],[-6,7,23],[11,10,11],[-20,8,9]])box(x,y,w,w,7,'#809991','#60797a','#42616c');
  for(let i=0;i<40;i++)oval(0,-i-5,11-i*.105,4,Math.floor(i/10)%2?'#ed6844':'#fff4cf');
  oval(0,-45,11,4,'#233e51');box(0,-44,10,10,10,'#f4af61','#fff998','#ffbf58');
  path([[-11,-54],[0,-64],[11,-54],[0,-50]],'#a33930');path([[-11,-54],[0,-64],[0,-50]],'#ff8653');
  line([0,-64],[0,-68],'#354550',1.5)
 });
 for(let [x,y] of [[295,-218],[307,-211],[280,-209],[-365,92],[-374,99]]){
  path([[x-5,y-2],[x-2,y-2],[x,y],[x+2,y-3],[x+6,y-4]],null,'#f8ffff',1.6)
 }
}
function paint(){
 ctx=land.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 ctx.translate(ox,oy);ctx.scale(scale,scale);ctx.lineJoin='round';ctx.lineCap='round';
 boat(367,-155,.95);boat(-287,199,.72);
 shore();
 for(let t of tiles){
  let {x,y,kind:k,id}=t;
  let free=k==='Empty',ready=free&&t.connected;
  let tint=ready?'#c1d983':['#94c873','#91c673','#a6d276','#a4cf76','#99cc6c','#add578','#89c174'][id*13%7];
  path(hex(x,y,40.23),tint,'#517f5266',1);
  seed=id*17;
  for(let j=0;j<9;j++){let u=x+rand()*47-23,v=y+rand()*28-14;line([u,v],[u+rand()*3,v+.5],j%2?'#eeefa15c':'#48834b33',1.5)}
  if(ready&&mode!=='Inspect'&&mode!=='Remove'){path(hex(x,y,36),'#b9ffab66','#f9ffd5',1.8)}
  if(chosen===id||hover===id)path(hex(x,y,38),mode==='Remove'?'#ff836974':'#fff8bc72',chosen===id?'#fff':'#ffffcd',3)
 }
 roads();harbor();
 for(let t of tiles)at(t.x,t.y,()=>{
  seed=t.id*1031;
  if(t.kind==='Empty'){
   let n=t.connected?1:Math.floor(rand()*5.2);
   if(!t.connected&&Math.abs(t.r)>2)n+=2;
   if(!t.connected&&t.id%3===1){
    for(let j=0;j<11;j++)oval(-16+rand()*15,rand()*8+6,1.35,1,j%2?'#ffdb65':'#fff8b2')
   }
   for(let j=0;j<n;j++)pine(rand()*39-19,-11+j*5,11+rand()*20);
   if(t.connected){line([-4,0],[4,0],'#5a8a4c99',2);line([0,-4],[0,4],'#5a8a4c99',2)}
   else if(n<2)for(let j=0;j<3;j++)box(rand()*24-12,rand()*10-5,5,6,2+rand()*4,'#d3dbb9','#a3b29c','#819985')
  }else if(t.kind!=='Road')building(t);
  if(!t.connected&&!['Empty','Residential','Commercial'].includes(t.kind)){
   oval(20,-18,8,8,'#b53724');ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 12px sans-serif';ctx.fillText('!',20,-14)
  }
 })
}
function frame(){
 let left=document.querySelector('aside').getBoundingClientRect().right,top=90,bottom=H-124;
 scale=Math.min((W-left-50)/880,(bottom-top)/602)*zoom;
 ox=(W+left-28)/2+dx;oy=(top+bottom)/2+dy-4;paint()
}
function resize(){
 W=innerWidth;H=innerHeight;dpr=Math.min(2,devicePixelRatio);water();setup(land);frame()
}
function hit(e){
 let x=(e.clientX-ox)/scale,y=(e.clientY-oy)/scale;
 if(mode==='Inspect'||mode==='Remove'){
  const heights={Homes:22,Jobs:52,Power:48,Water:38,School:21,Clinic:28};
  const object=tiles.findLast(t=>Math.abs(x-t.x)<14 && y<t.y && t.y-y<heights[t.kind]);
  if(object)return object
 }
 return tiles.find(t=>{let a=x-t.x,b=(y-t.y)/K,u=Math.abs(a*Math.cos(A)+b*Math.sin(A)),v=Math.abs(-a*Math.sin(A)+b*Math.cos(A));return u<=34.6411&&v+u/Math.sqrt(3)<=40.001})
}
function magnify(n){zoom=n?Math.max(.6,Math.min(2.4,zoom*n)):1;if(!n)dx=dy=0;frame()}
land.onpointerdown=e=>{land.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,dx,dy,false]};
land.onpointermove=e=>{
 if(drag){
  let x=e.clientX-drag[0],y=e.clientY-drag[1];
  if(drag[4]||Math.hypot(x,y)>4){drag[4]=true;dx=drag[2]+x;dy=drag[3]+y;frame()}return
 }
 let id=hit(e)?.id;if(id!==hover){hover=id;paint()}
};
land.onpointerleave=()=>{hover=null;paint()};
land.onpointercancel=()=>drag=null;
land.onpointerup=e=>{if(drag&&!drag[4])selectTile(hit(e));drag=null};
land.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0015))};
addEventListener('resize',resize);resize();
return {magnify,render(data,id,tool){
 tiles=data.map(t=>{let [x,y]=center(t.q,t.r);return {...t,x,y}}).sort((a,b)=>a.y-b.y);
 chosen=id;mode=tool;paint()
},point(id){let t=tiles.find(t=>t.id===id);return [ox+t.x*scale,oy+t.y*scale]}};
})();
