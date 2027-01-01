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

// Blackpine trail. Optional WebGL 2 renderer, isolated from the city simulation.
function blackpine(canvas){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false});
 if(!gl)throw Error('WebGL 2 is required for the forest.');
 let seed=781;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const {sin,cos,PI,sqrt}=Math, tau=PI*2;
 function shader(type,src){
  const sh=gl.createShader(type);gl.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh
 }
 function program(v,f){
  const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p
 }
 let current;
 const loc=n=>gl.getUniformLocation(current,n);
 function use(p){gl.useProgram(current=p)}
 const T=gl.TEXTURE_2D;
 function texture(unit,w,h,depth=false,wrap=false){
  gl.activeTexture(gl.TEXTURE0+unit);const t=gl.createTexture();gl.bindTexture(T,t);
  gl.texImage2D(T,0,depth?gl.DEPTH_COMPONENT24:gl.RGBA8,w,h,0,depth?gl.DEPTH_COMPONENT:gl.RGBA,depth?gl.UNSIGNED_INT:gl.UNSIGNED_BYTE,null);
  for(let a of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(T,a,depth?gl.NEAREST:gl.LINEAR);
  for(let a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(T,a,wrap?gl.REPEAT:gl.CLAMP_TO_EDGE);
  return t
 }
 function target(color,depth){
  const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  if(color)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,T,color,0);
  else {gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)}
  if(depth)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,T,depth,0);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Unavailable render target');
  return fb
 }
 function bind(f,w,h){gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,w,h)}
 // Tileable texture, four independent channels of fine noise, terrain, grain and ridges.
 const size=512,bytes=new Uint8Array(size*size*4);
 function layer(n){
  const grid=Float32Array.from({length:n*n},random);
  return (x,y)=>{
   x*=n/size;y*=n/size;let i=x|0,j=y|0,a=x-i,b=y-j;
   a*=a*(3-2*a);b*=b*(3-2*b);
   const row=k=>grid[(k%n)*n+i%n]*(1-a)+grid[(k%n)*n+(i+1)%n]*a;
   return row(j)*(1-b)+row(j+1)*b
  }
 }
 const l=[4,8,16,32,64,128,256].map(layer);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  let j=(y*size+x)*4,n=random(),b=l[1](x,y),c=l[3](x,y),d=l[5](x,y);
  bytes[j]=255*n;bytes[j+1]=255*(.4*l[0](x,y)+.23*b+.16*l[2](x,y)+.11*c+.06*d+.04*n);
  bytes[j+2]=255*(.48*c+.3*l[4](x,y)+.14*d+.08*n);
  bytes[j+3]=255*(.62*l[5](x+20*b+3*c,y*.125)+.25*l[6](x,y*.25)+.13*n)
 }
 texture(0,size,size,false,true);gl.texSubImage2D(T,0,0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
 function mip(){gl.generateMipmap(T);gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}
 mip();
 // Paint a pine bough into an alpha-tested cutout, with hundreds of fine needles.
 const sprig=document.createElement('canvas');sprig.width=512;sprig.height=256;
 const pen=sprig.getContext('2d');
 function twig(x,y,X,Y,w,v){
  pen.strokeStyle='rgb('+v+','+v+','+v+')';pen.lineWidth=w;pen.beginPath();pen.moveTo(x,y);pen.lineTo(X,Y);pen.stroke()
 }
 for(let i=0;i<86;i++){
  let x=i*5.8,y=134+26*sin(x*.009),side=i%2?-1:1;
  let h=(1-x/515)*(.45+.55*random())*134+6,dx=h*.77,dy=side*h*.76;
  twig(x,y,x+dx,y+dy,3,105);
  for(let j=0;j<39;j++){
   let t=j/40,k=(1-t*.73)*(random()+.7)*17,u=x+t*dx,v=y+t*dy;
   twig(u,v,u+k*(j%2?1:.14),v+k*side*(j%2?.12:1),2,80+Math.floor(165*random()))
  }
  twig(x,y,x+7,134+26*sin((x+7)*.009),5,84)
 }
 texture(1,512,256);gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sprig);mip();
 // A spray of deciduous leaves. Different branch layouts share this cutout.
 pen.clearRect(0,0,512,256);
 const treeSeed=seed;
 for(let j=0;j<24;j++){
  const x=12+18*j,y=125+sin(j*.2)*20,dx=40+random()*60,dy=(j%2?1:-1)*(100-j*2);
  twig(x,y,x+dx,y+dy,3,84);
  for(let k=0;k<27;k++){
   const f=random(),u=x+dx*f+random()*53-23,v=y+dy*f+random()*59-29;
   const c=85+Math.floor(170*random());
   pen.save();pen.translate(u,v);pen.rotate(random()*5);pen.scale(.65+random()*.8,.8+random()*.6);
   pen.fillStyle='rgb('+c+','+c+','+c+')';pen.beginPath();pen.moveTo(-11,0);
   for(const pt of [[-4,-4],[-5,-8],[1,-5],[4,-9],[6,-3],[14,0],[5,4],[4,8],[0,5],[-5,8],[-4,3]])pen.lineTo(...pt);
   pen.fill();pen.restore()
  }
  twig(x-12,y,x+20,y+2,6,78)
 }
 seed=treeSeed;
 texture(9,512,256);gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sprig);mip();
 // Tangent-space normals: broad soil grain in RG and narrow bark ridges in BA.
 const normals=new Uint8Array(bytes.length);
 for(let i=0;i<bytes.length;i+=4){
  for(let channel of [2,3]){
   let dx=bytes[i+channel]-bytes[(i+4)%bytes.length+channel],dy=bytes[i+channel]-bytes[(i+size*4)%bytes.length+channel];
   const k=126/Math.hypot(120,dx,dy);
   normals[i+2*(channel-2)]=128+dx*k;normals[i+2*(channel-2)+1]=128+dy*k
  }
 }
 texture(8,size,size,false,true);gl.texSubImage2D(T,0,0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,normals);mip();
 const common=`
uniform sampler2D tex,needles,env,shade,frame,depthMap,mirrorMap,normalMap,leaves,drainMap;
uniform float time,fall,flash;
const vec3 sun=vec3(-.478,.443,.758);
vec3 autumn(float id,float offset){
 float a=clamp(.15+.8*fall+.66*(id-.5)+offset,0.,1.);
 vec3 c=mix(vec3(.053,.20,.041),vec3(.96,.56,.032),smoothstep(.0,.48,a));
 c=mix(c,vec3(.95,.173,.018),smoothstep(.46,.76,a));
 return mix(c,vec3(.49,.023,.009),smoothstep(.74,1.,a));
}
float flecks(vec3 p){
 vec2 q=p.xz-sun.xz*p.y/sun.y;
 q.x+=.13*sin(q.y*1.3+time*.75);
 return smoothstep(.38,.63,textureLod(tex,q*.044,0.).g+.075*sin(q.x*2.8+time*.3));
}
uniform vec2 resolution;
uniform bool mirrored;
uniform float aspect,yaw,pitch,storm;
uniform vec3 eye;
uniform vec3 lights[10];

const vec3 amber=vec3(1.,.39,.084);
float noise3(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 uv=i.xy+vec2(37.,17.)*i.z+f.xy+.5;
 return mix(textureLod(tex,uv/512.,0.).r,textureLod(tex,(uv+vec2(37,17))/512.,0.).r,f.z);
}
vec3 shadowPos(vec3 p){
 vec3 a=normalize(cross(sun,vec3(0,1,0)));
 p-=vec3(0,4,-34);
 return vec3(dot(a,p)/110.,dot(cross(a,sun),p)/96.,-dot(sun,p)/153.);
}
float visibility(vec3 p){
 vec3 u=shadowPos(p)*.5+.5;
 if(any(greaterThan(abs(u.xy-.5),vec2(.498))))return 1.;
 return step(u.z-.00042,texture(shade,u.xy).r);
}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float softShadow(vec3 p){
 vec3 u=shadowPos(p)*.5+.5;float sum=0.;
 if(any(greaterThan(abs(u.xy-.5),vec2(.495))))return 1.;
 for(int i=0;i<12;i++){
  float a=float(i)*2.39996;
  vec2 offset=vec2(cos(a),sin(a))*sqrt(float(i)+.5)*.00054;
  sum+=smoothstep(-.00065,.00065,texture(shade,u.xy+offset).r-u.z+.00055);
 }
 return sum/12.;
}
vec3 world(vec3 p){p.yz=rot(-pitch)*p.yz;p.xz=rot(-yaw)*p.xz;return p;}
vec3 sky(vec3 d){
 vec2 uv=vec2(atan(d.x,d.z)/6.283185+.5,asin(clamp(d.y,-1.,1.))/3.141593+.5);
 vec4 s=texture(env,uv);return s.rgb*s.a*12.;
}
vec4 packHDR(vec3 c){
 float m=clamp(ceil(max(max(c.r,c.g),c.b)*255./12.)/255.,.00393,1.);
 return vec4(c/(12.*m),m);
}
`;
 const quad=`out vec2 uv;
 void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}`;
 const skyPass=program(quad,common+`
 in vec2 uv;out vec4 color;
 void main(){
 float a=(uv.x-.5)*6.283185,b=(uv.y-.5)*3.14159;
 vec3 d=vec3(sin(a)*cos(b),sin(b),cos(a)*cos(b));
 vec3 p=d*3.4/(max(d.y,0.)+.18);
 float f=0.,amp=.52;
 for(int i=0;i<7;i++){f+=noise3(p)*amp;p=p*2.07+2.5;amp*=.5;}
 float rim=pow(max(0.,dot(d,sun)),12.);
 vec3 clouds=mix(vec3(.026,.052,.082),vec3(.56,.69,.73),smoothstep(.34,.72,f));
 clouds+=vec3(1.,.81,.58)*rim*(.32+5.*smoothstep(.48,.72,f));
 color=packHDR(mix(vec3(.6,.74,.78),clouds,smoothstep(-.03,.19,d.y)));
 }`);
 const vert=common+`
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec3 data;
 layout(location=3) in vec4 instance;
 out vec3 P,N;out vec2 st;flat out int material;flat out float variety;
 uniform bool shadow;
 void main(){
 P=position*instance.w+instance.xyz;N=normal;st=data.xy;material=int(data.z+.5);
 variety=fract(sin(dot(instance.xz,vec2(31.74,71.85)))*3141.72);
 if(material==1||material==2||material==21||material==24){
  float a=variety*6.28318;
  vec2 r=rot(a)*position.xz;
  float branch=sin(a*13.+position.y*.72);
  r*=.82+.5*fract(a*3.37);
  if(material==2||material==24)r*=1.18+.26*branch;
  P.xz=instance.xz+instance.w*(r+vec2(.071*cos(a*4.),.055*sin(a*6.))*max(0.,position.y));
  N.xz=rot(a)*normal.xz;
 }
 // Wing hinges, individual flight paths and a short double hop.
 if(material>=30&&material<=39){
  float phase=variety*6.283;
  vec3 local=position*instance.w;
  if(material<=32){
   float t=mod(time+phase,10.);
   float hop=sin(3.14159*clamp((t-3.)*2.,0.,1.))+sin(3.14159*clamp((t-3.6)*2.,0.,1.));
   local.y+=.146*hop+.006*sin(4.*time+phase);
   local.xz=rot(.47*sin(time*.85+phase)-.37)*local.xz;
   local.x+=.098*sin(time*1.21+phase);
   if(position.y>.4)local.x+=.02*sin(7.*time+phase);
  }else if(material<=35){
   float t=time*.82+phase;
   if(material!=33)local.xy=rot(sign(local.x)*(.31+.97*sin(time*29.+phase)))*local.xy;
   local+=vec3(.47*sin(t*1.21),.32*sin(2.22*t)+.063*cos(6.*t),.62*cos(t));
  }else if(material<=38){
   float t=time*.57+phase;
   if(material==37)local.xy=rot(sign(local.x)*(.15+.69*sin(time*18.+phase)))*local.xy;
   local.xz=rot(3.14159+t)*local.xz;
   local+=vec3(3.6*cos(t),.51*sin(t*2.)+.13*sin(time*6.+phase),3.6*sin(t));
  }else{
   local.xz=rot(time*1.8+phase)*local.xz;
   local+=vec3(sin(time+phase),mod(phase-time*.46,6.),.45*cos(time*.86+phase));
  }
  P=instance.xyz+local;
 }
 if(material==27)P.xz=instance.xz+rot(variety*6.283)*position.xz*instance.w;
 if(shadow){gl_Position=vec4(shadowPos(P),1.);return;}
 vec3 p=P-eye;p.xz=rot(yaw)*p.xz;p.yz=rot(pitch)*p.yz;
 gl_Position=vec4(p.x*1.56/aspect,p.y*1.56,p.z*1.002-1.0,p.z);
 }`;
 const vary=`in vec3 P,N;in vec2 st;flat in int material;flat in float variety;
 float leaf(){return material==24?texture(leaves,st).a:texture(needles,st).a;}`;
 const shadowPass=program(vert,common+vary+`void main(){if(material>=30)discard;if((material==2||material==24)&&leaf()<.39)discard;}`);

 const solid=program(vert,common+vary+`
 uniform vec2 selectedPos;uniform float planning;uniform vec4 steps[20];
 out vec4 color;
 float trail(float z){return 1.6*sin(z*.23)+.6*sin(z*.47);}
 vec3 brdf(vec3 n,vec3 v,vec3 l,float rough,vec3 base,float metal){
 vec3 h=normalize(v+l);float nh=max(0.,dot(n,h)),nl=max(0.,dot(n,l)),nv=max(.01,dot(n,v));
 float a=rough*rough,k=.5*a,D=a*a/(3.14159*pow(nh*nh*(a*a-1.)+1.,2.));
 vec3 f=mix(vec3(.04),base,metal);f+=(1.-f)*pow(1.-max(dot(h,v),0.),5.);
 return nl*(base*(1.-metal)*.3183+f*D/(4.*mix(nv,1.,k)*mix(nl,1.,k)));
 }
 void main(){
 int m=material;
 if(mirrored&&P.y<.1)discard;
 if((m==2||m==24)&&leaf()<.39)discard;
 vec3 n=normalize(N),v=normalize(eye-P);
 if(dot(n,v)<0.)n=-n;
 vec2 uv=(m==0||m>=16)?P.xz*.29:st;
 vec4 t=texture(tex,uv),detail=texture(tex,uv*4.);
 float h=t.b,rough=.65,metal=0.,wet=.0;
 vec3 base=vec3(.1);
 if(m==22&&P.z>=0.&&abs(P.x-trail(P.z))<4.)m=0;
 if(m==0){
 float edge=abs(P.x-trail(P.z))+.9*(t.g-.5);
 float puddle=1.-smoothstep(.39,.47,t.g+.12*(detail.g-.5)+.3*smoothstep(.95,1.8,edge));
 // A rain-filled depression in the trail, plus patches of standing water.
 float pool=length((P.xz-vec2(trail(P.z)-.14,4.35))*vec2(.75,.37))+.54*(t.g-.5);
 puddle=max(puddle,1.-smoothstep(.83,.96,pool));
 float boot=0.;
 for(int i=0;i<20;i++){
 vec2 q=(P.xz-steps[i].xy)*vec2(13.,6.);
 boot=max(boot,(1.-smoothstep(.7,1.,dot(q,q)))*clamp(1.-(time-steps[i].z)/20.,0.,1.));
 }
 base=mix(vec3(.21,.106,.051),vec3(.046,.094,.034),smoothstep(1.,1.65,edge))*(.22+t.b*1.25)*(.56+detail.b);
 base*=1.-.62*boot;
 vec2 terrainUV=((P.xz+vec2(8.,0.))*8.+.5)/vec2(129.,513.);
 float channel=texture(drainMap,terrainUV).r;
 float trickle=.55+.45*sin(time*4.3+length(vec2(P.x-trail(P.z),P.y))*18.+3.*t.g);
 wet=max(max(.82*boot,puddle),smoothstep(.31,.79,channel)*(.71+.29*trickle))*storm;
 rough=mix(.52,.16,wet);
 h=(t.b+.45*detail.b+.17*detail.r)*(1.-wet)*.31;
 vec2 cell=P.xz*3.,q=fract(cell)-.5;
 float phase=fract(time*1.9+texture(tex,(floor(cell)+.5)/512.).r);
 h+=.007*sin((length(q)-phase*.45)*88.)*(1.-phase)*wet*exp(-60.*pow(abs(length(q)-phase*.43),2.));
 }else if(m==1){
 h=t.a*.65+t.b*.24;rough=.61-.2*storm;
 base=mix(vec3(.024,.012,.009),vec3(.27,.16,.086),smoothstep(.22,.85,h))*(.47+t.g);
 float moss=texture(tex,vec2(P.x+P.z,P.y)*.21).g+.18*detail.b+.118*(1.-smoothstep(.1,2.2,P.y));
 base=mix(base,vec3(.061,.147,.024)*(.46+detail.b),smoothstep(.58,.79,moss));
 }else if(m==24){
 base=autumn(variety,.11*sin(P.y*1.8)+.1*(detail.g-.5))*(.28+.6*texture(leaves,st).r);
 h=0.;rough=.53;
 }else if(m==2||m==3){
 base=(m==2?vec3(.039,.128,.077)*texture(needles,st).r:vec3(.11,.225,.053))*(.55+t.g);
 if(m==2)base=mix(base,autumn(variety,-.26),.32+.49*fall);rough=.5;h=0.;
 }else if(m==4){
 base=vec3(.135,.146,.136)*(.24+t.b);h=t.b*.34;rough=.36;
 if(P.z>=0.)base=mix(base,vec3(.102,.216,.034)*(.32+detail.b),smoothstep(.43,.69,t.g+.18*n.y));
 }else if(m==5){
 // Cracked leather with polished edges and saddle stitching
 float seam=abs(fract(st.y*4.)-.5);
 float wear=smoothstep(.39,.5,seam)*(.32+detail.r)+smoothstep(.66,.82,t.g);
 base=mix(vec3(.125,.036,.012),vec3(.49,.24,.081),clamp(wear,0.,1.))*(.6+t.b);
 if(seam>.34&&seam<.38&&fract(st.x*19.)<.62)base=vec3(.72,.47,.23);
 h=.03*detail.r+.08*t.b+.1*wear;rough=.44-.17*wear;
 }else if(m==6){metal=.83;base=vec3(.42,.207,.079)*(.32+t.g);rough=.26;h=.022*t.b;}
 else if(m==7){color=packHDR(vec3(11.,5.6,1.35));return;}
 else if(m==12){color=packHDR(vec3(2.65,1.33,.49));return;}
 else if(m==13){color=packHDR(vec3(3.8,.048,.019));return;}
 else if(m>=16){
  h=.016*t.b;
  base=(m==17?vec3(.1,.46,.24):vec3(.072,.19,.094))*(.4+t.g+t.b*.35);
  if(m>=30){
   h=0.;
   if(m==30)base=mix(vec3(.17,.069,.022),vec3(.53,.34,.19),variety)*(.78+.45*detail.r);
   if(m==31)base=vec3(.89,.74,.54);
   if(m==32||m==33)base=vec3(.004,.003,.002);
   if(m==34||m==35){
    base=mix(vec3(1.,.34,.008),vec3(.1,.57,.94),step(.5,variety));
    if(st.y>.76||st.x<.08||st.x>.91)base=vec3(.029,.012,.008);
    if(st.y>.78&&fract(st.x*5.)>.72)base=vec3(.96,.88,.57);
    base*=1.65;
   }
   if(m==36)base=vec3(.053,.078,.108);
   if(m==37)base=vec3(.012,.029,.048);
   if(m==38)base=vec3(.98,.22,.017);
   if(m==39)base=autumn(variety,.18);
  }
  if(m==25){
   vec2 rock=P.xz*vec2(2.6,1.1)+.18*detail.gb;
   float split=abs(fract(rock.x+rock.y*.6+.13*t.b)-.5);
   float stain=smoothstep(.5,.72,t.g+detail.b*.18);
   base=mix(vec3(.26,.242,.20)*(.47+detail.b),vec3(.084,.17,.031),stain);
   if(split<.024&&t.g<.56)base*=.14;
   float fissure=abs(fract(P.x*1.16+P.z*.27+.088*t.g+.036*detail.g)-.5);
   base*=.12+.88*smoothstep(.003,.018,fissure);
   rough=.34;h=.13*t.b+.048*detail.r;
  }
  if(m==26)base=mix(vec3(.036,.173,.022),vec3(.21,.396,.035),variety)*(.74+.31*st.y);
  if(m==27)base=autumn(variety,.16)*(.45+.31*st.y);
  if(m==23)base=mix(vec3(.12,.22,.042),vec3(.69,.48,.1),smoothstep(9.,24.,P.x))*(.36+t.g);
  if(m==21)base=mix(vec3(.026,.126,.075),autumn(variety,-.29),.19+.39*fall)*(.46+t.g);
  if(m==22){
   float fieldNoise=texture(tex,P.xz*.012).g;
   float grain=.48*t.g+.32*t.b+.2*detail.b;
   float side=P.x+(fieldNoise-.5)*12.;
   float west=1.-smoothstep(-112.,-96.,P.z-.38*abs(P.x)+(grain-.5)*7.);
   float forest=smoothstep(-30.,-14.,P.z-5.*sin(P.x*.11)+(grain-.5)*9.);
   base=mix(vec3(.05,.137,.068),vec3(.19,.294,.105),smoothstep(-24.,-9.,side));
   base=mix(base,vec3(.51,.34,.083),smoothstep(12.,24.,side));
   base=mix(base,vec3(.044,.125,.069),forest);
   base=mix(base,vec3(.41,.313,.185),west);
   base=mix(base,vec3(.195,.213,.194),smoothstep(.11,.61,1.-n.y+P.y*.018));
   base=mix(base,vec3(.61,.479,.29),1.-smoothstep(-.93,-.08,P.y));
   base*=(.19+1.15*grain)*(.53+.94*fieldNoise);
   h=.11*detail.b+.25*t.b;rough=.82;
  }
  if(m==18||m==20){
   wet=m==20?1.:(.47+.42*t.g)*(1.-smoothstep(9.,60.,eye.y));
   base=m==20?vec3(.009,.055,.072):vec3(.048,.054,.064)*(.35+t.b);
   rough=.19;h=.013*t.r;
  }
  if(m==19)base=vec3(.28,.18,.095)*t.b;
 }else{
  base=m==8?vec3(.56,.122,.057):m==9?vec3(.84,.83,.7):m==10?vec3(.043,.074,.098):m==11?vec3(.037,.13,.2):m==14?vec3(.045,.39,.51):vec3(.96,.53,.12);
  base*=.78+.36*t.b;metal=(m==11||m==10)?.54:.07;rough=m==11?.08:.36;h=.04*t.b;
  if(m==9||m==10)base*=.8+.2*smoothstep(.01,.04,abs(fract(st.x*.8)-.5));
  if(m==8){vec2 brick=vec2(st.x*1.9+mod(floor(st.y*5.),2.)*.5,st.y*5.);if(min(fract(brick).x,fract(brick).y)<.056)base*=.56;}
 }
 vec3 dx=dFdx(P),dy=dFdy(P),s=cross(dy,n),r=cross(n,dx);
 float det=dot(dx,s);
 n=normalize(n-sign(det)*.014*(dFdx(h)*s+dFdy(h)*r)/max(.0000001,abs(det)));
 vec4 normalTex=texture(normalMap,uv)*2.-1.;
 if(m==0||m==18||m==20){
  vec2 ripple=texture(normalMap,uv*.63+time*vec2(.016,.022)).rg*2.-1.;
  vec2 slope=mix(normalTex.xy*.48,ripple*(m==20?.26:.039),wet);
  n=normalize(n+vec3(slope.x,0.,slope.y));
 }else if(m==1||m==5){
  vec3 tang=normalize(cross(n,vec3(0,1,0)));
  vec2 bump=m==1?normalTex.zw*.55:normalTex.xy*.21;
  n=normalize(n+tang*bump.x+cross(tang,n)*bump.y);
 }
 vec3 ref=reflect(-v,n);
 float fresnel=.045+.955*pow(1.-max(0.,dot(n,v)),5.);
 float vis=softShadow(P+n*.027);
 float woods=smoothstep(-5.,2.,P.z);
 float dap=woods*flecks(P);
 vec3 light=base*vec3(.32,.48,.59)*(.6+.39*n.y);
 light+=base*woods*(vec3(.37,.21,.063)+vec3(1.56,1.,.41)*dap*(.24+.76*vis))+vec3(.37,.58,.97)*base*flash;
 if(m==2||m==24)light+=base*(.26+.33*dap);
 light+=vis*brdf(n,v,sun,rough,base,metal)*vec3(3.7,3.4,2.85);
 light+=sky(ref)*fresnel*(1.-rough)*(.14+.69*wet+.27*metal);
 for(int i=0;i<10;i++){
 vec3 L=lights[i]-P;float d=dot(L,L);
 if(d<47.)light+=brdf(n,v,normalize(L),rough,base,metal)*amber*15.*(1.-smoothstep(16.,47.,d))/(.13+d);
 }
 if((m==0||m==18||m==20)&&wet>.02&&!mirrored){
  vec2 q=gl_FragCoord.xy/resolution;
  vec2 slope=rot(yaw)*n.xz;
  vec4 reflected=texture(mirrorMap,vec2(q.x,1.-q.y)+slope*.22);
  vec3 water=reflected.a>.001?reflected.rgb*reflected.a*12.:sky(ref);
  float f=.45+.47*pow(1.-max(0.,dot(n,v)),3.);
  if(m==20)water=mix(water,vec3(.017,.117,.149),.79);light=mix(light*.8,water*vec3(.91,1.08,1.18)+vec3(.019,.04,.05),wet*f);
 }
 if(m==20){
  float coast=-147.+9.*sin(P.x*.079)+4.*cos(P.x*.195)+2.*sin(P.x*.37)+.44*max(0.,P.x-10.);
  float gap=coast-P.z+1.2*t.g+.45*sin(time*1.7+P.x*.61);
  light+=vec3(.25,.46,.41)*(1.-smoothstep(.0,11.,gap))*(.44+t.b);
  light+=vec3(.57,.75,.74)*(1.-smoothstep(.14,1.1,abs(gap-2.3)))*detail.b;
 }
 if(P.z<0.&&m!=20&&P.y<.06){
  vec2 a=abs(P.xz-selectedPos);
  if(max(a.y,dot(a,vec2(.866,.5)))<5.94)light+=vec3(.12,.7,.46);
  vec2 cell=vec2(-P.x/10.392305,(P.z+66.)/12.);
  for(int k=0;k<2;k++){
   float r=floor(cell.x)+float(k),q=floor(cell.y-r*.5+.5);
   if(max(abs(r),max(abs(q),abs(q+r)))>5.)continue;
   vec2 d=abs(vec2((cell.x-r)*10.392305,(cell.y-r*.5-q)*12.));
   float edge=max(d.y,dot(d,vec2(.866025,.5)));
   light+=vec3(.16,.24,.19)*(1.-smoothstep(.035,.16,abs(edge-6.)))*planning;
  }
 }
 color=packHDR(light);
 }`);
 // Camera-facing splash particles. Positions repeat in world space around the viewer.
 const splash=program(common+`
 out float opacity;
 void main(){
 float i=float(gl_VertexID),cycle=time*1.7+i*.173;
 float t=fract(cycle);
 vec2 id=vec2(i,floor(cycle))+.5;
 vec2 r=textureLod(tex,id/512.,0.).rg;
 vec3 p=vec3(eye.x+(r.x-.5)*17.,.009+.32*t*(1.-t),eye.z+(r.y-.5)*17.)-eye;
 p.x+=t*.052;
 p.xz=rot(yaw)*p.xz;p.yz=rot(pitch)*p.yz;
 gl_Position=vec4(p.x*1.56/aspect,p.y*1.56,p.z*1.002-1.0,p.z);
 gl_PointSize=clamp(9./p.z,1.,5.);
 opacity=.4*(1.-t);
 }`,`in float opacity;out vec4 color;
 void main(){float a=1.-smoothstep(.07,.5,length(gl_PointCoord-.5));color=vec4(.49,.7,.84,a*opacity);}`);
 // Instanced streaks move through a repeating volume centered on the camera.
 const rain=program(common+`
 out float fade;
 void main(){
 float i=float(gl_InstanceID);
 vec3 a=fract(vec3(i)*vec3(.1031,.1030,.0973));
 a+=dot(a,a.yzx+33.33);a=fract((a.xxy+a.yzz)*a.zyx);
 float rate=7.+fract(a.x*21.+a.z*53.)*6.;
 vec3 span=vec3(23.,13.,23.);
 vec3 p=mod(a*span+vec3(-1.8,-rate,.32)*time-eye,span)-span*.5;
 float len=.085+.19*a.x;
 p+=float(gl_VertexID)*len*vec3(.16,1.,-.035);
 fade=(.16+.32*a.x)*(1.-smoothstep(8.,52.,eye.y))*smoothstep(0.,1.,p.y+eye.y)*smoothstep(.15,2.,length(p));
 p.xz=rot(yaw)*p.xz;p.yz=rot(pitch)*p.yz;
 gl_Position=vec4(p.x*1.56/aspect,p.y*1.56,p.z*1.002-1.0,p.z);
 }`,`uniform highp sampler2D depthMap;in float fade;out vec4 color;void main(){if(gl_FragCoord.z>texelFetch(depthMap,ivec2(gl_FragCoord.xy),0).r)discard;color=vec4(.46,.71,.87,fade);}`);
 const post=program(quad,common+`
 uniform vec3 prevEye;
 uniform vec2 prevAngle;
 uniform float shutter;
 in vec2 uv;out vec4 color;
 void main(){
 vec2 screen=uv*2.-1.;
 vec3 ray=world(vec3(screen*vec2(aspect,1.)/1.56,1.));
 float z=1./(1.002-(texture(depthMap,uv).r*2.-1.));
 float dist=min(280.,z*length(ray));ray=normalize(ray);
 vec4 sampleColor=texture(frame,uv);
 vec3 rgb=z>485.?sky(ray):sampleColor.rgb*sampleColor.a*12.;
 // Reproject the current world point into the previous camera. Reject foreground edges.
 vec3 prev=eye+ray*dist-prevEye;
 prev.xz=rot(prevAngle.x)*prev.xz;prev.yz=rot(prevAngle.y)*prev.yz;
 vec2 motion=(prev.xy*vec2(1.56/aspect,1.56)/max(.1,prev.z)-screen)*.5;
 motion*=min(shutter,.019/max(length(motion),.00001));
 if(z<122.&&length(motion)*resolution.x>.4){
  float total=1.;
  for(int j=1;j<=6;j++){
   vec2 q=uv+motion*(float(j)/6.);
   float D=1./(1.002-(texture(depthMap,q).r*2.-1.));
   float weight=1.-smoothstep(.04,.28,abs(D-z)/z);
   vec4 tap=texture(frame,q);
   rgb+=tap.rgb*tap.a*12.*weight;total+=weight;
  }
  rgb/=total;
 }
 float jitter=texture(tex,gl_FragCoord.xy/512.).r;
 // Depth neighborhood ambient occlusion, range limited to avoid halos.
 if(dist<36.){
  float occ=0.;
  for(int i=0;i<12;i++){
   float a=float(i)*2.39996+jitter*.67;
   vec2 delta=vec2(cos(a)/aspect,sin(a))*(.008+.009*float(i))/max(z,.6);
   float other=1./(1.002-(texture(depthMap,uv+delta).r*2.-1.));
   float gap=z-other;
   occ+=smoothstep(.012,.105,gap)*(1.-smoothstep(.17,.72,gap));
  }
  rgb*=1.-.86*occ/12.;
 }
 float trans=1.;vec3 scatter=vec3(0.);

 float phase=pow(max(0.,dot(ray,sun)),10.);
 for(int i=0;i<14;i++){
 float f=(float(i)+jitter)/14.;
 vec3 p=eye+ray*dist*f;
 float cloud=noise3(p*.32+vec3(time*.095,0.,0.));
 float low=exp(-max(0.,p.y)*.75);
 float density=(.011+.061*low*smoothstep(.26,.84,cloud))*(1.-smoothstep(8.,26.,p.y));
 density*=mix(1.,.068,smoothstep(3.,40.,eye.y));float loss=1.-exp(-density*dist/14.);
 vec3 tint=vec3(.175,.30,.385)+visibility(p)*vec3(.31,.295,.23)*(.58+phase*2.);
 float woods=smoothstep(-4.,2.,p.z);
 float shafts=woods*flecks(p)*(.28+.72*visibility(p));
 vec2 shaftUV=p.xz-sun.xz*p.y/sun.y;
 float band=abs(fract((shaftUV.x+.41*shaftUV.y+sin(time*.31)*.07)*.31)-.5);
 float beam=(1.-smoothstep(.018,.123,band))*smoothstep(.0,1.8,p.y)*(1.-smoothstep(4.,9.,p.y));
 tint+=vec3(1.,.76,.37)*woods*beam*3.1*(.47+.53*cloud);
 tint+=vec3(1.,.64,.21)*shafts*(.65+phase*3.2)+flash*vec3(.6,.85,1.4)*woods;
 int nearest=int(clamp(floor((p.z-.25)/5.4),0.,9.));
 vec3 delta=lights[nearest]-p;
 tint+=amber*.87/(.27+dot(delta,delta));
 scatter+=trans*loss*tint;trans*=1.-loss;
 }
 rgb=rgb*trans+scatter;
 for(int i=0;i<10;i++){
 vec3 q=lights[i]-eye;float t=dot(ray,q);
 if(t>0.&&t<dist+.3){float d=length(q-t*ray);rgb+=amber*(.54*exp(-4.5*d)+.066*exp(-1.7*d))*exp(-.042*t);}
 }
 rgb*=.89*(1.-.27*dot(screen,screen));
 rgb=max(vec3(0.),rgb);
 rgb=clamp((rgb*(2.51*rgb+.03))/(rgb*(2.43*rgb+.59)+.14),0.,1.);
 rgb=pow(rgb,vec3(.48));
 rgb=mix(vec3(dot(rgb,vec3(.22,.71,.07))),rgb,1.12);
 color=vec4(rgb+vec3(.003,.015,.023)+(jitter-.5)/190.,1.);
 }`);
 const samplers=['tex','needles','env','shade','frame','depthMap','mirrorMap','unused','normalMap','leaves','drainMap'];
 for(let p of [post,solid,skyPass,shadowPass]){
  use(p);samplers.forEach((n,i)=>gl.uniform1i(loc(n),i))
 }
 const skyTarget=target(texture(2,1536,768));
 bind(skyTarget,1536,768);use(skyPass);gl.drawArrays(gl.TRIANGLES,0,3);
 const sunTarget=target(null,texture(3,2048,2048,true));

 const groups=[];let vertices=[];
 function mesh(instances){
  const buffers=[];const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  function buf(a){const b=gl.createBuffer();buffers.push(b);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW)}
  buf(vertices);
  for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}
  buf(instances);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.FLOAT,false,16,0);gl.vertexAttribDivisor(3,1);
  groups.push([vao,vertices.length/9,instances.length/4,buffers]);vertices=[]
 }
 function face(a,b,c,d,n,m,u=1,v=1){
  for(let i of [0,1,2,0,2,3])vertices.push(...[a,b,c,d][i],...n,i===1||i===2?u:0,i>=2?v:0,m)
 }
 function tube(x,y,z,h,r,R,m,sides=10){
  const pt=(i,r,y)=>[x+r*cos(i*tau/sides),y,z+r*sin(i*tau/sides)];
  for(let j=0;j<sides;j++){
   let a=(j+.5)*tau/sides;
   face(pt(j,r,y),pt(j+1,r,y),pt(j+1,R,y+h),pt(j,R,y+h),[cos(a),(r-R)/h,sin(a)],m,m===5?1:.33,m===5?1:h*.42)
  }
 }
 function pine(lod,type=2){
  tube(0,-.4,0,15,.37,.046,1,10);
  tube(0,-.24,0,1.35,.56,.34,1);
  for(let j=0;j<lod;j++){
   let f=j/lod,y=(type===24?4.9:4.4)+13.4*f+random()*.37,a=j*2.401;
   const r=(1-f*.81)*(.96+random()*1.52)*(type===24?1.04:1),w=.28+r*.27;
   const p=(u,h,v)=>[cos(a)*u-sin(a)*v,h,sin(a)*u+cos(a)*v];
   for(let k=0;k<2;k++){
    let b=k?w:0,d=k?0:w,end=y+r*(.64*f-.33);
    face(p(0,y-d,-b),p(r,end-d,-b),p(r,end+d,b),p(0,y+d,b),[sin(a)*.5,.83,cos(a)*.5],type)
   }
  }
 }
 const trail=z=>1.6*sin(z*.23)+.6*sin(z*.47);
 // Grade a single continuous surface below the buildable district. Keep the
 // central road and trail level, with a rocky inlet and ridges beyond town.
 const blend=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
 function shoreline(X){
  return -147+9*sin(X*.079)+4*cos(X*.195)+2*sin(X*.37)+.44*Math.max(0,X-10)
 }
 // A deterministic droplet pass cuts and deposits soil on a 12.5 cm lattice.
 const cols=129, rows=513, soil=new Float32Array(cols*rows), flow=new Float32Array(cols*rows);
 const footRise=Z=>.78*blend(6.8,10.6,Z)*blend(18,12,Z)+.62*blend(26,30,Z)*blend(39,32,Z);
 const savedSeed=seed;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const X=i/8-8,Z=j/8,d=Math.abs(X-trail(Z));
  soil[j*cols+i]=.065*d+.032*sin(X*3+Z)+.018*sin(Z*2.4-X*5)+.02*random()+footRise(Z)
 }
 for(let drop=0;drop<8400;drop++){
  let pos=1+Math.floor(random()*(cols-2))+cols*(1+Math.floor(random()*(rows-2))),load=0;
  for(let step=0;step<50;step++){
   if(pos<cols||pos>=soil.length-cols||pos%cols===0||pos%cols===cols-1)break;
   let next=pos;
   for(let off of [-1,1,-cols,cols,cols+1,cols-1,1-cols,-1-cols])if(soil[pos+off]<soil[next])next=pos+off;
   flow[pos]++;
   if(next===pos){soil[pos]+=load;break}
   const capacity=(soil[pos]-soil[next])*.5*(1-step/50);
   const delta=(capacity-load)*.32;
   soil[pos]-=delta;load+=delta;pos=next
  }
 }
 seed=savedSeed;
 // Mirror the flow accumulation on the GPU so moving wet highlights follow the gullies.
 const runoff=new Uint8Array(cols*rows*4);
 for(let i=0;i<flow.length;i++)runoff[4*i]=Math.min(255,68*Math.log1p(flow[i]));
 texture(10,cols,rows);
 gl.texSubImage2D(T,0,0,0,cols,rows,gl.RGBA,gl.UNSIGNED_BYTE,runoff);
 function drainage(X,Z){
  if(Math.abs(X)>=8||Z<=0||Z>=64)return 0;
  let i=(X+8)*8,j=Z*8,k=Math.floor(j)*cols+Math.floor(i);
  i%=1;j%=1;
  const value=p=>soil[p]-.018*Math.min(3,Math.log1p(flow[p])*.72);
  let level=(value(k)*(1-i)+value(k+1)*i)*(1-j)+(value(k+cols)*(1-i)+value(k+cols+1)*i)*j;
  const d=Math.abs(X-trail(Z));
  const pool=1-blend(.72,1.19,Math.hypot((X-trail(Z)+.14)*.76,(Z-4.35)*.39));
  return blend(8,5,Math.abs(X))*blend(64,59,Z)*blend(0,1,Z)*((1-pool)*Math.max(-.013,level-.05*d)-pool*.028)
 }
 function landHeight(X,Z){
  const surf=Z-shoreline(X);
  const coast=blend(10,-8,surf);
  const edge=Math.max(Math.abs(X)-59,Math.abs(Z+66)+Math.abs(X)*.577-69);
  const ridge=blend(1,72,edge)*blend(13,65,Math.abs(X)+Math.max(0,Z-55))*blend(4,50,surf);
  const waves=sin(.062*X+.031*Z)*cos(.053*Z)+.46*cos(.147*X-.097*Z)+.18*sin(.321*X+.171*Z);
  return -.025+drainage(X,Z)+ridge*(15+7*waves)+blend(1,16,edge)*blend(5,21,Math.abs(X))*(.62+.4*waves)-coast*(2.3+.45*waves)
 }
 function district(X,Z){
  if(Z<-105+.38*Math.abs(X))return 'West Landing';
  if(Z>-23+5*sin(X*.11))return Z>=0?'Blackpine Trail':'Pine Gate';
  if(Math.abs(X)<16)return 'Lantern Row';
  return X<0?'Cedar Heights':'Amber Meadows'
 }
 const trees=[[],[]],stones=[],grass=[];
 for(let i=0;i<1900;i++){
  let z=random()*87-6,x=random()*74-37;
  if(Math.abs(x-trail(z))<2.05+random()*1.28||Math.abs(x)>z*.98+9)continue;
  if((z<4&&Math.abs(x)<4.2)||Math.hypot(x,z-41)>44)continue;
  let near=Math.abs(x)<13&&z<44;
  trees[near?0:1].push(x,landHeight(x,z),z,.49+random()*.98)
 }
 for(let i=0;i<2;i++){
  const batches=[[],[],[],[]];
  for(let j=0;j<trees[i].length;j+=4)batches[(j/4)%4].push(...trees[i].slice(j,j+4));
  for(let j=0;j<4;j++){pine(i?32:86+j*6,j===0?2:24);mesh(batches[j])}
 }
 for(let j=0;j<3200;j++){
  let z=random()*57-4,x=trail(z)+(random()<.5?-1:1)*(1.05+random()**2*10);
  grass.push(x,landHeight(x,z)-.025,z,.24+random()*.95);
  stones.push(x+random()-.5,landHeight(x,z)-.04,z,(.06+random()**4*.6)*Math.min(1,Math.abs(x-trail(z))*.6))
 }
 // Layers of distant conifers, coastal scree and meadow grasses.
 const foothills=[];
 for(let i=0;i<4500;i++){
  let X=random()*320-160,Z=random()*295-155,Y=landHeight(X,Z);
  if(Y<.24||Z-shoreline(X)<10||Math.abs(X)<36&&Z<74)continue;
  if(X>0&&Z<-30&&random()<.78)continue;
  foothills.push(X,Y-.34,Z,.27+.58*random())
 }
 for(let i=0;i<1100;i++){
  let X=random()*260-130,Z=shoreline(X)+random()*13-5;
  stones.push(X,landHeight(X,Z)-.14,Z,.4+random()**3*2.7)
 }
 for(let j=0;j<5;j++)tube(0,j*2.5,0,5.7,3.32-.48*j,.03,21,7);
 mesh(foothills);
 for(let i=0;i<18;i++){
  let a=random()*tau,h=.1+random()*.39,r=random()*.36;
  face([0,0,0],[.034,0,.02],[r*cos(a),h,r*sin(a)],[r*cos(a)*.76,h*.77,r*sin(a)*.76],[cos(a),.7,sin(a)],3)
 }
 mesh(grass);
 tube(0,-.08,0,.35,.72,.51,4,7);tube(0,.27,0,.21,.51,.001,4,7);mesh(stones);
 const lights=[],poles=[];
 for(let i=0;i<10;i++){
  let z=2.95+i*5.4,x=trail(z)+(i%2?-1:1)*1.62;
  const y=landHeight(x,z);poles.push(x,y,z,1);lights.push(x,y+1.29,z)
 }
 tube(0,-.12,0,.92,.104,.086,1);
 tube(0,.27,0,.63,.108,.108,5,8);
 for(let y of [.26,.88,.99,1.08,1.5])tube(0,y,0,.037,.139,.139,6,12);
 tube(0,.92,0,.16,.108,.201,6);
 tube(0,1.08,0,.42,.115,.115,7,12);
 for(let i=0;i<4;i++)tube(.13*cos(i*PI/2),1.08,.13*sin(i*PI/2),.43,.013,.013,6,6);
 tube(0,1.49,0,.185,.232,.04,6);tube(0,1.66,0,.069,.042,.001,6);mesh(poles);
 const point=(u,v)=>[u,landHeight(u,v),v];
 for(let X=-246;X<246;X+=2)for(let Z=-208;Z<220;Z+=2){
  if(X>=-8&&X<8&&Z>=0&&Z<64)continue;
  let a=point(X,Z),b=point(X+2,Z),c=point(X+2,Z+2),d=point(X,Z+2);
  const n=[(a[1]+d[1]-b[1]-c[1])*.25,1,(a[1]+b[1]-c[1]-d[1])*.25];
  face(a,b,c,d,n,22)
 }
 for(let Z=0;Z<64;Z+=.125)for(let X=-8;X<8;X+=.125){
  const a=point(X,Z),b=point(X+.125,Z),c=point(X+.125,Z+.125),d=point(X,Z+.125);
  face(a,b,c,d,[(a[1]+d[1]-b[1]-c[1])*4,1,(a[1]+b[1]-c[1]-d[1])*4],22)
 }
 face([-400,-1.13,-400],[400,-1.13,-400],[400,-1.13,400],[-400,-1.13,400],[0,1,0],20);
 mesh([0,0,0,1]);
 // Irregular flagstones, cracked treads and a worn gap at each pool.
 const stonesOnPath=[];
 for(let i=0;i<110;i++){
  const Z=.5+i*.55,X=trail(Z);
  const stair=Z>6.6&&Z<11||Z>26&&Z<30.5;
  if(Z>2&&Z<6||Z>18&&Z<21||Z>39&&Z<42)continue;
  const count=stair?2:3;
  for(let j=0;j<count;j++){
   if(!stair&&random()<.14)continue;
   let u=X+(j-(count-1)*.5)*(1.98/count),v=Z+(random()-.5)*.054;
   let y=Math.max(landHeight(u,v)+.041,footRise(Z)+(stair?.075:.02))+.013*random();
   let w=.96/count-.017,d=.254;
   const corners=[[-w+.06,-d],[w-.09,-d],[w,-d+.075],[w,d-.07],[w-.057,d],[-w+.04,d],[-w,d-.085],[-w,-d+.09]].map(([a,b])=>[u+a+.027*random(),y,v+b+.018*random()]);
   for(let k=0;k<8;k++){
    let a=corners[k],b=corners[(k+1)%8];
    face(a,b,[u,y,v],[u,y,v],[0,1,0],25);
    face(a,b,[b[0],y-.33,b[2]],[a[0],y-.33,a[2]],[b[2]-a[2],0,a[0]-b[0]],25)
   }
   stonesOnPath.push([u,v,w,d,y])
  }
 }
 mesh([0,0,0,1]);
 function footing(X,Z){
  let y=landHeight(X,Z);
  if(Z<=0)return y;
  for(const [u,v,w,d,t] of stonesOnPath)if(Math.abs(u-X)<w+.01&&Math.abs(v-Z)<d+.01)return Math.max(t,y);
  return y
 }
 // Paired pinnae along an arched frond.
 const ferns=[];
 for(let j=0;j<480;j++){
  const Z=random()*59,X=trail(Z)+(j%2?1:-1)*(1.21+random()**2*4.4);
  ferns.push(X,landHeight(X,Z)-.025,Z,.44+random()*.8)
 }
 for(let f=0;f<9;f++){
  const a=f*2.4,r=.54+.34*random(),h=.46+.32*random();
  const pt=(t,b)=>[r*t*cos(a)+b*sin(a),h*(1.72*t-t*t*1.29),r*t*sin(a)-b*cos(a)];
  for(let j=0;j<12;j++){
   const t=j/12;
   face(pt(t,-.009),pt(t,.009),pt(t+.09,.009),pt(t+.09,-.009),[0,1,0],26);
   for(const side of [-1,1]){
    let span=side*(.021+.093*sin(t*3.27));
    face(pt(t,0),pt(t+.055,0),pt(t+.12,span),pt(t+.05,.8*span),[.15,.95,.24],26)
   }
  }
 }
 mesh(ferns);
 const fallen=[];
 for(let i=0;i<19000;i++){
  let Z=random()*63,X=trail(Z)+(random()-.5)*10;
  if(Math.abs(X-trail(Z))<1.04&&(random()<.79||Z>2&&Z<6))continue;
  fallen.push(X,footing(X,Z)+.011+random()*.016,Z,.58+random()*1.24)
 }
 for(let k=-1;k<=1;k+=2){
  face([0,0,-.09],[k*.037,.008,-.034],[k*.05,.003,.028],[0,.013,.101],[0,1,0],27);
  face([0,0,-.09],[0,.013,.101],[k*.056,.006,-.022],[k*.027,.005,-.048],[0,1,0],27)
 }
 mesh(fallen);
 // Small original animal meshes. The body parts use their own material IDs.
 function ovalBody(x,y,z,w,h,d,m,lean=0){
  const p=(a,b)=>[x+w*cos(a)*cos(b)+lean*sin(b),y+h*sin(b),z+d*sin(a)*cos(b)];
  for(let i=0;i<10;i++)for(let j=0;j<6;j++){
   const u=i*tau/10,v=(j/6-.5)*PI,U=u+tau/10,V=v+PI/6;
   face(p(u,v),p(U,v),p(U,V),p(u,V),[cos(u+.31)*cos(v+.26),sin(v+.26),sin(u+.31)*cos(v+.26)],m)
  }
 }
 ovalBody(0,.176,.04,.148,.164,.23,30);
 ovalBody(0,.3,-.126,.116,.117,.124,30);
 ovalBody(0,.26,-.225,.067,.047,.054,31);
 ovalBody(0,.28,-.276,.018,.014,.011,32);
 ovalBody(0,.166,.263,.055,.056,.057,31);
 for(const side of [-1,1]){
  ovalBody(side*.072,.46,-.105,.039,.153,.031,30,side*.034);
  ovalBody(side*.072,.465,-.134,.021,.119,.011,31,side*.034);
  ovalBody(side*.072,.321,-.222,.015,.017,.014,32);
  ovalBody(side*.073,.048,-.103,.043,.046,.088,31);
  ovalBody(side*.12,.116,.078,.073,.106,.123,30)
 }
 const rabbits=[];
 for(const [Z,offset] of [[3.72,-1.07],[7.75,.87],[14,-.79],[23,1.16],[32,-1],[45,.82]]){
  let X=trail(Z)+offset;rabbits.push(X,footing(X,Z)+.022,Z,1.04+random()*.22)
 }
 mesh(rabbits);
 ovalBody(0,0,0,.012,.015,.068,33);
 for(let side of [-1,1]){
  face([0,0,-.045],[0,0,.025],[side*.102,0,.02],[side*.126,.012,-.108],[0,1,0],34);
  face([0,0,.014],[0,0,.072],[side*.069,.01,.103],[side*.095,0,.014],[0,1,0],35)
 }
 const flies=[];
 for(let i=0;i<51;i++){
  let Z=2.6+random()*49;
  flies.push(trail(Z)+(i%2?1:-1)*(.63+random()*1.52),.78+random()*1.13+footRise(Z),Z,.58+random()*.45)
 }
 mesh(flies);
 ovalBody(0,0,0,.09,.096,.204,36);
 ovalBody(0,.047,-.133,.084,.086,.095,36);
 ovalBody(0,-.022,-.103,.074,.071,.088,38);
 ovalBody(0,.042,-.23,.023,.019,.052,38);
 for(let side of [-1,1])face([side*.046,0,-.104],[side*.041,0,.121],[side*.29,.005,.17],[side*.475,.047,.014],[0,1,0],37);
 face([-.035,.01,.12],[.035,.01,.12],[.086,.047,.31],[-.086,.047,.31],[0,1,0],37);
 mesh([1.24,2.67,7,1,.27,2.78,9,1,-.64,3.1,13,.87,1,2.51,25,1,-2,2.82,36,.94,0,2.6,43,1]);
 face([0,0,-.079],[-.038,.005,.005],[0,.03,.09],[.04,.033,0],[0,1,0],39);
 const drifting=[];
 for(let i=0;i<176;i++)drifting.push(random()*13-6.5,.13,random()*55,.6+random()*.84);
 mesh(drifting);
 const fixed=groups.length,cityLamps=[],walls=[];
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const captions=[[-42,-70],[41,-68],[-24,-125],[6,14]].map(([X,Z])=>{
  const el=document.createElement('span');
  el.textContent=district(X,Z);el.className='landName';
  by('bayHUD').append(el);
  return {X,Z,el}
 });
 function projectNames([X,Y,Z,yaw,pitch],zoomLevel){
  const opacity=mode==='Inspect'?blend(.68,.96,zoomLevel):0;
  for(const label of captions){
   const dx=label.X-X,dz=label.Z-Z,dy=landHeight(label.X,label.Z)-Y-3;
   const f=dx*sin(yaw)+dz*cos(yaw);
   const depth=f*cos(pitch)+dy*sin(pitch);
   if(depth<1||!opacity){label.el.hidden=true;continue}
   const scale=innerHeight*.78/depth;
   const u=innerWidth*.5+(dx*cos(yaw)-dz*sin(yaw))*scale;
   const v=innerHeight*.5-(dy*cos(pitch)-f*sin(pitch))*scale;
   label.el.hidden=u<325||u>innerWidth-85||v<100||v>innerHeight-160;
   label.el.style.opacity=opacity;
   label.el.style.transform='translate('+u+'px,'+v+'px) translate(-50%,-50%) scale('+(.86+.14*opacity)+')'
  }
 }
 const centers=t=>[-10.392305*t.r,12*(t.q+t.r/2)-66];
 let plots=[],lastCity='',focus=[-1000,-1000],hoverId=0;
 function box(x,y,z,w,h,d,m){
  const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,u=y+h;
  for(let X of [a,b])face([X,y,c],[X,y,e],[X,u,e],[X,u,c],[X===a?-1:1,0,0],m,d,h);
  for(let Z of [c,e])face([a,y,Z],[b,y,Z],[b,u,Z],[a,u,Z],[0,0,Z===c?-1:1],m,w,h);
  face([a,u,c],[b,u,c],[b,u,e],[a,u,e],[0,1,0],m,w,d);
  face([a,y,c],[b,y,c],[b,y,e],[a,y,e],[0,-1,0],m,w,d)
 }
 function disk(x,y,z,r,m,n=16){
  const pt=i=>[x+r*cos(i*tau/n),y,z+r*sin(i*tau/n)];
  for(let j=0;j<n;j++)face([x,y,z],pt(j),pt(j+1),[x,y,z],[0,1,0],m)
 }
 function paving(x,z,X,Z,w,y,m){
  let a=Math.atan2(Z-z,X-x),u=sin(a)*w/2,v=-cos(a)*w/2;
  face([x-u,y,z-v],[x+u,y,z+v],[X+u,y,Z+v],[X-u,y,Z-v],[0,1,0],m)
 }
 function block(t){
  let {x,z,kind:k}=t;
  const lamp=t.connected?12:10;
  for(let i of [-1,1]){
   box(x+i*4.97,-.075,z,2.06,.182,2.88,4);
   for(let j of [-1,1]){box(x+i*4.1,.23,z+j*2.79,.74,.64,1.38,10);box(x+i*4.1,.85,z+j*2.79,.66,.48,1.26,17)}
  }
  walls.push([x,z,4.25,4.25]);
  box(x,-.13,z,9,.375,9,4);
  if(k==='Power'){
   tube(x,.2,z,13,.53,.24,9);box(x,13,z,1,.8,1.8,9);
   for(let i=0;i<3;i++){
    let a=i*tau/3+.44;
    const pt=(u,v)=>[x+u*cos(a)-v*sin(a),13.28+u*sin(a)+v*cos(a),z-.98];
    face(pt(0,-.18),pt(5,-.07),pt(5,.04),pt(1,.48),[0,0,-1],9)
   }
   box(x,13,z-1,.54,.52,.4,13);
   for(let i of [-1,1])box(x+i*2,.25,z,1.8,1.65,4,10);
   return
  }
  if(k==='Water'){
   for(let i of [-2,2])for(let j of [-2,2])box(x+i,.2,z+j,.36,6,.36,6);
   tube(x,5,z,1,1.7,3.4,10,24);tube(x,6,z,4,3.4,3.4,14,24);
   for(let y of [6,7.2,9.9])tube(x,y,z,.19,3.48,3.48,9,24);
   tube(x,10,z,1.6,3.65,.01,10,24);box(x,11.5,z,.2,.25,.2,13);return
  }
  const office=k==='Jobs',clinic=k==='Clinic',school=k==='School';
  const floors=office?6+t.id%3:clinic?3:2,top=floors*2.75+.24;
  const wall=office?10:clinic?9:school?15:8;
  box(x,.22,z,7.3,top-.22,7.3,wall);
  for(let j=0;j<floors;j++){
   let y=.24+j*2.75;
   box(x,y,z,7.65,.18,7.65,office?14:4);
   for(let i of [-1,1])for(let d=-2;d<=2;d++){
    const win=((j*31+d*13+t.id+i+200)%7<4)?lamp:11;
    for(let side of [0,1]){
     let a=side?d*1.39:i*3.67,b=side?i*3.67:d*1.39;
     let door=d===0&&!j;
     box(x+a,y+(door?.16:.74),z+b,side?1.13:.12,door?2.22:1.39,side?.12:1.13,door?11:win);
     box(x+a,y+.66,z+b,side?1.27:.27,.09,side?.27:1.27,10)
    }
   }
  }
  box(x,top,z,8,.39,8,10);
  if(k==='Homes'){
   for(let i of [-1,1]){
    face([x+i*4.2,top+.28,z-4.2],[x+i*4.2,top+.28,z+4.2],[x,top+2.8,z+4.2],[x,top+2.8,z-4.2],[i*.51,.86,0],8,7,5);
    face([x-4,top,z+i*4],[x+4,top,z+i*4],[x,top+2.8,z+i*4],[x,top+2.8,z+i*4],[0,0,i],8)
   }
   box(x+1.9,top,z+1,.8,2.65,.8,8)
  }else if(clinic){
   box(x,top+.45,z,5,.14,1.35,13);box(x,top+.45,z,1.35,.15,5,13);
   for(let i of [-1,1]){box(x+3.8*i,top-1.4,z,.22,.53,2.4,13);box(x+3.8*i,top-2.35,z,.23,2.4,.52,13)}
  }else{
   box(x,top+.36,z,3.7,1.28,3,wall);tube(x,top+1.5,z,3,.07,.045,6);
   box(x+.7,top+3.55,z,1.46,.88,.08,school?13:14)
  }
  for(let i of [-1,1]){
   box(x+i*4,2.68,z,1.7,.17,3.5,14);
   box(x+i*4,2.58,z,1.5,.095,3.1,lamp)
  }
 }
 function sync(){
  const key=JSON.stringify(data.tiles);
  if(lastCity===key)return;
  lastCity=key;
  for(const [vao,,,buffers] of groups.splice(fixed)){
   gl.deleteVertexArray(vao);buffers.forEach(b=>gl.deleteBuffer(b))
  }
  plots=data.tiles.map(t=>{let [x,z]=centers(t);return {...t,x,z}});
  seed=238;walls.length=cityLamps.length=0;
  let pines=[],tufts=[];
  // Conifer crowns retain volume at map distances.
  for(const t of plots){
   const {x,z,kind:k}=t;
   if(k==='Residential'||k==='Commercial')disk(x,.012,z,6.9,k==='Residential'?17:14,6);
   if(k==='Road'||!['Empty','Residential','Commercial'].includes(k))disk(x,.001,z,6.93,16,6);
   if(k==='Road'){
    disk(x,.025,z,2.68,18);
    for(const v of plots){
     if(v.kind!=='Road'||v.id<=t.id||Math.hypot(x-v.x,z-v.z)>12.01)continue;
     paving(x,z,v.x,v.z,5.36,.023,18);
     for(let j=1;j<12;j+=3){
      let a=(v.x-x)/12,b=(v.z-z)/12;
      paving(x+a*j,z+b*j,x+a*(j+1.4),z+b*(j+1.4),.115,.049,15)
     }
    }
    if(t.r===0){
     for(let i of [-1,1]){
      box(i*2.82,0,z,.26,.145,12,9);
      for(let j=0;j<8;j++)box(i*3.94,0,z-5.25+j*1.5,1.96,.126,1.476,4);
      if(t.q%2===0){
       for(let j=0;j<3;j++)box(i*4.39,.54+j*.1,z,.34,.075,2,8);
       for(let j of [-.77,.77])box(i*4.39,.13,z+j,.12,.47,.11,10)
      }
     }
     if(t.q===-1||t.q===2)for(let j=-3;j<=3;j++)box(j*.71,.037,z+2.9,.43,.032,1.68,9)
    }
    const X=x+(t.id%2?3.32:-3.32);
    tube(X,0,z,3.83,.095,.059,10);
    box(X,3.8,z,.67,.16,.67,10);box(X,3.22,z,.38,.58,.38,t.connected?7:13);
    if(t.connected)cityLamps.push([X,3.45,z])
   }else if(k==='Empty'){
    const region=district(x,z);
    const count=region==='Amber Meadows'?105:region==='West Landing'?19:38;
    for(let j=0;j<count;j++){
     const theta=random()*tau,r=5.8*sqrt(random());
     const X=x+r*cos(theta),Z=z+r*sin(theta);
     if(Math.abs(X)>3.3)tufts.push(X,landHeight(X,Z)-.028,Z,.3+random()*.68)
    }
    for(let j=0;j<(t.connected?2:region==='Amber Meadows'?1:region==='West Landing'?3:8);j++){
     let a=random()*tau,r=2.4+2.85*random();
     let X=x+r*cos(a),Z=z+r*sin(a);
     if(Math.abs(X)>2.9||Z<-126)pines.push(X,landHeight(X,Z),Z,.18+random()*(t.connected?.14:region==='Cedar Heights'?.6:.38))
    }
   }else if(!['Residential','Commercial'].includes(k))block(t)
  }
  // The historic footpath continues past the last buildable road.
  for(let t of plots.filter(t=>t.r===0&&t.kind==='Empty'))paving(0,t.z-6,0,t.z+6,3.1,.064,19);
  tube(-8,-1.3,-129,1.34,4.45,4,4,18);disk(-8,.04,-129,4,4);tube(-8,0,-129,10,2,1.15,9);tube(-8,5,-129,1.8,1.65,1.48,8);
  tube(-8,10,-129,.5,1.9,1.9,10);tube(-8,10.5,-129,1.7,1,1,7);tube(-8,12.2,-129,1.5,1.85,.03,8);
  walls.push([-8,-129,2,2]);
  mesh([0,0,0,1]);pine(48);
  for(let j=0;j<6;j++)tube(0,2.4+j*1.96,0,4.6,2.9-.37*j,.035,21,9);
  if(pines.length)mesh(pines);else vertices=[];
  for(let j=0;j<9;j++){
   const a=j*2.4,r=.08+random()*.29,h=.18+random()*.37;
   face([0,0,0],[.07,0,.03],[cos(a)*r,h,sin(a)*r],[cos(a)*r*.81,h*.77,sin(a)*r*.83],[cos(a),.73,sin(a)],23)
  }
  if(tufts.length)mesh(tufts);else vertices=[];
  bind(sunTarget,2048,2048);draw(shadowPass)
 }

 function draw(p){
  use(p);gl.enable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform1i(loc('shadow'),p===shadowPass?1:0);
  for(let [vao,n,count] of groups){gl.bindVertexArray(vao);gl.drawArraysInstanced(gl.TRIANGLES,0,n,count)}
  gl.bindVertexArray(null);gl.disable(gl.DEPTH_TEST)
 }
 bind(sunTarget,2048,2048);draw(shadowPass);
 let previous;
 let w,h,fb,mirror,clock=0,z=0,look=0,tilt=-.038,last=0,walk=0,stride=0,token,stepIndex=0;
 let steps=new Float32Array(80).fill(-100);
 const keys=new Set();
 function resize(){
  if(fb){gl.deleteFramebuffer(fb);gl.deleteFramebuffer(mirror);for(let i of [4,5,6,7]){gl.activeTexture(gl.TEXTURE0+i);gl.deleteTexture(gl.getParameter(gl.TEXTURE_BINDING_2D))}}
  w=canvas.width=Math.min(1600,innerWidth);h=canvas.height=Math.round(w*innerHeight/innerWidth);
  fb=target(texture(4,w,h),texture(5,w,h,true));
  mirror=target(texture(6,w>>1,h>>1),texture(7,w>>1,h>>1,true))
 }
 function tick(now){
  const dt=Math.min(.07,(now-last)/1000);last=now;
  clock+=dt;
  if(!data){token=requestAnimationFrame(tick);return}
  sync();
  if(!fb||w!==Math.min(1600,innerWidth)||Math.abs(w*innerHeight/innerWidth-h)>1)resize();
  // Exact damped spring, stable even when scroll events arrive between frames.
  const offset=level-targetLevel,rate=10,decay=Math.exp(-rate*dt);
  const impulse=zoomSpeed+rate*offset;
  level=targetLevel+(offset+impulse*dt)*decay;
  zoomSpeed=(zoomSpeed-rate*impulse*dt)*decay;
  if(reducedMotion.matches||(Math.abs(level-targetLevel)<.001&&Math.abs(zoomSpeed)<.02)){
   level=targetLevel;zoomSpeed=0
  }
  const flying=level>.06;
  const run=keys.has('shift')?9:4.1;
  if(!flying&&!document.querySelector('dialog').open){
   let forward=+keys.has('w')-keys.has('s'),side=+keys.has('d')-keys.has('a');
   if(walk){
    if(z>44)walk=0;
    else{
     const aim=z<-3?0:trail(z+2);
     const wanted=Math.atan2(aim-x,2);
     look+=Math.atan2(sin(wanted-look),cos(wanted-look))*dt*5;
     forward=1
    }
   }
   const dx=run*dt*(forward*sin(look)+side*cos(look)),dz=run*dt*(forward*cos(look)-side*sin(look));
   let before=x,prior=z;
   if(pass(x+dx,z))x+=dx;
   if(pass(x,z+dz))z+=dz;
   stride+=Math.hypot(x-before,z-prior);
   if(stride>.51){stride=0;steps.set([x+(stepIndex%2?.12:-.12),z,clock,1],4*(stepIndex++%20))}
   if(walk&&z===prior&&x===before&&dt>0){walk=0;notify('Path blocked. Walk around the obstacle with WASD.')}
  }
  const yaw=look+Math.atan2(sin(-PI/2-look),cos(-PI/2-look))*Math.min(1,level*1.4);
  const angle=tilt+(-1.19-tilt)*Math.min(1,Math.pow(level,.59));
  const height=1.68+level*level*142+Math.max(landHeight(x,z),z>0?footRise(z)+.058:-.025)*(1-level);
  const backDistance=(height-1.68)*.4;
  const travel=blend(.12,1,level);
  const cx=x+(panX-x)*travel,cz=z+(panZ-z)*travel;
  const camera=[cx-backDistance*sin(yaw),height,cz-backDistance*cos(yaw),yaw,angle];
  const all=[...cityLamps];
  for(let i=0;i<lights.length;i+=3)all.push(lights.slice(i,i+3));
  const nearLights=all.sort((a,b)=>(a[0]-cx)**2+(a[2]-cz)**2-(b[0]-cx)**2-(b[2]-cz)**2).slice(0,10).flat();
  const chosen=plots.find(t=>t.id===(hoverId||selected));
  focus=chosen?[chosen.x,chosen.z]:[-1000,-1000];
  lastCamera=camera;
  projectNames(camera,level);
  const zoomReadout=by('zoomReadout');
  if(zoomReadout){
   zoomReadout.style.setProperty('--progress',100*level+'%');
   const name=level>.74?'Overview':level>.39?'District':level>.095?'Rooftops':'Street';
   if(zoomReadout.firstChild.textContent!==name)zoomReadout.firstChild.textContent=name;
  }
  document.body.classList.toggle('street',targetLevel<.1);
  const title=document.querySelector('#district');
  const zone=district(x,z);
  if(title.textContent!==zone){
   title.textContent=zone;
   if(!reducedMotion.matches)title.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:460,easing:'ease-out'})
  }


  previous??=camera;
  for(let p of [solid,splash,post,rain]){
   use(p);gl.uniform1f(loc('time'),clock);gl.uniform1f(loc('storm'),1);
   gl.uniform1f(loc('fall'),Math.min(1,.44+clock*.004));
   gl.uniform1f(loc('flash'),reducedMotion.matches?0:Math.exp(-(((clock%21)-15)**2)/.087));
   gl.uniform1f(loc('aspect'),w/h);gl.uniform1f(loc('yaw'),yaw);gl.uniform1f(loc('pitch'),angle);
   const height=camera[1];
   gl.uniform2f(loc('resolution'),w,h);
   gl.uniform3f(loc('eye'),camera[0],height,camera[2]);
   gl.uniform3fv(loc('lights'),nearLights);
   if(p===solid){
    gl.uniform4fv(loc('steps'),steps);gl.uniform2fv(loc('selectedPos'),focus);gl.uniform1f(loc('planning'),Math.min(1,height/65));
    gl.uniform1i(loc('mirrored'),1);
    gl.uniform1i(loc('mirrorMap'),0);
    gl.uniform1f(loc('pitch'),-angle);
    gl.uniform3f(loc('eye'),camera[0],-height,camera[2]);
    bind(mirror,w>>1,h>>1);draw(p);
    gl.uniform1i(loc('mirrored'),0);
    gl.uniform1i(loc('mirrorMap'),6);
    gl.uniform1f(loc('pitch'),angle);
    gl.uniform3f(loc('eye'),camera[0],height,camera[2]);
    bind(fb,w,h);draw(p)
   }
   else if(p===splash||p===rain){
    if(p===rain)gl.uniform1i(loc('depthMap'),5);else gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);gl.depthMask(false);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ZERO,gl.ONE);
    if(p===splash)gl.drawArrays(gl.POINTS,0,1850);else gl.drawArraysInstanced(gl.LINES,0,2,12000);
    gl.disable(gl.BLEND);gl.depthMask(true);gl.disable(gl.DEPTH_TEST)
   }else {
    gl.uniform3fv(loc('prevEye'),previous.slice(0,3));
    gl.uniform2fv(loc('prevAngle'),previous.slice(3));
    gl.uniform1f(loc('shutter'),matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.min(.75,.009/Math.max(.001,dt)));
    bind(null,w,h);gl.drawArrays(gl.TRIANGLES,0,3);previous=camera
   }
  }
  token=requestAnimationFrame(tick)
 }
 let x=0,level=1,targetLevel=1,zoomSpeed=0,panX=6,panZ=-82,lastCamera,drag;
 z=-97;
 function pass(X,Z){
  if(Z>0)return Z<70&&Math.abs(X)<32;
  return Math.abs(X)<72&&Z>shoreline(X)+3&&!walls.some(([u,v,w,d])=>Math.abs(X-u)<w&&Math.abs(Z-v)<d)
 }
 function aimAt(e){
  if(!lastCamera)return;
  const [X,Y,Z,a,b]=lastCamera;
  const u=(e.clientX*2-innerWidth)/innerHeight/1.56,v=(1-e.clientY*2/innerHeight)/1.56;
  const dy=v*cos(b)+sin(b),dz=cos(b)-v*sin(b);
  if(dy>=0)return;
  const rx=u*cos(a)+dz*sin(a),rz=dz*cos(a)-u*sin(a);
  // Pick the nearest solid facade or roof before intersecting the parcel plane.
  let best=-Y/dy,hit=null;
  for(const t of plots){
   const height=({Jobs:2.75*(6+t.id%3)+.64,Homes:7,Clinic:8.9,School:6.3,Power:13,Water:11})[t.kind];
   if(!height)continue;
   const radius=t.kind==='Power'?.74:3.77;
   const axis=(offset,dir)=>[(offset-radius)/(dir||1e-9),(offset+radius)/(dir||1e-9)].sort((a,b)=>a-b);
   const [x0,x1]=axis(t.x-X,rx),[z0,z1]=axis(t.z-Z,rz);
   const near=Math.max(0,x0,z0,(height-Y)/dy);
   if(near<Math.min(best,x1,z1)){hit=t;best=near}
  }
  if(hit)return hit;
  let A=X-Y*rx/dy,B=Z-Y*rz/dy;
  return plots.find(t=>{let p=Math.abs(A-t.x),q=Math.abs(B-t.z);return q<=6&&p*.866+q*.5<=6})
 }
 function zoom(n){
  hoverId=0;by('tip').hidden=true;
  walk=0;
  if(n===1){if(location.hash==='#street'||location.hash==='#forest')window.history.replaceState(null,'',location.pathname+location.search);panX=6;panZ=-82;tilt=-.038;look=0}
  if(n<.1&&targetLevel>=.1){by("tip").hidden=true;
   const t=plots.find(t=>t.id===selected);
   if(t){const road=plots.filter(v=>v.kind==='Road').sort((a,b)=>Math.hypot(a.x-t.x,a.z-t.z)-Math.hypot(b.x-t.x,b.z-t.z))[0];x=road.x;z=road.z;look=Math.atan2(t.x-x,t.z-z)}
   if(!pass(x,z)){x=0;z=-126}
   pause();hoverId=0
  }
  targetLevel=n<.1?0:Math.min(1,n);
  if(targetLevel>0)document.body.classList.remove('cinema')
 }
 function go(where){
  selected=0;choose('Inspect');zoom(0);look=0;tilt=-.038;x=0;
  z=where==='forest'?0:-97;if(!pass(x,z))z=-126
 }
 let wheelGoal=1,wheelTime=0;
 canvas.onwheel=e=>{
  e.preventDefault();
  if(!e.deltaY)return;
  const now=performance.now();
  if(now-wheelTime>220)wheelGoal=targetLevel;
  wheelTime=now;
  const delta=e.deltaY*(e.deltaMode===1?20:e.deltaMode===2?300:1);
  wheelGoal=Math.max(0,Math.min(1,wheelGoal+Math.sign(delta)*Math.min(.22,Math.abs(delta)*.0025)));
  zoom(wheelGoal);
  const bar=by('zoomReadout');
  bar.classList.add('visible');
  clearTimeout(bar.hideTimer);bar.hideTimer=setTimeout(()=>bar.classList.remove('visible'),1100)
 };
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,0];canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{
  if(!drag){
   const hit=targetLevel&&Math.abs(level-targetLevel)<.02?aimAt(e):null;hoverId=hit?.id||0;
   const tip=by('tip');tip.hidden=!hit;
   if(hit){tip.textContent=district(hit.x,hit.z)+' · '+hit.kind+' '+hit.id+(hit.kind==='Empty'&&hit.connected?' · Buildable':!hit.connected&&hit.kind!=='Empty'?' · No access':'');tip.style.left=e.clientX+15+'px';tip.style.top=e.clientY+16+'px'}
   return
  }
  let dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag=[e.clientX,e.clientY,drag[2]+Math.hypot(dx,dy)];
  if(!targetLevel){walk=0;look+=dx*.004;tilt=Math.min(1.22,Math.max(-1.24,tilt-dy*.004))}
  else{panZ-=dx*.16*level;panX+=dy*.16*level}
 };
 canvas.onpointercancel=()=>drag=null;
 canvas.onpointerup=e=>{if(drag&&drag[2]<5&&level>.15)selectTile(aimAt(e));drag=null};
 canvas.onpointerleave=()=>{hoverId=0;by("tip").hidden=true};
 window.addEventListener('blur',()=>{keys.clear();walk=0});
 for(let type of ['keydown','keyup'])window.addEventListener(type,e=>{
  const k=e.key.toLowerCase(),down=type==='keydown';
  if(!down)keys.delete(k);
  if(document.querySelector('dialog').open||e.ctrlKey||e.metaKey||e.altKey)return;
  if(targetLevel>0)return;
  e.stopImmediatePropagation();
  if(k==='enter'||k==='tab')return;
  e.preventDefault();if(!down||e.repeat)return;
  keys.add(k);
  if('wasd'.includes(k))walk=0;
  if(k==='escape'||k==='home')zoom(1);
  if(k===' ')walk=1-walk;
  if(k==='h')document.body.classList.toggle('cinema');
  if(k==='r')go('city');
  if(k==='e')stories(closest());
 },true);
 function closest(){
  if(z>0)return {kind:'Forest',id:0};
  return plots.filter(t=>!['Empty','Road'].includes(t.kind)).sort((a,b)=>Math.hypot(x-a.x,z-a.z)-Math.hypot(x-b.x,z-b.z))[0]
 }
 by('streetBtn').onclick=()=>{if(selected)zoom(0);else go('city')};by('enterForest').onclick=()=>go('forest');
 by('overhead').onclick=()=>zoom(1);by('storyBtn').onclick=()=>stories(closest());
 by('journal').onclick=()=>stories(plots.find(t=>t.id===selected)||plots.find(t=>t.kind==='Homes'));
 scene.magnify=n=>zoom(!n?1:targetLevel+(n<1?.14:-.14));
 function route(){if(location.hash==='#forest')go('forest');else if(location.hash==='#street')go('city');else zoom(1)}
 window.addEventListener('hashchange',route);
 if(location.hash)queue.then(route);
 token=requestAnimationFrame(tick)
}
// Optional synthesized ambience. No media files, permissions or network requests.
function wildlifeSounds(button){
 let ctx,master,timer,enabled=false;
 function chirp(){
  if(!enabled)return;
  const start=ctx.currentTime+.05, pitch=1750+Math.random()*1450;
  const pan=ctx.createStereoPanner();pan.pan.value=Math.random()*1.4-.7;pan.connect(master);
  const count=2+Math.floor(Math.random()*3);
  for(let i=0;i<count;i++){
   const osc=ctx.createOscillator(),gain=ctx.createGain(),t=start+.158*i;
   const f=pitch*(1+.09*i);
   osc.frequency.setValueAtTime(f,t);
   osc.frequency.exponentialRampToValueAtTime(f*1.28,t+.057);
   osc.frequency.exponentialRampToValueAtTime(f*.85,t+.124);
   gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.036,t+.018);
   gain.gain.exponentialRampToValueAtTime(.0001,t+.126);
   osc.connect(gain).connect(pan);osc.start(t);osc.stop(t+.14)
  }
  timer=setTimeout(chirp,3100+Math.random()*4600)
 }
 function init(){
  ctx=new AudioContext();master=ctx.createGain();master.gain.value=.46;master.connect(ctx.destination);
  const noise=ctx.createBuffer(2,ctx.sampleRate*5,ctx.sampleRate);
  for(let c=0;c<2;c++){
   const samples=noise.getChannelData(c);
   for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*.18
  }
  const rain=ctx.createBufferSource();rain.buffer=noise;rain.loop=true;
  const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=2500;
  rain.connect(filter).connect(master);rain.start()
 }
 function set(on){
  if(!ctx&&on)init();
  enabled=on;clearTimeout(timer);
  if(on){ctx.resume();chirp()}else if(ctx)ctx.suspend();
  button.setAttribute('aria-pressed',String(on));button.textContent='Nature sounds · '+(on?'On':'Off')
 }
 button.onclick=()=>set(!enabled);
 new MutationObserver(()=>{if(enabled&&!document.body.classList.contains('street'))set(false)}).observe(document.body,{attributes:true,attributeFilter:['class']});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&enabled)set(false)})
}
function startBay(){
 const root=document.createElement('div');root.id='bayHUD';
 root.innerHTML='<div id="zoomReadout"><span>Overview</span><i></i></div><div id="tip" hidden></div><div id="cityButtons"><button id="streetBtn">Street level ↓</button><button id="journal">Bay stories</button></div><div id="walkHUD"><div><small>BRACKEN BAY</small><h1 id="district">Lantern Row</h1></div><button id="forestAudio" aria-pressed="false">Nature sounds · Off</button><button id="storyBtn">Nearby story · E</button><button id="overhead">↑ City map</button></div><div id="directions">WASD to walk　 ·　 Drag to look　 ·　 Space to follow the trail　 ·　 H to hide controls</div>';
 document.body.append(root);
 wildlifeSounds(by('forestAudio'));
 const canvas=document.createElement('canvas');canvas.id='bay';document.body.insertBefore(canvas,document.querySelector('header'));
 try{blackpine(canvas)}catch(e){console.error(e);canvas.remove();root.remove();by('enterForest').hidden=true;notify('WebGL unavailable. Using the 2D map.',true)}
}
window.addEventListener('DOMContentLoaded',startBay);


