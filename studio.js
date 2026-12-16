import * as T from './vendor/three.module.min.js';
import { roomProps } from './room-props.js';
import { furniture } from './patrol-fittings.js?v=hall1';

export function studio(scene,solids,decks){
  scene.userData.focusMarkers=true;
  const {add,print,rod,ball,cube,finish}=roomProps(scene);
  const {bevel,oak,shadow}=furniture(scene);
  const ink='#181722',iron='#373645',brass='#d6a362',white='#fff0d3',red='#ff584d',teal='#73d9be';
  const colors={A:teal,B:'#ff9967',C:'#c0a4ff'};
  const ring=new T.TorusGeometry(.47,.03,10,48);
  const disk=(x,y,z,d,depth,color)=>add(x,y,z,d,depth,d,color,rod,0,Math.PI/2);
  function cable(points,color=ink,r=.012){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    scene.add(new T.Mesh(new T.TubeGeometry(path,36,r,7,false),new T.MeshLambertMaterial({color})));
  }
  function bench(x,z,w){
    bevel(x,.938,z,w,.124,1.14,.033,'white',oak);
    shadow(x,.008,z,w*1.55,2.08);
    shadow(x,1.002,z-.08,w*1.24,1.14);
    for(const s of [-1,1]){
      const a=x+s*(w/2-.135);
      for(const t of [-1,1]){
        add(a,.44,z+t*.435,.088,.88,.088,ink);
        add(a,.066,z+t*.435,.094,.048,.094,brass);
      }
      add(a,.17,z,.083,.075,.94,ink);
    }
    add(x,.808,z+.435,w-.2,.14,.075,iron);
    add(x,.28,z-.43,w-.22,.099,.068,ink);
  }
  // Three color-coded reel machines with a continuous tape path and analog meters.
  for(const [[x,z],letter] of decks){
    const col=colors[letter];
    bench(x,z,2.15);
    bevel(x,1.51,z-.21,1.68,1.018,.43,.048,iron);
    bevel(x,1.516,z+.011,1.55,.952,.04,.017,'#a69b88');
    for(const s of [-1,1]){
      bevel(x+s*.82,1.515,z-.197,.096,1.03,.485,.021,'white',oak);
      const a=x+s*.385;
      disk(a,1.677,z+.058,.602,.05,ink);
      disk(a,1.677,z+.098,.532,.038,'#543329');
      disk(a,1.677,z+.133,.246,.057,iron);
      add(a,1.677,z+.155,.593,.593,.593,'#dcd6c6',ring);
      for(let j=0;j<3;j++){
        const angle=j*2*Math.PI/3+s*.49;
        add(a+.174*Math.cos(angle),1.677+.174*Math.sin(angle),z+.15,.217,.089,.022,'#dedacc',cube,angle);
      }
      disk(a,1.677,z+.168,.133,.038,brass);
      disk(a,1.677,z+.197,.058,.035,ink);
      disk(a,1.342,z+.093,.087,.142,ink);
      disk(a,1.342,z+.171,.058,.018,white);
      disk(x+s*.626,1.186,z+.091,.161,.099,ink);
      disk(x+s*.626,1.186,z+.151,.128,.03,'#dfd4bc');
      add(x+s*.626,1.22,z+.17,.009,.046,.006,ink);
    }
    cable([[x-.65,1.68,z+.112],[x-.56,1.46,z+.112],[x-.39,1.306,z+.112],[x,1.302,z+.112],[x+.39,1.306,z+.112],[x+.56,1.46,z+.112],[x+.65,1.68,z+.112]],'#39222a',.009);
    bevel(x,1.336,z+.096,.378,.126,.186,.023,iron);
    print(x,1.17,z+.038,1,.205,(r,t,o,H,c)=>{
      r(0,0,960,H,ink);r(10,10,280,H-20,col,12);
      t(inEnglish?'CLIP '+letter:'片段 '+letter,32,128,78,ink,239);
      for(const a of [464,786]){
        r(a-152,13,305,H-26,'#ffe2a3',11);
        for(let i=-9;i<10;i++){const b=i*.107;r(a+133*Math.sin(b),169-133*Math.cos(b),6,i%3?11:21,i>5?red:ink);}
        c.save();c.translate(a,175);c.rotate(a===464?-.34:.42);r(-3,-121,6,121,red);c.restore();
        t('VU',a-27,130,35,ink);
      }
    });
    bevel(x,1.046,z+.339,1.34,.087,.324,.029,ink);
    for(let i=0;i<6;i++)bevel(x+(i-2.5)*.201,1.115,z+.34,.178,.063,.215,.018,i===5?red:i===2?col:white);
    print(x,1.148,z+.34,1.206,.142,(r,t,o)=>{
      ['◀◀','■','▶','Ⅱ','▶▶','●'].forEach((v,i)=>t(v,160*i+41,79,60,ink,78));
    },-Math.PI/2);
  }
  // Editing surface with separate channel strips, transport and nearfield speakers.
  bench(0,-4.8,3.2);
  bevel(0,1.035,-5.11,.64,.064,.321,.026,ink);
  add(0,1.22,-5.16,.127,.36,.06,brass);
  bevel(0,1.717,-5.129,1.91,.942,.123,.046,ink);
  print(0,1.726,-5.062,1.825,.843,(r,t,o,H)=>{
    r(0,0,960,H,'#141a2a');r(0,0,960,62,'#313047');
    t(inEnglish?'INTERVIEW   /   EDIT':'社區訪談   /   剪接工作區',26,44,31,white);
    t('00:00:00',765,43,28,teal);
    for(let i=0;i<41;i++)r(101+i*20,69,2,i%5?8:18,'#bfbeda');
    for(const [j,key] of ['B','A','C'].entries()){
      const y=140+103*j,col=colors[key];
      r(18,y-42,66,86,col,8);t(key,34,y+17,46,ink);
      r(100,y-42,805,86,'#262c40',6);
      for(let i=0;i<195;i++){
        const h=3+Math.abs(Math.cos(i*.081+j)*Math.sin(i*.511+j)*Math.sin(i*.027+1))*72;
        r(111+i*4,y-h/2,3,h,col);
      }
      for(let k=0;k<9;k++)r(918,y+32-k*9,21,6,k>6?brass:teal);
    }
    r(402,76,3,337,white);
  });
  bevel(0,1.058,-4.589,2.17,.115,.668,.037,iron);
  for(let i=0;i<14;i++){
    const x=(i-6.5)*.148;
    const col=i<5?colors.B:i<10?colors.A:colors.C;
    for(let j=0;j<2;j++){
      add(x,1.155,-4.828+j*.11,.082,.091,.082,ink,rod);
      add(x,1.201,-4.828+j*.11,.065,.008,.065,j?col:white,rod);
    }
    add(x,1.117,-4.478,.023,.009,.32,ink);
    add(x,1.147,-4.476+Math.sin(i*2.61)*.119,.108,.058,.064,white);
    add(x,1.128,-4.612,.069,.021,.038,col);
  }
  for(const s of [-1,1]){
    const x=s*1.247;
    bevel(x,1.48,-5.052,.476,.939,.435,.048,ink);
    for(const [y,d] of [[1.337,.38],[1.781,.164]]){
      disk(x,y,-4.827,d,.03,iron);disk(x,y,-4.802,d*.8,.026,brass);
      disk(x,y,-4.781,d*.55,.025,ink);add(x,y,-4.763,d*.33,d*.33,.079,iron,ball);
    }
    disk(x,1.082,-4.828,.026,.028,teal);
  }
  // Interview nook, suspended condenser microphone and headphones.
  const x=-3.53,z=-2.22;
  bench(x,z,2.1);solids.push({x,z,w:2.1,d:1.14});
  add(x-.72,1.582,z,.057,1.16,.057,ink,rod);
  for(const y of [1.91,2.03])add(x-.36,y,z,.89,.041,.054,iron,cube,-.32);
  for(const dx of [-.72,.014])disk(x+dx,1.97-dx*.32-.115,z+.028,.155,.079,brass);
  add(x,1.721,z,.028,.3,.028,ink,rod);
  add(x,1.655,z,.21,.37,.21,brass,rod);
  add(x,1.471,z,.212,.282,.212,'#a09a98',rod);
  add(x,1.339,z,.206,.151,.206,'#a09a98',ball);
  for(let i=0;i<10;i++)add(x,1.345+i*.028,z,.218,.009,.218,iron,rod);
  for(const y of [1.605,1.785])add(x,y,z,.401,.401,.401,ink,ring,0,Math.PI/2);
  for(const dx of [-.174,.174])add(x+dx,1.694,z,.018,.207,.018,ink);
  disk(x-.141,1.473,z+.296,.365,.026,iron);
  add(x-.141,1.473,z+.314,.396,.396,.396,ink,ring);
  cable([[x-.141,1.3,z+.296],[x-.32,1.19,z+.27],[x-.63,1.36,z],[x-.72,1.53,z]]);
  cable([[x,1.83,z],[x+.062,2.055,z],[x-.48,2.242,z],[x-.83,2.12,z],[x-.83,1.019,z-.29]]);
  const hx=x+.64;
  add(hx,1.034,z,.39,.062,.39,ink,rod);add(hx,1.31,z,.042,.582,.042,brass,rod);
  add(hx,1.595,z,.042,.039,.381,ink);
  cable([[hx-.215,1.27,z+.059],[hx-.238,1.57,z+.059],[hx,1.661,z+.059],[hx+.238,1.57,z+.059],[hx+.215,1.27,z+.059]],ink,.038);
  for(const s of [-1,1]){
    add(hx+s*.191,1.275,z+.06,.17,.342,.298,ink,ball);
    add(hx+s*.256,1.275,z+.06,.07,.259,.237,brass,ball);
  }
  // Slatted diffusers, fabric panels, perimeter light strips and rug.
  for(let i=-39;i<=39;i++)add(i*.14,1.54,-6.907,.081,3.08,.103,i%2?'#985b42':'#724638');
  for(const s of [-1,1]){
    for(let j=0;j<6;j++){
      const p=-5.75+j*2.28;
      bevel(s*5.456,2.38,p,.172,2.34,1.96,.071,j%2?'#544057':'#332f42');
      for(let k=-5;k<=5;k++)add(s*5.35,2.39,p+k*.156,.062,2.08,.066,j%2?'#af795a':'#564562');
    }
    for(let j=0;j<3;j++){
      const a=s*(2.35+j*1.145);
      bevel(a,1.989,-6.747,1.011,1.982,.187,.074,'#332940');
      for(let k=-4;k<=4;k++)add(a+k*.103,1.99,-6.643,.047,1.732,.047,'#5e4b5e');
    }
    for(const y of [.86,3.748]){
      add(5.409*s,y,0,.17,.156,14,ink);
      const strip=new T.Mesh(new T.BoxGeometry(.041,.046,14),new T.MeshBasicMaterial({color:'#ffbb72'}));
      strip.position.set(s*5.309,y,0);scene.add(strip);
    }
  }
  for(let i=-17;i<=17;i++)add(i*.312,.002,0,.008,.003,14,ink);
  add(0,.006,0,4.36,.008,7.55,'#813943');
  for(const s of [-1,1])for(const n of [0,.073,.18]){
    add(s*(2.101-n),.012,0,.026,.003,7.41-n*2,brass);
    add(0,.012,s*(3.704-n),4.203-n*2,.003,.027,brass);
  }
  for(let i=-8;i<=8;i++)for(const s of [-1,1])add(s*1.765,.014,i*.394,.123,.003,.123,'#dc9260');
  bevel(0,3.552,-6.702,2.523,.674,.187,.077,ink);
  print(0,3.552,-6.6,2.383,.55,(r,t,o,H)=>{
    r(0,0,960,H,'#721d30');o(115,112,48,'#ff4a4a');t('ON AIR',231,169,165,'#ffddbf');
  });
  finish();
}
