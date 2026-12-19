const airlines=['대한항공','아시아나항공']
let airline=0
function painted(w,h,draw){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h
 const q=cv.getContext('2d');draw(q)
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 return new T.MeshStandardMaterial({map:tex,side:T.DoubleSide,roughness:.44})
}
function symbol(q,x,y,r){
 q.save();q.translate(x,y);q.scale(r,r);q.rotate(-.27)
 q.fillStyle='white';q.beginPath();q.arc(0,0,1.08,0,2*Math.PI);q.fill()
 for(let j=0;j<2;j++){
 q.fillStyle=j?'#103681':'#e71c39';q.beginPath();q.arc(0,0,1,Math.PI,2*Math.PI)
 q.bezierCurveTo(.84,-.54,.35,-.62,-.05,-.13);q.bezierCurveTo(-.49,.4,-.92,.19,-1,0);q.fill();q.rotate(Math.PI)}
 q.restore()
}
function poly(q,color,...points){
 q.fillStyle=color;q.beginPath();for(let [x,y] of points)q.lineTo(x,y);q.closePath();q.fill()
}
function bodyPaint(asiana,side){
 return painted(4096,640,q=>{
 q.fillStyle='#f9fcff';q.fillRect(0,0,4096,640)
 if(!asiana){
 q.fillStyle='#81c9f2';q.fillRect(0,0,4096,342)
 q.fillStyle='#175795';q.fillRect(0,342,4096,11)
 }else{
 q.fillStyle='#e5e2dc';q.fillRect(0,0,4096,640)
 poly(q,'#a6a6a4',[3040,0],[4096,0],[4096,640],[3590,640])
 poly(q,'#ed183d',[3370,0],[4096,0],[4096,640],[3950,640])
 poly(q,'#ffae20',[3500,0],[3990,0],[4096,450])
 }
 for(let z of [-22,-10,5,15]){
 let x=(z+31)*64
 q.strokeStyle='#667989';q.lineWidth=3;q.beginPath();q.roundRect(x-29,221,58,145,12);q.stroke()
 q.fillStyle='#253548';q.fillRect(x-9,250,18,22)
 }
 function word(x,y,size,text,col,wide){
 q.save();q.translate(x,y);q.scale(-side,1);q.fillStyle=col;q.font='bold '+size+'px Arial';q.textAlign='center';q.fillText(text,0,0,wide);q.restore()
 }
 if(asiana){
 word(1250,231,104,'ASIANA AIRLINES','#383937',990)
 let x=1250-side*558;poly(q,'#d61236',[x-42,220],[x+30,143],[x-25,143],[x-25,122],[x+57,122],[x+57,203],[x+37,203],[x+37,167],[x-20,224])
 }else{
 word(1220,231,117,'KOREAN AIR','#102d72',905)
 symbol(q,1220+side*532,185,53)
 }
 word(2640,247,48,asiana?'아시아나항공':'대한항공','#273452',300)
 word(2830,325,31,asiana?'HL 8208':'HL 8210','#172647',145)
 })
}
function tailPaint(asiana,side){
 return painted(1024,832,q=>{
 q.fillStyle=asiana?'#757474':'#81c9f2';q.fillRect(0,0,1024,832)
 if(asiana){
 poly(q,'#242e40',[0,0],[540,0],[960,832],[450,832])
 poly(q,'#e41339',[390,0],[1024,0],[1024,832],[710,832])
 poly(q,'#ffb50d',[680,0],[1024,0],[1024,630])
 poly(q,'#ec6426',[680,0],[1024,630],[1024,832],[937,832])
 }else symbol(q,757,355,174)
 })
}
let paintSets=[false,true].map(a=>[bodyPaint(a,-1),bodyPaint(a,1),tailPaint(a)])
let skins=[]
function makeBody(){
 for(let side of [-1,1]){
 let verts=[],uv=[],faces=[]
 for(let i=0;i<profile.length;i++){
 let [z,radius]=profile[i]
 for(let j=0;j<=48;j++){
 let a=j*pi/48
 verts.push(side*radius*Math.sin(a),Math.max(0,z-16)*.095+radius*Math.cos(a),z)
 uv.push((z+31)/64,1-j/48)
 if(i&&j){let n=i*49+j;faces.push(n-50,n-49,n,n-50,n,n-1)}
 }}
 if(side===1)faces.reverse()
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);g.computeVertexNormals()
 let slot=side===1?1:0
 skins.push([mesh(jet,g,paintSets[0][slot],0,0,0),slot])
 }
 let tail=foil([[13,2],[20,4],[27,14],[30,14],[29,1]],paintSets[0][2],.54)
 tail.rotation.y=-pi/2;tail.position.x=.27
 let {uv,position}=tail.geometry.attributes
 for(let i=0;i<uv.count;i++)uv.setXY(i,(position.getX(i)-13)/17,(position.getY(i)-1)/13)
 skins.push([tail,2])
}
function setAirline(){
 airline=Number(company.value)
 for(let [o,index] of skins)o.material=paintSets[airline][index]
 for(let o of jet.children)if(o.isMesh&&!o.material.map){
 if(o.material.color.getHex()===blue)o.userData.nacelle=true
 if(o.material.color.getHex()===0x015baa)o.userData.tip=true
 if(o.userData.nacelle)o.material.color.set(airline?0xe6e4df:0x79bee9)
 if(o.userData.tip)o.material.color.set(airline?0xdb1939:0x2372b6)
 }
 brand.textContent='✈ '+airlines[airline]
 document.title=airlines[airline]+' · 비행 시뮬레이터'
}
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
let r=new T.WebGLRenderer({antialias:true}),s=new T.Scene,c=new T.PerspectiveCamera(47,1,.5,42000),pi=Math.PI
document.body.append(r.domElement)
onresize=()=>{r.setPixelRatio(Math.min(1.65,devicePixelRatio||1,Math.max(1,2200/innerWidth)));r.setSize(innerWidth,innerHeight);c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix()};onresize()
let sky=new T.TextureLoader().load(SKY);sky.colorSpace=T.SRGBColorSpace;sky.mapping=T.EquirectangularReflectionMapping;s.background=sky;s.fog=new T.FogExp2(0xb9c8d4,.000218)
let sun=new T.DirectionalLight(0xffedd4,2.1);s.add(sun,sun.target,new T.HemisphereLight(0xe3f4ff,0x9396ac,1.65))
r.shadowMap.enabled=true;sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-54,right:54,top:54,bottom:-54,far:300})
let jet=new T.Group,gear=new T.Group;s.add(jet);jet.add(gear)
let white=0xeff4fc,blue=0x074987,dark=0x172432,metal=0x8899a6
function mesh(p,g,m,x,y,z){let o=new T.Mesh(g,m.isMaterial?m:new T.MeshStandardMaterial({color:m,roughness:.53}));o.position.set(x,y,z);p.add(o);o.castShadow=p===jet||p===gear;o.receiveShadow=true;return o}
function box(p,m,x,y,z,w,h,d){return mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z)}
function tube(p,m,x,y,z,a,b,h){return mesh(p,new T.CylinderGeometry(a,b,h,40),m,x,y,z)}
function bake(p){let groups={};for(let o of [...p.children])if(o.isMesh&&!o.material.map){o.updateMatrix();(groups[o.material.color.getHex()]??=[]).push((o.geometry.index?o.geometry.toNonIndexed():o.geometry).applyMatrix4(o.matrix));p.remove(o)}for(let k in groups)mesh(p,mergeGeometries(groups[k]),+k,0,0,0)}
let profile=[[-31,.07],[-30,1.3],[-28,2.12],[-25,2.85],[-21,3],[16,3],[21,2.65],[26,1.75],[31,.68],[33,.1]]
makeBody()
function foil(points,m,h){let shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));return mesh(jet,new T.ExtrudeGeometry(shape,{depth:h,bevelSize:.08,bevelThickness:.09,bevelSegments:2}),m,0,0,0)}
function fin(pts,m,w){let o=foil(pts,m,w);o.rotation.y=-pi/2;o.position.x=w/2}



