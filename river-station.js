import { fittings } from './patrol-fittings.js';
import * as T from './vendor/three.module.min.js';

export function furnishStation(scene, solids) {
  const navy = '#192f39', steel = '#597478', wood = '#aa7150', cream = '#f3e3bf', orange = '#ef6428';
  const shapes = { block: new T.BoxGeometry(), rod: new T.CylinderGeometry(.5,.5,1,16), ring: new T.TorusGeometry(.41,.09,10,48) };
  const batches = new Map();
  const dummy = new T.Object3D();
  // Batch the static fittings, including railings, book spines and window trim.
  function part(x,y,z,w,h,d,color,rz=0,rx=0,kind='block',lit=true) {
    const key = kind + lit;
    if (!batches.has(key)) batches.set(key,{kind,lit,items:[]});
    dummy.position.set(x,y,z);
    dummy.rotation.set(rx,0,rz);
    dummy.scale.set(w,h,d);
    dummy.updateMatrix();
    batches.get(key).items.push([dummy.matrix.clone(), new T.Color(color)]);
  }
  function panel(x,y,z,w,h,paint) {
    const canvas = document.createElement('canvas');
    canvas.width=1024; canvas.height=512;
    paint(canvas.getContext('2d'));
    const map = new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    const mesh = new T.Mesh(new T.PlaneGeometry(w,h), new T.MeshBasicMaterial({map,fog:false}));
    mesh.position.set(x,y,z);
    scene.add(mesh);
  }
  // Panoramic windows with a separate skyline, water plane and raised bridge.
  panel(0,2,-19,49,18,c=>{
    const sky=c.createLinearGradient(0,0,0,320);
    ['#4782a7','#93c8d0','#ffca91','#fa996d'].forEach((v,i)=>sky.addColorStop(i/3,v));
    c.fillStyle=sky;c.fillRect(0,0,1024,512);
    c.fillStyle='#fff2b4';c.beginPath();c.arc(391,210,16,0,Math.PI*2);c.fill();
    for(let j=0;j<3;j++){
      c.fillStyle=['#bb9991','#867e87','#516670'][j];
      for(let i=0;i<1024;i++) c.fillRect(i,238+j*16+12*Math.sin(i*.04+j)+5*Math.sin(i*.1)+2*Math.sin(i*.48),1,300);
    }
  });
  scene.fog=new T.Fog('#ffc799',17,32);
  part(0,-.41,-13,46,.1,13,'#65949d',0,0,'block',false);
  for(let i=0;i<90;i++)part(10*Math.sin(i*5),-.35,-8-i*.11,.28+(i%7)*.15,.012,.05,i%4?'#96babb':'#f2c098',0,0,'block',false);
  part(0,1,-14,35,.19,.46,navy);
  for(const x of [-9,-3,3,9]){
    part(x-3,.26,-14,.32,1.48,.5,steel);
    for(let i=0;i<=24;i++){
      const a=i*Math.PI/24;
      part(x-3*Math.cos(a),1+1.51*Math.sin(a),-14,.44,.13,.22,'#964635',Math.atan2(.5*Math.cos(a),Math.sin(a)));
      if(i%3===0 && i>0 && i<24)part(x-3*Math.cos(a),1+.75*Math.sin(a),-14,.05,1.5*Math.sin(a),.06,navy);
    }
  }
  for(const y of [.56,3.98])part(0,y,-7.06,11.4,y<1?1.12:.6,.22,steel);
  for(const x of [-5.45,-3.45,-1.45,0,1.45,3.45,5.45]){
    part(x,2.4,-7,.13,2.65,.2,navy);
    part(x,2.4,-6.89,.045,2.65,.04,steel);
  }
  part(0,1.15,-6.89,11.15,.12,.46,wood);
  part(0,3.15,-7,11.15,.075,.18,navy);
  part(0,3.64,-6.93,5.1,1.08,.16,navy);
  for(const x of [-5.48,5.48]){
    part(x, .67,0,.13,1.34,14,navy);
    part(x,1.35,0,.18,.07,14,wood);
    for(let i=-6;i<=6;i++)part(x,2.77,i,.2,2.8,.065,steel);
    part(x,3.94,0,.35,.18,14,navy);
  }
  for(let i=-11;i<=11;i++)part(i*.47,.001,0,.012,.002,14,navy);
  for(let i=-4;i<=4;i++)part(0,.002,i*1.55,11.15,.003,.012,navy);
  for(const z of [-5,-1,3,6])part(0,4.15,z,11.1,.17,.16,steel);
  // Emergency rack, life rings, reflective strips and a pair of rubber boots.
  const x=-3.53,z=-2.45;
  solids.push({x,z,w:2.26,d:.86});
  part(x,1.33,z,2.24,2.66,.38,navy);
  for(let i=-5;i<=5;i++)part(x+i*.19,1.72,z+.2,.18,1.72,.05,wood);
  for(const y of [.16,.79,2.68])part(x,y,z,2.32,.09,.86,steel);
  for(const dx of [-.7,-.4]){
    part(x+dx,.47,z+.2,.24,.52,.24,navy,0,0,'rod');
    part(x+dx,.69,z+.2,.25,.06,.25,'#ffc94d',0,0,'rod');
    part(x+dx,.29,z+.3,.24,.17,.42,navy);
  }
  part(x+.44,.48,z+.16,.81,.49,.43,'#c84d3f');
  for(const w of [.08,.31])part(x+.44,.48,z+.39,w,.39-w,.02,cream);
  part(x-.42,1.76,z+.34,1.16,1.16,1.16,orange,0,0,'ring');
  for(let i=0;i<4;i++){
    const a=Math.PI*(.25+i*.5);
    part(x-.42+.475*Math.cos(a),1.76+.475*Math.sin(a),z+.34,.226,.18,.23,cream,a);
  }
  for(const dx of [.43,.79]){
    part(x+dx,1.72,z+.32,.31,1.05,.18,'#ffa02c');
    for(const y of [1.48,1.66,2.07])part(x+dx,y,z+.42,.31,.07,.04,y>2?cream:navy);
  }
  // Ventilated kit lockers by the exit, outside the central walkway.
  for(let i=0;i<4;i++){
    const cx=1.85+i*.84;
    part(cx,1.33,6.53,.83,2.66,.84,navy);
    part(cx,1.38,6.09,.77,2.44,.05,i%2?steel:'#50787a');
    part(cx+.26,1.27,6.02,.06,.31,.09,navy);
    part(cx,2.36,6.05,.29,.12,.04,cream);
    for(let j=0;j<5;j++)part(cx,2.14-j*.07,6.05,.47,.035,.03,navy);
    part(cx,.49,6.05,.76,.084,.03,orange);
  }
  solids.push({x:3.11,z:6.5,w:3.36,d:.96});
  fittings(scene,part,panel);
  // Console instruments and handwritten logbooks.
  for(const tx of [-3.55,3.5,0]){
    const tz=tx===0?-4.8:tx<0?1.42:1.48;
    if(tx){
      part(tx-.35,1.009,tz+.27,.68,.035,.45,wood);
      part(tx-.35,1.031,tz+.27,.6,.012,.4,cream);
      for(let i=0;i<6;i++)part(tx-.39,1.04,tz+.14+i*.05,.29+(i%3)*.03,.003,.004,steel);

      part(tx+.73,1.15,tz+.22,.18,.32,.18,cream,0,0,'rod');
      part(tx+.73,1.31,tz+.22,.154,.01,.154,'#4f3029',0,0,'rod');
      part(tx+.84,1.17,tz+.22,.16,.19,.16,cream,0,0,'ring');
    }
  }
  for(const {kind,lit,items} of batches.values()){
    const mesh=new T.InstancedMesh(shapes[kind],lit?new T.MeshLambertMaterial():new T.MeshBasicMaterial(),items.length);
    items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c);});
    scene.add(mesh);
  }
  const sun=new T.DirectionalLight('#ffb270',1.5);
  sun.position.set(-4,3,-6);scene.add(sun);
}
