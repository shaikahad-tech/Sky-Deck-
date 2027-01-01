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
uniform sampler2D tex,needles,env,shade,frame,depthMap,mirrorMap,normalMap;
uniform vec2 resolution;
uniform bool mirrored;
uniform float time,aspect,yaw,pitch,storm;
uniform vec3 eye;
uniform vec3 lights[10];
const vec3 sun=vec3(-.478,.443,.758);
const vec3 amber=vec3(1.,.39,.084);
float noise3(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 uv=i.xy+vec2(37.,17.)*i.z+f.xy+.5;
 return mix(textureLod(tex,uv/512.,0.).r,textureLod(tex,(uv+vec2(37,17))/512.,0.).r,f.z);
}
vec3 shadowPos(vec3 p){
 vec3 a=normalize(cross(sun,vec3(0,1,0)));
 p-=vec3(0,4,20);
 return vec3(dot(a,p)/34.,dot(cross(a,sun),p)/30.,-dot(sun,p)/65.);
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
 out vec3 P,N;out vec2 st;flat out int material;
 uniform bool shadow;
 void main(){
 P=position*instance.w+instance.xyz;N=normal;st=data.xy;material=int(data.z+.5);
 if(shadow){gl_Position=vec4(shadowPos(P),1.);return;}
 vec3 p=P-eye;p.xz=rot(yaw)*p.xz;p.yz=rot(pitch)*p.yz;
 gl_Position=vec4(p.x*1.56/aspect,p.y*1.56,p.z*1.0008-.10,p.z);
 }`;
 const vary=`in vec3 P,N;in vec2 st;flat in int material;
 float leaf(){return texture(needles,st).a;}`;
 const shadowPass=program(vert,common+vary+`void main(){if(material==2&&leaf()<.39)discard;}`);

 const solid=program(vert,common+vary+`
 uniform vec4 steps[20];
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
 if(mirrored&&P.y<.001)discard;
 if(m==2&&leaf()<.39)discard;
 vec3 n=normalize(N),v=normalize(eye-P);
 if(dot(n,v)<0.)n=-n;
 vec2 uv=m==0?P.xz*.29:st;
 vec4 t=texture(tex,uv),detail=texture(tex,uv*4.);
 float h=t.b,rough=.65,metal=0.,wet=.0;
 vec3 base=vec3(.1);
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
 wet=max(.82*boot,puddle)*storm;
 rough=mix(.52,.16,wet);
 h=(t.b+.45*detail.b+.17*detail.r)*(1.-wet)*.31;
 vec2 cell=P.xz*3.,q=fract(cell)-.5;
 float phase=fract(time*1.9+texture(tex,(floor(cell)+.5)/512.).r);
 h+=.007*sin((length(q)-phase*.45)*88.)*(1.-phase)*wet*exp(-60.*pow(abs(length(q)-phase*.43),2.));
 }else if(m==1){
 h=t.a*.65+t.b*.24;rough=.61-.2*storm;
 base=mix(vec3(.024,.012,.009),vec3(.27,.16,.086),smoothstep(.22,.85,h))*(.47+t.g);
 base=mix(base,vec3(.067,.105,.032),smoothstep(.59,.75,t.g));
 }else if(m==2||m==3){
 base=(m==2?vec3(.039,.128,.077)*texture(needles,st).r:vec3(.11,.225,.053))*(.55+t.g);
 rough=.5;h=0.;
 }else if(m==4){
 base=vec3(.135,.146,.136)*(.24+t.b);h=t.b*.34;rough=.36;
 }else if(m==5){
 // Cracked leather with polished edges and saddle stitching
 float seam=abs(fract(st.y*4.)-.5);
 float wear=smoothstep(.39,.5,seam)*(.32+detail.r)+smoothstep(.66,.82,t.g);
 base=mix(vec3(.125,.036,.012),vec3(.49,.24,.081),clamp(wear,0.,1.))*(.6+t.b);
 if(seam>.34&&seam<.38&&fract(st.x*19.)<.62)base=vec3(.72,.47,.23);
 h=.03*detail.r+.08*t.b+.1*wear;rough=.44-.17*wear;
 }else if(m==6){metal=.83;base=vec3(.42,.207,.079)*(.32+t.g);rough=.26;h=.022*t.b;}
 else if(m==7){color=packHDR(vec3(11.,5.6,1.35));return;}
 vec3 dx=dFdx(P),dy=dFdy(P),s=cross(dy,n),r=cross(n,dx);
 float det=dot(dx,s);
 n=normalize(n-sign(det)*.014*(dFdx(h)*s+dFdy(h)*r)/max(.0000001,abs(det)));
 vec4 normalTex=texture(normalMap,uv)*2.-1.;
 if(m==0){
  vec2 ripple=texture(normalMap,uv*.63+time*vec2(.016,.022)).rg*2.-1.;
  vec2 slope=mix(normalTex.xy*.48,ripple*.039,wet);
  n=normalize(n+vec3(slope.x,0.,slope.y));
 }else if(m==1||m==5){
  vec3 tang=normalize(cross(n,vec3(0,1,0)));
  vec2 bump=m==1?normalTex.zw*.55:normalTex.xy*.21;
  n=normalize(n+tang*bump.x+cross(tang,n)*bump.y);
 }
 vec3 ref=reflect(-v,n);
 float fresnel=.045+.955*pow(1.-max(0.,dot(n,v)),5.);
 float vis=softShadow(P+n*.027);
 vec3 light=base*vec3(.32,.48,.59)*(.6+.39*n.y);
 light+=vis*brdf(n,v,sun,rough,base,metal)*vec3(3.7,3.4,2.85);
 light+=sky(ref)*fresnel*(1.-rough)*(.14+.69*wet+.27*metal);
 for(int i=0;i<10;i++){
 vec3 L=lights[i]-P;float d=dot(L,L);
 if(d<47.)light+=brdf(n,v,normalize(L),rough,base,metal)*amber*15.*(1.-smoothstep(16.,47.,d))/(.13+d);
 }
 if(m==0&&wet>.02&&!mirrored){
  vec2 q=gl_FragCoord.xy/resolution;
  vec2 slope=rot(yaw)*n.xz;
  vec4 reflected=texture(mirrorMap,vec2(q.x,1.-q.y)+slope*.22);
  vec3 water=reflected.a>.001?reflected.rgb*reflected.a*12.:sky(ref);
  float f=.52+.44*pow(1.-max(0.,dot(n,v)),3.);
  light=mix(light*.8,water*vec3(.91,1.08,1.18)+vec3(.019,.04,.05),wet*f);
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
 gl_Position=vec4(p.x*1.56/aspect,p.y*1.56,p.z*1.0008-.10,p.z);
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
 float rate=7.+a.y*6.;
 vec3 span=vec3(23.,13.,23.);
 vec3 p=mod(a*span+vec3(-1.8,-rate,.32)*time-eye,span)-span*.5;
 float len=.085+.19*a.x;
 p+=float(gl_VertexID)*len*vec3(.16,1.,-.035);
 fade=(.085+.22*a.x)*smoothstep(0.,1.,p.y+eye.y)*smoothstep(.15,2.,length(p));
 p.xz=rot(yaw)*p.xz;p.yz=rot(pitch)*p.yz;
 gl_Position=vec4(p.x*1.56/aspect,p.y*1.56,p.z*1.0008-.10,p.z);
 }`,`uniform highp sampler2D depthMap;in float fade;out vec4 color;void main(){if(gl_FragCoord.z>texelFetch(depthMap,ivec2(gl_FragCoord.xy),0).r)discard;color=vec4(.46,.71,.87,fade);}`);
 const post=program(quad,common+`
 uniform vec3 prevEye;
 uniform vec2 prevAngle;
 uniform float shutter;
 in vec2 uv;out vec4 color;
 void main(){
 vec2 screen=uv*2.-1.;
 vec3 ray=world(vec3(screen*vec2(aspect,1.)/1.56,1.));
 float z=.10/(1.0008-(texture(depthMap,uv).r*2.-1.));
 float dist=min(75.,z*length(ray));ray=normalize(ray);
 vec4 sampleColor=texture(frame,uv);
 vec3 rgb=z>122.?sky(ray):sampleColor.rgb*sampleColor.a*12.;
 // Reproject the current world point into the previous camera. Reject foreground edges.
 vec3 prev=eye+ray*dist-prevEye;
 prev.xz=rot(prevAngle.x)*prev.xz;prev.yz=rot(prevAngle.y)*prev.yz;
 vec2 motion=(prev.xy*vec2(1.56/aspect,1.56)/max(.1,prev.z)-screen)*.5;
 motion*=min(shutter,.019/max(length(motion),.00001));
 if(z<122.&&length(motion)*resolution.x>.4){
  float total=1.;
  for(int j=1;j<=6;j++){
   vec2 q=uv+motion*(float(j)/6.);
   float D=.1/(1.0008-(texture(depthMap,q).r*2.-1.));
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
   float other=.10/(1.0008-(texture(depthMap,uv+delta).r*2.-1.));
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
 float density=(.013+.089*low*smoothstep(.26,.84,cloud))*(1.-smoothstep(8.,26.,p.y));
 float loss=1.-exp(-density*dist/14.);
 vec3 tint=vec3(.27,.406,.49)+visibility(p)*vec3(.42,.39,.33)*(.58+phase*2.);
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
 const samplers=['tex','needles','env','shade','frame','depthMap','mirrorMap','unused','normalMap'];
 for(let p of [post,solid,skyPass,shadowPass]){
  use(p);samplers.forEach((n,i)=>gl.uniform1i(loc(n),i))
 }
 const skyTarget=target(texture(2,1536,768));
 bind(skyTarget,1536,768);use(skyPass);gl.drawArrays(gl.TRIANGLES,0,3);
 const sunTarget=target(null,texture(3,2048,2048,true));

 const groups=[];let vertices=[];
 function mesh(instances){
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  function buf(a){gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW)}
  buf(vertices);
  for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}
  buf(instances);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.FLOAT,false,16,0);gl.vertexAttribDivisor(3,1);
  groups.push([vao,vertices.length/9,instances.length/4]);vertices=[]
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
 function pine(lod){
  tube(0,-.4,0,15,.37,.046,1,10);
  tube(0,-.24,0,1.35,.56,.34,1);
  for(let j=0;j<lod;j++){
   let f=j/lod,y=3.4+13.4*f+random()*.37,a=j*2.401;
   const r=(1-f*.81)*(.96+random()*1.52),w=.28+r*.27;
   const p=(u,h,v)=>[cos(a)*u-sin(a)*v,h,sin(a)*u+cos(a)*v];
   for(let k=0;k<2;k++){
    let b=k?w:0,d=k?0:w,end=y+r*(.64*f-.33);
    face(p(0,y-d,-b),p(r,end-d,-b),p(r,end+d,b),p(0,y+d,b),[sin(a)*.5,.83,cos(a)*.5],2)
   }
  }
 }
 const trail=z=>1.6*sin(z*.23)+.6*sin(z*.47);
 const trees=[[],[]],stones=[],grass=[];
 for(let i=0;i<1900;i++){
  let z=random()*87-6,x=random()*74-37;
  if(Math.abs(x-trail(z))<2.05+random()*1.28||Math.abs(x)>z*.98+9)continue;
  if(z<4&&Math.abs(x)<4.2)continue;
  let near=Math.abs(x)<13&&z<44;
  trees[near?0:1].push(x,0,z,.49+random()*.98)
 }
 for(let i=0;i<2;i++){pine(i?32:105);mesh(trees[i])}
 for(let j=0;j<3200;j++){
  let z=random()*57-4,x=trail(z)+(random()<.5?-1:1)*(1.05+random()**2*10);
  grass.push(x,-.035,z,.24+random()*.95);
  stones.push(x+random()-.5,-.034,z,(.06+random()**4*.6)*Math.min(1,Math.abs(x-trail(z))*.6))
 }
 for(let i=0;i<18;i++){
  let a=random()*tau,h=.1+random()*.39,r=random()*.36;
  face([0,0,0],[.034,0,.02],[r*cos(a),h,r*sin(a)],[r*cos(a)*.76,h*.77,r*sin(a)*.76],[cos(a),.7,sin(a)],3)
 }
 mesh(grass);
 tube(0,-.08,0,.35,.72,.51,4,7);tube(0,.27,0,.21,.51,.001,4,7);mesh(stones);
 const lights=[],poles=[];
 for(let i=0;i<10;i++){
  let z=2.95+i*5.4,x=trail(z)+(i%2?-1:1)*1.62;
  poles.push(x,0,z,1);lights.push(x,1.29,z)
 }
 tube(0,-.12,0,.92,.104,.086,1);
 tube(0,.27,0,.63,.108,.108,5,8);
 for(let y of [.26,.88,.99,1.08,1.5])tube(0,y,0,.037,.139,.139,6,12);
 tube(0,.92,0,.16,.108,.201,6);
 tube(0,1.08,0,.42,.115,.115,7,12);
 for(let i=0;i<4;i++)tube(.13*cos(i*PI/2),1.08,.13*sin(i*PI/2),.43,.013,.013,6,6);
 tube(0,1.49,0,.185,.232,.04,6);tube(0,1.66,0,.069,.042,.001,6);mesh(poles);
 face([-70,0,-10],[70,0,-10],[70,0,100],[-70,0,100],[0,1,0],0);mesh([0,0,0,1]);
 function draw(p){
  use(p);gl.enable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform1i(loc('shadow'),p===shadowPass?1:0);
  for(let [vao,n,count] of groups){gl.bindVertexArray(vao);gl.drawArraysInstanced(gl.TRIANGLES,0,n,count)}
  gl.bindVertexArray(null);gl.disable(gl.DEPTH_TEST)
 }
 bind(sunTarget,2048,2048);draw(shadowPass);
 let previous;
 let w,h,fb,mirror,clock=0,z=0,look=0,tilt=-.105,last=0,walk=0,stride=0,token,stepIndex=0;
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
  const dz=dt*1.95*((keys.has('w')||keys.has('arrowup')||walk?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0));
  z=Math.max(0,Math.min(44,z+dz));if(z>=44)walk=0;
  if(z>0&&z<44)stride+=Math.abs(dz);
  if(stride>.51){stride=0;steps.set([trail(z)+(stepIndex%2?.12:-.12),z,clock,1],4*(stepIndex++%20))}
  if(!fb||w!==Math.min(1600,innerWidth)||Math.abs(w*innerHeight/innerWidth-h)>1)resize();
  const yaw=Math.atan((trail(z+7)-trail(z))/7)+look;
  const camera=[trail(z),1.42+.023*sin(z*6),z,yaw,tilt];
  previous??=camera;
  for(let p of [solid,splash,post,rain]){
   use(p);gl.uniform1f(loc('time'),clock);gl.uniform1f(loc('storm'),1);
   gl.uniform1f(loc('aspect'),w/h);gl.uniform1f(loc('yaw'),yaw);gl.uniform1f(loc('pitch'),tilt);
   const height=1.42+.023*sin(z*6);
   gl.uniform2f(loc('resolution'),w,h);
   gl.uniform3f(loc('eye'),trail(z),height,z);
   gl.uniform3fv(loc('lights'),lights);
   if(p===solid){
    gl.uniform4fv(loc('steps'),steps);
    gl.uniform1i(loc('mirrored'),1);
    gl.uniform1i(loc('mirrorMap'),0);
    gl.uniform1f(loc('pitch'),-tilt);
    gl.uniform3f(loc('eye'),trail(z),-height,z);
    bind(mirror,w>>1,h>>1);draw(p);
    gl.uniform1i(loc('mirrored'),0);
    gl.uniform1i(loc('mirrorMap'),6);
    gl.uniform1f(loc('pitch'),tilt);
    gl.uniform3f(loc('eye'),trail(z),height,z);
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
 canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId);
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){look+=e.movementX*.004;tilt=Math.min(1.22,Math.max(-1.24,tilt-e.movementY*.004))}};
 return {start(){last=performance.now();token=requestAnimationFrame(tick)},stop(){cancelAnimationFrame(token);keys.clear();walk=0},
 key(k,down){if(down)keys.add(k);else keys.delete(k);if(down&&k===' '){walk=1-walk}if(down&&k==='r'){previous=null;look=0;tilt=-.105;z=0;walk=0}},
 blur(){keys.clear();walk=0}}
}