for(let a of [-1,1]){
function wing(pts,m,y,h,angle){let o=foil(pts.map(([x,z])=>[a*x,z]),m,h);o.rotation.order='ZXY';o.rotation.x=pi/2;o.rotation.z=a*angle;o.position.y=y}
wing([[1,-9],[31,9],[31,11],[11,5],[1,6]],white,-1,.55,.09)
wing([[1,4],[11,4],[30,10],[30,11],[11,5.1],[1,6.1]],metal,-.93,.35,.09)
wing([[1,19],[12,26],[12,28],[1,25]],white,1,.32,.16)
box(jet,0x015baa,a*31.2,2.85,10,.22,3,2).rotation.z=-a*.45
box(jet,a>0?0x00ffa2:0xff1923,a*31.9,4.2,10,.32,.26,.55)
for(let j=-20;j<17;j++)box(jet,dark,a*2.97,.52,j,.08,.4,.29)

box(jet,dark,a*2.08,.93,-27,.32,.85,3).rotation.y=a*.22
box(jet,metal,a*10,-1,-4,.94,3,5)
for(let [z,b,d,h,m] of [[-5,1.74,2.05,6,blue],[-8,2.05,2,.38,metal],[-1.8,1.42,1.7,.75,metal],[-1.36,1.29,1.29,.2,dark],[-.88,.38,.85,1,metal]])tube(jet,m,a*10,-2.65,z,b,d,h).rotation.x=pi/2
box(gear,metal,a*5,-3.5,2,.38,4,.45)
for(let z of [1,2.4,3.8])for(let x of [4.5,5.5])tube(gear,0x17191c,a*x,-5.28,z,.72,.72,.65).rotation.z=pi/2
tube(gear,dark,a*.35,-5.5,-21,.5,.5,.41).rotation.z=pi/2
}
box(gear,metal,0,-4,-21,.3,3,.3);bake(jet);company.onchange=setAirline;setAirline()
function surface(color,n){let canvas=document.createElement('canvas');canvas.width=canvas.height=512;let ctx=canvas.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,512,512);for(let i=0;i<90000;i++){ctx.fillStyle=Math.random()<.5?'#fff2':'#0003';ctx.fillRect(Math.random()*512,Math.random()*512,2,2)}let t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...n);t.anisotropy=8;t.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:t})}
import {ImprovedNoise} from 'three/examples/jsm/math/ImprovedNoise.js'
let perlin=new ImprovedNoise()
function noise(x,z){return perlin.noise(x,7.21,z)}
const islandPool=[];let islands=[[-2210,-1650,1100,3150,295],[2510,-2800,1750,2940,378],[-2450,-6360,2040,1320,418],[1930,-7650,2170,1600,328],[-580,-5620,385,425,108],[670,-5050,360,315,71],[0,2700,3410,1530,402],[-5510,-2450,1700,4700,537],[5410,-3650,1600,5200,529],[0,-10600,5400,1840,683]]
function relief(x,z,[cx,cz,w,d,H]){
 let u=(x-cx)/w,v=(z-cz)/d
 return H*(.79-u*u-v*v+.56*noise(x/560,z/560)+.23*noise(x/211,z/211)+.052*noise(x/79,z/79)+.04*noise(x/32,z/32))
}
for(let i=0;i<9;i++){let side=i%2?1:-1;islands.push([side*(1300+850*Math.sin(i*1.8)),-15800-3500*i,640+330*Math.cos(i),1300+520*Math.sin(i*3.7),180+110*Math.cos(i*4)])}for(let island of islands){
 let [cx,cz,w,d,H]=island,g=new T.PlaneGeometry(w*2.6,d*2.6,116,116).rotateX(-pi/2),a=g.attributes.position,colors=[]
 for(let i=0;i<a.count;i++){
 let x=cx+a.getX(i),z=cz+a.getZ(i),y=relief(x,z,island)
 a.setY(i,Math.max(-35,y))
 let col=new T.Color(y<0?0xd8c398:y<7?0x898775:0x385830).lerp(new T.Color(0x8b954d),y>7?.32+.5*noise(x/130,z/130):0).multiplyScalar(.91+.33*noise(x/28,z/28))
 colors.push(col.r,col.g,col.b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 islandPool.push([island,mesh(s,g,new T.MeshStandardMaterial({vertexColors:true}),cx,-6,cz)])
}
let waves=new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:`
varying vec3 world;
void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,fragmentShader:`
varying vec3 world;
uniform float time;
float wave(vec2 p){return sin(p.x+time)*cos(p.y*.7+time*.58)+sin(p.y*2.2+sin(p.x*1.6)-time*.82)*.55;}
void main(){
vec2 p=world.xz;
vec3 eye=cameraPosition-world;
float d=length(eye);
vec3 V=normalize(eye);
vec2 q=p*.15+vec2(wave(p*.037),wave(p.yx*.024))+wave(p*.009);
float n=wave(q)+.43*wave(q.yx*2.8)/(1.+d*.002);
vec3 N=normalize(vec3(.067*n,1.,.089*wave(q.yx)));
float fres=pow(1.-max(0.,dot(N,V)),4.);
float glitter=pow(max(dot(reflect(-V,N),normalize(vec3(-.6,.9,-.34))),0.),165.);
vec3 water=mix(vec3(.021,.134,.186),vec3(.11,.32,.34),.48+.15*wave(p*.004)+.052*n);
water=mix(water,vec3(.52,.67,.8),fres*.74)+glitter*.87;
gl_FragColor=vec4(mix(water,vec3(.475,.57,.657),smoothstep(900.,8200.,d)),1.);
#include <colorspace_fragment>
}`})
let sea=mesh(s,new T.PlaneGeometry(68000,68000).rotateX(-pi/2),waves,0,-6,0)
let haze=mesh(s,new T.SphereGeometry(25500,48,36),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,vertexShader:`varying float elevation;void main(){elevation=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying float elevation;void main(){gl_FragColor=vec4(.485,.578,.666,1.-smoothstep(-.03,.135,elevation));
#include <colorspace_fragment>
}`}),0,0,0)
haze.renderOrder=-10

let footprint=box(s,surface('#7c824d',[90,150]),0,-4.2,-3800,1660,8,8800)
box(s,surface('#45464a',[2,134]),0,-.1,-3800,60,.2,8000)
let airport=new T.Group;s.add(airport)
for(let a of [-1,1]){
box(airport,white,a*29,.02,-3800,.45,.04,8000)
for(let z=190;z>-7800;z-=30){box(airport,white,a*30,.15,z,.38,.32,.4);if(a==1&&(z>0||z< -95))box(airport,white,0,.025,z,.85,.05,15)}
for(let z of [-140,-290,-440,-5170,-5320,-5470])box(airport,white,14*a,.03,z,5,.05,43)
for(let z=-160;z>-7800;z-=500){box(airport,0x686b6f,85*a,-.13,z,110,.17,30);box(airport,0xffbd35,85*a,-.03,z,110,.02,.4)}
box(airport,0x656970,150*a,-.13,-3800,42,.12,8000)

}
box(airport,0x888a89,400,-.3,-2150,550,.4,1500)
for(let i=18;i<32;i++){let z=-80*i;

box(airport,white,244,6,z,40,5,5)
}

for(let i=16;i<16;i++)box(airport,metal,-290,8,-150*i,90,16,96)
function label(str,bg,fg){
 let canvas=document.createElement('canvas');canvas.width=512;canvas.height=160
 let ctx=canvas.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,160);ctx.fillStyle=fg;ctx.font='bold 123px Arial';ctx.textAlign='center';ctx.fillText(str,256,125,470)
 let map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return new T.MeshBasicMaterial({map,transparent:true})
}
let number=mesh(s,new T.PlaneGeometry(28,31).rotateX(-pi/2),label('33 L','transparent','white'),0,.09,-66)
for(let a of [-1,1]){
 for(let j=0;j<8;j++)box(airport,white,a*(4+j*3),.045,-32,1.65,.05,19)
 for(let j=0;j<558;j++){
 let z=-j*14
 box(airport,0xfff7bc,29.5*a,.24,z,.52,.2,.55)
 box(airport,0x2960bf,131*a,.17,z,.48,.4,.52)
 }
 for(let j=0;j<8;j++){
 let z=-195-j*500
 box(airport,dark,39*a,.65,z,4.7,1.3,.28)
 mesh(s,new T.PlaneGeometry(4.6,1.25),label((a<0?'A':'B')+(j+1)+' ↗','#ffce22','#111'),39*a,.65,z+.15)
 for(let l=0;l<4;l++)box(airport,l<2?0xff3210:white,a*(46+3*l),.63,z-65,1.4,.7,.8)
 }
 for(let j=0;j<40;j++){
 let x=a*(3+Math.random()*3.7)
 mesh(s,new T.PlaneGeometry(.09+Math.random()*.37,240+Math.random()*480).rotateX(-pi/2),new T.MeshBasicMaterial({color:0x141619,transparent:true,opacity:.12}),x,.021,-290-Math.random()*190)
 }
}
for(let j=18;j<31;j++){
 let z=-j*80
 box(airport,0xf3bd35,199,.014,z,86,.02,.27)

 box(airport,metal,178,13,z+31,.37,26,.37)
 box(airport,dark,178,26,z+31,5,1,.4)
 box(airport,white,178,25.9,z+31,4.7,.7,.44)
 box(airport,white,192,1.2,z+22,3,2.4,8)
 box(airport,dark,192,1.8,z+22,3.1,.7,8.1)
}





for(let j=0;j<0;j++){
 let x=-390-Math.random()*350,z=380-Math.random()*4340,H=8+Math.random()*42
 box(airport,metal,x,H/2,z,32,H,35)
 for(let l=5;l<H;l+=5)box(airport,0x395367,x,l,z,33,2,36)
}
bake(airport)
let k={},v,h,p,t,b,y,f,air,end,stop=false,cam=0,auto,land,ac,osc
let manualView=false;view.onclick=()=>{manualView=true;cam=cam===0?2:cam===2?4:0;view.textContent=({0:'외부 시점',2:'측면 시점',4:'공항 전경'})[cam]+'　C'}
let tracks=[],decoded
async function enable(){
 if(ac)return
 let ctx=ac=new AudioContext();setupCabin(ctx)
 sound.textContent='소리 끄기'
 try{
 decoded??=ctx.decodeAudioData(Uint8Array.from(atob(TAKE),ch=>ch.charCodeAt(0)).buffer)
 let src=await decoded
 if(ac!==ctx)return
 tracks=[[1,6],[15,26],[33,40]].map(([start,end])=>{
 let n=(end-start-1)*src.sampleRate,buf=ctx.createBuffer(src.numberOfChannels,n,src.sampleRate)
 for(let j=0;j<src.numberOfChannels;j++){
 let a=src.getChannelData(j),b=buf.getChannelData(j),offset=start*src.sampleRate
 for(let i=0;i<n;i++){let u=Math.min(1,i/src.sampleRate);b[i]=a[offset+i]*Math.sin(u*pi/2)+(1-u>0?a[offset+i+n]*Math.cos(u*pi/2):0)}
 }
 let node=ctx.createBufferSource(),gain=ctx.createGain()
 node.buffer=buf;node.loop=true;gain.gain.value=0;node.connect(gain).connect(cabinFilter);node.start()
 return {node,gain}
 })
 }catch{decoded=null;mute();sound.textContent='소리 재시도'}
}
function mute(){tracks=[];ac?.close();ac=null;sound.textContent='소리 켜기'}
sound.onclick=()=>ac?mute():enable()
function mix(){cabinMix()
 let u=reverse?.94:boost?1:t/100,roll=Math.min(1,v/95),speed=Math.min(1,v/310)
 tracks.forEach(({node,gain},i)=>{
 let volume=[.50*(1-u),u*(.32+.27*roll+.09*speed)*(air?.78:1),.09*roll+.32*speed][i]
 gain.gain.setTargetAtTime(stop||end||guide.open||!active?0:volume*(caption.textContent?.36:1),ac.currentTime,.52)
 node.playbackRate.setTargetAtTime([.88+.18*u+.1*roll,.68+.21*u+.23*roll+.24*speed+(boost?.08:0),.72+.26*roll+.32*speed][i],ac.currentTime,.58)
 })
}
let boost=false,reverse=false,jets=[]
for(let side of [-1,1]){
 let plume=mesh(jet,new T.ConeGeometry(1.2,9,24,1,true),new T.MeshBasicMaterial({color:0xcce5ed,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide}),side*10,-2.65,3.6)
 plume.rotation.x=pi/2;jets.push(plume)
}
function animateControls(dt){
 reverse=!!k.x&&land&&!arrived&&!end
 for(let o of jets){o.visible=boost||reverse;o.scale.y=reverse?.48:.96+.06*Math.sin(elapsed*68);o.position.z=reverse?1.2:3.6}
}
function district(start,side,seed){
 let group=new T.Group();s.add(group)
 let mats=[],tones=[],rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function block(x,z,w,d,h,color,base=0){
 mats.push(new T.Matrix4().makeScale(w,h,d).setPosition(side*(start+x),base+h/2,z));tones.push(new T.Color(color))
 }
 block(420,-2590,906,6070,7,0x858679,-7)
 for(let j=0;j<=6;j++){
 block(j*140,-2590,23,6000,.08,0x444c53)
 block(j*140,-2590,.7,6000,.1,0xf1ce81)
 for(let q=0;q<65;q++)block(j*140+(rand()>.5?5:-5),385-rand()*5920,2,5,1.8,[white,blue,0x912b21,metal][q%4])
 }
 for(let i=0;i<=35;i++){
 let z=385-i*170
 block(420,z,860,19,.09,0x444c53)
 block(420,z,860,.5,.12,0xefd796)
 if(i==35)break
 for(let j=0;j<6;j++){
 let x=j*140+70
 if(rand()<.15){
 block(x,z-85,111,141,.25,0x557344)
 for(let a=0;a<12;a++)block(x+rand()*95-48,z-85+rand()*110-55,9,9,5+rand()*6,0x2e5339)
 continue
 }
 for(let a of [-1,1])for(let b of [-1,1]){
 let X=x+a*27,Z=z-85+b*34,H=12+Math.pow(rand(),3)*(j>1?145:58),w=25+rand()*18
 block(X,Z,w,47,H,[0xb8b4aa,0x9eaeb6,0x768794,0xd6d3c8][Math.floor(rand()*4)])
 block(X,Z,w*.44,17,3,metal,H)
 for(let l=4;l<H-1;l+=6)block(X,Z,w+.5,47.5,3,0x385366,l)
 }
 }
 }
 let m=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),mats.length)
 mats.forEach((a,i)=>{m.setMatrixAt(i,a);m.setColorAt(i,tones[i])});group.add(m);return group
}
let westTown=district(940,-1,87),eastTown=district(1140,1,46)
let otherTown=district(1140,1,184);otherTown.position.z=-24000;let arrivalTown=district(1090,-1,92);arrivalTown.position.z=-24000
let legs=[new T.Group(),new T.Group(),new T.Group()]
legs[0].position.set(0,-2.5,-21)
for(let i of [1,2])legs[i].position.set(i===1?-5:5,-1.5,2)
for(let part of [...gear.children]){
 let pivot=legs[part.position.z<0?0:part.position.x<0?1:2]
 part.position.sub(pivot.position);pivot.add(part)
}
gear.add(...legs)
let extension=1,down=true,taxi=false,steer=0,liftTime=0
function rollGear(dt){
 extension=cl(extension+(down?1:-1)*dt/3,0,1)
 let u=1-extension*extension*(3-2*extension)
 legs[0].rotation.x=-u*1.92
 legs[0].position.y=-2.5+u*.74
 for(let i of [1,2]){
 let dir=i===1?-1:1
 legs[i].rotation.z=-dir*u*1.69
 legs[i].position.y=-1.5+.8*u
 legs[i].position.x=dir*(5-u*.6)
 }
}
let lanes=new T.Group()
function stripe(x,z,w,l,angle=0){
 box(lanes,0xffc321,x,.079,z,w,.024,l).rotation.y=angle
}
for(let side of [-1,1]){
 box(lanes,0x54595d,side*132,-.085,-3800,52,.13,7940)
 stripe(side*132,-3800,.86,7940)
 for(let n=0;n<16;n++){
 let z=-160-500*n
 box(lanes,0x555b60,side*81,-.076,z,107,.125,59)
 stripe(side*66,z,60,.85)
 for(let a of [-1,1])for(let j=0;j<15;j++){
 let angle=(j+.5)*pi/30
 for(let edge of [0,1]){
 let x=36*(1-Math.cos(angle))
 stripe(side*(edge?132-x:x),z+a*36*(1-Math.sin(angle)),.94,4.1,side*a*(edge?1:-1)*angle)
 }
 }
 }
}
bake(lanes);s.add(lanes)
let arrivalLanes=lanes.clone();s.add(arrivalLanes)
let offPavement=false,backSpeed=0
function groundMove(dt){
 let d=-pos.z-(land?D-300:0)
 let x=Math.abs(pos.x),exit=Math.abs((d-160)-500*Math.round((d-160)/500))
 let extra=!land&&extraPaved()||!land&&((Math.abs(pos.x-widthRW)<31)||(pos.x>=105&&pos.x<=widthRW&&Math.abs(d-junction)<31));let inLength=d>=-200&&d<=7800
 let paved=extra||onApron()||inLength&&(x<31||Math.abs(x-132)<27||x<=161&&exit<31)
 offPavement=!paved
 if(offPavement){
  auto=false
  const limit=30/3.6
  if(v>limit)v=Math.max(limit,v-dt*(13+.04*v))
  else v=Math.max(0,v-dt*Math.min(.55,v*.065))
 }
 const reversing=k.b&&!k[' ']&&!k.x&&v<.6
 if(reversing){t=0;boost=false;v=0}
 backSpeed=cl(backSpeed+dt*(reversing?1.6:-6),0,3)
 if(k[' ']||k.w)backSpeed=0
 let speed=v-backSpeed
 runwayJoints(Math.abs(speed)*dt,Math.abs(speed),!offPavement&&(inLength&&x<31||!land&&(Math.abs(pos.x-widthRW)<31&&inLength||Math.abs(lateral())<30&&along()>-200&&along()<4650)))
 let input=cl(key('a','d')+key('arrowleft','arrowright'),-1,1)
 steer+=(input-steer)*(1-Math.exp(-dt*4))
 y+=steer*dt*(backSpeed?-backSpeed/17:Math.min(v/(offPavement?21:42),(taxi?6.8:4.4)/Math.max(1,v)))
 legs[0].rotation.y=steer*.47
 pos.x-=Math.sin(y)*speed*dt;pos.z-=Math.cos(y)*speed*dt

 pos.y=6+2*Math.sin(p*rad);jet.rotation.set(p*rad,y,0,'YXZ')
}
function naritaCampus(g){
 const glass=0x456680,ivory=0xf3f1e9
 let part=(x,y,z,w,h,d,m)=>box(g,m,x,y,z,w,h,d)
 let seed=307,random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<60;i++){
 let x=(i%2?1:-1)*(1220+random()*3600),z=1500-random()*8200
 for(let j=0;j<48;j++){
 let X=x+random()*200,Z=z+random()*174
 if(Math.abs(X)>1330||X< -1150)mesh(g,new T.IcosahedronGeometry(8+random()*10,0),[0x2d4a29,0x4d7035,0x345730,0x66783d][j%4],X,5+random()*6,Z)
 }
 }
 for(let i=0;i<14;i++){
 let z=480-i*310,x=-870-random()*150
 part(x,-2,z,310,3.5,310,0x6c7568)
 part(x,5,z,110,15,174,0xa0a9a8)
 for(let k=-3;k<=3;k++)part(x,14,z+k*24,114,2,23,ivory).rotation.x=.1
 for(let k=-5;k<=5;k++)part(x+60,2,z+k*14,14,5,5,k%3?0xe8e8e8:0x4074ac)
 }
 if(g.parent!==city){
 part(1020,-.102,-3540,42,.12,5080,0x545852)
 part(1020,.064,-3540,.9,.028,5080,0xf2bd25)
 for(let i=0;i<8;i++){
 let z=-1470-550*i
 part(1080,-.043,z,125,.066,31,0x515758)
 part(1094,.079,z,146,.018,.9,0xffc01a)
 for(let d of [-1,1])for(let k=0;k<12;k++)part(1170+d*28,.3,z+k*10,.55,.5,.55,0xffeab3)
 }
 for(let j=0;j<4;j++)for(let i=0;i<6;i++){
 let x=330+j*179,z=-3890-i*271
 part(x,-.16,z,172,.06,262,[0x636636,0x6b7237,0x52652e,0x79804a,0x76865b][(j*i+j+i)%5])
 if(i%2)for(let u=0;u<18;u++)part(x-78+u*9,-.099,z,2,.03,248,0x656739)
 if(i===3||j===2)for(let u=0;u<24;u++)mesh(g,new T.IcosahedronGeometry(6+random()*5,0),u%2?0x324e29:0x486336,x+random()*145-73,5,z+random()*14-122)
 }
 for(let k=0;k<17;k++){
 let x=1255+random()*120,z=-880-k*325
 for(let u=0;u<37;u++)mesh(g,new T.IcosahedronGeometry(5+random()*6,0),[0x385c35,0x587440,0x476433][u%3],x+random()*54,4,z+random()*202)
 }
 for(let side of [-1,1])for(let i=0;i<7;i++){
 part(1170+side*(3+i*3),.075,-5920,1.75,.055,42,white)
 part(1170+side*16,.071,-5350,6,.055,54,white)
 }
 }
 for(let [X,Z] of [[550,-1850],[600,-3020]]){
 part(X,-.16,Z,640,.2,1030,0x8b9191)
 part(X,13,Z,97,26,617,glass);part(X,27,Z,110,2,630,ivory)
 for(let j=-2;j<=2;j++){
 let z=Z+177*j,dir=j%2?1:-1,x=X+dir*185
 part(X+dir*112,11,z,150,11,23,ivory)
 tube(g,glass,x,10,z,48,48,20);tube(g,ivory,x,21,z,52,52,3)
 tube(g,0x9babaf,x,24,z,32,34,4)
 for(let i=-2;i<=2;i++){
 let a=i*.67
 part(x+dir*55*Math.cos(a),7,z+55*Math.sin(a),34,4,5,ivory).rotation.y=-dir*a
 }
 }
 }
 for(let i=0;i<22;i++){
 let x=1350+Math.sin(i*.17)*45,z=875-i*241
 part(x,-2,z,60,4,249,0x666e4f)
 part(x,1,z,19,4,250,0x4d5554)
 for(let k=0;k<8;k++)part(x,3.2,z+k*30-120,.4,.08,11,white)
 }
}
const photoCache=[]
function airportTexture(n){
 return photoCache[n]??=new T.TextureLoader().load('data:image/jpeg;base64,'+closePhotos[n][2])
}
const rampSurfaces=[]
function turf(n,w,d,x,z){
 const [bearing,span,ox,oy]=areas[n],a=bearing*Math.PI/180
 const [u,v]=closePhotos[n],scale=n===4?4:64/12
 const photo=airportTexture(n)
 photo.colorSpace=T.SRGBColorSpace;photo.anisotropy=16
 const mat=footprint.userData.grass.clone()
 mat.onBeforeCompile=shader=>{
 shader.uniforms.apPhoto={value:photo}
 shader.uniforms.apSize={value:new T.Vector4(w,d,x,z+2250)}
 shader.uniforms.apOrigin={value:new T.Vector2(ox*scale/4-u,(1-oy/4)*scale-v)}
 shader.uniforms.apRot={value:new T.Vector2(Math.cos(a),Math.sin(a)).multiplyScalar(scale/(4*span))}
 shader.vertexShader='varying vec2 fieldUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfieldUV=uv;')
 shader.fragmentShader='varying vec2 fieldUV;uniform sampler2D apPhoto;uniform vec4 apSize;uniform vec2 apOrigin,apRot;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 vec2 loc=(fieldUV-.5)*vec2(1.,-1.)*apSize.xy+apSize.zw;
 vec2 uvA=apOrigin+vec2(dot(loc,apRot*vec2(1.,-1.)),-dot(loc,apRot.yx));
 vec2 edge=min(uvA,1.-uvA);
 vec3 field=texture2D(apPhoto,uvA).rgb;
 float fade=smoothstep(.003,.085,min(edge.x,edge.y));
 float heightMix=smoothstep(45.,650.,length(vViewPosition));
 float verge=smoothstep(34.,108.,abs(loc.x));
 float cut=sin(floor(loc.x/7.)*3.14159+1.57)*.045;
 diffuseColor.rgb=mix(diffuseColor.rgb*(1.+cut),field,fade*mix(.14,.91,heightMix)*mix(.19,1.,verge));`)
 }
 return mat
}
function setGround(n){
 footprint.userData.grass??=footprint.material
 const [l,r]=terminals[n].userData.edges
 footprint.material=rampSurfaces[n]??=turf(n,r-l,8800,(l+r)/2,-3800)
}
function pavement(kind){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=1024
 const ctx=canvas.getContext('2d')
 let seed=103,random=()=>((seed=seed*16807%2147483647)/2147483647)
 ctx.fillStyle=kind?'#929596':'#494c50';ctx.fillRect(0,0,512,1024)
 for(let x=0;x<512;x+=64)for(let y=0;y<1024;y+=64){
 ctx.fillStyle='rgba(20,19,15,'+random()*(kind?.13:.045)+')';ctx.fillRect(x,y,64,64)
 ctx.strokeStyle=kind?'#393b4070':'#171e2526';ctx.strokeRect(x,y,64,64)
 }
 if(!kind)for(let i=0;i<180;i++){
 ctx.fillStyle='rgba(10,8,6,'+random()*.056+')'
 ctx.fillRect(256+(i%2?1:-1)*(16+random()*50),random()*1024,1+random()*4,50+random()*600)
 }
 for(let i=0;i<98000;i++){ctx.fillStyle=random()<.5?'#fff1':'#0002';ctx.fillRect(random()*512,random()*1024,2,2)}
 const tex=new T.CanvasTexture(canvas);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=16
 return tex
}
const runwaySkin=pavement(false),rampSkin=pavement(true)
function paved(g,x,z,w,d,h,apron=false){
 let map=(apron?rampSkin:runwaySkin).clone();map.repeat.set(w/62,d/124);map.needsUpdate=true
 return mesh(g,new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map,roughness:.9}),x,h,z)
}
function rampDetails(parent,n,points){
 const g=new T.Group();parent.add(g)
 const part=(x,h,z,w,b,d,m)=>box(g,m,x,h,z,w,b,d)
 for(const z of points){
 paved(parent,-238,z,192,218,.001,true)
 for(let a of [-1,1]){
 for(let i=0;i<12;i++)part(-297+i*4,.065,z+a*49,.48,.04,7,white).rotation.y=a*.66
 for(let j=0;j<4;j++)part(-252+j*10,.1,z+a*(12+1.8*j),10,.03,.42,white).rotation.y=-a*.18
 }
 // Fuel truck, baggage train and ground power cabinet outside the stand envelope.
 const accent=[0xc62d41,0x237cb7,0x183779,0xe29b24,0x188eae][n]
 let Y=z+91
 tube(g,0xe1e4e3,-264,2.45,Y,1.85,1.85,12).rotation.z=Math.PI/2
 for(let a of [-1,1])tube(g,accent,-264+a*4,2.45,Y,1.89,1.89,.45).rotation.z=Math.PI/2
 part(-256,2,Y,3.9,3.4,3.8,white);part(-255,2.8,Y,2.1,1.25,3.96,0x1e3645)
 for(let x of [-269,-266,-256])tube(g,dark,x,.78,Y,.78,.78,4.1).rotation.x=Math.PI/2
 for(let i=0;i<5;i++){
 let x=-274+i*5.5
 part(x,.65,z-91,5.6,.22,1.7,dark);part(x,1.65,z-91,4.4,1.8,2.1,i===4?accent:0xc6cacc)
 for(let a of [-1,1])part(x+a*1.5,.4,z-91,.7,.8,2.25,dark)
 }
 // Skylight strips follow each terminal roof profile.
 for(let j=-11;j<=11;j++){
 let u=j*12,h=n===0?39.8:n===1?37.7-10*Math.cos(u*pi/48):n===2?57:n===3?33:29+18*Math.exp(-u*u/3800)
 if(n===0||n===3||n===2)continue
 for(let x of [-402,-361]){
 let slope=n===1?10*pi/48*Math.sin(u*pi/48):n===4?-36*u/3800*Math.exp(-u*u/3800):0
 part(x,h+.85,z+u,15,.7,11.9*Math.hypot(1,slope),0x39576a).rotation.x=-Math.atan(slope)
 part(x,h+1.28,z+u,1,.2,11.9*Math.hypot(1,slope),0xbad6dc).rotation.x=-Math.atan(slope)
 }
 }
 }
 bake(g)
}
function turnouts(parent,offset){
 const g=new T.Group();parent.add(g)
 for(let i=0;i<15;i++){
 let z=offset-160-i*500
 for(let a of [-1,1])for(let b of [-1,1]){
 let shape=new T.Shape()
 shape.moveTo(0,0);shape.lineTo(29,0);shape.quadraticCurveTo(0,0,0,29);shape.closePath()
 let curve=new T.ShapeGeometry(shape,10).rotateX(-pi/2).scale(a,1,b)
 if(a*b<0){let ix=curve.index.array;for(let m=0;m<ix.length;m+=3)[ix[m],ix[m+1]]=[ix[m+1],ix[m]]}
 mesh(g,curve,0x555b60,30*a,-.015,z-29*b)
 for(let k=0;k<9;k++){
 let t=(k+.5)*pi/18
 box(g,0xffd158,a*(62-32*Math.cos(t)),.023,z-b*(61-32*Math.sin(t)),.36,.02,5.75).rotation.y=a*b*t
 }
 for(let x of [65,74])box(g,0xffce49,a*x,.041,z+18*b,.5,.04,16)
 }
 }
 bake(g)
}
const styles=[
 ['成田国際空港','NARITA  INTERNATIONAL','#e43146','#203e54','#88bbcd',0xf6f4f0],
 ['上海浦东国际机场','SHANGHAI  PUDONG','#ffb94b','#124250','#7ab4ba',0xe7e6dd],
 ['PARIS','CHARLES DE GAULLE','#ffb036','#353947','#95a6ac',0xbfb9ac],
 ['SFO','SAN FRANCISCO INTERNATIONAL','#54cfef','#113348','#5a93ac',0xf2f0e8],
 ['인천국제공항','INCHEON  INTERNATIONAL','#66e5fe','#163457','#8abae3',0xe1ebf8]
]
function beam(g,a,b,w,col){
 let A=new T.Vector3(...a),B=new T.Vector3(...b),mid=A.clone().lerp(B,.5)
 let o=box(g,col,mid.x,mid.y,mid.z,w,A.distanceTo(B),w)
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize())
}
function facade(g,k,z){
 let [name,eng,accent,base,light,trim]=styles[k],root=new T.Group();g.add(root);root.position.z=z
 let cv=document.createElement('canvas');cv.width=2048;cv.height=512
 let q=cv.getContext('2d'),grad=q.createLinearGradient(0,0,0,512)
 grad.addColorStop(0,light);grad.addColorStop(.57,base);grad.addColorStop(1,'#172433');q.fillStyle=grad;q.fillRect(0,0,2048,512)
 for(let i=0;i<64;i++)for(let j=0;j<12;j++){
 let x=i*32,Y=j*43
 q.fillStyle=(i*11+j*17)%9<4?'#a6e7ff1a':'#000b1e22';q.fillRect(x,Y,32,43)
 q.fillStyle='#102632';q.fillRect(x,Y,2,43);q.fillRect(x,Y,32,2)
 if((i*13+j*23)%7<3&&j>3){q.fillStyle='#fff3cbad';q.fillRect(x+4,Y+5,24,3)}
 }
 function panel(canvas,x,Y,Z,w,h){
 let map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 mesh(root,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,Y,Z).rotation.y=pi/2
 }
 let sign=document.createElement('canvas');sign.width=1536;sign.height=192
 let a=sign.getContext('2d');a.fillStyle=base;a.fillRect(0,0,1536,192);a.fillStyle=accent;a.fillRect(0,179,1536,13)
 a.textAlign='center';a.fillStyle='white';a.font='bold 103px Arial, sans-serif';a.fillText(name,768,106,1370);a.font='bold 49px Arial';a.fillText(eng,768,163,1420)
 let block=(x,h,d,w,H,l,m)=>box(root,m,x,h,d,w,H,l)
 block(-382,12,0,117,24,288,base)
 panel(cv,-323,13,0,288,26)
 panel(sign,-311,21,0,65,8.15)
 block(-317,21,0,11,8.4,65.3,base)
 for(let i=-144;i<=144;i+=6)block(-322,13,i,1,26,.34,trim)
 for(let h of [3,11,25])block(-322,h,0,2,.4,288,trim)
 if(k===0){
 for(let i=-4;i<=4;i++){
 let d=i*32
 block(-370,27,d,128,2.4,32,trim)
 for(let j=0;j<14;j++){
 let u=j*pi/14,v=(j+1)*pi/14
 block(-373,28+11*Math.sin((u+v)/2),d+16*Math.cos((u+v)/2),117,.6,3.8,j%3?0x76aabb:trim).rotation.x=Math.atan2(11*Math.cos((u+v)/2),16*Math.sin((u+v)/2))
 beam(root,[-312,28+11*Math.sin(u),d+16*Math.cos(u)],[-312,28+11*Math.sin(v),d+16*Math.cos(v)],.85,trim)
 }
 block(-316,13,d+16,1.8,26,1.8,trim)
 }
 block(-320,12,0,2,.8,288,accent)
 }else if(k===1||k===4){
 let height=d=>k===1?37-10*Math.cos(d*pi/48):29+18*Math.exp(-d*d/3800)
 for(let d=-144;d<144;d+=3){
 let h=height(d),next=height(d+3)
 block(-370,(h+next)/2,d+1.5,145,1.2,Math.hypot(3,h-next)+.15,trim).rotation.x=-Math.atan2(next-h,3)
 block(-323,(25+h)/2,d+1.5,1,h-25,3.05,light)
 beam(root,[-297,h,d],[-297,next,d+3],.9,k===1?0x937040:0x286892)
 if(d%12===0)beam(root,[-323,24,d],[-298,h,d],.63,trim)
 }
 for(let d of [-120,-72,-24,24,72,120])for(let dir of [-1,1])beam(root,[-312,0,d],[-308,height(d+dir*14),d+dir*14],1.45,trim)
 }else if(k===2){
 for(let i=0;i<40;i++){
 let ang=pi*(i+.5)/40
 block(-383+62*Math.sin(ang),22+34*Math.cos(ang),0,5.2,.8,296,i%4?0x547687:trim).rotation.z=-Math.atan2(34*Math.sin(ang),62*Math.cos(ang))
 }
 for(let d=-144;d<=144;d+=9)for(let j=0;j<16;j++){
 let u=j*pi/24,v=u+pi/24
 beam(root,[-383+65*Math.sin(u),22+37*Math.cos(u),d],[-383+65*Math.sin(v),22+37*Math.cos(v),d],1.55,trim)
 }
 for(let d=-135;d<=135;d+=18)block(-316,6,d,5,12,3,trim)
 }else{
 for(let i=-3;i<=3;i++){
 let d=i*40
 block(-377,29,d,151,2,40,trim).rotation.z=.075
 block(-343,32,d,80,.85,31,0x608798).rotation.z=.08
 for(let dir of [-1,1]){
 beam(root,[-316,0,d],[-304,34,d+dir*17],1.5,trim)
 beam(root,[-307,35,d+dir*20],[-320,48,d],.75,trim)
 }
 block(-320,39,d,1,21,1,trim)
 }
 block(-319,11,0,4,1,280,0xa87547)
 }
 bake(root)
}
function setting(g,k){
 let unit=(x,y,z,w,h,l,m)=>box(g,m,x,y,z,w,h,l)
 let mast=(x,y,z,r,R,h,m)=>tube(g,m,x,y,z,r,R,h)
 let glass=0x25566a
 function viaduct(x,z,size,paint){
 unit(x,32,z,size,5,36,0x687178)
 for(let j=-size/2;j<=size/2;j+=120)unit(x+j,12,z,8,42,18,metal)
 for(let a of [-1,1]){
 let X=x+a*310
 for(let d of [-18,18]){
 unit(X,84,z+d,11,182,10,paint)
 for(let i=-15;i<15;i++){
 let y=n=>45+120*(n/15)**2
 beam(g,[x+20.67*i,y(i),z+d],[x+20.67*(i+1),y(i+1),z+d],3,paint)
 unit(x+20.67*i,(y(i)+34)/2,z+d,1,y(i)-34,1,paint)
 }
 beam(g,[X,165,z+d],[X+a*260,34,z+d],3,paint)
 }
 for(let h of [55,111,156])unit(X,h,z,10,8,47,paint)
 }
 }
 if(k===0){
 naritaCampus(g)
 }else if(k===1){
 for(let j=0;j<70;j++){
 let x=1170+j%10*118,z=680-Math.floor(j/10)*168
 mast(x,14,z,42,42,31,0xcdd4d2);mast(x,30,z,34,43,4,white)
 }
 for(let i=0;i<32;i++){
 let z=1000-i*140
 unit(-1270,16,z,20,5,141,metal);unit(-1270,6,z,8,18,10,white)
 if(i>=2&&i<=5){unit(-1270,23,z,12,9,139,white);unit(-1270,24,z,12.4,4,139,glass)}
 }
 for(let i=0;i<9;i++){
 let x=-1400-140*i,z=-550+i*260
 mast(x,24,z,48,50,49,white);mast(x,54,z,50,50,11,glass)
 }
 }else if(k===2){
 for(let i=0;i<18;i++)for(let j=0;j<2;j++){
 let x=(i-9)*470,z=1100+j*380
 unit(x,-.48,z,458,.5,369,[0x869249,0xbda561,0x697f3a,0xaaa36d][(i*11+j*3+i*j)%4])
 if(i%2===0)unit(x+231,1,z,10,5,371,0x446135)
 }
 for(let j=0;j<8;j++){
 let a=j*pi/4,x=784+235*Math.sin(a),z=-460+235*Math.cos(a)
 mast(x,13,z,43,48,26,0xbeb9aa);mast(x,21,z,49,49,5,glass)
 beam(g,[784,8,-460],[x,8,z],15,metal)
 }
 for(let i=0;i<22;i++){
 let x=-2580-(i%4)*107,z=280-i*73
 unit(x,10,z,63,21,36,0xe1d3b4)
 for(let a of [-1,1])unit(x,25,z+a*9,65,1,22,0x565366).rotation.x=a*.5
 }
 }else if(k===4){viaduct(1800,-1400,1600,0x91a5bb)}else{
 viaduct(-1800,-1400,1600,0x9b554b)
 for(let i=0;i<29;i++){
 let x=1300+i*89,z=-600-i*85
 let hills=new T.PlaneGeometry(3500,7200,85,104).rotateX(-pi/2),attr=hills.attributes.position
 for(let j=0;j<attr.count;j++){let X=attr.getX(j),Z=attr.getZ(j);attr.setY(j,Math.max(-30,(1-(X/1570)**2-(Z/3520)**2)*250+noise(X/420,Z/420)*144+noise(X/97,Z/97)*35-30))}
 hills.computeVertexNormals();mesh(g,hills,0x99854e,2310,-6,-2400);break
 }
 for(let i=0;i<6;i++){
 let x=1100+155*i
 unit(x,2,230,100,16,88,0x988866);unit(x,7,340,8,5,230,metal)
 for(let j=0;j<5;j++)unit(x+24*(j%2?1:-1),-2,260+j*36,18,10,32,white)
 }
 }
}
function surroundings(g,k){
 let block=(x,y,z,w,h,d,m)=>box(g,m,x,y,z,w,h,d)
 let side=k<2?-1:1
 for(let i=0;i<18;i++){
 let z=-2180-288*i
 let x=side*(k==3?678:554)
 block(x,-.17,z,410,.2,289,0x838a89)
 block(x,0,z,21,.3,288,0x495660)
 block(x,.19,z,1,.05,255,white)
 for(let a of [-1,1]){
 let X=x+a*116
 block(X,11,z,132,22,176,0xb6c1c4)
 block(X,23,z,136,2,181,styles[k][5])
 for(let j=-3;j<=3;j++)block(X-a*67,10,z+j*23,1.3,15,20,0x53636a)
 for(let j=-3;j<=3;j++)block(X,24,z+j*24,112,.5,3,0x7498a4)
 }
 }
 for(let i=0;i<33;i++){
 let z=-i*213
 block(-453,3,z,15,6,216,0x53606a)
 block(-453,6.2,z,.8,.1,180,white)
 for(let a of [-1,1])block(-453+a*7,6.6,z,.5,1.2,214,metal)
 if(k!=3){
 for(let j=0;j<3;j++){
 let x=-560-j*110
 if(z>-2110&&k<2)continue
 let H=k==2?7:10+j*3
 block(x,H/2,z,83,H,162,0xa8a597)
 for(let m=0;m<4;m++)block(x,H+.1,z+m*37-53,80,.45,16,0x536475)
 }
 }
 }
 if(k==2||k==1){
 for(let j=0;j<75;j++){
 let x=960+j%15*193,z=810-Math.floor(j/15)*1520
 block(x,-.23,z,189,.18,1496,[0x7c8e51,0x999956,0xa29154,0x596f45][(j*17+Math.floor(j/6))%4])
 }
 for(let i=0;i<120;i++){
 let x=-1550+(i%40)*85,z=990+Math.floor(i/40)*95
 mesh(g,new T.DodecahedronGeometry(15+i%9),0x395d37,x,10,z)
 }
 }
 if(k===3){
 for(let side of [-1,1]){
 let x=-1800+side*1080
 block(x-side*200,4,-1400,520,20,64,metal)
 for(let i=0;i<10;i++)block(x+side*(i*26-208),15,-1400,55,40+i*3,360+i*40,0x9a905d)
 }
 }
}

