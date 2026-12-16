import * as T from './vendor/three.module.min.js';
import { texture } from './patrol-fittings.js?v=hall1';

export function roomProps(scene){
  const cube=new T.BoxGeometry(),rod=new T.CylinderGeometry(.5,.5,1,24),ball=new T.SphereGeometry(.5,16,12);
  const parts=new Map(),obj=new T.Object3D();
  function add(x,y,z,w,h,d,color,shape=cube,rz=0,rx=0){
    if(!parts.has(shape))parts.set(shape,[]);
    obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,0,rz);obj.updateMatrix();
    parts.get(shape).push([obj.matrix.clone(),new T.Color(color)]);
  }
  function print(x,y,z,w,h,draw,angle=0){
    const map=texture(960,Math.round(960*h/w),c=>{
      const H=c.canvas.height;
      const rect=(x,y,w,h,col,r=0)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
      const text=(s,x,y,size,col,max=875)=>{c.fillStyle=col;c.font='bold '+size+'px system-ui,sans-serif';c.fillText(s,x,y,max);};
      const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill();};
      draw(rect,text,dot,H,c);
    });
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,alphaTest:.45}));
    m.position.set(x,y,z);m.rotation.x=angle;scene.add(m);
  }
  function finish(){
    for(const [shape,items] of parts){
      const batch=new T.InstancedMesh(shape,new T.MeshLambertMaterial(),items.length);
      items.forEach(([m,col],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,col);});
      scene.add(batch);
    }
  }
  return {add,print,rod,ball,cube,finish};
}