function forestView(){
 let renderer;
 const panel=document.createElement('div');
 panel.id='forest';panel.hidden=true;
 panel.innerHTML='<canvas aria-label="Blackpine trail"></canvas><div class="trailTop"><div><small>BRACKEN BAY &nbsp; / &nbsp; FOREST</small><h1>Blackpine Trail</h1></div><button id="leave">← City map</button></div><div class="trailHelp">W / S &nbsp; Walk &nbsp; · &nbsp; Drag to look &nbsp; · &nbsp; Space &nbsp; Auto-walk &nbsp; · &nbsp; R &nbsp; Reset &nbsp; · &nbsp; H &nbsp; Hide controls</div>';
 document.body.append(panel);
 const back=panel.querySelector('button'),open=document.getElementById('enterForest');
 function exit(){if(location.hash==='#forest')history.replaceState(null,'',location.pathname+location.search);panel.hidden=true;renderer?.stop();open.focus()}
 back.onclick=exit;
 open.onclick=()=>{
  pause();panel.classList.remove('clean');panel.hidden=false;back.focus();
  try{renderer??=blackpine(panel.querySelector('canvas'));renderer.start()}
  catch(e){console.error(e);exit();notify('The forest needs WebGL 2. Your city is still available.',true)}
 };
 for(let event of ['keydown','keyup'])window.addEventListener(event,e=>{
  if(panel.hidden)return;
  e.stopImmediatePropagation();
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='Escape'){exit();return}
  if(e.key.toLowerCase()==='h'&&event==='keydown'&&!e.repeat){panel.classList.toggle('clean');return}
  if(e.key==='Tab'){e.preventDefault();back.focus();return}
  if(e.key==='Enter')return;
  e.preventDefault();if(!e.repeat)renderer?.key(e.key.toLowerCase(),event==='keydown')
 },true);
 window.addEventListener('blur',()=>renderer?.blur());
 window.addEventListener('hashchange',()=>{if(location.hash==='#forest'&&panel.hidden)open.click();else if(!location.hash&&!panel.hidden)exit()});
 if(location.hash==='#forest')open.click()
}
window.addEventListener('DOMContentLoaded',forestView);