function concourse(group,n){
 const wing=group.children[0]
 const spacing=[320,384,480,400,420][n]
 const high=[1,1.16,.84,1.08,1.2][n]
 for(let i=0;i<8;i++){
 if((n===3||n===0)&&i>=4)break;let unit=wing.clone()
 unit.rotation.y=pi
 unit.scale.set(1,high,spacing/288)
 unit.position.set(-61,0,-1450-spacing*(i+.5))
 group.add(unit)
 }
 const mast=new T.Group();group.add(mast)
 let h=[111,92,78,69,99][n],glass=[0x234963,0x147588,0x403f44,0x296685,0x213b54][n]
 mast.position.set([-218,385,-206,-214,422][n],0,[-435,-1380,-367,-510,-1300][n])
 if(n===3){
 for(let a of [-1,1])beam(mast,[a*4,0,0],[a*14,h,0],7,white)
 box(mast,glass,0,h/2,0,10,h,10)
 }else if(n===2){
 tube(mast,0xb7b1a1,0,h/2,0,10,12,h)
 for(let j=0;j<5;j++)tube(mast,glass,0,h-6-j*4,0,11,11,2)
 }else{
 tube(mast,white,0,h/2,0,n===4?11:5,9,h)
 for(let j=0;j<8;j++){let a=j*pi/4
 beam(mast,[9*Math.cos(a),0,9*Math.sin(a)],[6*Math.cos(a),h,6*Math.sin(a)],1.3,glass)}
 }
 for(let [y,r,b,H,m] of [[0,16,8,8,white],[7,18,15,7,glass],[11,19,19,1.5,white],[17,.55,.55,12,metal],[23,.8,.8,1,0xff3311]])tube(mast,m,0,h+y,0,r,b,H)
 bake(mast)
}
let stands=new T.Group(),station=3360,practice=false,fromGate=false
s.add(stands)
paved(s,0,-3800,59,8000,.009);turnouts(s,0)
function onApron(){
 return pos.x<0&&pos.x>=-319&&(land?arrivals.some(n=>Math.abs(pos.z+D+n)<108):gateList.some(n=>Math.abs(pos.z+n)<108))
}
function rangeGate(){return Math.hypot(pos.x+248,pos.z+D+station)}
function sign(parent,x,Y,z,str,color='#faca42'){
 let board=mesh(parent,new T.PlaneGeometry(19,6),label(str,color,'#10212e'),x,Y,z)
 board.rotation.y=pi/2
}
function apron(parent,z,id){
 let g=new T.Group();parent.add(g);g.position.z=z
 function part(m,x,h,d,w,H,l){return box(g,m,x,h,d,w,H,l)}
 part(0x818789,-238,-.1,0,194,.19,220)
 for(let i=-10;i<=10;i++)part(0x626870,-239,.005,i*10,190,.009,.08)
 for(let i=0;i<19;i++)part(0x626870,-150-10*i,.005,0,.08,.009,219)
 for(let a of [-1,1]){
 part(white,-231,.04,a*39,100,.05,.55)
 part(0xff5a37,-244,.04,a*44,130,.05,.75)
 for(let i=0;i<6;i++)part(white,-228-i*12,.025,a*62,6,.04,.4)
 }
 part(0xffc933,-191,.12,0,177,.06,1.15)
 part(0xffc933,-270,.12,0,1,.06,26)
 for(let i=0;i<13;i++)part(0x71ffdb,-146-i*9,.17,0,.75,.18,.75)
 part(0x8595a0,-304,7,-10,46,5,6)
 part(0x274759,-304,7,-10,46,2.5,6.2)
 for(let i=0;i<10;i++)part(white,-284-i*4,7,-10,.36,4,6.4)
 part(metal,-281,7,-10,6,6,8);part(dark,-286,3,-10,1,6,1)
 part(dark,-294,7,0,1,14,1);sign(parent,-293,13,z,id)
 for(let a of [-1,1]){
 part(metal,-191,15,85*a,.7,30,.7);part(dark,-191,30,85*a,1,4,9)
 for(let i=-3;i<=3;i++)part(white,-190.4,30,85*a+i,1,3,.65)
 for(let j=0;j<5;j++){
 let x=-205-j*17,d=a*(j%2?72:54)
 part(j%2?white:0xffa923,x,1.7,d,9,2.5,3.4)
 part(0x1d374a,x+3,2.6,d,2,1.1,3.6)
 for(let w of [-3,3])part(dark,x+w,.68,d,1.4,1.3,3.6)
 }
 for(let j=0;j<8;j++)tube(g,0xff5814,-204-10*j,.52,a*42,.09,.45,1)
 }
 bake(g)
}
;[160,-340,-840,-1340,-1840].forEach((n,i)=>apron(s,-n,'A0'+(i+1)));[2360,3360,4360,5360,6360].forEach((n,i)=>apron(stands,-n,'B'+(10+i*2)))
let detail=new T.Group();s.add(detail)
for(let i=0;i<23;i++){
 let z=-1480-80*i
 for(let j=0;j<5;j++)box(detail,white,250,7,z-10+j*3,24,.2,.18)
 box(detail,0x43617b,247,7,z,32,2.6,5.2)
 box(detail,metal,231,4,z,1,8,1)
 box(detail,0xffae21,188,1.5,z+18,4,2.9,10)
 box(detail,dark,188,2,z+18,4.1,1,10.2)
 for(let j=0;j<4;j++)box(detail,white,202+6*j,1,z+29,4,1.8,2)
}
bake(detail)
const layouts=[['34L','34R',1170,1160],['35L','35R',770,1160],['27L','27R',660,1160],['28L','28R',465,660],['33L','33R',730,660]]
const runwayMenu=document.getElementById('runwayMenu')
let runwayX=0,runwayID='33L',junction=660,widthRW=730
const paints=[['ANA','#10479c','#22bae6'],['JAL','#c82436','#fafafa'],['CHINA EASTERN','#17327e','#e22942'],['AIR FRANCE','#182952','#fb2032'],['UNITED','#194798','#64b5fa'],['JEJU air','#fb6222','#ffb32d'],['CARGO','#472789','#fe7108']]
const liveries=paints.map(([name,col,band])=>[0,1,2].map(side=>painted(side===2?256:1024,256,q=>{
 const w=q.canvas.width
 if(side===0){q.translate(w,0);q.scale(-1,1)}
 q.fillStyle=side===2?col:'#fafbfc';q.fillRect(0,0,w,256)
 if(side===2){poly(q,band,[0,160],[256,45],[256,100],[0,215]);return}
 q.fillStyle=band;q.fillRect(0,158,w,8)
 q.fillStyle=col;q.font='bold 43px Arial';q.textAlign='center';q.fillText(name,500,108,520)
 for(let i=160;i<830;i+=17)q.fillRect(i,127,8,10)
})))
function traffic(n,i,x,z,angle=0){
 const type=[[0,1,4,6],[2,6,0,3],[3,4,6,1],[4,0,3,6],[5,0,6,2]][n][i%4]
 let plane=staticPlane.clone(),size=[.74,.68,.96,1.05,1,.63,1.09][type]
 plane.userData.parked=true
 plane.rotation.set(0,angle,0);plane.scale.set(size,size,size*(type===6?1.1:1))
 plane.position.set(x,6*size,z)
 for(let [m,slot] of skins)plane.children[jet.children.indexOf(m)].material=liveries[type][slot]
 for(let plume of jets)plane.children[jet.children.indexOf(plume)].visible=false
 const wheels=plane.children[0].children;for(let j=0;j<3;j++){wheels[j].rotation.set(0,0,0);wheels[j].position.copy(new T.Vector3(j===0?0:j===1?-5:5,j===0?-2.5:-1.5,j===0?-21:2))}
 if(type===6)for(let a of [-1,1])tube(plane,0x4e318e,18*a,-1.5,3,1.65,1.65,6).rotation.x=pi/2
 return plane
}
function extraField(group,n){
 const [near,far,x,j]=layouts[n]
 let g=new T.Group();group.add(g)
 const block=(x,y,z,w,h,d,m)=>box(g,m,x,y,z,w,h,d)
 block(x,-.1,n===0?-3600:-3800,62,.2,n===0?5000:8000,0x363c45)
 paved(group,x,n===0?-3600:-3800,60,n===0?5000:8000,.012)
 for(let a of [-1,1]){
 block(x+a*29,.03,n===0?-3600:-3800,.5,.05,n===0?5000:8000,white)
 for(let i=0;i<7;i++)block(x+a*(3+3*i),.05,-j+98,1.7,.06,33,white)
 for(let i=n===0?28:0;i<(n===0?153:200);i++)block(x+a*30,.18,-40*i,.6,.35,.6,0xfff3c2)
 }
 for(let i=n===0?37:0;i<(n===0?204:258);i++)block(x,.03,-30*i,.9,.05,15,white)
 mesh(group,new T.PlaneGeometry(27,30).rotateX(-pi/2),label(far,'transparent','white'),x,.14,-j-86)
 block((132+x)/2,-.04,-j,x-132,.06,60,0x535c62)
 block((132+x)/2,.09,-j,x-216,.04,1.4,0xffcd32)
 for(let a of [0,1])for(let i=0;i<24;i++){
 let t=(i+.5)*pi/48
 block(a?x-42+42*Math.sin(t):174-42*Math.cos(t),.095,a?-j-42+42*Math.cos(t):-j+42-42*Math.sin(t),1.3,.04,3.1,0xffce2a).rotation.y=a?t-pi/2:-t
 }
 for(let [X,Z,str] of [[198,-j+106,far+' →'],[x-99,-j-65,'← '+far],[-49,-121,near+' ↑']]){
 let board=mesh(group,new T.PlaneGeometry(23,6),label(str,'#ffd345','#101a29'),X,3.2,Z)
 if(X>220)board.rotation.y=-pi/2
 }
 let wait=traffic(n,0,x,-j-255);group.add(wait);group.userData.wait=wait
 for(let i=0;i<12;i++)group.add(traffic(n,i,210,-1500-i*123,-pi/2))
 group.add(traffic(n,1,-238,-251,pi/2))
 const left=[-560,-870,-900,-448,-720][n],right=[1240,1080,970,570,900][n]
 group.userData.edges=[left,right]
 const apronColor=[0x868c8d,0x847e75,0x84827c,0x8a887d,0x81868b][n]
 const apronW=x-238
 block(154+apronW/2,-.14,-j/2,apronW,.12,j-112,apronColor)
 paved(group,154+apronW/2,-j/2,apronW,j-112,-.074,true)
 // Parallel stand taxilane and service road on the remote apron.
 const center=154+apronW*.54, road=x-107
 block(center,-.04,-j/2,1,.03,j-120,0xffca37)
 block(road,-.051,-j/2,17,.02,j-118,0x474d52)
 for(let a of [-1,1])block(road+a*7,-.025,-j/2,.5,.02,j-118,white)
 for(let z=-65;z>-j+64;z-=14)block(road,-.022,z,.4,.02,7,white)
 if(apronW>=395)for(let i=0;i<Math.floor((j-120)/110);i++){
 const Z=-115-i*110,X=road-65
 block((center+X+27)/2,-.033,Z,X+27-center,.026,1,0xffc232)
 for(let a of [-1,1]){
 block(X,-.023,Z+a*42,98,.03,.7,0xf1f4ed)
 block(X+30,-.02,Z+a*22,28,.026,.78,0xd74236).rotation.y=-a*.65
 for(let k=0;k<6;k++)block(X+48,-.018,Z+a*(9+5*k),9,.03,.55,white).rotation.y=.7
 }
 if(i%3!==1)group.add(traffic(n,i+1,X,Z,-pi/2))
 for(let k=0;k<4;k++)block(X+48,1,Z-21+k*4,5,2.1,3,k?metal:0xffb526)
 }
 for(let m=0;m<Math.floor((j-90)/110);m++){
 let Z=-70-m*110,X=256+(n===1?m%2*122:0)
 block(X,-.059,Z,89,.025,83,0x989893)
 block(X,.01,Z,85,.025,.8,0xffc220)
 block(X+38,.012,Z,.7,.03,49,white)
 group.add(traffic(n,m,X,Z,pi/2))
 for(let k=0;k<4;k++)block(X+15+k*5,1,Z+30,4,2,3,k?white:0xff9331)
 }
 if(n===0){
 for(let i=0;i<5;i++){
 let z=-490-i*260
 block(-351,9,z,155,18,210,0x334956)
 for(let j=0;j<6;j++)block(-351,19,z+35*j-87,166,4,33,white).rotation.x=.13
 for(let a of [-1,1])block(-272,10,z+a*45,5,15,72,0x92a3af)
 }
 }else if(n===1){
 for(let i=0;i<37;i++){
 block(-426,18,-i*57,30,5,57,0xafb5b5);block(-426,8,-i*57,7,15,9,metal)
 if(i>=9&&i<14){block(-426,25,-i*57,12,10,56,white);block(-426,26,-i*57,13,4,56,0x175a77)}
 }
 for(let i=0;i<44;i++)for(let j=0;j<6;j++)block(-540-j*40,3,-400-i*28,36,6,22,[0x234565,0x9d3726,0xb69c55,white][(i*j+i)%4])
 }else if(n===2){
 for(let i=0;i<6;i++){
 let z=-540-i*214
 for(let m=0;m<5;m++)block(-308-m*85,-.17,z,82,.05,208,[0x617b35,0xb3975c,0x8a9858][(i+m*m)%3])
 for(let j=0;j<18;j++)block(-246,4,z+j*11-99,10,9,10,0x395838)
 }
 }else if(n===3){
 for(let i=0;i<17;i++){
 let z=-410-i*109
 block(-329,3,z,125,6,93,0x92989b)
 for(let j=0;j<5;j++)block(-328,7,z-36+j*18,113,1,15,0x1f4864).rotation.x=.16
 }
 for(let i=0;i<7;i++){
 let z=-220-i*224
 block(788,-3,z,45,5,143,0x2c4959);block(788,9,z+37,41,19,42,white)
 for(let p=0;p<4;p++)block(788,4,z-50+p*20,36,9,18,p%2?0xb64230:0x4d7a95)
 }
 }else{
 for(let i=0;i<7;i++){
 let z=-510-i*235
 block(-455,6,z,332,12,186,0x365265)
 for(let j=0;j<10;j++)block(-455,14,z+j*18-81,338,4,17,j%3?white:0x4684a7)
 for(let j=0;j<14;j++)block(-283,4,z+j*12-78,15,8,8,white)
 group.add(traffic(4,2,-218,z,-pi/2))
 }
 }
 if(n===2){
 }else if(n===1){
 for(let i=0;i<30;i++){block(900,0,-i*270,22,8,268,0x487d91);block(900,7,-i*270,9,7,269,white)}
 }else if(n===4){
 for(let i=0;i<17;i++)tube(g,0x527249,-2430-340*Math.sin(i),-15,-i*517,60,495,140+90*Math.sin(i*3))
 }
 bake(g)
}
function applyRunway(){
 const n=routesData.indexOf(source),alt=runwayMenu.value==='1'
 lane=Number(runwayMenu.value);turnD=lane>=2?more[n][lane]:0;turnAngle=lane>=2?-Math.max(0,more[n][lane+2])*rad:0
 widthRW=layouts[n][2];junction=layouts[n][3];runwayX=lane>=2?Math.min(0,more[n][lane+2]):alt?widthRW:0
 if(n===0&&lane>=2){turnAngle=-pi;runwayX=lane===3?widthRW:0}
 runwayID=lane>=2?more[n][lane-2]:layouts[n][lane];heading=parseInt(runwayID)*10
 setGround(n);const [left,right]=terminals[n].userData.edges;footprint.position.x=(left+right)/2;footprint.scale.x=(right-left)/1660;footprint.material.color.set([0xd2d7d1,0xe7ccab,0xb9ed8b,0xffdda4,0xe4f8be][n])
 const wait=terminals[n].userData.wait
 wait.position.set(alt||n===0&&lane===3?0:widthRW,wait.position.y,-junction-255)
 startAt.options[1].text=source[0]+' '+runwayID+' 활주로 출발'
}
runwayMenu.onchange=applyRunway
function taxiCue(){
 const d=-pos.z
 if(pos.x<106&&d<260)return pos.x<87?'B 유도로 좌회전까지 '+Math.round(90-pos.x)+' m':'← 지금 좌회전 · B 진입'
 if(d<junction-25&&pos.x<185)return d<junction-45?'우회전까지 '+Math.round(junction-d-42)+' m':'지금 우회전 →'
 return pos.x<runwayX-45?runwayID+' 좌회전까지 '+Math.round(runwayX-pos.x-42)+' m':pos.x<runwayX-8?'← 지금 좌회전':'활주로 중앙 정렬 · W 가속'
}
let routesData=[
['NRT','일본','도쿄 나리타',140.3929,35.7647,89000,'34R',8000],
['PVG','중국','상하이 푸둥',121.805,31.1434,98000,'35R',8000],
['CDG','프랑스','파리 샤를 드골',2.554117,49.00896,107000,'27R',8000],
['SFO','미국','샌프란시스코',-122.374821,37.619806,116000,'28L',8000],['ICN','대한민국','인천국제공항',126.450996,37.469101,89000,'33L',8000]]
let city=new T.Group();s.add(city)
function destination(){
 city.children.filter(o=>o.userData.parked).forEach(o=>city.remove(o))
 city.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material.map!==footprint.userData.grass?.map)o.material.map?.dispose();o.material.dispose()}});city.clear()
 stands.position.z=-D;city.position.z=-D;arrivalLanes.position.z=300-D;arrivalTown.position.z=otherTown.position.z=-D
 let [code,,,lon,lat,,rw,len]=route
 for(let n of arrivals)facade(city,idx,-n)
 arrivalTown.visible=idx===1
 otherTown.visible=idx===1
 let field=new T.Group();city.add(field)
 function slab(x,z,w,d,col,H=.2,Y=-.3){return box(field,col,x,Y+H/2,z,w,H,d)}
 const W=[2850,5250,3900,1850,4300][idx],L=[8610,9800,9400,8300,10000][idx]
 mesh(city,new T.PlaneGeometry(W,L).rotateX(-pi/2),turf(idx,W,L,0,-3400),0,-.4,-3400)
 rampDetails(city,idx,arrivals.map(d=>-d));turnouts(city,300)
 let side=idx===1?-1:1
 function strip(x,offset){
 slab(x,500-len/2+offset,62,len,0x393f46,.25,-.25)
 paved(city,x,500-len/2+offset,60,len,.012)
 for(let a of [-1,1]){
 slab(x+a*30,500-len/2+offset,.6,len,white,.05,0)
 for(let i=0;i<8;i++)slab(x+a*(3+i*3),465+offset,1.6,26,white,.05,0)
 slab(x+14*a,160+offset,5,45,white,.05,0)
 for(let j=0;j<len;j+=40)slab(x+a*32,500+offset-j,.75,.75,0xffefa9,.48,0)
 }
 for(let j=260;j<len;j+=32)slab(x,500+offset-j,1,16,white,.05,0)
 }
 strip(0,0);let other=idx===3?230:idx===2?-900:idx===0?-1170:side*900;strip(other,idx===0?1000:0);city.add(traffic(idx,0,other,-230));mesh(city,new T.PlaneGeometry(26,44).rotateX(-pi/2),label(layouts[idx].find(id=>typeof id==="string"&&id!==rw),"transparent","white"),other,.12,365)
 mesh(city,new T.PlaneGeometry(26,44).rotateX(-pi/2),label(rw,'transparent','white'),0,.1,365)
 for(let i=0;i<19;i++)slab(0,511+i*29,i%5?3:22,1,0xffedb3,.5,0)
 slab(460*side,-980,720,3200,0x939295,.1,-.2)
 paved(city,460*side,-980,720,3200,-.095,true)
 slab(119*side,-980,1,3200,0xffca45,.05,0)
 for(let i=0;i<16;i++){
 let z=-i*126, x=side*(idx==3?610:440)
 slab(x,z,150,126,styles[idx][3],23,0)
 for(let row=0;row<3;row++)slab(x-side*75,z,2,126,styles[idx][5],1,5+row*8)
 for(let col=-60;col<=60;col+=15)slab(x-side*76,z+col,3,1.3,styles[idx][5],25,0)
 slab(x,z,159,127,white,2,23)
 slab(x-105*side,z,68,6,metal,5,4)
 if(i%3)city.add(traffic(idx,i,x-169*side,z,-side*pi/2))
 if(idx==0){
 for(let j=-2;j<=2;j++)tube(field,j%2?white:0x80afc4,x,25,z+j*25,12,12,167).rotation.z=pi/2
 }else if(idx==1){
 for(let j=0;j<12;j++){
 let u=j*pi/6
 slab(x,z+j*10.5-57,192,12,white,2,37+12*Math.cos(u)).rotation.x=.58*Math.sin(u)
 if(j%3==0)beam(field,[x+90,0,z+j*10.5-57],[x+90,37+12*Math.cos(u),z+j*10.5-51],3,white)
 }
 }else if(idx==2){
 tube(field,0x527586,x,23,z,57,57,126).rotation.x=pi/2
 for(let j=-60;j<63;j+=21)tube(field,0xd1c9ba,x,23,z+j,59,59,3).rotation.x=pi/2
 }else if(idx===4){slab(x,z,168,128,white,3,24+4*Math.cos(i))}else if(i%4==0){
 tube(field,white,x-67,16,z,85,88,31)
 tube(field,0x244966,x-67,19,z,88,89,14)
 for(let a of [-1,1])beam(field,[x-60,77,z],[x-152,32,z+55*a],2,white)
 slab(x-60,z,5,5,white,55,23)
 }
 }
 for(let [yy,a,b1,H,m] of [[42,6,10,84,metal],[86,16,8,10,white],[95,17,15,9,dark],[100,18,18,2,white]])tube(field,m,side*340,yy,-300,a,b1,H)
 if(idx==2){tube(field,metal,784,21,-460,150,150,42);tube(field,dark,784,44,-460,74,74,5)}
 if(idx==3){for(let i=0;i<2;i++)slab(-180,-1660-i*260,1700,54,0x414752,.15,-.16)}
 
 setting(field,idx);surroundings(field,idx)
 bake(field)
}
let tour=-1
function explore(){
 active=false;stop=false;voice?.pause();caption.textContent='';tour=0;cam=0
 jet.visible=false;document.body.classList.add('explore')
}
function tourCamera(){
 let views=[
 [ -175,23,-3350,-326,20,-3360 ],
 [ -103,101,-3162,-340,18,-3380 ],
 [idx<2?115:-100,203,480,idx<2?-460:540,16,-350],
 [[780,-700,60,-580,840][idx],[115,125,330,120,205][idx],[1570,1000,2280,270,780][idx],[1420,-1320,350,-1650,370][idx],57,[-300,-180,0,-1300,-1200][idx]]
 ]
 let [x,Y,z,a,b1,d]=views[tour]
 c.position.set(x,Y,z-D);c.lookAt(a,b1,d-D);haze.position.copy(c.position);sea.position.z=-D
 tourTitle.textContent=route[0]+'   /   '+route[2]+'　 ·　 '+['탑승구','계류장','터미널 전경','공항 주변'][tour]
}
backView.onclick=()=>tour=(tour+3)%4
nextView.onclick=()=>tour=(tour+1)%4
closeView.onclick=()=>select()
const cruise=6000/3.281,descent=cruise/.073
let belts=false,fx,rumble,texture,noiseBed
let turbine,cabinFilter
function setupCabin(ctx){
 fx=ctx.createGain();fx.connect(ctx.destination)
 noiseBed=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 let samples=noiseBed.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 let wheels=ctx.createBufferSource();wheels.buffer=noiseBed;wheels.loop=true
 texture=ctx.createBiquadFilter();texture.type='lowpass';texture.frequency.value=160
 rumble=ctx.createGain();rumble.gain.value=0
 wheels.connect(texture).connect(rumble).connect(fx);wheels.start()
 cabinFilter=ctx.createBiquadFilter();cabinFilter.frequency.value=2400;cabinFilter.Q.value=-3;cabinFilter.connect(ctx.destination)
 turbine=[1,1.012,2.004,3.01].map(ratio=>{
 let tone=ctx.createOscillator(),level=ctx.createGain()
 level.gain.value=0;tone.connect(level).connect(fx);tone.start()
 return {tone,level,ratio}
 })
}
function cabinMix(){
 if(!ac||!fx)return
 let time=ac.currentTime,u=cl(v/85,0,1)
 fx.gain.setTargetAtTime(active&&!stop&&!end&&!guide.open?1:0,time,.018)
 let power=reverse?1:boost?1:cl(t/100,0,1)
 turbine.forEach(({tone,level,ratio})=>{
 tone.frequency.setTargetAtTime((34+power*36+u*16+Math.min(v,310)*.083)*ratio,time,.92)
 level.gain.setTargetAtTime((.002+.029*power**2)*(reverse?1.32:1)/ratio*(caption.textContent?.55:1),time,.55)
 })
 cabinFilter.frequency.setTargetAtTime(1650+power*1100+u*740+Math.min(v,310)*4,time,.5)
 let amount=air||arrived||end?0:Math.sqrt(u)*(.42+.045*Math.sin(elapsed*6)+.03*Math.sin(elapsed*10.7))
 rumble.gain.setTargetAtTime(amount,time,air?.095:.15)
 texture.frequency.setTargetAtTime(90+u*175,time,.1)
}
function pulse(hz,to,level,delay,length,noisy=false){
 if(!ac||off||!fx)return
 let time=ac.currentTime+delay,node=noisy?ac.createBufferSource():ac.createOscillator()
 let env=ac.createGain(),pitch
 if(noisy){
 node.buffer=noiseBed
 let filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=.85
 node.connect(filter).connect(env);pitch=filter.frequency
 }else{node.connect(env);pitch=node.frequency}
 pitch.setValueAtTime(hz,time);pitch.exponentialRampToValueAtTime(to,time+length)
 env.gain.setValueAtTime(0,time);env.gain.linearRampToValueAtTime(level,time+.012)
 env.gain.exponentialRampToValueAtTime(.0001,time+length)
 env.connect(fx);node.start(time,...(noisy?[Math.random()]:[]));node.stop(time+length+.01)
}
function belt(on){
 if(belts===on)return
 belts=on
 let notes=on?[784,587.33]:[587.33,784]
 notes.forEach((hz,i)=>{
 let at=.04+i*.38
 pulse(hz,hz,.125,at,1.48)
 pulse(hz*2.003,hz*2,.018,at,.53)
 pulse(hz*1.002,hz,.026,at+.052,1.55)
 })
}
function contactSound(landing,rate){
 if(!landing){
 pulse(150,54,.42,0,.52,true)
 pulse(82,48,.055,.045,.46)
 return
 }
 let impact=cl(.53+rate/7,.53,1.28)
 for(let [time,weight] of [[0,1],[.082,.54],[.78,.42]]){
 let amp=impact*weight
 pulse(84,39,.19*amp,time,.83)
 pulse(185,73,.86*amp,time,.94,true)
 pulse(480,142,.32*amp,time+.021,.38,true)
 }
 pulse(670,1320,.16*impact,.018,.46,true)
 pulse(980,340,.12*impact,.11,.72,true)
}
function obstacleAhead(){
 if(!air||end)return false
 let dx=-Math.sin(y),dz=-Math.cos(y)
 for(let n=0;n<=16;n++){
 let travel=n*v*.65,x=pos.x+dx*travel,z=pos.z+dz*travel
 for(let i of islands){
 if(Math.abs(x-i[0])>i[2]*1.3||Math.abs(z-i[1])>i[3]*1.3)continue
 let ground=relief(x,z,i)-6
 if(ground>15&&ground+180>h+Math.min(f,0)*n*.65)return true
 }
 }
 return false
}

