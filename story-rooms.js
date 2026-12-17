import * as T from './vendor/three.module.min.js';
import {roomProps} from './room-props.js';
import {furniture,texture} from './patrol-fittings.js?v=hall1';

export function furnishStory(scene,solids,chapter){
  const {add,rod,ball,cube,print,finish}=roomProps(scene);
  const {oak,bevel,shadow}=furniture(scene);
  const school=chapter===0,radio=chapter===1,vault=chapter===2,news=chapter===3;
  const ink='#14202b',steel='#647780',ivory='#fff1cf',gold='#e5ad60',red='#ed604c',mint='#7edcc5';
  const accent=[gold,mint,gold,'#ff887c'][chapter],trim=['#395d51','#2c435c','#36594f','#514365'][chapter];
  const tr=(zh,en)=>inEnglish?en:zh;
  scene.userData.focusMarkers=true;
  function solid(x,z,w,d){
    solids.push({x,z,w,d});
    shadow(x,.014,z,w*1.65,d*1.9);
  }
  function face(x,y,z,w,h,draw,rotation=0){
    print(x,y,z,w,h,draw);
    scene.children.at(-1).rotation.y=rotation;
  }
  function disk(x,y,z,d,depth,col){add(x,y,z,d,depth,d,col,rod,0,Math.PI/2)}
  function light(x,y,z,color,power,range){
    const l=new T.PointLight(color,power,range,1.65);
    l.position.set(x,y,z);scene.add(l);
  }
  function surface(x,y,z,w,h,map,angle=0,tilt=0){
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    m.position.set(x,y,z);m.rotation.set(tilt,angle,0);scene.add(m);
  }
  // Bake seams, edge shadows, aisle lights and surface grain into one floor map.
  const floor=texture(1024,1280,c=>{
    let seed=873;
    const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
    c.fillStyle=['#6c7566','#293645','#45534c','#373245'][chapter];c.fillRect(0,0,1024,1280);
    for(let i=0;i<72000;i++){
      c.fillStyle=rnd()>.5?'#fff8ca18':'#03070924';
      c.fillRect(rnd()*1024,rnd()*1280,1+rnd()*2,1+rnd()*2);
    }
    for(let i=0;i<14;i++){
      c.fillStyle='#09131760';c.fillRect(i*102,0,1.6,1280);c.fillRect(0,i*96,1024,1.6);
    }
    if(!school){
      c.fillStyle=ink;c.fillRect(388,0,248,1280);
      c.fillStyle=trim;c.fillRect(398,0,228,1280);
      for(const x of [393,630]){
        c.fillStyle=accent;c.fillRect(x,0,2,1280);
        for(let i=0;i<90;i++)c.fillRect(x-2,i*15,6,1);
      }
      for(let y=0;y<1280;y+=5){c.fillStyle='#0a11152b';c.fillRect(398,y,228,1)}
    }
    for(const y of [215,640,1060]){
      const g=c.createRadialGradient(512,y,15,512,y,570);
      g.addColorStop(0,school?'#ffe0aa45':'#95cef431');g.addColorStop(1,'#04090e65');
      c.fillStyle=g;c.fillRect(0,0,1024,1280);
    }
    if(school)for(let i=0;i<3;i++){
      c.save();c.translate(0,170+i*330);c.transform(1,.26,-.28,1,0,0);
      const g=c.createLinearGradient(0,0,700,0);g.addColorStop(0,'#ffe9a576');g.addColorStop(1,'#ffd98a00');
      c.fillStyle=g;for(const x of [90,391])for(const y of [0,112])c.fillRect(x,y,284,105);c.restore();
    }
  });
  surface(0,.011,0,11.14,14.05,floor,0,-Math.PI/2);
  light(0,3.3,-4.1,school?'#ffdc9a':accent,6,6);
  light(school?-3.7:3.5,2.9,0,school?'#ffe5b2':news?'#ffa19a':'#ffd19b',5,5);
  for(const s of [-1,1]){
    add(s*5.47,.61,0,.09,1.21,14,trim);
    add(s*5.405,1.23,0,.13,.055,14,accent);
    add(s*5.4,.105,0,.15,.21,14,ink);
    for(let j=-3;j<=3;j++){
      add(s*5.41,.66,j*2,.06,1.07,.054,ink);
      if(!school)add(s*5.464,2.72,j*2,.14,2.89,.16,ink);
    }
    for(let j=-2;j<=2;j++)add(s*2.94,4.12,j*2.8,.07,.11,2.81,ink);
    for(let i=-2;i<3;i++){
      const z=i*2.8;
      if(radio)for(let k=-6;k<=6;k++)add(s*5.39,2.68,z+k*.168,.13,2.29,.105,k%2?trim:'#415369');
      if(vault){
        add(s*4.84,3.74,z,.09,.8,.1,steel);
        add(s*5.11,3.41,z,.75,.075,.15,steel);
        for(const x of [4.98,5.24])add(s*x,3.58,z,.21,2.8,.21,x>5?trim:'#9e5939',rod,0,Math.PI/2);
      }
    }
  }
  for(const z of [-5.9,-3,0,3,5.9])add(0,4.12,z,11,.13,.13,ink);
  for(const z of [-4.8,0,4.8]){
    for(const s of [-1,1])add(1.25*s,3.97,z,.027,.46,.027,steel,rod);
    bevel(0,3.77,z,3.27,.115,.46,.032,ink);
    for(const dz of [-.114,.114]){
      const bulb=new T.Mesh(new T.CylinderGeometry(.043,.043,3.03,12),new T.MeshBasicMaterial({color:school||vault?'#fff2cd':'#d2eaff'}));
      bulb.rotation.z=Math.PI/2;bulb.position.set(0,3.697,z+dz);scene.add(bulb);
    }
  }
  const sky=texture(960,460,c=>{
    const g=c.createLinearGradient(0,0,0,460);
    g.addColorStop(0,school?'#59788d':'#091427');g.addColorStop(.7,school?'#ffc681':news?'#ac6175':'#3a638b');
    g.addColorStop(1,'#e6ad80');c.fillStyle=g;c.fillRect(0,0,960,460);
    c.fillStyle=ivory;c.beginPath();c.arc(693,126,school?53:24,0,7);c.fill();
    for(let l=0;l<3;l++)for(let i=0;i<20;i++){
      const x=i*54-l*19,y=150+Math.sin(i*34+l)*74+l*92;
      c.fillStyle=['#465569','#273847','#13222d'][l];c.fillRect(x,y,52,460-y);
      if(i%4===0)c.fillRect(x+35,y-43,2,44);
      for(let j=0;j<15;j++)for(let k=0;k<3;k++){
        c.fillStyle=(i*19+j*7+k*3)%11<4?'#f9cd8d':'#7896aa55';c.fillRect(x+7+k*14,y+9+j*16,8,6);
      }
    }
  });
  function panorama(x,y,z,width,height,side=0){
    surface(x,y,z,width,height,sky,side*Math.PI/2);
    for(let i=-2;i<=2;i++){
      const a=width*i/4;
      add(x+(side ? .06*side:a),y,z+(side?a:.06),side ? .12:.061,height+.12,side ? .061:.12,ink);
    }
    for(const dy of [-height/2,height/2,height*.22])add(x+side*.07,y+dy,z+(side?0:.07),side ? .19:width+.12,.066,side?width+.12:.19,ink);
    for(let k=0;k<4;k++)add(x+side*.11,y+height/2-.07*k,z+(side?0:.11),side ? .18:width,.045,side?width:.18,steel);
  }
  if(school)for(const z of [-4.7,-.95,2.8])panorama(-5.37,2.62,z,2.91,2.12,1);
  if(radio||news)panorama(0,2.49,-6.94,7.48,2.41);
  // Exit surround and back wall service panels.
  for(const x of [-4.6,-2.62])add(x,1.58,6.9,.126,3.18,.18,steel);
  add(-3.61,3.15,6.9,2.1,.12,.18,steel);
  face(-3.6,3.49,6.85,1.02,.31,(r,t)=>{r(0,0,960,300,'#176249');t('←  EXIT',111,212,173,ivory)},Math.PI);
  for(let j=0;j<4;j++){
    add(-1.83+j,2.58,6.93,.87,1.36,.1,ink);
    for(let k=0;k<12;k++)add(-1.83+j,2.24+k*.07,6.85,.69,.03,.1,steel);
  }
  function books(x,y,z,count){
    for(let i=0;i<count;i++){
      const col=[red,trim,gold,steel][i%4],a=x+.013*Math.cos(i*5),b=y+.034+i*.072;
      bevel(a,b,z,.41,.068,.51,.011,col);
      add(a+.01,b,z+.254,.373,.047,.009,ivory);
      add(a-.18,b,z+.26,.02,.052,.01,col);
    }
  }
  function lamp(x,y,z){
    add(x,y+.04,z,.32,.08,.32,ink,rod);
    add(x,y+.345,z,.027,.64,.027,gold,rod);
    add(x+.1,y+.63,z,.033,.32,.033,gold,rod,1.27);
    add(x+.24,y+.663,z,.36,.213,.27,trim,ball);
    add(x+.24,y+.614,z,.345,.036,.26,gold,rod);
    add(x+.24,y+.584,z,.25,.07,.19,ivory,ball);
  }
  function record(x,y,z,title,rows){
    bevel(x,y+.03,z,.66,.06,.36,.023,ink);
    bevel(x,y+.52,z,.79,.99,.056,.02,trim);
    print(x,y+.52,z+.032,.73,.926,(r,t,o,H)=>{
      r(0,0,960,H,ivory);r(55,90,850,132,ink);t('FILE    /    11.06',88,183,70,gold);
      t(title,58,382,87,ink,830);r(58,434,840,7,red);
      rows.forEach((s,i)=>{t(s,64,580+i*139,59,ink,825);r(64,613+i*139,821,3,'#bba991')});
      t('●   ●   ●',64,H-53,35,trim);
    });
    bevel(x,y+.987,z+.058,.25,.077,.053,.013,steel);
  }
  function clock(x,y,z){
    disk(x,y,z,.83,.147,ink);
    face(x,y,z+.077,.762,.762,(r,t,o,H,c)=>{
      o(480,480,474,ivory);
      for(let i=0;i<60;i++){c.save();c.translate(480,480);c.rotate(i*Math.PI/30);r(-6,-446,12,i%5?23:66,ink);c.restore()}
      for(const [a,len,col] of [[2.46,240,ink],[-1.57,367,red]]){
        c.save();c.translate(480,480);c.rotate(a);r(-12,-len,24,len+60,col);c.restore();
      }
      o(480,480,28,ink);
    });
  }
  if(school){
    clock(-4.2,3.03,-6.85);
    print(0,2.56,-6.611,3.2,1.8,(r,t,o,H,c)=>{
      r(0,0,960,H,'#e0e9db');r(0,0,960,87,'#173847');t('D09   /   CAMPUS   SYSTEMS',37,56,36,ivory);
      t(tr('樣本資料','DEMO'),741,57,32,gold,181);
      t(tr('裝置連線率','Devices connected'),47,184,53,ink,499);t('92%',43,373,170,'#14565d');
      for(let j=0;j<20;j++)r(515+19*j,376-(j%5)*13-j*9,13,15+(j%5)*13+j*9,j===19?red:'#338985');
      r(40,445,874,2,steel);t('T17   /   201 + 203',46,499,31,ink);
    });
    for(let i=0;i<3;i++){
      const x=-2.43+i*.24;
      add(x,1.45,-6.69,.162,.26,.035,[ivory,gold,mint][i]);
    }
    for(const x of [-2.1,2.1])for(const [i,z] of [-2.2,0,2.2].entries()){
      solid(x,z+.26,1.51,1.41);
      bevel(x,.83,z,1.5,.092,.802,.031,'white',oak);
      add(x,.687,z-.264,1.335,.2,.055,ink);
      add(x,.615,z,1.34,.044,.597,steel);
      add(x+.1,.68,z,.62,.079,.48,ivory);
      for(const s of [-1,1]){
        add(x+s*.642,.705,z,.039,.175,.58,trim);
        for(const k of [-1,1]){
          const a=x+s*.638,b=z+k*.29;
          add(a,.404,b,.054,.795,.054,steel,rod);
          add(a,.037,b,.067,.074,.067,ink,rod);
          add(x+s*.244,.236,z+.75+k*.205,.043,.461,.043,steel,rod);
          add(x+s*.244,.031,z+.75+k*.205,.057,.062,.057,ink,rod);
        }
        add(x+s*.64,.219,z,.041,.62,.041,trim,rod,0,Math.PI/2);
        add(x+s*.235,.734,z+.961,.044,.61,.044,steel,rod);
        for(const h of [.81,1.01])disk(x+s*.235,h,z+1.028,.026,.016,ivory);
      }
      bevel(x,.48,z+.74,.647,.081,.55,.037,'white',oak);
      for(const h of [.81,1.01])bevel(x,h,z+.978,.682,.169,.082,.039,'white',oak);
      add(x,.19,z+.95,.041,.49,.041,steel,rod,Math.PI/2);
      books(x+.376,.877,z-.038,1+(i+(x>0?1:0))%3);
      print(x-.23,.879,z,.54,.47,(r,t)=>{
        r(0,0,960,850,ivory);r(44,82,872,18,trim);t('T17    /    0'+(i+1),57,190,65,ink);
        for(let j=0;j<9;j++)r(54,241+j*61,821,3,steel);
        r(138,209,4,578,red);
      },-Math.PI/2);
      add(x-.593,.899,z,.026,.458,.026,gold,rod,0,Math.PI/2);
    }
    bevel(-3.65,.603,-4.55,1.07,1.19,.677,.04,'white',oak);
    bevel(-3.65,1.188,-4.55,1.42,.095,.898,.034,'white',oak);
    solid(-3.65,-4.55,1.42,.9);
    for(let i=0;i<12;i++)add(-4.103+i*.082,.53,-4.198,.043,.876,.04,ink);
    record(-3.56,1.236,-4.61,'T17',[caseFiles.A.title,caseFiles.A.time,'201   /   203']);
    books(-4.096,1.236,-4.49,2);
    bevel(0,3.56,-.9,.63,.24,.504,.045,'#ceccbc');
    add(0,3.871,-.9,.071,.525,.071,steel,rod);
    disk(0,3.55,-1.177,.18,.11,ink);disk(0,3.55,-1.24,.138,.03,mint);
    for(let k=0;k<10;k++)add(-.247+k*.055,3.55,-.64,.024,.11,.02,ink);
    for(const [i,key] of ['B','D','C'].entries()){
      const z=-3+i*1.05;
      face(5.30,2.5,z,.882,1.25,(r,t,o,H)=>{
        r(0,0,960,H,i===2?'#ead598':ivory);r(58,88,836,155,trim);
        t('T17   /   '+key,92,201,94,ivory);t(caseFiles[key].title,61,401,84,ink,831);
        t(caseFiles[key].time,62,526,62,red);
        for(let j=0;j<11;j++)r(65,628+j*48,820-j%4*61,12,steel);
        o(721,1200,87,'#b14d3d');o(721,1200,77,ivory);t(key,686,1237,98,red);
      },-Math.PI/2);
      add(5.27,3.054,z,.066,.066,.066,red,ball);
    }
    for(const [i,x] of [2.94,3.85,4.76].entries()){
      face(x,1.4,6.224,.48,.207,(r,t)=>{r(0,0,960,420,ivory);t('0'+(i+6),240,325,318,ink)},Math.PI);
      for(const h of [.3,1.98])add(x-.38,h,6.231,.04,.17,.041,steel);
      add(x+.26,1.323,6.206,.108,.108,.076,gold,ball);
    }
    shadow(3.85,.014,6.49,4.7,1.63);
    finish();return;
  }
  function bench(x,z,w,d=1.22){
    solid(x,z,w,d);
    bevel(x,.927,z,w,.142,d,.035,radio?'#acadb5':'#f7e1c9',radio?null:oak);
    for(const s of [-1,1]){
      const a=x+s*(w*.5-.178);
      for(const k of [-1,1]){
        add(a,.44,z+k*(d*.5-.135),.083,.88,.082,steel);
        add(a,.043,z+k*(d*.5-.135),.109,.086,.108,ink);
      }
      add(a,.182,z,.081,.087,d-.16,ink);
    }
    add(x,.578,z-.36,w-.25,.582,.071,ink);
    add(x,.817,z+d*.5-.102,w-.17,.087,.072,trim);
    add(x,.934,z+d*.5,w-.085,.02,.009,accent);
    shadow(x,1.002,z-.153,w*1.23,d);
  }
  function screen(x,y,z,w,h,paint){
    bevel(x,y,z,w+.092,h+.092,.135,.036,ink);
    print(x,y,z+.071,w,h,paint);
    add(x+w*.445,y-h/2-.022,z+.07,.05,.009,.007,mint);
  }
  function controls(x,z,num,step){
    for(let i=0;i<num;i++){
      const a=x+(i-(num-1)/2)*step;
      add(a,1.092,z,.025,.012,.345,ink);
      for(let k=0;k<6;k++)add(a+.044,1.094,z-.16+.062*k,.034,.009,.006,ivory);
      add(a,1.123,z+.123*Math.sin(i*2.6),.098,.058,.065,i%5===0?red:ivory);
      for(let j=0;j<2;j++){
        add(a,1.123,z-.284-j*.119,.078,.082,.078,j?steel:ink,rod);
        add(a,1.167,z-.284-j*.119,.01,.009,.06,accent);
      }
      add(a,1.107,z+.24,.083,.037,.061,i%3?mint:red);
    }
  }
  function mic(x,z){
    add(x,1.039,z,.294,.078,.294,ink,rod);
    add(x,1.317,z,.029,.53,.029,steel,rod);
    add(x+.12,1.676,z,.037,.346,.037,steel,rod,-.82);
    add(x,1.568,z,.093,.093,.093,ink,ball);
    add(x+.253,1.81,z,.165,.292,.165,ink,rod,.37);
    add(x+.204,1.938,z,.177,.193,.177,steel,ball);
    for(let i=0;i<5;i++)add(x+.219-i*.007,1.904+i*.018,z,.181,.008,.181,ink,rod,.37);
    add(x+.274,1.756,z,.169,.02,.169,red,rod,.37);
    const cord=new T.CatmullRomCurve3([[.29,1.68,0],[.41,1.34,.01],[.11,1.045,.14],[-.1,1.013,.19],[-.19,1.009,-.4]].map(([a,b,c])=>new T.Vector3(x+a,b,z+c)));
    scene.add(new T.Mesh(new T.TubeGeometry(cord,32,.012,6),new T.MeshLambertMaterial({color:ink})));
  }
  function nameplate(x,y,z,w,title,col){
    bevel(x,y,z,w+.104,.48,.117,.03,ink);
    print(x,y,z+.062,w,.377,(r,t,o,H)=>{
      r(0,0,960,H,col);t(title,49,H*.73,H*.62,ivory,856);
    });
  }
  function meters(r,t,o,H){
    r(0,0,960,H,'#101e2a');
    t('PROGRAM    /    01',35,68,43,mint);
    t('STEREO',711,67,39,gold);
    for(let j=0;j<2;j++){
      t(j?'R':'L',33,143+66*j,37,ivory);
      for(let i=0;i<34;i++)r(93+i*24,110+66*j,18,35,i>29-j*5?'#243a49':i>26?red:i>19?gold:mint);
    }
    for(let k=0;k<159;k++){
      const h=7+Math.abs(Math.cos(k*.08)*Math.sin(k*23))*124;
      r(36+k*5.6,H*.74-h*.5,3,h,accent);
    }
  }
  function rack(x,z,w,levels,kind){
    const pitch=kind==='index' ? .601:.544;
    const h=levels*pitch+.19;
    solid(x,z,w,.86);
    add(x,h/2,z-.373,w,h,.084,ink);
    for(const s of [-1,1])bevel(x+s*(w/2-.037),h/2,z,.074,h,.845,.016,steel);
    for(let row=0;row<=levels;row++){
      const y=.12+row*pitch;
      bevel(x,y,z,w,.069,.862,.016,kind==='tape'?ink:'white',kind==='tape'?null:oak);
      if(row===levels)break;
      if(kind==='tape'){
        const names=['D07   /   16:45','D09   /   16:12','D09   /   16:45'];
        for(let i=0;i<3;i++){
          const a=x+(i-1)*.617,b=y+.268;
          add(a,b,z+.191,.573,.408,.313,steel);
          add(a,b,z+.354,.56,.39,.022,ink);
          for(const s of [-1,1]){
            disk(a+s*.133,b+.039,z+.377,.177,.024,ivory);
            disk(a+s*.133,b+.039,z+.393,.118,.012,trim);
            disk(a+s*.133,b+.039,z+.401,.058,.014,ink);
          }
          add(a,b-.115,z+.378,.49,.085,.012,[gold,mint,red][i]);
          if(row===2)print(a,b-.114,z+.387,.467,.08,(r,t)=>t(names[i],25,127,113,ink,910));
        }
      }else{
        for(let i=0;i<10;i++){
          const a=x+(i-4.5)*.197,b=y+.27,col=[trim,'#8a4b37','#b48e58','#4f636c'][(i+row)%4];
          add(a,b,z+.061,.182,.469,.61,col);
          add(a,b+.061,z+.37,.132,.214,.009,ivory);
          add(a,b+.113,z+.377,.104,.018,.009,ink);
          add(a,b+.047,z+.377,.071,.011,.009,ink);
          disk(a,b-.131,z+.378,.065,.025,ink);
        }
      }
    }
  }
  if(radio||news){
    // Outboard equipment on the margins of the room, clear of the central route.
    for(const s of [-1,1]){
      const x=s*4.685,z=3.23;
      solid(x,z,1.116,.902);
      bevel(x,1.138,z,1.106,2.276,.87,.043,ink);
      for(const d of [-1,1]){
        for(let i=0;i<7;i++){
          const y=.243+i*.298;
          add(x,y,z+d*.446,.97,.269,.037,trim);
          for(const dx of [-.443,.443])for(const dy of [-.093,.093])disk(x+dx,y+dy,z+d*.469,.021,.021,ivory);
          for(let j=0;j<9;j++)add(x-.359+j*.042,y,z+d*.474,.019,.132,.02,ink);
          for(let j=0;j<4;j++)add(x+.068+j*.047,y+.035,z+d*.476,.027,.071,.021,j===3&&i%2?red:mint);
          disk(x+.345,y,z+d*.492,.131,.083,ink);
          add(x+.345,y+.031,z+d*.54,.009,.044,.016,ivory);
        }
      }
      for(let k=0;k<13;k++)add(x-s*.557,1.151,2.924+k*.05,.012,1.771,.022,steel);
    }
  }
  if(news){
    for(const s of [-1,1]){
      face(s*5.343,2.61,1.22,3.194,1.694,(r,t,o,H)=>{
        r(0,0,960,H,ink);r(0,0,960,85,'#933d47');
        t(s<0?tr('直播流程','RUN OF SHOW'):tr('素材收件紀錄','MEDIA INBOX'),34,60,48,ivory);
        const rows=s<0?['01    /    D09','02    /    P17.png','03    /    T17','04    /    D09   +   AUDIO']:['16:08      desk-92.png','16:12      P17.png','16:35      T17','16:45      D09'];
        rows.forEach((line,i)=>{
          const y=158+i*96;
          t(line,42,y,48,ivory);r(42,y+21,864,2,steel);
          for(let j=0;j<14;j++)r(636+j*19,y-34,13,31,j<12-i*2?mint:steel);
        });
      },-s*Math.PI/2);
    }
  }
  if(vault){
    for(const x of [-4.6,4.6])for(const z of [2.7,4.25]){
      for(let i=0;i<2;i++){
        const a=x-.317+i*.638;
        add(a,3.161,z,.598,.401,.65,'#a47a4e');
        add(a,3.366,z,.626,.056,.681,'#664c35');
        for(const s of [-1,1]){
          add(a,3.179,z+s*.329,.326,.132,.014,ivory);
          add(a,3.184,z+s*.34,.211,.027,.012,ink);
        }
      }
    }
  }
  if(radio){
    clock(4.48,3.016,-6.85);
    nameplate(0,3.37,-6.56,2.35,'●   ON  AIR','#ac3124');
    rack(-4.1,-3.9,2,5,'tape');
    bench(3.75,-.7,2.14,1.3);
    record(3.76,1,-.82,tr('電台值班紀錄','Station log'),['11 / 06     FM   92.0','01   /   02   /   03   /   04',tr('每段僅播一次','Play each clip once')]);
    lamp(2.904,1,-.87);books(4.446,1,-.6,3);
    for(const x of [-2.8,2.8]){
      bevel(x,1.36,-6.16,1.11,2.694,.817,.045,ink);
      solid(x,-6.16,1.12,.87);
      for(const [y,d] of [[.785,.862],[1.763,.695],[2.386,.271]]){
        disk(x,y,-5.739,d,.061,steel);disk(x,y,-5.698,d*.94,.049,ink);
        disk(x,y,-5.664,d*.753,.033,'#39475a');
        disk(x,y,-5.637,d*.351,.044,'#0e1824');
        for(let j=0;j<8;j++)disk(x+Math.cos(j*.785)*d*.467,y+Math.sin(j*.785)*d*.467,-5.666,.024,.02,ivory);
      }
    }
    bench(0,-5.2,2.96,1.4);
    bevel(0,1.045,-5.137,1.98,.091,1.025,.03,trim);
    controls(0,-5.035,12,.153);
    screen(0,1.62,-5.63,1.65,.733,meters);
    add(0,1.17,-5.63,.21,.34,.07,steel);
    mic(-1.268,-5.09);
    add(1.235,1.04,-5.14,.337,.08,.66,ink);
    for(let i=0;i<4;i++)add(1.235,1.106,-5.36+i*.145,.252,.058,.099,[mint,red,gold,steel][i]);
  }
  if(vault){
    // Moving files, brass label holders and recessed pulls.
    for(const s of [-1,1])for(const [j,z] of [2.7,4.25,-5.7].entries()){
      const x=s*4.6;
      solid(x,z,1.42,1.08);
      bevel(x,1.48,z,1.43,2.96,.99,.045,ink);
      for(const side of [-1,1]){
        for(let i=0;i<5;i++){
          const y=.37+.554*i;
          add(x,y,z+side*.527,1.342,.52,.077,trim);
          add(x,y+.085,z+side*.576,.465,.178,.03,gold);
          add(x,y+.085,z+side*.597,.416,.14,.015,ivory);
          for(const dx of [-.173,.173])add(x+dx,y-.107,z+side*.63,.033,.032,.133,steel);
          add(x,y-.107,z+side*.701,.385,.041,.043,gold);
          for(let k=0;k<=i;k++)add(x-.127+k*.059,y+.086,z+side*.61,.026,.079,.011,ink);
        }
      }
      for(let i=0;i<9;i++)add(x-s*.728,.45+i*.244,z,.024,.018,.92,steel);
      add(x-s*.717,1.5,z,.08,.16,.16,steel,ball);
    }
    rack(-3.9,-3.9,2.16,4,'index');
    nameplate(-3.9,2.872,-3.91,1.98,tr('檔案索引','FILE  INDEX'),'#765634');
    add(5.424,2,-1,.19,2.236,2.27,ink);
    face(5.32,2,-1,2.14,2.071,(r,t,o,H)=>{
      r(0,0,960,H,'#e6d5aa');r(0,0,960,147,trim);
      t(tr('地下通道路線圖例','ROUTE LEGEND'),52,104,69,ivory);
      ['wave','key','moon','bell'].forEach((key,i)=>{
        const y=284+i*171;r(49,y-94,864,131,i%2?'#cfc4a4':'#f5e5ba');
        t('0'+(i+1),79,y,62,'#845937');t(cueLabels[key],230,y,68,ink);
        t(['→','↑','→','↓'][i],715,y+8,118,trim);
      });
    },-Math.PI/2);
    for(const x of [-3.63,3.63]){
      for(let j=0;j<7;j++)add(x,.33+j*.47,-6.89,1.72,.145,.133,steel);
      for(const a of [-.93,.93])add(x+a,1.889,-6.876,.091,3.61,.14,ink);
    }
    nameplate(0,3.37,-6.84,3.85,tr('地下檔案庫    /    B2','ARCHIVES    /    B2'),'#705639');
    for(let i=0;i<10;i++)add(-2.13+i*.47,1.745,-6.91,.385,2.65,.115,i%2?'#253e39':'#2a453f');
    bench(0,-5.2,2.98,1.39);
    bevel(0,1.66,-5.39,1.53,1.32,.61,.103,'#b9b397');
    screen(-.106,1.682,-5.019,1.051,1.028,(r,t,o,H)=>{
      r(0,0,960,H,'#092d29');t('ROUTE    /    D–SERIES',44,83,56,mint);
      for(let i=0;i<16;i++){
        const a=51+i%4*218,b=135+Math.floor(i/4)*203;
        r(a,b,198,184,'#28544a',14);
        t('ABCD'[Math.floor(i/4)]+(1+i%4),a+43,b+121,76,ivory);
      }
      for(let j=0;j<H;j+=7)r(0,j,960,2,'#060f1966');
    });
    for(let k=0;k<2;k++)disk(.602,2.11-k*.24,-5.059,.153,.109,ink);
    for(let j=0;j<11;j++)add(.603,1.21+.042*j,-5.075,.152,.018,.033,trim);
    for(let i=0;i<16;i++)add(-.261+i%4*.178,1.06,-4.901+.109*Math.floor(i/4),.154,.112,.089,trim);
    for(const x of [-1.075,1.075]){
      bevel(x,1.259,-5.314,.495,.518,.812,.057,ink);
      for(let k=0;k<7;k++)add(x,1.132+.047*k,-4.902,.369,.022,.024,steel);
      add(x,1.458,-4.901,.138,.039,.023,gold);
    }
  }
  if(news){
    nameplate(0,3.59,-6.55,3.426,tr('校 園 新 聞    /    直播準備中','CAMPUS NEWS   /   STANDBY'),'#963435');
    clock(-4.49,3.04,-6.84);
    const photo=new T.TextureLoader().load('./P17.png');photo.colorSpace=T.SRGBColorSpace;
    function feed(x,y,z,w,h,title){
      bevel(x,y,z,w+.082,h+.082,.14,.029,ink);
      surface(x,y,z+.074,w,h,photo);
      print(x,y-h*.33,z+.079,w,h*.216,(r,t,o,H)=>{
        r(0,0,960,H,'#102538');r(0,0,26,H,red);t(title,53,H*.72,H*.61,ivory);
      });
    }
    for(const x of [-2.44,0,2.44]){
      add(x,3.67,-6.327,.068,.88,.083,steel);
      if(x<0)feed(x,2.7,-6.318,2.206,1.222,'01    /    P17.png');
      else if(x>0)screen(x,2.7,-6.318,2.206,1.222,meters);
      else screen(x,2.7,-6.318,2.206,1.222,(r,t,o,H)=>{
        r(0,0,960,H,'#28243d');r(0,0,960,102,red);
        t('STUDIO    /    04',43,72,58,ivory);
        t(tr('現場連線','LIVE DESK'),48,288,136,ivory);
        t('D09     •     P17     /     16:45',48,436,54,accent);
      });
    }
    bench(-3.9,-2.8,2.28);
    for(const x of [-4.44,-3.36]){
      bevel(x,1.034,-3,.54,.062,.32,.027,ink);
      add(x,1.229,-3,.106,.338,.088,steel);
      screen(x,1.64,-3, .969,.69,(r,t,o,H)=>{
        const cropped=x>-4;
        r(0,0,960,H,'#112639');t(cropped?'02    /    desk-92.png':'01    /    D09',50,93,65,mint);
        r(53,156,855,434,ivory);t('92%',123,484,248,ink);
        if(!cropped)t(tr('裝置連線率','Devices connected'),119,249,60,trim);
        else{r(53,156,855,126,red);t(tr('轉傳截圖','FORWARDED'),111,246,61,ivory)}
      });
    }
    bevel(-4.008,1.036,-2.54,1.431,.071,.448,.023,ink);
    for(let i=0;i<15;i++)for(let j=0;j<5;j++)add(-4.639+i*.09,1.091,-2.694+j*.078,.08,.04,.066,i===14?red:steel);
    add(-3.092,1.055,-2.549,.17,.117,.268,ivory,ball);
    bench(3.75,-.7,2.25);
    record(3.757,1,-.86,tr('照片交接紀錄','Photo handoffs'),['P17.png    /    16:12','D09    /    16:45',tr('原檔製作紀錄','Production log')]);
    books(4.478,1,-.609,4);lamp(2.88,1,-.894);
    bench(0,-5.2,2.96,1.4);
    bevel(0,1.045,-5.137,1.98,.091,1.025,.03,ink);
    controls(-.451,-5.026,6,.151);
    for(let i=0;i<20;i++)add(.145+i%5*.162,1.124,-5.401+Math.floor(i/5)*.209,.138,.064,.161,[red,ivory,mint,steel][Math.floor(i/5)]);
    mic(-1.27,-5.231);
    feed(.17,1.671,-5.61,1.413,.81,'CAM   01   /   PREVIEW');
    add(.17,1.14,-5.643,.122,.279,.1,steel);
    // Broadcast camera with a stepped lens hood, tally lamp and tripod.
    for(const s of [-1,1]){
      const x=s*3.23;
      solid(x,-5.36,1.07,1.02);
      for(const dx of [-.386,.386])add(x+dx*.5,.778,-5.142,.056,1.605,.056,steel,rod,dx*.65);
      add(x,.78,-5.601,.065,1.62,.065,ink,rod,0,.31);
      add(x,1.56,-5.36,.43,.19,.43,steel,rod);
      bevel(x,1.933,-5.36,.73,.587,.779,.056,ink);
      for(let k=0;k<4;k++)disk(x,1.93,-4.925+k*.125,.386+k*.041,.134,k%2?ink:steel);
      disk(x,1.93,-4.48,.389,.025,'#264660');disk(x-.066,2.01,-4.462,.093,.011,mint);
      add(x,2.275,-5.17,.147,.079,.088,red);
      add(x+.23,2.442,-5.529,.023,.549,.023,steel,rod);
    }
  }
  finish();
}
