import * as T from './vendor/three.module.min.js';

// Stable paper grain and timber patterns across visits.
export function texture(w,h,draw) {
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  draw(canvas.getContext('2d'));
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}
function chart(c) {
  c.fillStyle='#e5ddbe';c.fillRect(0,0,1024,512);
  function line(points,color,width){
    c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));
    c.lineWidth=width;c.strokeStyle=color;c.stroke();
  }
  // Contours, blocks, riverside paths and bridge deck.
  for(let i=0;i<50;i++){
    const pts=[];
    for(let x=0;x<=1024;x+=4)pts.push([x,i*13-65+24*Math.sin(x*.012+i*.17)+9*Math.cos(x*.025+i*.1)]);
    line(pts,'#b4b590',1.2);
  }
  for(let j=0;j<6;j++)for(let i=0;i<22;i++){
    const x=i*49,y=j*90;
    if((i*j)%7<3){c.fillStyle='#b7c99c';c.fillRect(x,y,41,77);}
    else for(let k=0;k<3;k++){c.fillStyle='#c4b49b';c.fillRect(x+4,y+k*25,17+i%4*5,20);}
  }
  const path=[];
  for(let x=-10;x<1050;x+=3)path.push([x,258+32*Math.sin(x*.007)+12*Math.cos(x*.017)]);
  for(const [width,col] of [[165,'#88a47d'],[146,'#ffefcc'],[129,'#457477'],[123,'#75b6bd'],[94,'#5a9fab']])line(path,col,width);
  c.setLineDash([13,9]);line(path,'#a9d7d2',2);c.setLineDash([]);
  for(const [width,col] of [[27,'#536064'],[20,'#f3ddaf'],[4,'#b66b47']])line([[115,58],[175,275],[240,490]],col,width);
  for(let i=1;i<=2;i++){
    line([[i*341,0],[i*341,512]],'#293937',2);
    line([[0,i*171],[1024,i*171]],'#293937',2);
  }
  c.textAlign='center';
  photoMap.forEach(([code,name],i)=>{
    const x=170+i%3*341,y=82+Math.floor(i/3)*171;
    c.fillStyle='#203b41';c.fillRect(x-158,y-69,54,36);
    c.fillStyle='#fff5cd';c.font='bold 24px monospace';c.fillText(code,x-131,y-43);
    c.fillStyle='#fff4d7';c.beginPath();c.roundRect(x-100,y+6,200,42,10);c.fill();
    c.fillStyle='#14363b';c.font='bold 26px sans-serif';c.fillText(name,x,y+36,183);
  });
  c.fillStyle='#18363b';c.fillText('N',981,39);
  c.beginPath();c.moveTo(981,47);c.lineTo(965,101);c.lineTo(981,89);c.lineTo(997,101);c.fill();
  for(let i=0;i<15000;i++){c.fillStyle='rgba(76,60,30,.12)';c.fillRect(i*97.24%1024,i*i*.023%512,1,2);}
}