let seamDistance=0,seamSpacing=18
function runwayJoints(distance,speed,onStrip){
 if(!onStrip||air||arrived||end){seamDistance=0;return}
 if(speed<1)return
 seamDistance+=distance
 if(seamDistance<seamSpacing)return
 seamDistance-=seamSpacing
 seamSpacing=19+Math.random()*8
 const strength=Math.min(1,Math.sqrt(speed/58))*(.8+Math.random()*.35)*(caption.textContent?.58:1)
 const gap=Math.min(.105,3/speed)
 pulse(108,45,.061*strength,0,.18)
 pulse(350,91,.24*strength,0,.14,true)
 pulse(87,41,.042*strength,gap,.19)
 pulse(225,75,.17*strength,gap,.14,true)
}
let key=(a,d)=>(k[a]||0)-(k[d]||0),cl=T.MathUtils.clamp,rad=pi/180
let last=performance.now(),pos=jet.position,idx=0,route=routesData[0],D=route[5],elapsed=0,travel=0,said=-1,active=false,boarding=true,off=false,voice,stage=0,started=0,arrived=false
let releaseTaxi=false,liftoff=0;let gates=new T.Group();s.add(gates)
for(let i=0;i<14;i++){
 let frame=new T.Group();gates.add(frame)
 let mat=new T.MeshBasicMaterial({color:0x62fff4,transparent:true,opacity:.65,depthWrite:false})
 for(let a of [-1,1]){
 box(frame,mat,a*77,0,0,2,66,2)
 box(frame,mat,a*55,33,0,46,2,2)
 box(frame,mat,a*50,-33,0,56,2,2)
 box(frame,mat,a*77,-33,152,1,1,307)
 }
}
// OurAirports airport reference coordinates, spherical mean Earth radius
const staticPlane=jet.clone()
const more=[['16R','16L',4160,5660,180,180],['34L','34R',2160,3160,-1070,-650],['26L','26R',2160,3660,-1460,-1080],['01L','01R',3660,4160,90,90],['34L','34R',2160,2660,-1220,-690]]
let lane=0,turnD=0,turnAngle=0,gateD=160,night=false
const groundRoot=new T.Group()
s.add(groundRoot)
for(let o of [...s.children])if(![groundRoot,jet,sea,haze,sun,sun.target,city,stands,arrivalLanes,arrivalTown,otherTown,gates].includes(o)&&!o.isLight&&!islandPool.some(p=>p[1]===o))groundRoot.add(o)
const gateList=[160,-340,-840,-1340,-1840],arrivals=[2360,3360,4360,5360,6360]
const gateName=()=>['B10','B12','B14','B16','B18'][arrivals.indexOf(station)]
const gateSelect=document.getElementById('gateSelect'),timeSelect=document.getElementById('timeSelect')
for(let i=0;i<5;i++)gateSelect.add(new Option('탑승구 A0'+(i+1),i))
function resetWorld(){
 groundRoot.rotation.y=0;groundRoot.position.set(0,0,0)
 gateD=gateList[+gateSelect.value]
 seamDistance=0;wheelSpeed=0;backSpeed=0;offPavement=false
}
function along(X=pos.x,Z=pos.z){return -X*Math.sin(turnAngle)-(Z+turnD)*Math.cos(turnAngle)}
function lateral(X=pos.x,Z=pos.z){return (X-runwayX)*Math.cos(turnAngle)-(Z+turnD)*Math.sin(turnAngle)}
function alignAir(){
 if(!turnAngle)return
 let X=lateral()+runwayX,d=turnD+along()
 groundRoot.rotation.y=-turnAngle
 groundRoot.position.set(-runwayX,0,turnD).applyAxisAngle(new T.Vector3(0,1,0),-turnAngle)
 groundRoot.position.x+=runwayX;groundRoot.position.z-=turnD
 pos.x=X;pos.z=-d;y-=turnAngle
}
function extraPaved(){
 let d=-pos.z
 return (d<160&&d>=-1945&&Math.abs(pos.x+132)<30)||gateList.some(a=>Math.abs(d-a)<32&&pos.x>=-310&&pos.x<=-105)||
 turnAngle===-pi&&Math.abs(d-turnD)<32&&pos.x>=-160&&pos.x<=runwayX+32||lane>=2&&(Math.abs(lateral())<32&&along()>-300&&along()<4650||!turnAngle&&Math.abs(d-turnD)<32&&pos.x>runwayX-30&&pos.x< -100)
}
function complexField(group,n){
 let wing=group.children[0]
 for(let i=1;i<5;i++){
 let copy=wing.clone();copy.position.z=-gateList[i];group.add(copy)
 }
 let g=new T.Group();group.add(g)
 const block=(x,y,z,w,h,d,col)=>box(g,col,x,y,z,w,h,d)
 block(-288,-2.1,1070,410,3.7,2010,0x777c73)
 block(-132,-.08,990,54,.13,1900,0x50545b)
 block(-132,.06,990,1,.03,1900,0xffc228)
 for(let i=0;i<2;i++){
 const id=more[n][i],d=more[n][2+i],v=more[n][4+i],a=v>0?-v*pi/180:0,x=v<0?v:0
 if(n===0){
 let X=i?layouts[0][2]:0
 block((X-132)/2,.015,-d,X+132,.022,58,0x555b60)
 block((X-132)/2,.11,-d,X+132,.03,1,0xffbf24)
 mesh(group,new T.PlaneGeometry(27,30).rotateX(-pi/2).rotateY(pi),label(id,'transparent','white'),X,.14,-d+92)
 mesh(group,new T.PlaneGeometry(21,6),label(id+' →','#ffd44b','#172331'),-195,3,-d+106)
 continue
 }
 let strip=new T.Group();group.add(strip);strip.position.set(x,0,-d);strip.rotation.y=a
 box(strip,0x6c7459,0,-2.6,-2180,114,4.8,4900)
 box(strip,0x353940,0,-.06,-2180,62,.13,4900)
 paved(strip,0,-2180,59,4900,.015)
 for(let sign of [-1,1]){
 box(strip,white,29*sign,.04,-2180,.55,.04,4900)
 for(let j=0;j<6;j++)box(strip,white,sign*(3+j*3),.06,137,1.7,.05,34)
 }
 for(let j=0;j<150;j++)box(strip,white,0,.045,-j*30,.84,.03,14)
 mesh(strip,new T.PlaneGeometry(27,32).rotateX(-pi/2),label(id,'transparent','white'),0,.095,-83)
 if(!a){
 block((x-132)/2,-.04,-d,-x-132,.1,58,0x555b60)
 block((x-132)/2,.09,-d,-x-132,.03,1,0xffbf24)
 }
 let board=mesh(group,new T.PlaneGeometry(21,6),label((a?'→ ':'← ')+id,'#ffd44b','#172331'),-195,3,-d+106+(a?132/Math.tan(-a):0))
 bake(strip)
 }
 bake(g)
}
const areaMeshes=[]
function region(n){
 if(!areaMeshes[n]){
 let [bearing,span,ox,oy,img,dem]=areas[n],raw=atob(dem),a=bearing*pi/180
 let geo=new T.PlaneGeometry(4*span,4*span,255,255).rotateX(-pi/2),p=geo.attributes.position
 for(let i=0;i<p.count;i++){
 let x=(i%256/255*4-ox)*span,z=(Math.floor(i/256)/255*4-oy)*span
 let X=x*Math.cos(a)+z*Math.sin(a),Z=z*Math.cos(a)-x*Math.sin(a)
 let factor=cl((Math.hypot(X,Z)-4600)/2100,0,1)
 p.setXYZ(i,X,-4+Math.max(0,raw.charCodeAt(i)*4-(n===2?115:6))*factor,Z)
 }
 geo.computeVertexNormals()
 const texture=new T.TextureLoader().load('data:image/jpeg;base64,'+img)
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8
 const mat=new T.MeshBasicMaterial({map:texture})
 const [cu,cv,nearPhoto]=closePhotos[n]
 const localPhoto=airportTexture(n)
 localPhoto.colorSpace=T.SRGBColorSpace;localPhoto.anisotropy=16
 const [u0,v0,photo]=fineAreas[n]||[.625,.625,naritaDetail]
 const fine=new T.TextureLoader().load('data:image/jpeg;base64,'+photo)
 fine.colorSpace=T.SRGBColorSpace;fine.anisotropy=16
 mat.onBeforeCompile=shader=>{
 shader.uniforms.localScale={value:n===4?4:64/12}
 shader.uniforms.localPhoto={value:localPhoto}
 shader.uniforms.localOrigin={value:new T.Vector2(cu,cv)}
 shader.uniforms.fine={value:fine}
 shader.uniforms.originUV={value:new T.Vector2(u0,v0)}
 shader.fragmentShader='uniform float localScale;uniform sampler2D localPhoto;uniform vec2 localOrigin;uniform sampler2D fine;uniform vec2 originUV;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
 vec2 coord=vMapUv*2.0-originUV;
 vec2 rim=min(coord,1.0-coord);
 vec4 detail=texture2D(fine,coord);
 vec2 px=vec2(1./2048.,0.);
 vec3 around=(texture2D(fine,coord+px).rgb+texture2D(fine,coord-px).rgb+
 texture2D(fine,coord+px.yx).rgb+texture2D(fine,coord-px.yx).rgb)*.25;
 vec2 metres=coord*15500.;
 float scale=max(length(dFdx(metres)),length(dFdy(metres)));
 float closeUp=1.-smoothstep(4.,12.,scale);
 vec3 base=detail.rgb;
 detail.rgb=clamp(base+(base-around)*.86*closeUp,base*.68,base*1.36);
 float grain=fract(52.982*fract(dot(metres,vec2(.06711,.005837))));
 detail.rgb*=1.+.135*(grain-.5)*(1.-smoothstep(.65,3.,scale));
 vec2 localUV=vMapUv*localScale-localOrigin;
 vec2 margin=min(localUV,1.-localUV);
 vec4 sharp=texture2D(localPhoto,localUV);
 detail=mix(detail,sharp,smoothstep(.002,.059,min(margin.x,margin.y)));
 diffuseColor*=mix(texture2D(map,vMapUv),detail,smoothstep(.002,.085,min(rim.x,rim.y)));`)
 }
 areaMeshes[n]=new T.Mesh(geo,mat)
 }
 return areaMeshes[n]
}
let nearMap,farMap
function scenery(){
 nearMap?.removeFromParent();farMap?.removeFromParent()
 nearMap=region(routesData.indexOf(source));farMap=region(idx)
 groundRoot.add(nearMap);s.add(farMap);nearMap.position.z=-2250;farMap.position.z=-D-2250
}
const nightLights=new T.Group();groundRoot.add(nightLights)
const approachLights=new T.Group();s.add(approachLights)
const skyNight=new T.Color(0x040e22)
const ambient=s.children.find(o=>o.isHemisphereLight)
const beaconMat=new T.SpriteMaterial({color:0xff3030})
const beacon=new T.Sprite(beaconMat);jet.add(beacon);beacon.position.set(0,3.2,0);beacon.scale.setScalar(.48)
const lamp=new T.SpotLight(0xfff3cc,0,210,.38,.65,1.6)
lamp.position.set(0,-1.4,-21);lamp.target.position.set(0,-6,-68);jet.add(lamp,lamp.target)
const glow=document.createElement('canvas');glow.width=glow.height=64
const brush=glow.getContext('2d'),gradient=brush.createRadialGradient(32,32,0,32,32,32)
for(let [p,col] of [[0,'#fff'],[.17,'#fff'],[.35,'#ffffff66'],[1,'#ffffff00']])gradient.addColorStop(p,col)
brush.fillStyle=gradient;brush.fillRect(0,0,64,64)
const sprite=new T.CanvasTexture(glow);beaconMat.map=sprite
function lighting(){
 night=timeSelect.value==='night'
 s.background=night?skyNight:sky;s.fog.color.set(night?0x09162c:0xb9c8d4);s.fog.density=night?.000143:.000134
 sun.intensity=night?.28:2.1;ambient.intensity=night?.51:1.65
 haze.visible=!night;sea.visible=!night
 for(let m of [nearMap,farMap])m.material.color.set(night?0x394667:0xffffff)
 nightLights.visible=approachLights.visible=night
 lamp.intensity=night?4300:0
 if(!night)return
 approachLights.position.z=-D
 for(let g of [nightLights,approachLights]){
 for(let p of [...g.children]){p.geometry.dispose();p.material.dispose();g.remove(p)}
 const xyz=[],rgb=[]
 function point(x,y,z,col){xyz.push(x,y,z);rgb.push(...new T.Color(col).toArray())}
 function edge(x,d,a,len,selected){
 for(let z=0;z<len;z+=26){
 for(let s of [-1,1])point(x+30*s*Math.cos(a)-z*Math.sin(a),.55,-d-z*Math.cos(a)-30*s*Math.sin(a),z>len-440?0xff4040:0xfff5de)
 if(selected)point(x-z*Math.sin(a),.46,-d-z*Math.cos(a),0xcbffe8)
 }
 for(let u=-30;u<=30;u+=3)point(x+u*Math.cos(a),.6,-d-u*Math.sin(a),0x35ff8b)
 }
 let dep=g===nightLights,n=dep?routesData.indexOf(source):idx
 edge(0,dep?0:-500,0,8000,!dep||lane===0)
 edge(dep?widthRW:idx===3?230:idx===0?-1170:idx===2||idx===1?-900:900,dep?junction:-500,0,dep?7800-junction:8000,dep&&lane===1)
 if(dep)for(let i=0;i<2;i++){
 if(n===0&&lane!==i+2)continue
 let v=more[n][4+i];edge(n===0&&i?widthRW:Math.min(0,v),more[n][2+i],-Math.max(v,0)*rad,4600,lane===i+2)
 }
 for(let d=160;d<7400;d+=500)for(let a of [-1,1])for(let x=40;x<132;x+=12)point(x*a,.42,(dep?0:300)-d,0x38ed9a)
 for(let z=dep?-1900:0;z<7600;z+=28)for(let x of [-158,-106,106,158])point(x,.62,-z,0x409cff)
 if(dep){let road=widthRW-107;for(let d=70;d<junction-60;d+=18){point(road+9,.39,-d,0xffbf70);point(154+(widthRW-238)*.54,.32,-d,0x48ffc0)}}
 for(let d of dep?gateList:arrivals)for(let x=-287;x<(dep&&d<160?-132:0);x+=10)point(x,.48,-d,0x4fffc5)
 if(dep){
 for(let x=132;x<widthRW;x+=14)for(let a of [-1,1])point(x,.5,-junction+a*26,0x409cff)
 for(let i=0;i<2;i++)for(let x=-132;x>more[n][4+i];x-=14)for(let a of [-1,1])point(x,.5,-more[n][i+2]+a*26,0x409cff)
 const pts=plan()
 if(startAt.value==='gate')for(let i=1;i<pts.length-1;i++){
 let [x,d]=pts[i-1],[X,D]=pts[i],steps=Math.ceil(Math.hypot(X-x,D-d)/13)
 for(let j=0;j<=steps;j++)point(x+(X-x)*j/steps,.58,-d-(D-d)*j/steps,0x35ffd3)
 }
 }
 for(let j=0;j<130;j++)for(let k=0;k<18;k++){
 let x=850+Math.random()*5200,z=2700-j*93
 if((n===3||n===0)&&k%2===0)continue
 point((n===3?-1:n===0?1:k%2?1:-1)*x,9+Math.random()*21,z,Math.random()<.8?0xffbc66:0xfffeda)
 }
 if(dep){let road=widthRW-107;for(let d=70;d<junction-60;d+=18){point(road+9,.39,-d,0xffbf70);point(154+(widthRW-238)*.54,.32,-d,0x48ffc0)}}
 for(let d of dep?gateList:arrivals)for(let i=-128;i<=128;i+=6)for(let y of [10,16,23])point(-320,y,-d+i,0xffda8a)
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.add(new T.Points(geo,new T.PointsMaterial({map:sprite,size:9,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,onBeforeCompile:shader=>{shader.vertexShader=shader.vertexShader.replace('#include <logdepthbuf_vertex>','gl_PointSize=clamp(gl_PointSize, 3.3, 20.0);\n#include <logdepthbuf_vertex>')}})))
 }
}
const tires=[]
let wheelSpeed=0
for(let leg of legs)for(let o of [...leg.children]){
 if(o.geometry.type!=='CylinderGeometry')continue
 let hub=new T.Group();hub.position.copy(o.position);o.position.set(0,0,0);leg.add(hub);hub.add(o)
 let radius=o.geometry.parameters.radiusTop,half=o.geometry.parameters.height/2
 for(let sign of [-1,1]){
 let x=sign*(half+.014)
 tube(hub,0x9ba3ab,x,0,0,radius*.61,radius*.61,.032).rotation.z=pi/2
 tube(hub,0x303642,x+sign*.024,0,0,radius*.42,radius*.42,.028).rotation.z=pi/2
 for(let j=0;j<5;j++)box(hub,0xd9dde1,x+sign*.048,0,0,.038,radius*.92,.055).rotation.x=j*pi/5
 box(hub,0xffdc75,x,radius*.79,0,.03,.12,.058)
 }
 tires.push([hub,radius])
}
function spin(dt){
 wheelSpeed=air?wheelSpeed*Math.exp(-dt*.43):v-backSpeed
 for(let [hub,radius] of tires)hub.rotation.x-=wheelSpeed*dt/radius
}
function plan(){
 let points=[[-248,gateD]],extra=gateD<160
 if(extra||lane>=2)points.push([-132,gateD])
 if(lane>=2){
 if(turnAngle===-pi)return [...points,[-132,turnD],[runwayX,turnD],[runwayX,turnD-4000]]
 points.push([-132,turnD+(turnAngle?132/Math.tan(turnAngle):0)])
 if(!turnAngle)points.push([runwayX,turnD])
 points.push([runwayX-4000*Math.sin(turnAngle),turnD+4000*Math.cos(turnAngle)])
 }else{
 if(extra)points.push([-132,160])
 if(lane===1)points.push([132,160],[132,junction])
 points.push([runwayX,lane?junction:160],[runwayX,7800])
 }
 return points
}
function directionCue(){
 let pts=plan()
 for(let j=1;j<pts.length-1;j++){
 let [x,d]=pts[j],dx=x-pts[j-1][0],dz=d-pts[j-1][1],nx=pts[j+1][0]-x,nz=pts[j+1][1]-d
 let len=Math.hypot(dx,dz),dist=((x-pos.x)*dx+(d+pos.z)*dz)/len
 if(dist<12||((pos.x-x)*nx+(-pos.z-d)*nz)/Math.hypot(nx,nz)>20)continue
 let side=dx*nz>dz*nx?'← 좌회전':'우회전 →'
 return runwayID+'　·　'+side+(dist>45?'까지 '+Math.round(dist-42)+' m':' 지금')
 }
 return runwayID+' 중앙 정렬 · W 가속'
}
function surfaceMap(){
 let g=mapCtx,pts=plan(),run=-pos.z
 let range=lane>=2?1150:850
 let X=x=>324+(x-pos.x)*540/range,Y=d=>161-(d-run)*169/range
 g.fillStyle=night?'#051220':'#102932';g.fillRect(0,0,680,240)
 function road(list,w,col){
 g.lineWidth=w;g.strokeStyle=col;g.beginPath()
 for(let [x,d] of list)g.lineTo(X(x),Y(d))
 g.stroke()
 }
 for(let x of [0,widthRW,-132,132])road([[x,-1950],[x,7800]],Math.abs(x)===132?15:26,'#536875')
 for(let d of gateList)road([[-305,d],[d===160?132:-132,d]],14,'#687d87')
 road([[132,junction],[widthRW,junction]],14,'#687d87')
 let m=more[routesData.indexOf(source)]
 for(let i=0;i<2;i++){
 if(source[0]==="NRT"){road([[-132,m[2+i]],[i?widthRW:0,m[2+i]]],14,"#687d87");continue}
 let x=Math.min(m[4+i],0),a=Math.max(0,m[4+i])*rad,d=m[2+i]
 road([[x-240*Math.sin(a),d-240*Math.cos(a)],[x+4600*Math.sin(a),d+4600*Math.cos(a)]],24,'#526878')
 if(!a)road([[-132,d],[x,d]],14,'#687d87')
 }
 road(pts,5,'#ffdc4b')
 g.fillStyle='white';g.font='bold 22px Arial';g.fillText(runwayID+'  /  '+('ABCD'[lane]),16,31)
 g.save();g.translate(324,161);g.rotate(-y-pi/2);g.fillStyle='#72ffdc';g.font='bold 42px Arial';g.fillText('✈',-19,14);g.restore()
 routeText.textContent=source[0]+'　·　'+runwayID+' 출발 유도'
 remaining.textContent=taxi?directionCue():'이륙 시 항로 안내 시작'
}

const icn=[126.450996,37.469101]
function globe([lon,lat]){
 return new T.Vector3(Math.cos(lat*rad)*Math.cos(lon*rad),Math.cos(lat*rad)*Math.sin(lon*rad),Math.sin(lat*rad))
}
let source=routesData[4],origin=globe(icn),heading=330
const terminals=[],departure=document.querySelector('#departure')
for(let i of [4,0,1,2,3])departure.add(new Option(routesData[i][0]+'　'+routesData[i][2],i))
function setDeparture(n){
 source=routesData[n];heading=parseInt(source[6])*10
 origin=globe(source.slice(3,5));cacheIndex=-1
 if(!terminals[n]){
 let group=terminals[n]=new T.Group();groundRoot.add(group);facade(group,n,-160);concourse(group,n)
 extraField(group,n);complexField(group,n);{let local=new T.Group();group.add(local);setting(local,n);if(n===2)local.position.x=780;if(n===3)local.position.z=3400;if(n===1)local.position.x=-480;bake(local)}
 rampDetails(group,n,gateList.map(d=>-d))
 }
 terminals.forEach((g,i)=>g.visible=i===n)
 number.material.map.dispose();number.material.dispose();number.material=label(layouts[n][0],'transparent','white')

for(let q of routesData){
 q.axis=origin.clone().cross(globe(q.slice(3,5))).normalize()
 q.angle=origin.angleTo(globe(q.slice(3,5)))
 q.km=q.angle*6371.0088
}
}
function progress(){return land?1:air?cl((-pos.z-liftoff)/(D-liftoff),0,1):0}
function kmText(km){return km.toLocaleString('ko-KR',{maximumFractionDigits:1,minimumFractionDigits:1})}
let mapCtx=mapCanvas.getContext('2d')
let mapCache,cacheIndex=-1,curve
function mapDraw(){
 const ctx=mapCtx,frac=progress()
 if(cacheIndex!==idx){
 cacheIndex=idx
 mapCache=document.createElement('canvas');mapCache.width=680;mapCache.height=240
 let g=mapCache.getContext('2d')
 function coords(u){
 let a=origin.clone().applyAxisAngle(route.axis,route.angle*u),x=Math.atan2(a.y,a.x)/rad
 return [x+360*Math.round((source[3]-x)/360),Math.asin(a.z)/rad]
 }
 let pts=Array.from({length:101},(_,j)=>coords(j/100))
 let bounds=i=>{let vals=pts.map(p=>p[i]),lo=Math.min(...vals),hi=Math.max(...vals);return [(lo+hi)/2,hi-lo]}
 let [lon,w]=bounds(0),[lat,hgt]=bounds(1),sx=Math.min(46,540/w,172/hgt),sy=Math.min(172/hgt,sx*1.55)
 function project(x,y){return [340+(x-lon)*sx,120+(lat-y)*sy]}
 curve=u=>project(...coords(u))
 let water=g.createLinearGradient(0,0,0,240)
 water.addColorStop(0,'#5eaad1');water.addColorStop(1,'#2175aa');g.fillStyle=water;g.fillRect(0,0,680,240)
 let landPath=new Path2D()
 for(let poly of world)for(let offset of [-360,0,360]){
 let [west,south,east,north,rings]=poly
 if(west+offset>lon+340/sx||east+offset<lon-340/sx||south>lat+120/sy||north<lat-120/sy)continue
 for(let ring of rings){
 let first=true
 for(let [x,y] of ring){let [X,Y]=project(x+offset,y);if(first)landPath.moveTo(X,Y);else landPath.lineTo(X,Y);first=false}
 landPath.closePath()
 }
 }
 g.strokeStyle='#80c9dc';g.lineWidth=5;g.stroke(landPath)
 g.fillStyle='#a7c98e';g.fill(landPath,'evenodd');g.strokeStyle='#557d65';g.lineWidth=.85;g.stroke(landPath)
 g.fillStyle='#175677';g.font='bold 19px sans-serif';g.textAlign='center'

 g.beginPath();for(let i=0;i<=120;i++)g.lineTo(...curve(i/120))
 g.lineWidth=6;g.strokeStyle='#163b5d';g.stroke();g.lineWidth=2.8;g.strokeStyle='#fff5d6';g.stroke()
 for(let u of [0,1]){
 let [x,y]=curve(u);g.fillStyle='#12344d';g.beginPath();g.arc(x,y,7,0,2*pi);g.fill()
 let X=cl(x,40,640),Y=y>120?y-34:y+34
 g.fillRect(X-34,Y-16,68,32);g.fillStyle='white';g.font='bold 23px Arial';g.fillText(u?route[0]:source[0],X,Y+8)
 }
 }
 ctx.drawImage(mapCache,0,0)
 let [x,y]=curve(frac),[nx,ny]=curve(frac+.001)
 ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(ny-y,nx-x));ctx.font='bold 38px Arial';ctx.lineWidth=4;ctx.strokeStyle='#102c42';ctx.strokeText('✈',-16,12);ctx.fillStyle='#ffdb58';ctx.fillText('✈',-16,12);ctx.restore()
}
function languages(a,b){
 const japan=a==='NRT'||b==='NRT',west=[a,b].some(code=>code==='CDG'||code==='SFO')
 return japan?(west?[1,2]:[0,1]):west?[0,2]:[0]
}
let pending=[]
function clearPA(){
 pending=[]
 voice?.pause()
 voice=null
 caption.textContent=''
}
function playNext(){
 if(!pending.length){voice=null;caption.textContent='';return}
 const [lang,clip,skip,audio]=pending.shift()
 const [line,data]=banks[lang][clip]
 const playing=voice=audio
 caption.lang=['ko','ja','en'][lang]
 caption.textContent='♬　'+line
 playing.muted=off
 if(skip)playing.currentTime=.8
 const advance=()=>{if(voice===playing)playNext()}
 playing.onended=playing.onerror=advance
 if(!stop&&!guide.open&&!routes.open&&!end)playing.play().catch(err=>{if(err.name!=='AbortError')advance()})
}
function say(i){
 said=i;started=elapsed
 const ko=i===0?(idx===4?17+airline:8+idx+4*airline):i===8?16:i
 for(const lang of languages(source[0],route[0])){
 const part=lang===0?ko:i===0?9+idx:i
 const audio=new Audio('data:audio/mpeg;base64,'+banks[lang][part][1])
 audio.preload='auto'
 pending.push([lang,part,lang===0&&(i===0||i===2),audio])
 }
 if(!voice)playNext()
}
function path(d){
 let u=cl((d-4500)/(D-12000),0,1)
 let turn=cl((d-liftoff-900)/8500,0,1)
 let initial=[-1650,1280,880,-1150,1520][routesData.indexOf(source)]*(runwayX?-.8:1)
 return [runwayX*(1-u*u*(3-2*u))+initial*Math.sin(turn*pi)**2+Math.sin(u*pi)**2*(idx%2?690:-690),Math.max(0,Math.min(cruise,(d-liftoff)*.18,(D-d)*.073))]
}
let pitchTrim=0,wingLevel=false,parked=false
function reset(){
 pitchTrim=0;wingLevel=parked=false;lamp.intensity=night?4300:0
 resetWorld()
 clearPA()
 jet.rotation.set(0,0,0);chart.classList.remove("big");
 k={};v=h=p=t=b=y=f=elapsed=travel=0;air=end=land=arrived=false;auto=false;active=true;stop=false;down=true;extension=1;rollAxis=pitchAxis=yawAxis=steer=liftoff=liftTime=0;taxi=false;rollGear(0);legs[0].rotation.y=0;boost=reverse=false;animateControls(0);pos.set(runwayX,6,lane>=2?-turnD:runwayX?-junction:0);y=turnAngle;jet.rotation.y=y;pause.textContent='Ⅱ';station=3360;practice=startAt.value=='practice';fromGate=startAt.value=='gate'
 releaseTaxi=fromGate;manualView=false;cam=0;view.textContent="외부 시점　C";if(fromGate){pos.set(-248,6,-gateD);y=-pi/2;jet.rotation.y=y;taxi=true}
 belts=false;belt(true)
 if(practice){land=taxi=true;pos.z=-D-3180;say(4+idx)}else say(0)
}
function select(){
 if(arrived){departure.value=idx;chooseOrigin()}
 startAt.value='gate'
 tour=-1;jet.visible=true;document.body.classList.remove('explore')
 active=false;clearPA();k={};routes.showModal()
}
function refreshVoice(){
 if(!voice||voice.ended)return
 if(stop||guide.open||routes.open||end)voice.pause();else if(voice.paused)voice.play().catch(()=>{})
}
routes.oncancel=e=>e.preventDefault()
choose.onclick=select
function chooseOrigin(){
 let n=Number(departure.value)
 setDeparture(n);choices.replaceChildren()
 startAt.options[0].text=source[0]+' 탑승구 출발'
 islands=islandPool.filter(([m,obj],i)=>obj.visible=i>=10).map(pair=>pair[0])
 westTown.visible=false;eastTown.visible=false
 runwayMenu.replaceChildren(new Option('활주로 '+layouts[n][0]+'　·　A 직행','0'),new Option('활주로 '+layouts[n][1]+'　·　B 경유 / '+layouts[n][3]+' m 지점','1'))
 for(let i=0;i<2;i++)runwayMenu.add(new Option("활주로 "+more[n][i]+"　·　"+"CD"[i]+(n===0?" 반대 방향":more[n][4+i]>0?" 교차 활주로":" 외곽 유도로"),i+2))
 applyRunway()
 routesData.forEach((q,i)=>{
 if(i===n)return
 let duration=n===4?i:i===4?n:Math.max(i,n)
 q[5]=62000+7000*duration
 let btn=document.createElement('button');btn.innerHTML='<b>'+q[0]+'</b>'+q[1]+' · '+q[2]+'<span>'+Math.round(q.km).toLocaleString('ko-KR')+' km · '+['약 5분 35초','약 6분 03초','약 6분 31초','약 7분'][duration]+'</span>'
 btn.onclick=()=>{idx=i;route=q;D=q[5];destination();resetWorld();scenery();lighting();routes.close();if(startAt.value=='tour')return explore();if(!off)enable();reset();mapDraw()}
 choices.append(btn)
})
}
departure.onchange=chooseOrigin;chooseOrigin()
pause.onclick=()=>{if(!active)return;stop=!stop;pause.textContent=stop?'▶':'Ⅱ';refreshVoice()}
help.onclick=()=>{guide.showModal();refreshVoice()}
guide.onclose=refreshVoice
pilot.onclick=()=>{auto=!auto;k={};wingLevel=false;pitchTrim=0}
chart.onclick=()=>chart.classList.toggle('big')
hint.onclick=()=>{if(end||arrived)select();else if(stop)pause.click();else pilot.click()}
sound.onclick=()=>{off=!off;if(voice)voice.muted=off;if(off)mute();else enable()}
function controlKey(e){return /^Key[WSXBLIKJHV]$/.test(e.code)?e.code.slice(-1).toLowerCase():e.key.toLowerCase()}
onkeydown=e=>{
 if(guide.open||routes.open)return
 let q=controlKey(e)
 if(q==' ')e.preventDefault()
 if(e.repeat)return
 if(q=='r')return select()
 if(tour>=0){if(q=='arrowleft')backView.click();if(q=='arrowright')nextView.click();if(q=='escape')select();return}
 if(q=='p')pause.click()
 if(q=='c')view.click()
 if(q=='f')pilot.click()
 if(q=='m')chart.click()
 if(q=='n')gates.visible=!gates.visible
 if(q=='?')help.click()
 if(stop||end||arrived)return
 if(q==='l'){lamp.intensity=lamp.intensity?0:4300;return}
 if(q==='v'&&!air&&v<.15&&!backSpeed){parked=!parked;v=t=0;boost=false;return}
 if(air&&['i','k','j','h'].includes(q)){
 auto=false
 if(q==='h')wingLevel=!wingLevel
 else pitchTrim=q==='j'?0:cl(pitchTrim+(q==='i'?.5:-.5),-6,6)
 return
 }
 if(parked&&['b','e','w','x'].includes(q))return
 if(!air&&e.code==='KeyB'&&v<.6){k.b=1;t=0;boost=false;return}
 if(q=='e'&&!land){boost=!boost;return}
 if(q=='t'&&!air){taxi=!taxi;releaseTaxi=false}
 if(land&&q==='w'&&v<.1&&!k[' ']&&!k.x)t=Math.max(t,24)
 if(['w','s','x',' '].includes(q)){k[q]=1;return}
 if(['arrowup','arrowdown','arrowleft','arrowright','a','d'].includes(q)&&!stop){
 if(!q.startsWith('arrow')||q==='arrowleft'||q==='arrowright')wingLevel=false
 auto=false;k[q]=1
 }
}
onkeyup=e=>k[controlKey(e)]=0
onblur=()=>{k={};if(active&&!stop&&!end&&!arrived)pause.click()}
function step(dt){
 elapsed+=dt;spin(dt)
 animateControls(dt)
 if(parked)return
 t=cl(t+dt*key('w','s')*(air?48:76),0,100)
 let power=boost?144:t,drag=extension*.000012+(air?Math.max(0,1-power/25)*.00016:0)

 let d=-pos.z,left=D-d
 if(elapsed>=6&&v>=16&&said==0)say(1)
 if(air&&h>=cruise-40&&said==1&&left>descent+2000){belt(false);say(2)}
 if(air&&left<=descent)belt(true)
 if(air&&left<11000&&said<3)say(3)
 if(air)down=said>=3||liftTime<15-1e-8
 rollGear(dt)

 if(land){
 if(taxi&&v>60/3.6)v=Math.max(60/3.6,v-dt*5)
 v=Math.max(0,v+dt*((reverse?-3.3:.033*t)-.37-(.000065+drag)*v*v-(k[' ']?5:0)));if(taxi&&v<17)v=Math.min(60/3.6,v);groundMove(dt)
 if(station>2360&&Math.abs(-pos.z-D-station+1000)<90&&(backSpeed||Math.cos(y)<0||pos.x< -35))station-=1000
 if(-pos.z-D>station+110&&station<6360)station+=1000
 if(!v&&!backSpeed&&rangeGate()<18){arrived=true;belt(false);animateControls(0)}
 return
 }
 if(!air){
 if(releaseTaxi&&Math.abs(lateral())<12&&Math.cos(y-turnAngle)>.998&&(lane<2||along()>-70)&&Math.abs(steer)<.15){taxi=false;releaseTaxi=false}
 let accel=.033*power+(taxi?.0406:.076)*Math.max(0,power-25)
 v=Math.max(0,v+dt*(accel-(.000065+drag)*v*v-.26-(k[' ']?9:0)))
 if(taxi)v=Math.min(v,Math.max(60/3.6,v-(accel+4)*dt))
 let target=k.arrowdown&&!offPavement&&!taxi&&Math.abs(lateral())<30&&Math.cos(y-turnAngle)>.97&&(lane<2||along()>-70)?cl((v-64)*.78,0,9):0
 p+=cl(target-p,-3*dt,2.6*dt)
 if(target>0&&v>=74.59&&p>=4.5){contactSound(false,0);alignAir();d=-pos.z;air=true;liftoff=d;travel=elapsed;liftTime=0;f=0;legs[0].rotation.y=0}
 else{groundMove(dt);return}
 }
 if(air){
 v=cl(v+dt*((.033*power+.025*(power-19)*(power>19))-(.000085+drag)*v*v-9*Math.sin(p*rad)),35,310)
 if(auto){
 let [xgoal,alt]=path(d+v*1.8)
 let heading=Math.atan2(pos.x-xgoal,v*1.8)
 let delta=Math.atan2(Math.sin(heading-y),Math.cos(heading-y))
 y+=cl(delta,-.21*dt,.21*dt);b+=(cl(delta*170,-27,27)-b)*dt*2
 f=cl((alt-h)/1.8,-24,Math.min(31,7+liftTime*3))
 if(left<135)f=Math.max(-3.4,f)
 if(left<=0)f=-2
 p=Math.asin(cl(f/v,-1,1))/rad
 f-=Math.max(0,72-v)*.64
 }else{

 let smoothAxis=(old,input)=>old+(input-old)*(1-Math.exp(-dt*(input?3.5:6)))
 pitchAxis=smoothAxis(pitchAxis,key('arrowdown','arrowup'))
 rollAxis=smoothAxis(rollAxis,key('arrowleft','arrowright'))
 yawAxis=smoothAxis(yawAxis,key('a','d'))
 p=cl(p+dt*(pitchAxis*(liftTime<3?2.8:5)+.16*(pitchTrim-p)),-19,24)
 b=wingLevel?b+cl(-b,-12*dt,12*dt):cl(b+dt*(rollAxis*17-.48*b),-55,55)
 y+=dt*(yawAxis*.038+9.81*Math.tan(b*rad)/v)
 f=v*Math.sin(rad*p)-Math.max(0,72-v)*.64-3*(1-Math.cos(b*rad))
 }
 liftTime+=dt
 if(liftTime<3)f*=Math.sin(liftTime*pi/6)
 h+=dt*f
 }
 pos.x-=Math.sin(y)*v*dt;pos.z-=Math.cos(y)*v*dt
 if(air&&h<=0){
 if(left>500||left<500-route[7]||Math.abs(pos.x)>30||extension<1||f< -4||Math.abs(b)>7||Math.cos(y)<.99)end=true
 else{contactSound(true,-f);land=true;air=false;pitchTrim=0;wingLevel=false;boost=false;animateControls(0);travel=elapsed-travel;p=b=f=y=0;say(4+idx)}
 h=0
 }
 if(air&&islands.some(i=>Math.abs(pos.x-i[0])<i[2]*1.3&&Math.abs(pos.z-i[1])<i[3]*1.3&&relief(pos.x,pos.z,i)>h+8))end=true
 
 pos.y=6+h+Math.max(0,1-liftTime)*2*Math.sin(p*rad);jet.rotation.set(p*rad,y,b*rad,'YXZ')
}
const zoomDock=document.createElement('div')
zoomDock.style.cssText='position:fixed;display:flex;align-items:center;bottom:13%;right:3%;gap:5px;padding:5px;border:1px solid #8cbfd661;border-radius:14px;background:#081f33dc;color:#dffaff;font:13px Arial;z-index:4'
zoomDock.innerHTML='<button aria-label="축소">−</button><button title="배율 초기화" aria-label="배율 초기화">1.0×</button><button aria-label="확대">+</button>'
document.body.append(zoomDock)
const zoomModes=[1,1,1,1,1,1]
let currentZoom=1,zoomMode=-1
function mode(){return tour>=0?5:cam}
function adjustZoom(factor){
 let i=mode()
 zoomModes[i]=factor?cl(zoomModes[i]*factor,i===4?.28:.68,i===4?8:3.5):1
 zoomDock.children[1].textContent=zoomModes[i].toFixed(1)+'×'
}
Array.from(zoomDock.children).forEach((el,i)=>el.onclick=()=>adjustZoom([.8,0,1.25][i]))
r.domElement.addEventListener('wheel',e=>{
 if(routes.open||guide.open)return
 e.preventDefault();adjustZoom(Math.exp(-cl(e.deltaY*(e.deltaMode?20:1),-220,220)*.002))
},{passive:false})
window.addEventListener('keydown',e=>{
 if(routes.open||guide.open||e.ctrlKey||e.metaKey)return
 if(['+','=','-','0'].includes(e.key)){e.preventDefault();adjustZoom(e.key==='0'?0:e.key==='-'?.82:1.22)}
})
let pinch=0
r.domElement.style.touchAction='none'
r.domElement.addEventListener('touchmove',e=>{
 if(e.touches.length!==2)return
 const [a,b]=e.touches,span=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
 if(pinch)adjustZoom(span/pinch)
 pinch=span
})
r.domElement.addEventListener('touchend',()=>pinch=0)
function frameCamera(dt){
 let i=mode()
 s.fog.density=(night?.000143:.000134)*(i===4?.38:1)
 zoomDock.style.display=routes.open||guide.open?'none':'flex'
 if(i!==zoomMode){zoomMode=i;currentZoom=zoomModes[i];adjustZoom(1)}
 currentZoom+=(zoomModes[i]-currentZoom)*(1-Math.exp(-dt*11))
 if(i===4){
 let distance=Math.max(800,770/c.aspect)/currentZoom
 c.position.set(pos.x+.12*distance,pos.y+distance,pos.z+.32*distance)
 c.lookAt(pos.x,pos.y,pos.z-.14*distance)
 }
 c.zoom=i===4?1:currentZoom
 c.near=i===4?Math.max(4,(c.position.y-pos.y)*.48):i===5?2:i===3?.18:i===1?.5:Math.max(1.4,Math.min(28,(c.position.y-8)*.045))
 c.far=i===3?14000:34000
 c.updateProjectionMatrix()
 haze.position.copy(c.position)
}
const ctx=deck.getContext('2d')
function instruments(){
 const g=ctx,green='#65ffc0',cyan='#84e5ff',ink='#08121b'
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function line(x,y,X,Y,c,w=2){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function txt(str,x,y,size,color='white'){g.fillStyle=color;g.textAlign='center';g.font='bold '+size+'px monospace';g.fillText(str,x,y)}
 function circle(x,y,r,c){g.beginPath();g.arc(x,y,r,0,2*pi);g.fillStyle=c;g.fill()}
 rect(0,0,1200,220,'#27323c')
 for(let i=0;i<5;i++){
 let x=240*i
 rect(x+6,7,228,206,'#111a21');rect(x+12,13,216,194,ink)
 for(let j of [17,223])for(let q of [17,203])circle(x+j,q,4,'#4b5860')
 }
 function gauge(x,name,val,max,unit){
 g.save();g.translate(x,112);circle(0,0,88,'#37444e');circle(0,0,83,'#07111a')
 for(let i=0;i<=40;i++){let a=(.75+i*1.5/40)*pi,co=Math.cos(a),si=Math.sin(a)
 line(co*79,si*79,co*(i%5?74:66),si*(i%5?74:66),i>36?'#ff9954':'#dcf3fb',i%5?1:3)}
 txt(name,0,-30,16,cyan)
 let a=(.75+1.5*cl(val/max,0,1))*pi;line(0,0,68*Math.cos(a),68*Math.sin(a),green,4);circle(0,0,7,whiteCSS)
 rect(-49,19,98,32,ink);txt(Math.round(val),0,45,31,green);txt(unit,0,70,14);g.restore()
 }
 let whiteCSS='#e1ecf4'
 gauge(120,'AIRSPEED',v*3.6,1150,'km/h')
 gauge(360,'ALTITUDE',h*3.281,8000,'FT')
 g.save();g.translate(600,110);rect(-102,-90,204,180,ink);g.beginPath();g.rect(-97,-88,194,176);g.clip()
 g.save();g.rotate(b*rad);g.translate(0,3*p);rect(-260,-300,520,300,'#236ca0');rect(-260,0,520,300,'#8d552f')
 for(let i=-4;i<=4;i++){let w=i===0?200:i%2?18:35;line(-w,i*15,w,i*15,'white');if(i&&i%2===0)txt(Math.abs(i*5),48,i*15+5,12)}
 g.restore();line(-76,0,-24,0,'#ffe649',6);line(24,0,76,0,'#ffe649',6);circle(0,0,5,'#ffe649')
 rect(-43,-87,86,23,ink);txt('P '+p.toFixed(1)+'°',0,-70,16);rect(-46,63,92,25,ink);txt((f>0?'+':'')+f.toFixed(1)+' m/s',0,81,15,green);g.restore()
 let hdg=((heading+(!air&&!land?turnAngle/rad:0))+(parseInt(route[6])*10-heading)*cl((-pos.z-5000)/(D-12000),0,1)-y/rad)%360
 g.save();g.translate(840,112);circle(0,0,89,'#1d303d');circle(0,0,85,ink)
 for(let a=0;a<360;a+=10){let q=(a-hdg)*rad;line(80*Math.sin(q),-80*Math.cos(q),73*Math.sin(q),-73*Math.cos(q),cyan);if(a%30==0)txt(({0:'N',90:'E',180:'S',270:'W'})[a]||a/10,60*Math.sin(q),5-60*Math.cos(q),15)}
 txt('▲',0,-73,16,'#ffcf36');txt(String(Math.round((hdg+360)%360)%360).padStart(3,'0')+'°',0,7,27,green);txt('HDG',0,29,13,cyan);g.restore()
 gauge(1080,reverse?'REV':'THRUST',reverse?100:boost?144:t,144,'%')
}
function taxiMap(){
 let g=mapCtx,dist=-pos.z-D,x=pos.x
 g.fillStyle='#102932';g.fillRect(0,0,680,240)
 function road(x,z,w,l,c){g.fillStyle=c;g.fillRect(486+x*1.38,146-(z-dist)*.32,w*1.38,l*.32)}
 road(-30,dist+500,60,1000,'#5f7480')
 road(-152,dist+500,40,1000,'#576976')
 for(let n=-140;n<7550;n+=500)road(-150,n+24,150,48,'#576976')
 road(-280,station+65,150,130,'#9b8643')
 road(-248,station+4,248,8,'#ffe353')
 road(-2,station,4,station-dist,'#ffe353')
 g.save();g.translate(486+x*1.38,146);g.rotate(-y-pi/2);g.fillStyle='#77ffe4';g.font='bold 44px Arial';g.fillText('✈',-20,14);g.restore()
 g.fillStyle='white';g.font='bold 23px Arial';g.fillText('← '+(gateName())+'   '+Math.round(rangeGate())+' m',14,32)
}
function departureMap(){surfaceMap()}
function draw(now){
let dt=Math.min(.5,(now-last)/1000);last=now
if(active&&!stop&&!guide.open&&!end&&!arrived){for(let rem=dt;rem>0&&!end;rem-=.04)step(Math.min(.04,rem))}
haze.position.copy(c.position);mix();if(!stop&&!end)waves.uniforms.time.value+=dt
let offset=cam==3?new T.Vector3(10,-4,9):cam==1?new T.Vector3(0,1.6,-29):cam==2?new T.Vector3(-77,12,14):new T.Vector3(0,17,Math.max(77,54/c.aspect))
c.position.copy(pos).add(offset.applyAxisAngle(new T.Vector3(0,1,0),y));if(cam==1)c.position.y+=.9;let gateClip=cam===0&&!air&&onApron()&&c.position.x< -300;if(gateClip){c.position.y+=Math.min(18,(-300-c.position.x)*.72);c.position.x=-300}
c.rotation.set(cam==1?p*rad-.105:cam==2?-.015:-.17,y+(cam==2?-1.51:0),cam==1?b*rad:0,'YXZ')
if(gateClip)c.lookAt(pos);if(cam==3)c.lookAt(pos.clone().add(new T.Vector3(4,-4.7,2).applyAxisAngle(new T.Vector3(0,1,0),y)));sun.position.copy(pos).add(new T.Vector3(-60,90,-34));sun.target.position.copy(pos)
let d=-pos.z,left=D-d
beacon.visible=night&&elapsed%1.2<.14
sea.position.z=pos.z
gates.children.forEach((gate,i)=>{
 let dist=liftoff+305*(Math.floor(Math.max(0,d-liftoff)/305)+1+i)
 gate.visible=active&&air&&!end&&dist<D-350
 let [x,alt]=path(dist);gate.position.set(x,alt+6,-dist)
})
let phaseName=end?'비행 종료':arrived?'도착 완료':land?v>15?'착륙 · 감속':'주기장 이동':!air?v<.01?'출발 대기':v<8?'지상 이동':'이륙 가속':left<4200?'최종 접근':left<descent?'하강':h<cruise-40?'상승':'순항'
info.innerHTML='<em>●　'+phaseName+'</em><br>'+(left<11000?route[2]+' · '+route[6]:(fromGate&&!air&&onApron()&&pos.x< -160?source[2]+' · A0'+(+gateSelect.value+1):source[2]+' · '+runwayID))+'<br><small>운항 시간　'+Math.floor(elapsed/60)+'분 '+Math.floor(elapsed%60)+'초</small><span style="font-size:12px;color:'+(belts?'#ffcb66':'#79f3da')+'">안전벨트　'+(belts?'ON · 착용':'OFF · 해제 가능')+'</span>'
routeText.textContent=source[0]+'　 →　'+route[0]+'　 ·　'+route[2]
let range=land?rangeGate():route.km*1000*(1-progress())
rangeReadout.textContent=(land?'주기장까지 ':route[0]+'까지 ')+(range<1000?Math.round(range)+' m':kmText(range/1000)+' km')
let seconds=Math.floor(air?elapsed-travel:travel)
remaining.textContent='비행 '+Math.floor(seconds/60)+'분 '+String(seconds%60).padStart(2,'0')+'초　·　M 확대'
if(land){taxiMap();routeText.textContent=route[0]+'　 ·　 지상 유도';remaining.textContent='노란 선을 따라 정차　·　M 확대'}else if(air)mapDraw();else departureMap()
document.body.classList.toggle('cockpit',cam==1)
document.body.classList.toggle('primary',cam===0)
if(cam===0)instruments()
pilot.classList.toggle('active',auto);pilot.textContent=auto?'항로 보조　F':'직접 조종　F'
let [nextX,nextH]=path(d+200)
hint.textContent=end?'사고 발생　·　R 다시 선택':arrived?'도착 성공　·　비행 '+Math.floor(travel/60)+'분 '+Math.round(travel%60)+'초　·　새 노선 선택':stop?'▶　계속하기':!air&&taxi?'60 km/h 제한　·　T 해제　·　← → 노란 선 따라 회전':land?'S 출력 감소　·　X 역추진　·　Space 제동':!air?v>=74.59?'↓ 길게　·　기수 서서히 올리기':t<95?'W 가속　·　← → 조향　·　T 유도로':'145 kt에서 ↓ 기수 올리기':left<11000&&boost?'E 증강 해제　·　S 감속':left<10700&&v>95?'S 감속　·　목표 270~320 km/h':v<70?'저속 경고　·　W 출력 증가':'목표 '+Math.round(nextH*3.281)+' ft　·　'+(Math.abs(nextX-pos.x)<40?'항로 유지':nextX>pos.x?'오른쪽 →':'← 왼쪽')+'　·　F 항로 보조'
systems.innerHTML='자동 바퀴　<em>'+(air&&liftTime<15&&said<3?Math.ceil(15-liftTime)+'초 후 접힘':(extension===1?'내림':extension===0?'올림':down?'펼치는 중':'접는 중'))+'</em><br>'+(land?'X　역추진　':'E　추력 증강　')+'<em>'+(reverse||boost?'작동':'대기')+'</em>'+(!air?'<br>활주로　'+Math.max(0,Math.round(land?D+7500-d:lane>=2?4650-along():7800-d))+' m':'')
systems.innerHTML+='<br>L　착륙등　<em>'+(lamp.intensity?"켜짐":"꺼짐")+"</em>"+(air?"<br>I/K　트림　<em>"+pitchTrim.toFixed(1)+"°</em><br>H　수평 유지　<em>"+(wingLevel?"켜짐":"꺼짐")+"</em>":"<br>V　주차 브레이크　<em>"+(parked?"잠김":"해제")+"</em>")
if(!end&&!stop&&!arrived){
 if(land){
 let gap=station-d+D,id=gateName()
 hint.textContent=rangeGate()<18?'Space　정차하여 주기 완료':v>14?'S 출력 감소 · X 역추진 · Space 제동':!taxi?'T 유도로 모드 켜기　·　'+id:pos.x< -38?id+'　·　정차 지점까지 '+Math.round(rangeGate())+' m　·　Space 제동':gap>45?id+' 좌회전까지 '+Math.round(gap-45)+' m　·　W 이동':gap>=-32?'← 지금 좌회전　·　'+id:'다음 출구에서 돌아오세요'
 }else if(fromGate&&!air&&taxi&&pos.x< -8)hint.textContent=pos.x< -45?'W 이동　·　노란 선을 따라 활주로로 진입':'← 좌회전 후 활주로에 정렬'
}
if(fromGate&&!air&&!land&&taxi&&pos.x>=-8&&!end&&!stop)hint.textContent='정렬 시 60 km/h 제한 자동 해제'
if(land&&!arrived&&!stop&&!end&&v<.1)hint.textContent=k[' ']||k.x?'Space와 X를 놓고 W로 출발':'W　다시 출발　·　← → 지상 조향'
if(fromGate&&!land&&!air&&!stop&&!end&&taxi)hint.textContent=directionCue()
if(arrived)hint.textContent='주기 완료　·　'+(gateName())+'　·　새 노선 선택'
if(!air&&!stop&&!end&&!arrived){
 if(offPavement)hint.textContent='포장면 이탈 · W 이동 · ← → 조향 · 정지 후 B 후진'
if(parked)hint.textContent="주차 브레이크 잠김　·　V 해제"
 if(backSpeed)hint.textContent='후진 '+Math.round(backSpeed*3.6)+' km/h · ← → 조향 · Space 정지'
}
if(active&&!stop&&obstacleAhead())hint.textContent='▲ 전방 산악 지형　·　↓ 기수를 올리세요'
let html=['속도','속도','고도','방위','출력','기수','착륙 장치'].map((a,i)=>'<div><small>'+a+'</small><b>'+[Math.round((v-backSpeed)*1.944),Math.round((v-backSpeed)*3.6),Math.round(h*3.281),String((Math.round((heading+(!air&&!land?turnAngle/rad:0))+(parseInt(route[6])*10-heading)*cl((d-5000)/(D-12000),0,1)-y/rad)%360+360)%360).padStart(3,'0'),reverse?'REV':boost?144:Math.round(t),Math.round(p),extension===1?'DN':extension===0?'UP':Math.round(extension*100)+'%'][i]+'</b> <i>'+['KT','km/h','FT','°',reverse?'':'%','°',''][i]+'</i></div>').join('')
if(panel.innerHTML!=html)panel.innerHTML=html
if(!manualView&&cam===0&&!air&&fromGate&&!land&&elapsed<12){
 let u=cl(Math.max((elapsed-4)/8,(pos.x+248)/66),0,1);u=u*u*(3-2*u)
 let a=[2.12,2.32,2.49,2.17,2.38][routesData.indexOf(source)]*(1-u)
 let dist=Math.max(77,54/c.aspect)+(1-u)*13
 let target=c.quaternion.clone(),base=c.position.clone()
 c.position.set(pos.x-dist*Math.cos(a),pos.y+17+16*(1-u),pos.z+dist*Math.sin(a))
 if(onApron())c.position.x=Math.max(-300,c.position.x)
 c.position.lerp(base,u**5)
 c.lookAt(pos.x-10*(1-u),pos.y+10*(1-u),pos.z)
 c.quaternion.slerp(target,u**5)
}

if(tour>=0)tourCamera();frameCamera(dt);r.render(s,c);requestAnimationFrame(draw)}
v=h=p=t=b=y=f=0;fromGate=taxi=true;pos.set(-248,6,-160);y=-pi/2;jet.rotation.y=y;select()
requestAnimationFrame(draw)
