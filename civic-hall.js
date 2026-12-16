import * as T from './vendor/three.module.min.js';
import { texture, furniture } from './patrol-fittings.js?v=hall1';

export function civicHall(scene,solids){
  scene.userData.focusMarkers=true;
  const {bevel,shadow,oak}=furniture(scene);
  const green='#144c47',ink='#162e35',paper='#fff1cd',red='#d75939',gold='#f8ba54',mint='#94ccad';
  const tr=(a,b)=>inEnglish?b:a;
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
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    m.position.set(x,y,z);m.rotation.x=angle;scene.add(m);
  }
  const title=tr('夜間修理市集','Night Repair Market');
  function poster(r,t,o,H,c){
    r(0,0,960,H,green);r(26,26,908,H-52,paper,13);
    t('R14    /    REPAIR CLUB',70,116,49,red);
    t(title,64,250,116,green,820);
    r(65,305,830,535,ink,35);
    o(478,567,232,red);o(795,403,46,gold);o(815,388,40,ink);
    for(let i=0;i<14;i++)o(108+(i*93)%740,347+i*97%455,4+i%5,paper);
    c.save();c.translate(480,561);c.rotate(.72);
    r(-47,-110,94,335,paper,43);o(0,-105,107,paper);r(-53,-219,106,135,red,21);o(0,171,19,red);c.restore();
    t('11/14    14:00',65,990,113,green);
    t(tr('戶外廣場','Outdoor Plaza'),70,1103,78,green);
    r(62,H-160,834,97,red,15);t('11/05    •    VOL. 01',100,H-91,53,paper);
  }
  // Timber freestanding poster rack.
  const px=-3.55;
  shadow(px,.012,1.42,2.5,1.34);
  for(const s of [-1,1]){
    add(px+s*.56,1.12,1.42,.074,2.24,.08,ink);
    bevel(px+s*.56,.052,1.42,.16,.104,.83,.036,green);
  }
  bevel(px,1.36,1.42,1.32,1.87,.13,.034,'white',oak);
  print(px,1.36,1.492,1.19,1.73,poster);
  for(const s of [-1,1])add(px+s*.48,2.215,1.511,.043,.04,.043,gold,rod,0,Math.PI/2);
  // Two volunteer worktables and the registration counter.
  for(const [x,z,w] of [[3.5,1.48,2.15],[3.53,-2.12,2.15],[0,-4.8,3.2]]){
    shadow(x,.009,z,w*1.55,2.25);
    bevel(x,.94,z,w,.12,1.14,.033,'white',oak);
    for(const sign of [-1,1]){
      for(const dz of [-.43,.43])add(x+sign*(w/2-.12),.44,z+dz,.068,.88,.068,green);
      add(x+sign*(w/2-.12),.19,z,.063,.065,.9,green);
    }
    add(x,.82,z+.43,w-.16,.12,.06,green);
    shadow(x,1.002,z,1.85,.91);
    if(x){
      for(let i=0;i<4;i++){
        bevel(x+.78,1.037+i*.073,z-.18,.34,.069,.51,.014,[red,green,gold,ink][i]);
        add(x+.78,1.037+i*.073,z+.075,.31,.044,.01,paper);
      }
      add(x-.81,1.134,z-.22,.193,.266,.193,green,rod);
      for(let i=-2;i<=2;i++)add(x-.81+i*.031,1.303,z-.22+i*.012,.024,.28+i*.026,.024,[paper,red,gold,ink,mint][i+2],rod,-i*.13);
    }
  }
  // Laptop and the tentative team message.
  bevel(3.5,1.426,1.28,1.28,.813,.068,.033,ink);
  print(3.5,1.428,1.317,1.21,.74,(r,t,o,H)=>{
    r(0,0,960,H,'#d5e4dc');r(0,0,960,105,green);t(tr('市集工作群','Market crew')+'   /   R14',51,69,51,paper);
    t('11/13    20:40',330,165,37,green);o(87,261,49,red);t('M',65,280,52,paper);
    r(159,204,690,153,'white',28);t(tr('草稿  ·  11/14  16:00','Draft  ·  11/14  16:00'),193,265,44,ink);
    t(tr('三樓禮堂可以嗎？','Third floor hall?'),193,326,42,ink);
    r(337,394,566,102,'#a1daaf',26);t(tr('等場務確認！','Waiting for approval!'),373,460,42,green,491);
  });
  bevel(3.5,1.029,1.6,1.29,.055,.667,.025,'#b8c4bd');
  for(let j=0;j<5;j++)for(let i=0;i<14;i++)add(2.941+i*.086,1.065,1.343+j*.069,.078,.016,.059,ink);
  print(3.5,1.074,1.481,1.204,.345,(r,t)=>{
    ['1234567890-=  ',' QWERTYUIOP[] ',' ASDFGHJKL   ',' ZXCVBNM,./   '].forEach((row,j)=>{
      [...row].forEach((key,i)=>t(key,23+i*68.57,38+j*55,29,paper));
    });
  },-Math.PI/2);
  add(3.5,1.059,1.796,.418,.006,.182,'#82938c');
  // Stamped venue authorization on a standing clipboard.
  bevel(3.46,1.471,-2.245,.78,.942,.083,.028,green);
  bevel(3.46,1.026,-2.245,.9,.05,.42,.018,ink);
  print(3.46,1.47,-2.198,.702,.853,(r,t,o,H,c)=>{
    r(0,0,960,H,paper);t('R14    /    11.13    18:20',71,159,53,green);
    t(tr('場務核准回條','Venue approval'),64,301,102,ink,830);
    r(70,352,818,7,green);t(tr('第 2 版  ·  原海報作廢','V2  ·  Old poster void'),71,457,61,ink);
    t(tr('改至 B 館','Move to Hall B'),70,607,95,green);
    t(tr('志工請於入場前 30 分鐘報到','Check in 30 min before doors'),70,743,54,ink,817);
    c.translate(667,939);c.rotate(-.15);r(-188,-96,368,191,red,12);r(-175,-83,342,165,paper,9);t(tr('核 准','APPROVED'),-146,32,84,red,291);
  });
  bevel(3.46,1.9,-2.178,.292,.077,.06,.019,'#a4a69c');
  for(let i=0;i<5;i++)add(3.11,1.012+i*.008,-1.814,.637,.008,.326,i===0?red:paper);
  add(4.24,1.05,-1.9,.235,.099,.19,red);add(4.24,1.177,-1.9,.135,.195,.135,ink,rod);
  // Digital arrival totem.
  shadow(-3.52,.01,-2.2,2.1,1.41);
  bevel(-3.52,.067,-2.2,1.31,.13,.79,.05,ink);
  bevel(-3.52,.57,-2.23,.48,.94,.155,.041,green);
  bevel(-3.52,1.563,-2.2,1.67,1.227,.17,.065,ink);
  print(-3.52,1.566,-2.11,1.55,1.102,(r,t,o,H)=>{
    r(0,0,960,H,green);r(0,0,960,146,gold);
    t(tr('B 館','HALL B'),43,105,91,ink);t('R14   /   V.02',554,97,51,ink);
    t(title,49,252,70,paper);t('16:00',40,501,243,'white');t(tr('11/14   開放入場','11/14   DOORS OPEN'),54,616,61,mint);
  });
  bevel(0,.468,-4.8,3.04,.86,1,.06,green);
  for(let i=-18;i<=18;i++)add(i*.08,.466,-4.291,.034,.783,.025,'#347067');
  bevel(0,.504,-4.247,1.88,.426,.076,.03,gold);
  print(0,.501,-4.205,1.84,.39,(r,t,o,H)=>{
    r(0,0,960,H,gold);t(tr('志 工 報 到','VOLUNTEER CHECK-IN'),73,144,118,ink,812);
  });
  bevel(0,1.035,-5.04,.68,.068,.38,.026,ink);
  add(0,1.29,-5.115,.141,.463,.075,ink);
  bevel(0,1.64,-5.049,1.878,.951,.103,.044,ink);
  print(0,1.642,-4.993,1.8,.872,(r,t,o,H)=>{
    r(0,0,960,H,'#eef3e9');r(0,0,960,105,green);
    t('R14   /   '+title,37,71,53,paper);
    [tr('報到地點','Check-in location'),tr('報到時間','Arrival time'),tr('核准依據','Authorization')].forEach((v,i)=>{
      o(72,171+i*104,29,red);t(String(i+1),61,185+i*104,36,'white');t(v,135,188+i*104,45,ink);
      r(590,143+i*104,321,58,'#d2e3d7',13);t('—',733,184+i*104,34,green);
    });
  });
  bevel(0,1.029,-4.553,1.41,.056,.406,.024,ink);
  for(let i=0;i<16;i++)for(let j=0;j<5;j++){
    if(j===4&&i>4&&i<10)continue;
    const space=j===4&&i===4;
    add((i-7.5+(space?2.5:0))*.085,1.073,-4.698+j*.073,space?.501:.076,.034,.064,i===0?red:i>12?mint:paper);
  }
  bevel(.979,1.057,-4.565,.167,.11,.252,.05,ink);
  add(-1.197,1.067,-4.534,.283,.134,.283,gold,ball);add(-1.197,1.139,-4.534,.043,.054,.043,ink,rod);
  // Wall slats, event banners, hanging lamps, perimeter plants and tiled floor.
  for(let i=-8;i<=8;i++)add(0,.002,i*.84,11.12,.003,.012,'#817b6e');
  for(let i=-6;i<=6;i++)add(i*.84,.003,0,.012,.003,14,'#817b6e');
  for(let i=-21;i<=21;i++)add(i*.12,1.48,-6.88,.088,2.96,.114,'#a77250');
  for(const s of [-1,1]){
    add(s*5.477,.614,0,.143,1.22,14,green);
    add(s*5.456,1.255,0,.19,.061,14,gold);
    for(let i=-3;i<=3;i++)add(s*5.448,2.74,i*2,.19,2.92,.11,'#b99d79');
    bevel(s*3.98,2.39,-6.87,1.72,2.55,.135,.044,green);
    print(s*3.98,2.39,-6.793,1.59,2.401,(r,t,o,H)=>{
      r(0,0,960,H,s<0?red:green);o(480,561,382,gold);o(480,561,237,s<0?green:red);
      for(let i=0;i<8;i++)o(480+313*Math.cos(i*.7854),561+313*Math.sin(i*.7854),35,paper);
      t(s<0?'R':'14',s<0?341:267,692,344,paper);
      t('REPAIR',67,1172,205,paper,823);t('MARKET',70,1362,186,paper,820);
    });
    for(const z of [-4.9,-.43,3.68]){
      const x=s*3.34;
      add(x,3.966,z,.026,.59,.026,ink,rod);
      add(x,3.649,z,.189,.21,.189,gold,rod);
      add(x,3.474,z,.469,.44,.469,paper,ball);
      const glow=new T.Mesh(new T.SphereGeometry(.215,24,12),new T.MeshBasicMaterial({color:'#fff3c6'}));
      glow.position.set(x,3.424,z);scene.add(glow);
    }
    for(const z of [-5.52,4.63]){
      const x=s*4.74;
      solids.push({x,z,w:.72,d:.72});shadow(x,.01,z,1.52,1.45);
      add(x,.368,z,.631,.736,.631,red,rod);add(x,.689,z,.695,.12,.695,'#efa673',rod);
      add(x,.751,z,.598,.012,.598,'#523629',rod);
      for(let i=0;i<17;i++){
        const a=i*2.4;
        add(x+.216*Math.cos(a),1.02+.132*(i%4),z+.22*Math.sin(a),.18,.83,.128,[green,'#508663','#81985a'][i%3],ball,-.72*Math.cos(a),.72*Math.sin(a));
      }
    }
  }
  for(const [shape,items] of parts){
    const batch=new T.InstancedMesh(shape,new T.MeshLambertMaterial(),items.length);
    items.forEach(([m,col],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,col);});
    scene.add(batch);
  }
}
