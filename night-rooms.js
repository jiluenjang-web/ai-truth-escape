import * as T from './vendor/three.module.min.js';
import {roomProps} from './room-props.js';
import {furniture} from './patrol-fittings.js?v=hall1';

export function nightRoom(scene,solids,id){
  const editor=id==='page47',radio=id==='harbor-radio';
  scene.userData.focusMarkers=true;
  const {bevel,oak,shadow}=furniture(scene);
  const {add,rod,ball,cube,print,finish}=roomProps(scene);
  const tr=(a,b)=>inEnglish?b:a;
  const dark='#17202c',slate='#3b505e',paper='#fff1cd',red='#ec6246',gold='#ffbd63',mint='#8eebce';
  const trim=editor?'#883b36':radio?'#2d4866':'#196055',accent=editor?'#ffcb78':radio?'#ffa359':mint;

  function table(x,z,w=2.15){
    bevel(x,.94,z,w,.12,1.12,.034,editor?'white':radio?'#53647a':'#cbb89c',radio?null:oak);
    shadow(x,.015,z,w*1.55,2.18);
    shadow(x,1.003,z-.08,w*1.25,1.18);
    for(const s of [-1,1]){
      const a=x+s*(w/2-.127);
      for(const b of [-.43,.43]){
        add(a,.44,z+b,.085,.88,.085,dark);
        add(a,.066,z+b,.098,.067,.098,accent);
      }
      add(a,.202,z,.07,.067,.96,dark);
    }
    add(x,.82,z+.422,w-.18,.13,.078,trim);
    add(x,.401,z-.42,w-.2,.075,.088,slate);
  }
  function stack(x,z){
    for(let i=0;i<4;i++){
      const a=x+.026*Math.sin(i*2),y=1.045+i*.091,col=[red,trim,gold,slate][i];
      bevel(a,y,z,.46,.084,.54,.014,col);
      add(a+.015,y,z+.27,.399,.063,.012,paper);
      add(a-.2,y,z+.28,.024,.066,.015,col);
    }
    add(x,1.38,z,.296,.034,.25,paper);
  }
  function lamp(x,z){
    add(x,1.038,z,.302,.076,.302,dark,rod);
    add(x,1.34,z,.036,.61,.036,gold,rod);
    add(x,1.654,z,.097,.097,.097,trim,ball);
    add(x+.118,1.654,z,.29,.031,.031,gold);
    add(x+.26,1.642,z,.278,.175,.215,trim,ball);
    add(x+.26,1.593,z,.296,.044,.23,gold,rod);
    add(x+.26,1.563,z,.19,.075,.158,paper,ball);
  }
  function clipboard(x,z,head,code,lines){
    bevel(x,1.03,z,.73,.057,.382,.021,dark);
    bevel(x,1.528,z,.825,1.011,.074,.023,trim);
    print(x,1.525,z+.041,.761,.928,(r,t,o,H)=>{
      r(0,0,960,H,paper);r(54,73,852,134,trim);
      t(code,92,164,65,paper,773);t(head,63,353,96,dark,828);
      r(61,402,838,6,red);
      lines.forEach((line,i)=>{t(line,66,548+135*i,64,dark,826);r(68,580+135*i,820,3,'#c1b79c');});
      t('●   ●   ●',68,H-57,35,trim);t('FILE   /   01',600,H-53,46,red);
    });
    bevel(x,1.989,z+.069,.265,.084,.048,.014,'#bdb7a0');
    for(const s of [-1,1])add(x+s*.094,1.99,z+.1,.016,.016,.016,dark,ball);
  }
  function terminal(x,z,w,paint){
    bevel(x,1.031,z-.244,.69,.062,.36,.018,dark);
    add(x,1.192,z-.286,.148,.315,.102,slate);
    bevel(x,1.641,z-.25,w+.085,.992,.128,.039,dark);
    print(x,1.65,z-.182,w,.881,paint);
    add(x+w*.451,1.18,z-.18,.04,.008,.009,mint);
    bevel(x,1.029,z+.241,1.336,.056,.436,.022,dark);
    for(let i=0;i<15;i++)for(let j=0;j<5;j++){
      if(j===4&&i>4&&i<10)continue;
      const space=j===4&&i===4;
      add(x+(i-7+(space?2.5:0))*.085,1.072,z+.089+j*.075,space?.501:.076,.031,.062,i===0&&j===0?red:i>=13?accent:editor?paper:'#9caebc');
    }
    print(x,1.089,z+.239,1.275,.375,(r,t)=>{
      [' 1234567890-=  ',' QWERTYUIOP[]  ',' ASDFGHJKL     ',' ZXCVBNM,./    '].forEach((line,j)=>{
        [...line].forEach((v,i)=>t(v,22+i*64,40+j*56,25,dark));
      });
    },-Math.PI/2);
    bevel(x+.833,1.052,z+.27,.155,.097,.25,.045,slate);
    add(x+.833,1.104,z+.233,.016,.011,.044,dark);
  }
  function strip(r,t,H,title){
    r(0,0,960,H,'#0c2432');r(0,0,960,78,trim);t(title,35,54,44,paper,754);t('●',876,51,34,mint);
  }
  function clock(x,y,z){
    add(x,y,z,.683,.109,.683,dark,rod,0,Math.PI/2);
    print(x,y,z+.058,.643,.643,(r,t,o,H,c)=>{
      o(480,480,473,paper);
      for(let i=0;i<60;i++){c.save();c.translate(480,480);c.rotate(i*Math.PI/30);r(-6,-440,12,i%5?22:65,dark);c.restore();}
      for(const [a,len,col] of [[editor?-.92:-.78,225,dark],[editor?1.57:2.72,342,red]]){
        c.save();c.translate(480,480);c.rotate(a);r(-14,-len,28,len+58,col);c.restore();
      }
      o(480,480,26,dark);
    });
  }
  // Recessed wall bays, ceiling structure and floor seams.
  for(const s of [-1,1]){
    add(s*5.466,.658,0,.13,1.302,14,trim);
    add(s*5.427,1.344,0,.165,.072,14,accent);
    for(let i=-3;i<=3;i++){
      add(s*5.456,2.787,i*2,.179,2.836,.118,dark);
      if(radio)for(let k=0;k<6;k++)add(s*5.405,2.406+k*.096,i*2+.81,.074,.046,1.17,slate);
    }
    for(const z of [-5.26,-1.21,3.31]){
      add(s*3.8,3.902,z,.042,.712,.042,dark,rod);
      add(s*3.8,3.534,z,.537,.193,.537,trim,rod);
      add(s*3.8,3.42,z,.471,.062,.471,paper,rod);
    }
  }
  for(let i=-9;i<=9;i++)add(i*.56,.003,0,.011,.005,14,dark);
  for(let i=-3;i<=3;i++)add(0,4.171,i*2,11.1,.128,.13,slate);
  table(0,-4.8,3.1);
  if(editor){
    clock(0,2.777,-6.803);
    for(const s of [-1,1]){
      bevel(3.55*s,1.214,-6.717,3.39,.119,.398,.022,'white',oak);
      for(let i=0;i<5;i++)add(s*3.55,3.388-i*.094,-6.67,3.25,.052,.147,slate,cube,0,.32);
    }
    table(-3.55,1.42);
    bevel(-3.55,1.59,1.196,1.811,1.222,.09,.033,'white',oak);
    add(-3.55,1.599,1.249,1.709,1.105,.025,'#aa7956');
    print(-3.791,1.603,1.268,.927,1.008,(r,t,o,H)=>{
      r(0,0,960,H,'#173344');o(739,271,141,gold);o(788,224,122,'#173344');
      t('L-08',62,148,85,gold);t(tr('星灣圖書館','Star Bay Library'),61,431,93,paper,821);
      t(tr('12 月限定  /  每週五','DECEMBER  /  FRIDAYS'),66,574,60,mint);
      t('22:00',54,842,233,paper);t(tr('延長開放至晚上十點','OPEN UNTIL 10 PM'),66,963,58,gold);
    });
    for(let i=0;i<2;i++){
      print(-3.024,1.84-i*.488,1.269,.419,.375,(r,t,o,H)=>{
        r(0,0,960,H,i?paper:gold);t(i?'FRI':'L-08',76,251,175,dark);
        for(let j=0;j<5;j++)r(76,346+j*81,775-j%3*88,21,trim);
      });
      add(-3.024,1.99-i*.488,1.29,.056,.056,.056,red,ball);
    }
    stack(-4.23,1.664);
    table(3.5,1.48);lamp(2.62,1.316);stack(4.245,1.46);
    clipboard(3.49,1.425,tr('夜讀調查','Night Reading Survey'),tr('N-12   第 7 頁／共 12 頁','N-12   Page 7 of 12'),
      [tr('週五夜間讀者  100 人','100 Friday night readers'),tr('希望延長開放  82 人','82 want longer hours'),tr('未調查成績','No exam data'),tr('全文 12 頁，無附錄','12 pages, no appendix')]);
    for(let i=0;i<12;i++)add(3.419+i*.002,1.013+i*.005,1.825,.655,.004,.391,i%3?paper:'#ded5c0');
    add(3.899,1.032,1.81,.024,.389,.024,red,rod,0,Math.PI/2);
    table(3.53,-2.12);
    terminal(3.53,-2.12,1.68,(r,t,o,H)=>{
      strip(r,t,H,tr('寫稿紀錄   /   版本 01','Draft history   /   v.01'));
      t('21:14   EDITOR',51,144,34,gold);
      t(tr('請補一句專家意見。','Add an expert opinion.'),48,207,43,paper);
      r(48,249,864,214,'#204555',24);t('21:15   AI',79,309,35,mint);
      t(tr('「夜讀讓成績進步三成。」','“Night study raises grades by 30%.”'),78,376,42,paper,784);
      t('N-12    /    p. 47',80,427,36,accent);
    });
    terminal(0,-4.8,2.01,(r,t,o,H)=>{
      r(0,0,960,H,'#f2e6cc');t(tr('星 灣 晚 報','STAR BAY EVENING'),42,87,75,dark,665);t('PROOF',741,76,53,red);
      r(38,113,885,6,dark);t(tr('圖書館延長夜間開放','Longer library hours'),39,188,58,dark);
      for(let j=0;j<3;j++)for(let i=0;i<9;i++)r(42+j*297,224+i*18,266-i%4*13,6,'#716456');
      t('p. 47 ?',630,346,69,red);r(628,361,193,5,red);
    });
    // News archive shelving and bound editions.
    solids.push({x:-3.55,z:-2.23,w:2.08,d:.85});
    add(-3.55,1.33,-2.59,2.06,2.62,.1,dark);
    for(const s of [-1,1])bevel(-3.55+s,1.324,-2.23,.09,2.645,.84,.016,'white',oak);
    for(let j=0;j<5;j++){
      const y=.172+j*.606;
      bevel(-3.55,y,-2.23,2.08,.071,.84,.02,'white',oak);
      if(j===4)break;
      for(let k=0;k<14;k++){
        const x=-4.416+k*.133,h=.39+((k+j*3)%5)*.031;
        add(x,y+.036+h/2,-2.126,.124,h,.491,[trim,slate,'#b38249','#506058'][(k+j)%4]);
        for(const dy of [.11,h-.031])add(x,y+dy,-1.878,.124,.015,.012,gold);
        add(x,y+h-.115,-1.878,.084,.091,.009,paper);
      }
    }
  } else {
    const span=radio?4.15:7.1;
    bevel(0,1.681,-6.74,span+.35,.119,.389,.022,'white',oak);
    for(const s of [-1,1]){
      const a=s*(radio?3.89:4.58);
      add(a,2.12,-6.86,radio?2.28:1.49,3.9,.122,dark);
      for(let j=0;j<13;j++)add(a, .441+j*.239,-6.756,radio?2.1:1.37,.119,.116,trim);
      add(a,3.721,-6.713,radio?2.1:1.37,.055,.04,accent);
    }
    if(radio){
      table(-3.55,1.3,2.18);
      clipboard(-3.389,1.193,tr('碼頭簽退單','Dock sign-out'),'PIER    /    02',
        [tr('值班員簽退','Dock operator off duty'),'22:10',tr('廣播次數   01','Broadcasts   01'),tr('簽退後無通聯','No calls after sign-out')]);
      // Portable radio, charging cradle, antenna and speaker grille.
      bevel(-4.311,1.075,1.29,.428,.141,.362,.032,slate);
      bevel(-4.311,1.394,1.29,.322,.587,.213,.048,dark);
      add(-4.411,1.93,1.29,.026,.552,.026,dark,rod);
      add(-4.235,1.725,1.29,.086,.095,.086,red,rod);
      for(let i=0;i<6;i++)add(-4.311,1.203+i*.031,1.4,.219,.014,.019,slate);
      print(-4.311,1.521,1.403,.251,.133,(r,t,o,H)=>{
        r(0,0,960,H,mint);t('OFF',103,373,341,dark);
      });
      // Dispatch rack with a separate log display, receivers and patch points.
      const x=3.55;
      shadow(x,.017,1.55,2.99,1.85);
      bevel(x,1.081,1.55,1.92,2.15,.904,.064,dark);
      for(const s of [-1,1]){
        add(x+s*.87,1.092,2.013,.072,1.982,.045,slate);
        for(let j=0;j<16;j++)add(x+s*.87,.17+.12*j,2.04,.023,.023,.023,paper,ball);
      }
      print(x,1.73,2.012,1.59,.634,(r,t,o,H)=>{
        strip(r,t,H,tr('調度紀錄','Dispatch log'));
        t(tr('調度員沒有使用 C 頻道','Dispatcher did not use C'),38,165,54,accent);
        t(tr('未發布登船口變更','No gate change by dispatcher'),38,253,47,paper);
        t(tr('每組人員只用一個頻道','One channel per team'),38,331,42,mint);
      });
      for(let j=0;j<3;j++){
        const y=.357+j*.376;
        bevel(x,y,2.033,1.623,.333,.066,.013,slate);
        print(x-.403,y,2.072,.72,.237,(r,t,o,H)=>{
          r(0,0,960,H,dark);t('CH  '+radioLog[j].channel,53,139,116,mint);
          t(radioLog[j].time,538,139,110,paper);
          for(let k=0;k<22;k++)r(53+k*39,211,28,44,k>17?red:k>12?gold:mint);
        });
        for(let k=0;k<3;k++){
          const a=x+.166+.239*k;
          add(a,y,2.127,.167,.119,.167,dark,rod,0,Math.PI/2);
          add(a,y+.041,2.19,.011,.06,.01,accent);
        }
      }
      table(3.52,-2.05);
      terminal(3.52,-2.05,1.706,(r,t,o,H)=>{
        strip(r,t,H,tr('字幕備份','Caption backup'));
        t('A    /    22:04',42,156,45,accent);t('B2    →    B4',41,251,85,paper);
        r(42,291,855,3,slate);
        t(tr('「末班延後」早於「全線停航」','Delay aired before full suspension'),42,386,47,mint);
        t('CC    /    ARCHIVE    03',45,451,31,paper);
      });
      terminal(0,-4.8,2.08,(r,t,o,H,c)=>{
        strip(r,t,H,tr('港務通聯   /   比對台','Port radio    /    Review'));
        radioLog.forEach(({channel,time},j)=>{
          const y=145+j*95,col=[mint,gold,'#ff8379'][j];
          t(channel,39,y+12,46,col);t(time,118,y+12,42,paper);
          for(let i=0;i<121;i++){
            const h=5+Math.abs(Math.sin(i*.13+j)*Math.cos(i*2.033))*62;
            r(321+i*5,y-h/2,3,h,col);
          }
        });
      });
      // Wall-mounted harbor traffic display, secondary receivers.
      solids.push({x:-3.55,z:-2.6,w:2.14,d:.767});
      bevel(-3.55,1.305,-2.6,2.14,2.61,.752,.063,trim);
      print(-3.55,1.674,-2.217,1.89,1.633,(r,t,o,H,c)=>{
        r(0,0,960,H,'#092628');t('PORT   /   03',33,65,40,mint);
        c.strokeStyle='#447560';c.lineWidth=3;
        for(let i=1;i<=5;i++){c.beginPath();c.arc(480,420,i*73,0,7);c.stroke();}
        for(let i=0;i<12;i++){c.save();c.translate(480,420);c.rotate(i*.524);r(-1,-365,2,365,'#427162');c.restore();}
        c.beginPath();c.moveTo(480,420);c.arc(480,420,365,-1.01,-.48);c.fillStyle='#53f9a647';c.fill();
        for(let j=0;j<9;j++)o(480+Math.sin(j*2)*j*32,420+Math.cos(j*2)*j*32,8,j%3?mint:gold);
      });
      for(let k=0;k<18;k++)add(-4.4+k*.099,.458,-2.209,.048,.39,.042,dark);
    }else{
      // Weekly ledger stand and a bank of brass-handled index drawers.
      shadow(-3.55,.014,1.42,2.96,1.84);
      bevel(-3.55,1.232,1.42,2.138,2.464,.905,.047,'white',oak);
      print(-3.55,1.836,1.877,1.964,1.063,(r,t,o,H)=>{
        strip(r,t,H,tr('渡輪週報   /   所有班次','Ferry log   /   All sailings'));
        t(tr('週別','Week'),48,159,47,accent);t(tr('停航','Cancelled'),392,159,45,accent);t(tr('總班次','Total'),730,159,45,accent);
        [ferryLedger[0],ferryLedger[2]].forEach((row,i)=>{
          const y=261+114*i;
          r(29,y-71,899,97,i?trim:slate,9);
          t(i?tr('本週','This week'):tr('上週','Last week'),55,y,53,paper);
          t(String(row.cancellations),478,y,60,paper);t(String(row.total),737,y,60,paper);
        });
        t('HARBOUR    /    WEEKLY ARCHIVE',50,H-34,33,mint);
      });
      for(let i=0;i<4;i++)for(let j=0;j<3;j++){
        const a=-4.301+i*.501,y=.281+j*.36;
        bevel(a,y,1.911,.477,.337,.103,.017,trim);
        add(a,y+.061,1.977,.278,.101,.02,gold);
        add(a,y+.061,1.992,.245,.073,.011,paper);
        for(const s of [-1,1])add(a+s*.108,y-.069,2.021,.03,.032,.121,gold);
        add(a,y-.069,2.079,.248,.035,.035,gold);
      }
      table(3.46,1.37,2.25);
      lamp(2.571,1.199);stack(4.192,1.316);
      clipboard(3.482,1.285,tr('雨天複查','Rain review'),'RAIN   /   03',
        [tr('本週  ·  複查班次','This week • review only'),tr('複查總數  12 班','12 sailings reviewed'),tr('停航  3 班','3 cancelled'),tr('非全航線班表','Partial list')]);
      terminal(0,-4.8,2.023,(r,t,o,H)=>{
        strip(r,t,H,tr('轉傳圖   /   待查證','Forwarded chart   /   Unverified'));
        [2,25].forEach((v,i)=>{
          const y=123+i*127;
          t(i?tr('雨天複查','Rain only'):tr('上週全部','Last week'),38,y+52,42,paper,207);
          r(278,y,20*v,64,i?gold:mint,4);t(v+'%',300+20*v,y+51,51,paper);
        });
        t(tr('兩組資料的範圍相同嗎？','Do the two samples match?'),38,383,38,mint);
      });
      // Display model of the passenger ferry and a route diagram.
      table(-3.47,-2.363,2.19);solids.push({x:-3.47,z:-2.363,w:2.19,d:1.12});
      const x=-3.47,z=-2.33;
      bevel(x,1.053,z,2,.103,.728,.043,dark);
      for(const s of [-1,1])add(x+s*.51,1.162,z,.078,.151,.36,gold);
      bevel(x,1.312,z,1.867,.268,.563,.13,red);
      bevel(x,1.44,z,1.924,.223,.601,.102,paper);
      bevel(x-.092,1.64,z,1.489,.249,.503,.059,paper);
      bevel(x-.092,1.773,z,1.573,.056,.543,.02,trim);
      bevel(x+.31,1.866,z,.551,.161,.432,.04,paper);
      for(const s of [-1,1]){
        for(let i=0;i<13;i++)add(x-.842+i*.139,1.593,z+s*.301,.012,.148,.012,paper);
        for(const y of [1.605,1.667])add(x-.012,y,z+s*.301,1.69,.012,.012,paper);
        for(let i=0;i<10;i++)add(x-.729+i*.14,1.657,z+s*.253,.092,.103,.017,dark);
        for(let i=0;i<3;i++)add(x+.162+i*.144,1.884,z+s*.219,.109,.076,.02,trim);
        for(let i=0;i<11;i++)add(x-.753+i*.148,1.438,z+s*.296,.054,.022,.054,trim,rod,0,Math.PI/2);
      }
      for(const a of [-.547,-.29]){
        add(x+a,1.939,z,.181,.302,.181,red,rod);
        add(x+a,2.067,z,.187,.064,.187,dark,rod);
      }
      add(x+.331,2.113,z,.019,.377,.019,gold,rod);
      add(x+.426,2.247,z,.168,.101,.014,red);
      table(3.47,-2.363,2.19);solids.push({x:3.47,z:-2.363,w:2.19,d:1.12});
      bevel(3.47,1.565,-2.704,1.997,1.125,.081,.037,'white',oak);
      print(3.47,1.565,-2.659,1.91,1.031,(r,t,o,H,c)=>{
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
      stack(2.81,-2.21);stack(4.117,-2.2);
      add(3.478,1.036,-2.132,.633,.066,.367,trim);
      add(3.478,1.073,-2.132,.587,.011,.33,paper);
      for(let j=0;j<6;j++)add(3.455,1.081,-2.245+j*.042,.394,.005,.006,slate);
    }
  }
  finish();
}
