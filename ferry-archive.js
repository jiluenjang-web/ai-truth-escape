import * as T from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';
import { furniture } from './patrol-fittings.js?v=hall1';
import { roomProps } from './room-props.js';

export function ferryArchive(scene, solids) {
  scene.userData.focusMarkers = true;
  const {shadow, bevel, oak} = furniture(scene);
  const {add, print, rod, finish} = roomProps(scene);
  const brass = '#c4995c', metal = '#1c3036', cream = '#f6e8ce', green = '#145151';
  const label = (zh,en) => inEnglish ? en : zh;
  scene.background = new T.Color('#101e29');
  scene.add(new T.HemisphereLight('#ffefdb','#a2a6ae',1.65));
  const key = new T.DirectionalLight('#c4e4ff',1.55);
  key.position.set(-4,5,-4);
  scene.add(key);
  function light(x,y,z,color,power,range) {
    const l = new T.PointLight(color,power,range,1.65);
    l.position.set(x,y,z);
    scene.add(l);
  }
  light(0,3.45,-3.7,0xffd294,12,7);
  light(-3,2.8,2,0xffd49c,7,5);
  light(3.98,1.85,1.64,0xffbd72,3.4,3.7);

  const textures = new T.TextureLoader();
  function surface(name,u,v,color) {
    function tile(kind) {
      const tex = textures.load('./assets/ferry/'+name+'/textures/'+name+'_'+kind+'_1k.jpg');
      tex.wrapS=tex.wrapT=T.RepeatWrapping;
      tex.repeat.set(u,v);
      tex.anisotropy=4;
      if(kind==='diff') tex.colorSpace=T.SRGBColorSpace;
      return tex;
    }
    return new T.MeshStandardMaterial({color,map:tile('diff'),normalMap:tile('nor_gl'),
      roughnessMap:tile(name==='wood_floor'?'arm':'rough'),roughness:.93});
  }
  function panel(x,y,z,w,h,mat,ry=0,rx=0) {
    const mesh = new T.Mesh(new T.PlaneGeometry(w,h),mat);
    mesh.position.set(x,y,z);
    mesh.rotation.set(rx,ry,0);
    scene.add(mesh);
    return mesh;
  }
  panel(0,0,0,11.2,14.1,surface('wood_floor',3,4,'#bca58c'),0,-Math.PI/2);
  const plaster=surface('grey_plaster',4,1.3,'#ded6bf');
  panel(0,4.25,0,11.2,14.1,plaster,0,Math.PI/2);
  panel(0,2.12,-7,11.2,4.26,plaster);
  panel(1.45,2.12,7,8.2,4.26,plaster,Math.PI);
  panel(-5.12,2.12,7,1,4.26,plaster,Math.PI);
  panel(-3.65,3.68,7,2.05,1.15,plaster,Math.PI);
  for(const s of [-1,1]) {
    panel(s*5.55,2.12,0,14.1,4.26,plaster,-s*Math.PI/2);
    add(s*5.5,.63,0,.085,1.26,14,green);
    for(let i=-9;i<=9;i++)add(s*5.44,.63,i*.75,.05,1.25,.04,metal);
    add(s*5.44,1.28,0,.115,.07,14,brass);
    add(s*5.43,.09,0,.14,.18,14,metal);
    for(const z of [-4.9,0,4.9]) {
      add(s*2.8,3.92,z,.022,.65,.022,metal,rod);
      const shade=new T.Mesh(new T.CylinderGeometry(.11,.42,.24,32),new T.MeshStandardMaterial({color:green,side:T.DoubleSide}));
      shade.position.set(s*2.8,3.51,z);
      scene.add(shade);
      add(s*2.8,3.382,z,.85,.03,.85,brass,rod);
      const bulb=new T.Mesh(new T.CylinderGeometry(.39,.39,.033,32),new T.MeshBasicMaterial({color:'#ffedbf'}));
      bulb.position.set(s*2.8,3.36,z);
      scene.add(bulb);
    }
  }
  for(let i=-3;i<=3;i++)add(0,4.14,i*2,11.1,.218,.14,metal);
  const view=textures.load('./harbor-night.jpg');
  view.colorSpace=T.SRGBColorSpace;
  panel(0,2.22,-6.93,9.65,2.47,new T.MeshBasicMaterial({map:view,color:'#cee9ff'}));
  for(let i=-3;i<=3;i++)add(i*1.6,2.22,-6.84,.075,2.55,.14,metal);
  for(const y of [1,2.98,3.46])add(0,y,-6.84,9.7,.07,.14,metal);
  bevel(0,.935,-6.77,9.9,.115,.42,.022,'white',oak);
  add(0,.45,-6.91,11,.9,.14,green);
  print(0,3.79,-6.85,3.9,.42,(r,t)=>{
    r(0,0,960,104,metal);r(0,0,8,104,brass);
    t(label('渡 輪 資 料 室','FERRY ARCHIVE'),34,73,56,cream,609);
    t('PIER   04',716,69,40,brass);
  });

  // Reuse geometry and textures for repeated pieces. Fit to the desk and collision planes.
  const loader=new GLTFLoader(), cache=new Map();
  function place(name,x,y,z,w,h,d,angle=0,part=null,placeholder=null) {
    if(!cache.has(name)) cache.set(name,loader.loadAsync('./assets/ferry/'+name+'/'+name+'_1k.gltf'));
    cache.get(name).then(({scene:source})=>{
      const item=(part?source.getObjectByName(part):source).clone();
      const bounds=new T.Box3().setFromObject(item);
      const size=bounds.getSize(new T.Vector3()), center=bounds.getCenter(new T.Vector3());
      item.position.sub(new T.Vector3(center.x,bounds.min.y,center.z));
      const pivot=new T.Group();
      pivot.add(item);
      pivot.scale.set(w/size.x,h/size.y,d/size.z);
      pivot.rotation.y=angle;
      pivot.position.set(x,y,z);
      scene.add(pivot);
      if(placeholder) {
        scene.remove(placeholder);
        placeholder.geometry.dispose();
        placeholder.material.dispose();
      }
    }).catch(error=>console.warn(name,error));
  }
  function obstacle(x,z,w,d) {
    solids.push({x,z,w,d});
    shadow(x,.008,z,w*1.57,d*1.9);
  }
  function desk(x,z,w) {
    const fallback=new T.Mesh(new T.BoxGeometry(w,1,1.12),new T.MeshStandardMaterial({color:metal}));
    fallback.position.set(x,.5,z);
    scene.add(fallback);
    place('metal_office_desk',x,0,z,w,1,1.12,0,null,fallback);
    shadow(x,.006,z,w*1.6,2.3);
    shadow(x,1.004,z,w,1.12);
  }
  desk(-3.55,1.42,2.16);
  desk(3.46,1.37,2.24);
  desk(0,-4.8,3.05);
  for(const [x,z,a] of [[-4.15,2.55,2.55],[4.14,2.51,-2.6],[-1.03,-3.59,2.52]]) {
    place('painted_wooden_chair_01',x,0,z,.56,1.21,.65,a);
    obstacle(x,z,.75,.75);
  }
  for(const side of [-1,1]){
    for(let j=0;j<3;j++){
      const z=-5.63+j*1.58;
      place('drawer_cabinet',side*5.06,0,z,1.48,2.44,.73,-side*Math.PI/2);
      obstacle(side*5.06,z,.78,1.5);
    }
    for(let j=0;j<2;j++){
      const x=side*(2.69+j*1.46);
      place('wooden_bookshelf_worn',x,0,-6.29,1.45,2.24,.69);
      obstacle(x,-6.29,1.45,.7);
      // Shelf heights measured in the original bookshelf's local coordinates.
      [.11,.39,.67,.96,1.28,1.66].forEach((level,row)=>{
        const bottom=level*2.24/2.06344;
        if((row+j)%3===0) {
          for(let k=-1;k<=1;k++){
            const a=x+k*.419;
            add(a,bottom+.103,-6.25,.396,.206,.45,'#b3976c');
            add(a,bottom+.207,-6.25,.405,.029,.46,'#806044');
            add(a,bottom+.12,-6.019,.174,.066,.01,cream);
            add(a,bottom+.12,-6.012,.09,.019,.01,metal);
          }
        }else{
          const count=8+(row+j+side+1)%5;
          for(let k=0;k<count;k++){
            const a=x-.568+k*.102,h=(row>3?.29:.211)+.009*((k+row)%4);
            add(a,bottom+h/2,-6.22,.096,h,.387,[green,'#6e3729','#373f53','#aa854b'][Math.floor(k/4+row+j)%4]);
            add(a,bottom+h-.065,-6.023,.069,.079,.01,cream);
            add(a,bottom+.04,-6.023,.067,.013,.01,brass);
          }
        }
      });
    }
    place('drawer_cabinet',side*5.05,0,4.97,1.66,2.68,.77,-side*Math.PI/2);
    obstacle(side*5.05,4.97,.8,1.7);
    place('desk_lamp_arm_01',side*4.31,1,1.22,.238,.93,.65,-side*.62);
    place('office_notepads',side*2.84,1.01,1.55,.37,.06,.47,.16*side,'office_notepads_note_stack');
  }
  place('classic_laptop',0,1,-4.77,1.13,.94,.85);
  place('desk_lamp_arm_01',1.19,1,-4.92,.24,1,.64,-.74);
  place('office_notepads',-.99,1.01,-4.71,.46,.07,.55,-.18,'office_notepads_yellow_pad');
  print(0,1.57,-5.08,.751,.561,(r,t)=>{
    r(0,0,960,720,'#0c2738');
    t(label('轉傳圖  /  待查證','UNVERIFIED'),50,110,68,cream);
    [2,25].forEach((v,i)=>{
      const y=225+i*190;
      t(i?label('雨天複查','Rain only'):label('上週全部','Last week'),48,y,54,cream);
      r(50,y+32,25*v,65,i?'#ff9360':'#63dac9');
      t(v+'%',77+25*v,y+87,66,cream);
    });
    t(label('兩組資料的範圍相同嗎？','Are the samples comparable?'),48,648,53,'#90d4d8');
  });
  function file(x,z,rain) {
    const color=rain?'#8d4527':green;
    bevel(x,1.026,z,1.07,.05,.43,.016,metal);
    bevel(x,1.61,z,1.09,1.14,.06,.022,color);
    print(x,1.61,z+.035,1.025,1.07,(r,t,o,H)=>{
      r(0,0,960,H,cream);
      r(0,0,960,146,color);
      t(rain?'02    /    RAIN REVIEW':'01    /    WEEKLY LOG',55,95,57,cream);
      t(shortStationTitle('harbor-chart',rain?'rain-ledger':'weekly-ledger'),52,298,85,metal);
      const rows=rain?[ferryLedger[1]]:[ferryLedger[0],ferryLedger[2]];
      t(label('週別                  停航       總班次','Period           Cancelled     Total'),54,456,48,color);
      rows.forEach((row,i)=>{
        const y=580+136*i;
        r(55,y-80,850,3,'#9f937a');
        t(!rain&&!i?label('上週','Last week'):label('本週','This week'),55,y,55,metal,355);
        t(String(row.cancellations),504,y,63,metal);
        t(String(row.total),755,y,63,metal);
      });
      t(rain?label('僅含複查班次','Reviewed trips only'):label('全航線班次','All sailings'),55,918,54,color);
    });
    bevel(x,2.167,z+.053,.28,.085,.049,.014,brass);
  }
  file(-3.55,1.33,false);
  file(3.46,1.29,true);
  desk(-3.25,-2.31,2.28);
  obstacle(-3.25,-2.31,2.28,1.12);
  bevel(-3.25,1.057,-2.31,2.07,.11,.77,.025,'white',oak);
  loader.loadAsync('./assets/source/kenney-watercraft/Models/GLB%20format/ship-ocean-liner-small.glb').then(({scene:ship})=>{
    ship.scale.setScalar(.12);
    ship.rotation.y=Math.PI/2;
    ship.position.set(-3.615,1.114,-2.31);
    scene.add(ship);
  }).catch(console.warn);

  desk(3.33,-2.31,2.36);
  obstacle(3.33,-2.31,2.36,1.12);
  const trim=green, gold=brass, paper=cream, red='#e47247', tr=label;
      bevel(3.33,1.565,-2.704,1.997,1.125,.081,.037,'white',oak);
      print(3.33,1.565,-2.659,1.91,1.031,(r,t,o,H,c)=>{
        r(0,0,960,H,'#194558');
        for(let i=0;i<24;i++)r(i*42,0,1,H,'#3b6474');
        for(let i=0;i<14;i++)r(0,i*42,960,1,'#3b6474');
        for(let i=0;i<960;i++){
          r(i,H,1,-93-54*Math.sin(i*.012)-11*Math.sin(i*.087),'#699c89');
          r(i,0,1,101+53*Math.sin(i*.009)+9*Math.sin(i*.072),'#699c89');
        }
        r(0,0,960,65,trim);t(tr('渡輪航線示意圖','Ferry route map'),27,48,42,paper);
        c.strokeStyle=gold;c.lineWidth=6;c.setLineDash([14,9]);c.beginPath();
        for(const [x,y] of [[94,369],[251,282],[486,297],[666,222],[861,192]])c.lineTo(x,y);
        c.stroke();
        for(const [x,y,name] of [[94,369,'A1'],[486,297,'B2'],[861,192,'B4']]){
          o(x,y,21,paper);o(x,y,12,red);t(name,x-25,y-37,38,paper);
        }
      });

  place('office_notepads',3.32,1.01,-2.14,.37,.04,.48,.14,'office_notepads_note_stack');
  finish();
}