// Local fiction with reading links. No external requests until the reader chooses a link.
const archives={
 shore:['National Archives · Ida Lewis','https://prologue.blogs.archives.gov/2015/03/24/ida-wilson-lewis-lighthouse-keeper-and-fearless-federal-worker/'],
 town:['National Park Service · Pullman pay and rent','https://www.nps.gov/articles/000/fact-or-fiction-did-pullman-use-scrip.htm'],
 books:['Smithsonian · Packhorse librarians','https://www.smithsonianmag.com/history/horse-riding-librarians-were-great-depression-bookmobiles-180963786/'],
 health:['Royal Flying Doctor Service · A single leased plane','https://www.flyingdoctor.org.au/news/landmarks-across-perth-city-light-flying-doctor-day/'],
 water:['NYC DEP · The Croton Aqueduct','https://home4.nyc.gov/site/dep/water/history-of-new-york-citys-drinking-water.page'],
 road:['National Park Service · Winter in Glacier','https://www.nps.gov/glac/planyourvisit/winter.htm'],
 woods:['National Park Service · Isle Royale lookouts','https://www.nps.gov/isro/learn/isle-royale-fire-towers.htm'],
 power:['US Department of Energy · Microgrids','https://www.energy.gov/sites/default/files/2024-01/2024-01-18%20Microgrid%20Overview%20Fact%20Sheet.pdf']
};
const bayTales={
 Homes:['The spare key','town','When the mill sold its cottages, the new owners changed every lock. Nell, who had kept a key for every night worker on the row, woke at four to the sound of a spoon against her window. Downstairs stood a dozen neighbors. Each held a freshly cut key for her ring.'],
 Jobs:['The missing hour','town','At the end of each shift, a clerk crossed out the hour the ferry workers spent waiting for the tide. One Friday the crew wheeled the office clock onto the pier. The clerk stood beside it in the rain for fifty-three minutes. On Monday a new column appeared in the wages book.'],
 School:['A book with two endings','books','A mare brought the school its first library in two salt-stained bags. One novel had lost its last page. Every class wrote an ending and tucked it into the binding. When the original finally turned up, the children voted to file it with the others, under Anonymous.'],
 Clinic:['Runway of kettles','health','The pilot could hear the clinic on the radio but could see only rain. At the nurse’s suggestion every household along the field carried out a polished kettle and a torch. The pilot followed two rows of little moons. The next morning nobody could remember which kettle was theirs.'],
 Power:['The last waltz','power','During the first island test the turbine could run the clinic or the dance hall. The band unplugged its amplifiers. Through the open hall windows the dancers heard a thin, steady whistle from the hill. The fiddler found its key and played until the batteries came back.'],
 Water:['The uphill bell','water','The tank keeper promised the first glass to whoever heard water coming down the new gravity line. His daughter tied a tiny brass bell to the float. It rang at two in the morning. By the time he had found his slippers, she had filled two glasses.'],
 Lighthouse:['One more crossing','shore','The keeper counted six wet coats on the hearth and seven names on the boat’s manifest. She rowed back through the squall. On the upturned hull sat a boy hugging a concertina. She made him play all the way home so the people on shore could hear them coming.'],
 Forest:['The smoke ledger','woods','For thirty summers a lookout drew the skyline each morning. A trainee found one spruce missing from the newest drawing and went to investigate. The tree had fallen across a forgotten footbridge. They cleared it together. That bridge is how the schoolchildren reach the berry slopes today.'],
 Residential:['The long table','town','The builders drew six kitchens around a courtyard. The future tenants came back with a paper strip showing the length of their Sunday table. The courtyard grew by two chairs.'],
 Commercial:['The five-minute lease','town','The market offered its first stall to a cobbler who needed it for five minutes each morning. By noon a dozen traders had signed the same lease, each in a different color.'],
 Empty:['The quiet plot','woods','At a survey stake someone left a drawing of the view from the old lookout. On the back a child had written a single request. Leave room for the moon.']
};
const mileposts=[
 ['First tracks','The plow driver found a line of tiny prints on the closed road. He stopped and followed them to a gap in the fence. By noon the last of the goats was back on the ferry.'],
 ['The blue shovel','Every storm, a blue shovel appeared outside the last house cleared. Nobody owned it. By spring its handle carried the initials of every family on the street.'],
 ['Thaw','Two crews started clearing opposite ends of the pass in April. In the middle they found a picnic table set with two steaming mugs. The cook had taken the footpath.'],
 ['Night shift','The baker learned to tell how far the road crew had got by the pitch of the engine. When it dropped to a murmur she slid a tray of rolls into the oven.'],
 ['A borrowed winter','On the first snowless winter in memory, the road crew lent their tall red markers to the sailing club. That summer every child on the bay learned to tack.'],
 ['The short cut','The driver kept a map of the shortcuts people made in fresh snow. When spring came, the council paved the most popular one. It led straight to the library.'],
 ['The lost mitten','One red mitten spent the winter on a milepost. Come April a little girl walked up with its twin, now too small, and left the pair for someone else.'],
 ['The breakfast stop','An avalanche closed the high road just before dawn. A stranded violinist played for the waiting drivers. The road opened at seven. Nobody left before the encore.'],
 ['The thaw line','A chalk line showed the limit of the winter plow. Each morning the children moved it a handspan farther up the hill. The driver pretended not to notice.']
];
function stories(place){
 const list=data.tiles.filter(t=>t.kind!=='Empty').concat([{kind:'Lighthouse',id:-1},{kind:'Forest',id:0}]);
 if(place&&!list.some(t=>t.id===place.id))list.push(place);
 let idx=Math.max(0,list.findIndex(t=>t.id===place?.id));
 function show(){
  const t=list[idx],same=list.filter(v=>v.kind===t.kind),n=same.indexOf(t);
  let [title,source,story]=bayTales[t.kind]||['','road',''];
  if(t.kind==='Road'&&n<mileposts.length)[title,story]=mileposts[n];
  else if(n){
   const names=['Mira','Ari','Sol','Tess','Jo','Inez','Pip','Liv','Emil','Cleo','Ash','Kit','Anya'];
   const objects=['a ferry ticket','a hand-drawn chart','a pocket watch','a library card','a compass','a brass whistle','a tin of seeds'];
   const ending=['The address on its wrapping belonged to a house that had washed away.','A child recognized the initials and ran for her grandfather.','Its owner arrived by the evening ferry, forty years late.','The museum sent a thank-you note and an invitation to tell the whole story.','Under the paper was a photograph of this very spot before the road was laid.'];
   const who=names[t.id%13],obj=objects[Math.floor((t.id-1)/13)];
   title=who+' and the '+obj.slice(2);
   story=who+' found '+obj+' tucked behind the number plate at parcel '+t.id+' while clearing storm debris. '+ending[(t.id+n)%5]
  }
  const [label,url]=archives[source];
  modal('<small>BRACKEN BAY　 /　 FICTION　 ·　 '+(idx+1)+' of '+list.length+'</small><h1 style="margin-top:20px">'+title+'</h1><h2>'+t.kind+(t.id>0?'　 /　 Parcel '+t.id:'')+'</h2><p style="font:20px/1.6 Georgia">'+story+'</p><p>Inspired by <a style="color:#87f3c4" target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+' ↗</a></p><div class="row"><button id="earlier">← Previous</button><button id="later">Next story →</button></div>');
  by('earlier').onclick=()=>{idx=(idx+list.length-1)%list.length;show()};
  by('later').onclick=()=>{idx=(idx+1)%list.length;show()}
 }
 show()
}