export function fittings(scene,part,panel) {
  const ink='#152832',steel='#829894',gold='#d4ad66',paper='#f8eacf';
  const {oak,bevel,shadow}=furniture(scene);
  for(const [x,z,w] of [[3.5,1.48,2.15],[-3.55,1.42,2.15],[0,-4.8,3.2]]){
    bevel(x,.932,z,w,.106,1.15,.027,'white',oak);
    shadow(x,.009,z,w*1.55,2.05);
    for(const s of [-1,1]){
      const px=x+s*(w/2-.14);
      for(const t of [-1,1]){
        part(px,.44,z+t*.43,.079,.88,.079,ink);
        part(px,.05,z+t*.43,.105,.09,.105,steel);
      }
      part(px,.19,z,.068,.066,.91,ink);
    }
    part(x,.833,z+.455,w-.15,.104,.06,ink);
    part(x,.35,z-.43,w-.25,.079,.066,ink);
    shadow(x,.986,z-.214,w,.65);
    if(x){shadow(x+.73,.987,z+.22,.44,.41);shadow(x-.35,.987,z+.27,1,.6);}
  }
  // Key legends share one transparent plane over the tops of the keycaps.
  const keys=texture(1024,320,c=>{
    c.fillStyle='#16282a';c.textAlign='center';c.font='bold 26px monospace';
    [' 1234567890-= 79',' QWERTYUIOP[] 46',' ASDFGHJKL   123',' ZXCVBNM,./   00'].forEach((row,j)=>{
      [...row].forEach((ch,i)=>{c.fillStyle=i>12?'#eef3ec':'#20303b';c.fillText(ch,32+i*64,41+j*64);});
    });
  });
  const legends=new T.Mesh(new T.PlaneGeometry(1.392,.375),new T.MeshBasicMaterial({map:keys,transparent:true,depthWrite:false}));
  legends.rotation.x=-Math.PI/2;legends.position.set(0,1.078,-4.53);scene.add(legends);
  for(const [x,z] of [[3.5,1.48],[-3.55,1.42]]){
    bevel(x-.35,1.05,z+.086,.182,.024,.061,.01,steel);
    part(x+.06,1.041,z+.27,.027,.365,.027,'#e3762e',0,Math.PI/2,'rod');
    part(x+.06,1.041,z+.095,.029,.06,.029,steel,0,Math.PI/2,'rod');
    part(x+.06,1.041,z+.463,.013,.032,.013,ink,0,Math.PI/2,'rod');
    for(let i=0;i<4;i++)part(x-.153,1.041,z+.18+i*.061,.028,.002,.023,i%2?steel:'#ba5628');
  }
  // Framed survey chart with easel feet, brass fasteners and raised markers.
  bevel(3.5,1.56,1.25,1.82,1.13,.105,.037,'white',oak);
  bevel(3.5,1.56,1.308,1.69,1,.035,.014,ink);
  panel(3.5,1.56,1.328,1.63,.95,chart);
  for(const s of [-1,1]){
    part(3.5+s*.67,1,1.25,.17,.03,.48,ink);
    for(const t of [-1,1])part(3.5+s*.871,1.56+t*.519,1.31,.03,.018,.03,gold,0,Math.PI/2,'rod');
  }
  for(let i=0;i<9;i++){
    const x=3.5+(i%3-1)*.543,y=1.593+(1-Math.floor(i/3))*.317;
    part(x,y,1.335,.032,.013,.032,ink,0,Math.PI/2,'rod');
    part(x,y,1.351,.025,.024,.025,'#ee5835',0,Math.PI/2,'rod');
  }
  // Recessed shelves. Each album has a page block, cover boards and rounded spine.
  shadow(3.53,.009,-2.12,3.4,1.95);
  part(3.53,1.12,-2.57,2.06,2.24,.055,ink);
  for(const s of [-1,1])bevel(3.53+s,1.12,-2.12,.082,2.24,.97,.013,'white',oak);
  for(const y of [.18,.83,1.48,2.19])bevel(3.53,y,-2.12,2,.084,.99,.012,'white',oak);
  part(3.53,.085,-2.12,1.93,.17,.79,ink);
  for(let j=0;j<3;j++)for(let i=0;i<10;i++){
    const k=i+10*j,x=2.709+i*.182,y=.222+j*.65,h=.46+.022*(k*7%5),z=-1.66-.019*(k%3);
    const fabric=['#b6633f','#456767','#294457','#ad8b52','#55725d'][Math.floor(k/3)%5];
    part(x,y+h/2,z-.276,.134,h-.035,.49,paper);
    for(const s of [-1,1])part(x+s*.075,y+h/2,z-.27,.011,h,.54,fabric);
    part(x,y+h/2,z,.16,h,.089,fabric,0,0,'rod');
    for(const dy of [.05,.066,h-.046])part(x,y+dy,z,.162,.008,.093,gold,0,0,'rod');
    part(x,y+h-.159,z+.045,.107,.135,.009,paper);
    for(let t=0;t<4;t++)part(x,y+h-.126-t*.022,z+.051,.073-.01*(t%2),.006,.004,ink);
    part(x,y+.14,z+.045,.045,.045,.045,gold,0,0,'ring');
    part(x,y+.14,z+.045,.029,.01,.029,ink,0,Math.PI/2,'rod');
  }
  // Workstation, pedestal, status lamp, keyboard and mouse.
  bevel(0,1.017,-5.06,.76,.061,.36,.023,ink);
  part(0,1.24,-5.206,.156,.45,.092,steel);
  bevel(0,1.63,-5.14,2.36,1.033,.12,.048,ink);
  part(1.06,1.154,-5.076,.041,.009,.012,'#7cffac',0,0,'block',false);
  panel(0,1.65,-5.075,2.27,.904,c=>{
    c.fillStyle='#0b202b';c.fillRect(0,0,1024,512);
    c.fillStyle='#1c3a47';c.fillRect(0,0,1024,72);
    c.font='bold 32px monospace';c.fillStyle='#86e2db';c.fillText('RIVER   /   PHOTO LOCATOR',33,48);
    c.fillStyle='#e9b567';c.fillText('●  ONLINE',811,48);
    c.save();c.translate(31,100);c.scale(.572,.68);c.beginPath();c.rect(0,0,1024,512);c.clip();chart(c);c.restore();
    for(let j=0;j<3;j++){
      c.fillStyle='#29505a';c.fillRect(650,101+j*105,340,90);
      c.fillStyle='#d1e3dd';c.font='bold 26px monospace';c.fillText(['01   IMAGE','02   GRID','03   ARCHIVE'][j],675,139+j*105);
      c.fillStyle='#6cc7b2';c.fillRect(675,158+j*105,170+j*49,6);
    }
    c.fillStyle='#e5b775';c.fillText('FIELD STATION   /   03',649,460);
  });
  shadow(0,.987,-4.53,1.98,.59);
  bevel(0,1.01,-4.53,1.46,.048,.431,.02,ink);
  for(let j=0;j<5;j++)for(let i=0;i<16;i++){
    if(j===4&&i>4&&i<10)continue;
    const space=j===4&&i===4;
    part((i-7.5+(space?2.5:0))*.087,1.054,-4.68+j*.075,space?.51:.078,.045,.064,i===0&&j===0?'#ed7c43':i>12||j===4?steel:'#c6cfbe');
  }
  bevel(1.04,1.04,-4.55,.165,.106,.265,.05,steel);
  part(1.04,1.096,-4.599,.023,.012,.056,ink);
}

export function furniture(scene){
  const oak=texture(1024,512,c=>{
    c.fillStyle='#a67048';c.fillRect(0,0,1024,512);
    for(let j=0;j<920;j++){
      c.strokeStyle=j%3?'#431c0d26':'#ffd69b45';c.beginPath();
      for(let x=0;x<=1024;x+=8)c.lineTo(x,j*.56+2*Math.sin(j*.071+x*.014)+Math.sin(x*.03+j*17));
      c.stroke();
    }
  });
  const shade=texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#050a0cc9');g.addColorStop(.65,'#050a0c69');g.addColorStop(1,'#050a0c00');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  function shadow(x,y,z,w,d) {
    const s=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}));
    s.rotation.x=-Math.PI/2;s.position.set(x,y,z);scene.add(s);
  }
  // Round the edge strips only, keeping the large flat faces planar.
  function bevel(x,y,z,w,h,d,r,color,map=null){
    const geo=new T.BoxGeometry(w,h,d,5,5,5);
    const {position:p,normal:n}=geo.attributes;
    const half=new T.Vector3(w,h,d).multiplyScalar(.5);
    const a=new T.Vector3(),v=new T.Vector3();
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).divide(half);
      a.copy(v).multiplyScalar(5.01).clampScalar(-1,1);
      v.addScaledVector(a,-.2).normalize();
      n.setXYZ(i,v.x,v.y,v.z);
      a.multiply(half).addScaledVector(new T.Vector3(Math.sign(a.x),Math.sign(a.y),Math.sign(a.z)),-r).addScaledVector(v,r);
      p.setXYZ(i,a.x,a.y,a.z);
    }
    const m=new T.Mesh(geo,new T.MeshLambertMaterial({color,map}));
    m.position.set(x,y,z);scene.add(m);
  }
  return {oak,bevel,shadow};
}
