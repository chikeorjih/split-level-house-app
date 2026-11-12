// 07-furniture.js: furniture, fixtures, appliances and decor (each T() call is a movable piece)
"use strict";
// ================= FURNITURE, FIXTURES, APPLIANCES =================
const KITCHEN_LIGHTS={cans:[[25,20],[25,25],[32,25],[25,30],[28.5,30],[32,30]],drum:null},SPOT_LAMPS=[];const DOORS=phStamp([]);const CAPS=phStamp([]);const cap=(tag,x0,x1,z0,z1,y0,y1)=>CAPS.push({tag,x0,x1,z0,z1,y0,y1});
function roundedGeo(w,h,d,r){r=Math.max(.01,Math.min(r,w/2-.02,h/2-.02,d/2-.02));
  const iw=w-2*r,ih=h-2*r,cr=Math.min(r*.6,iw/2-.001,ih/2-.001),s=new THREE.Shape();
  const x=-iw/2,y=-ih/2;s.moveTo(x+cr,y);s.lineTo(x+iw-cr,y);s.quadraticCurveTo(x+iw,y,x+iw,y+cr);s.lineTo(x+iw,y+ih-cr);
  s.quadraticCurveTo(x+iw,y+ih,x+iw-cr,y+ih);s.lineTo(x+cr,y+ih);s.quadraticCurveTo(x,y+ih,x,y+ih-cr);s.lineTo(x,y+cr);s.quadraticCurveTo(x,y,x+cr,y);
  const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.01,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:3,curveSegments:4});
  g.translate(0,0,-(d-2*r)/2);return g;}
// a smooth rounded box (w x h x d, edge radius r, seg steps round each edge), centred: a box grid whose outer seg rows on each side
// are pushed onto the edge radius, every normal the exact direction from the inner box, so the rounds shade smoothly (no facets)
function softBoxGeo(w,h,d,r,seg){seg=seg||6;r=Math.max(.005,Math.min(r,w/2-.001,h/2-.001,d/2-.001));const N=2*seg+1,g=new THREE.BoxGeometry(2,2,2,N,N,N),p=g.attributes.position,nr=g.attributes.normal,
    H=[w/2,h/2,d/2],ax=(v,a)=>{const k=Math.round((v+1)*N/2);return k<=seg?-H[a]+r*k/seg:k>=N-seg?H[a]-r*(N-k)/seg:-(H[a]-r)+(2*(H[a]-r))*(k-seg)/(N-2*seg);},o=new THREE.Vector3();
  for(let i=0;i<p.count;i++){const q=[ax(p.getX(i),0),ax(p.getY(i),1),ax(p.getZ(i),2)],c=q.map((v,a)=>Math.max(-(H[a]-r),Math.min(H[a]-r,v)));
    o.set(q[0]-c[0],q[1]-c[1],q[2]-c[2]);if(o.lengthSq()<1e-12)o.set(nr.getX(i),nr.getY(i),nr.getZ(i));o.normalize();p.setXYZ(i,c[0]+o.x*r,c[1]+o.y*r,c[2]+o.z*r);nr.setXYZ(i,o.x,o.y,o.z);}
  return g;}
const FURN=[],LAMPS=phStamp([]),INSTS=[],INST_N={};
function P(tag,ox,oy,oz,ry){const base=new THREE.Matrix4().makeRotationY(ry||0).setPosition(ox,oy,oz);let self;
  const addGeo=(tg,mat,geo,m)=>{const g2=(geo.index?geo.toNonIndexed():geo.clone()).applyMatrix4(m);if(self&&self._grp){g2.computeBoundingBox();self._grp.union(g2.boundingBox);}
    const prev=OWNER,pi=INST_TARGET;if(self&&self._owner)OWNER=self._owner;if(self&&self._inst)INST_TARGET=self._inst;ADDGEO(tg,mat,g2,null);OWNER=prev;INST_TARGET=pi;};
  const at=(x,y,z,rx,rY,rz,s)=>{const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx||0,rY||0,rz||0));if(s)m.scale(new THREE.Vector3(s[0],s[1],s[2]));m.setPosition(x,y,z);return base.clone().multiply(m);};
  return self={
    wp(x,y,z){return new THREE.Vector3(x,y,z).applyMatrix4(base);},
    b(mat,x,y,z,w,h,d,rY){addGeo(tag,mat,new THREE.BoxGeometry(w,h,d),at(x,y+h/2,z,0,rY||0));},
    r(mat,x,y,z,w,h,d,rad,rY){addGeo(tag,mat,roundedGeo(w,h,d,rad),at(x,y+h/2,z,0,rY||0));},
    c(mat,x,y,z,rt,rb,h,seg,rx,rz){addGeo(tag,mat,new THREE.CylinderGeometry(rt,rb,h,seg||16),at(x,y+h/2,z,rx||0,0,rz||0));},
    s(mat,x,y,z,rad,sx,sy,sz){addGeo(tag,mat,new THREE.SphereGeometry(rad,14,10),at(x,y,z,0,0,0,[sx||1,sy||1,sz||1]));},
    g(mat,geo,x,y,z,rx,rY,rz,s){addGeo(tag,mat,geo,at(x,y,z,rx,rY,rz,s));},
    col(x,z,w,d,y0,y1){const pts=[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]].map(p=>new THREE.Vector3(p[0],0,p[1]).applyMatrix4(base));
      const r=[Math.min(...pts.map(p=>p.x)),Math.max(...pts.map(p=>p.x)),Math.min(...pts.map(p=>p.z)),Math.max(...pts.map(p=>p.z))];const c=addCol(r[0],r[1],r[2],r[3],oy+(y0||0),oy+(y1||3));if(self&&self._inst)self._inst.cols.push({c,r});}
  };}
const lathe=(pts,seg)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg||24);

// ----- seating -----
function sofa(p,len,dep,o){o=o||{};const m=o.mat||'fabricCream',armW=o.arms===false?0:.55,seatH=1.45;
  p.r(m,0,.25,0,len,.95,dep,.12);
  const n=o.n||Math.max(1,Math.round((len-2*armW)/2.7)),cw=(len-2*armW)/n;
  for(let i=0;i<n;i++)p.r(m,-len/2+armW+cw*(i+.5),1.12,.3,cw-.04,.42,dep-.9,.16);
  if(o.back!==false){p.r(m,0,.9,-dep/2+.38,len,1.85,.75,.16);
    for(let i=0;i<n;i++)p.r(m,-len/2+armW+cw*(i+.5),1.5,-dep/2+.95,cw-.08,1.2,.6,.22);}
  if(armW){for(const s of [-1,1])p.r(m,s*(len/2-armW/2),.25,0,armW,1.95,dep,.14);}
  for(const [x,z] of [[-len/2+.3,-dep/2+.3],[len/2-.3,-dep/2+.3],[-len/2+.3,dep/2-.3],[len/2-.3,dep/2-.3]])p.c('walnutDark',x,0,z,.07,.05,.25,8);
  (o.pillows||[]).forEach((pm,i,a)=>{const x=-len/2+armW+.9+i*((len-2*armW-1.8)/Math.max(1,a.length-1));p.r(pm,x,1.55,-dep/2+1.25,1.45,1.35,.42,.2,(i%2?.12:-.12));});
  p.col(0,0,len,dep,0,seatH);}
function ottoman(p,w,d,m){p.r(m||'fabricCream',0,.25,0,w,1.2,d,.15);p.col(0,0,w,d,0,1.4);}
function clubChair(p){const m='leather';p.r(m,0,.3,.1,2.5,.9,2.6,.2);p.r(m,0,1.1,.35,1.7,.45,1.9,.18);
  p.r(m,0,.3,-1.0,2.5,2.65,.5,.2);for(const s of [-1,1])p.r(m,s*1.05,.3,.1,.45,1.95,2.6,.18);
  for(const [x,z] of [[-1,-1],[1,-1],[-1,1.1],[1,1.1]])p.c('walnutDark',x,0,z,.06,.05,.3,8);p.col(0,0,2.6,2.7,0,3);}
function loungeChair(p,m){p.r(m,0,.35,.05,2.4,.85,2.5,.18);p.r(m,0,1.15,.25,1.8,.4,1.9,.16);p.r(m,0,.35,-1.0,2.4,2.4,.45,.18);
  for(const s of [-1,1])p.r(m,s*1.0,.35,.05,.4,1.6,2.5,.15);for(const [x,z] of [[-1,-1],[1,-1],[-1,1.1],[1,1.1]])p.c('oakFurn',x,0,z,.07,.05,.35,8);p.col(0,0,2.4,2.5,0,2.8);}
// Eames-style lounge chair (32.75" x 32.5" x 33.5") and ottoman: walnut plywood shells, black leather cushions in pleated segments, black
// aluminium arms and five-star swivel base; the seat tips up at the front and the back and headrest recline 30 deg
function eamesBase(p,z,r){p.c('blackMetal',0,.1,z,.08,.1,.62,16);for(let i=0;i<5;i++){const a=i*Math.PI*2/5,s=Math.sin(a),c=Math.cos(a);
    p.g('blackMetal',roundedGeo(.13,.07,r,.03),s*r/2,.14,z+c*r/2,0,a);p.g('steel',roundedGeo(.06,.02,r-.1,.008),s*r/2,.18,z+c*r/2,0,a);p.c('black',s*(r-.05),0,z+c*(r-.05),.045,.05,.11,10);}}
function eamesLounge(p){const W='walnutGrainV',L='leatherBlack',ts=.1,t=.52,hz=-.75,hy=1.05,D=[-Math.sin(t),Math.cos(t)],N=[Math.cos(t),Math.sin(t)];
  eamesBase(p,-.1,1.1);
  const sd=[Math.cos(ts),Math.sin(ts)];p.g(W,roundedGeo(2.3,.07,1.85,.03),0,.86,.12,-ts);for(const k of [-1,0,1])p.g(L,roundedGeo(2.12,.3,.66,.13),0,1.08+k*.62*sd[1],.12+k*.62*sd[0],-ts);
  const on=(s,o)=>[hz+s*D[0]+o*N[0],hy+s*D[1]+o*N[1]];
  {const [z,y]=on(.62,-.03);p.g(W,roundedGeo(2.3,1.2,.07,.03),0,y,z,-t);} {const [z,y]=on(1.6,-.03);p.g(W,roundedGeo(2.05,.72,.07,.03),0,y,z,-t);}
  for(const [s,h,w] of [[.34,.56,2.14],[.92,.56,2.14],[1.6,.66,1.95]]){const [z,y]=on(s,.15);p.g(L,roundedGeo(w,h,.28,.12),0,y,z,-t);}
  {const [z,y]=on(1.24,-.09);p.g('blackMetal',roundedGeo(.5,.5,.05,.02),0,y,z,-t);}   // the aluminium spine joining back and headrest
  for(const s of [-1,1]){p.g('blackMetal',roundedGeo(.04,.42,.22,.02),s*1.15,1.2,-.55);p.g('blackMetal',roundedGeo(.04,.08,.9,.02),s*1.15,1.37,-.2);p.g(L,roundedGeo(.3,.16,1.0,.07),s*1.13,1.49,-.12);}
  p.col(0,-.37,2.7,2.8,0,2.8);}
function eamesOttoman(p){eamesBase(p,0,.85);p.g('walnutGrainV',roundedGeo(2.1,.07,1.7,.03),0,.82,0);for(const k of [-1,1])p.g('leatherBlack',roundedGeo(2.0,.3,.82,.12),0,1.02,k*.42);p.col(0,0,2.15,1.75,0,1.25);}
// floor-to-ceiling walnut bookcase of four bays and seven shelves, filled with books (deterministic, a few stacks and vases); its back on
// local z 0, facing local -z. w x h x d in feet
function bookWall(p,w,h,d){const G='walnutMid',V='walnutMidV',wb=(m,x,y,z,bw,bh,bd)=>p.g(m,boxFt(bw,bh,bd),x,y+bh/2,z),st=.07,bays=4,bw=(w-st*(bays+1))/bays;
  let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
  wb(G,0,0,-.03,w,h,.06);wb('black',0,0,-d+.12,w,.33,.04);wb(G,0,.33,-d/2,w,.09,d-.06);wb(G,0,h-.5,-d/2-.02,w,.5,d-.02);
  for(let i=0;i<=bays;i++)wb(V,-w/2+st/2+i*(st+bw),0,-d/2,st,h,d);
  const y0=.42,pitch=(h-.5-y0)/7,books=[0,1,2,3,4,5,6,7,8,9,0,1,2,5,4,9,3];
  for(let i=0;i<bays;i++){const xa=-w/2+st+i*(st+bw);
    for(let k=0;k<7;k++){const yb=y0+k*pitch,cl=pitch-.09;if(k<6)wb(G,xa+bw/2,yb+cl,-d/2-.01,bw,.09,d-.08);
      let x=xa+.04;const xe=xa+bw-.04,dec=rn()<.55?(rn()<.5?'L':'R'):'',decW=.55;if(dec==='L')x+=decW;
      const end=dec==='R'?xe-decW:xe;
      while(x<end-.07){const r=rn();
        if(r<.06&&end-x>.95){const n=2+Math.floor(rn()*3);let y=yb;for(let j=0;j<n;j++){const bh=.1+rn()*.06,bd=.55+rn()*.15,bl=.72+rn()*.2;p.b('bookS'+books[Math.floor(rn()*books.length)],x+.48,y,-d+.1+bd/2,bl,bh,bd);y+=bh;}
          if(rn()<.6)p.s('brass',x+.5,y+.12,-d+.45,.12);x+=1.0;continue;}
        const bt=.06+rn()*.11,bh=Math.min(cl-.05,cl*(.6+rn()*.34)),bd=.48+rn()*.24;p.b('bookS'+books[Math.floor(rn()*books.length)],x+bt/2,yb,-d+.09+rn()*.03+bd/2,bt,bh,bd);x+=bt+(rn()<.15?.01:0);}
      if(dec){const cx=dec==='L'?xa+.04+decW/2:xe-decW/2,kk=Math.floor(rn()*3),m=['ceramicWhite','ceramicBlack','oakLight'][kk];
        if(kk===2){p.b('bookS4',cx,yb,-d+.45,.5,.06,.6);p.c('ceramicWhite',cx,yb+.06,-d+.45,.12,.1,.26,14);for(let j=0;j<5;j++)p.s('plantGreen',cx+.1*Math.cos(j*1.3),yb+.42+.05*(j%2),-d+.45+.1*Math.sin(j*1.3),.09);}
        else p.g(m,lathe([[0,0],[.12,0],[.18,.12],[.17,.32],[.08,.5],[.07,.62],[0,.62]].map(([a,b])=>[a,b*Math.min(1,cl/.7)])),cx,yb,-d+.45);}}}
  p.col(0,-d/2,w,d,0,h);}
// open shelving, after the owner's photo: honey birch plywood shelves (3/4", 10" deep) on slotted steel standards and brackets up the wall,
// a crate end (a low front and an end panel) on most rows, staggered, the books lined up against it; under them two long open plywood
// cabinets hung just off the floor, full of tall books, with a globe lamp and a few things on top. Back on local z 0, facing local -z.
function openShelves(p,w,h){const G='birchPly',V='birchPlyV',M='steel',d=.85,wb=(m,x,y,z,bw,bh,bd)=>p.g(m,boxFt(bw,bh,bd),x,y+bh/2,z),ns=4,sx=i=>-w/2+.75+i*(w-1.5)/(ns-1),books=[0,1,2,3,4,5,6,7,8,9,0,2,5,9];
  let sd=13;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,bk=()=>'bookS'+books[Math.floor(rn()*books.length)];
  // a row of books on a shelf top yb, from x0 to x1, at most hm tall, back near zb (a lamp or plant now and then)
  const row=(x0,x1,yb,hm,zb,dm)=>{let x=x0;while(x<x1-.08){const r=rn();
      if(r<.04&&x1-x>.6){if(rn()<.5){p.c('ceramicWhite',x+.22,yb,zb-.3,.13,.1,.24,14);for(let j=0;j<5;j++)p.s('plantGreen',x+.22+.09*Math.cos(j*1.3),yb+.36+.04*(j%2),zb-.3+.09*Math.sin(j*1.3),.08);}
        else{let y=yb;for(let j=0;j<3;j++){const bh=.08+rn()*.05;p.b(bk(),x+.25,y,zb-.33,.62,bh,.5);y+=bh;}}x+=.55;continue;}
      const bt=.05+rn()*.1,bh=Math.min(hm,hm*(.62+rn()*.38)),bd=Math.min(dm,.45+rn()*.25);p.b(bk(),x+bt/2,yb,zb-.02-bd/2,bt,bh,bd);x+=bt+(rn()<.1?.02:0);}};
  // standards (slotted steel, a dark slot down each) from the cabinets to near the top
  const s0=2.3,s1=h-.25;for(let i=0;i<ns;i++){wb(M,sx(i),s0,-.025,.09,s1-s0,.05);p.b('black',sx(i),s0+.1,-.051,.025,s1-s0-.2,.002);}
  // the shelves: rows on a ~1.1 ft pitch, a bracket under each at every standard, a crate end at one end (staggered)
  const y0=3.25,n=Math.max(3,Math.floor((s1-.55-y0)/1.1)+1),pitch=(s1-.55-y0)/(n-1);
  for(let k=0;k<n;k++){const y=y0+k*pitch,cl=Math.min(pitch,1.15)-.12;wb(G,0,y,-.03-d/2,w-.1,.0625,d);
    for(let i=0;i<ns;i++){wb(M,sx(i),y-.3,-.03-(d-.1)/2,.025,.3,d-.12);wb(M,sx(i),y-.05,-.03-(d-.1)/2,.03,.05,d-.12);}
    const left=k%2===0,cw=1.1+rn()*.5,ce=left?-w/2+.05:w/2-.05,cs=left?1:-1,ch=.55+rn()*.15;
    wb(G,ce+cs*.03,y+.0625,-.03-d/2,.06,ch,d);wb(G,ce+cs*cw/2,y+.0625,-.03-d+.03,cw,ch*.75,.06);
    const a=left?ce+.08:-w/2+.12,b=left?w/2-.12:ce-.08;row(a,b,y+.0625,cl,-.05,d-.15);}
  // the cabinets: open plywood boxes (sides, top, bottom, back, a divider) hung 2" off the floor, books inside, things on top
  const cy=.17,ch=2.0,cd=1.2;for(const [x0,x1] of [[-w/2+.05,-.05],[.05,w/2-.05]]){const cx=(x0+x1)/2,cw=x1-x0;
    wb(G,cx,cy,-.03-cd/2,cw,.07,cd);wb(G,cx,cy+ch-.07,-.03-cd/2,cw,.07,cd);for(const x of [x0+.035,x1-.035,cx])wb(G,x,cy+.07,-.03-cd/2,.07,ch-.14,cd);wb(V,cx,cy+.07,-.06,cw-.1,ch-.14,.04);
    row(x0+.1,cx-.06,cy+.07,ch-.2,-.08,cd-.15);row(cx+.06,x1-.1,cy+.07,ch-.2,-.08,cd-.15);}
  {const yt=cy+ch;p.c('black',-2.2,yt,-.6,.6,.6,.02,28);p.c('bookS3',-2.2,yt+.02,-.6,.25,.25,.008,20);   // a record on a black tray
    let y=yt;for(const m of ['bookS1','bookS6'])p.b(m,1.4,y,-.55,.9,.1,.65),y+=.1;p.s('ceramicWhite',1.4,y+.42,-.55,.42);   // the globe lamp on books
    p.r('steel',3.2,yt,-.55,1.4,.6,.9,.04);p.b('black',3.2,yt+.3,-1.01,1.38,.02,.01);}   // a silver case
  p.col(0,-.03-cd/2,w,cd,0,h);}
// a wet bar (as the owner's photo), its wood G (walnutMid, or birchPly with the open shelving): base with drawers and a 24" wine fridge, veined quartz top, green stacked tile, three floating
// walnut shelves with LED strips and glassware, and a tall walnut cabinet with brass pulls. Built from local x 0 (left) to w, back at z 0
function wetBar(p,w,h,G){const V=G+'V',wb=(m,x,y,z,bw,bh,bd)=>p.g(m,boxFt(bw,bh,bd),x,y+bh/2,z),cw=w-2.1,ct=2.92,Gl='glassware',L=lathe,hc=(m,x,y,z,r,len,seg,rx,rz)=>p.c(m,x,y-len/2,z,r,r,len,seg,rx,rz);
  const pull=(x,y,len,vert)=>{if(vert){p.c('brass',x,y,-1.29,.03,.03,len,10);for(const s of [.1,len-.1])hc('brass',x,y+s,-1.25,.018,.09,8,Math.PI/2);}
    else{hc('brass',x,y,-1.29,.03,len,10,0,Math.PI/2);for(const s of [-1,1])hc('brass',x+s*(len/2-.1),y,-1.25,.018,.09,8,Math.PI/2);}};
  // base run: toe kick, carcass, three drawers, the wine fridge, the quartz top
  wb('black',cw/2,0,-.6,cw,.33,.9);wb('black',1.21,.33,-.6,2.42,ct-.33,1.1);wb(V,.035,.33,-.6,.07,ct-.33,1.2);
  for(const [a,b] of [[.36,1.25],[1.29,2.15],[2.19,ct-.03]]){wb(V,1.24,a,-1.17,2.3,b-a,.06);pull(1.24,b-.2,.8,false);}
  {const fx=2.42,fw=cw-fx-.02,fc=fx+fw/2;wb('black',fc,.36,-.08,fw,ct-.39,.08);for(const x of [fx+.04,fx+fw-.04])wb('black',x,.36,-.6,.08,ct-.39,1.12);wb('black',fc,.36,-.6,fw,.14,1.12);wb('black',fc,ct-.2,-.6,fw,.17,1.12);
    p.b('wineGlass',fc,.5,-1.185,fw-.3,ct-.75,.02);for(const [x,bw] of [[fx+.08,.16],[fx+fw-.08,.16]])p.b('steel',x,.36,-1.19,bw,ct-.42,.04);
    p.b('steel',fc,.36,-1.19,fw,.14,.04);p.b('steel',fc,ct-.2,-1.19,fw,.17,.04);p.b('ledStrip',fc,ct-.33,-.9,fw-.3,.02,.4);
    for(let r=0;r<5;r++){const y=.55+r*.42;p.b('oakLight',fc,y,-.6,fw-.25,.03,.9);
      for(let i=0;i<5;i++){const x=fx+.3+i*(fw-.6)/4,z=-.55;hc('blackGlass',x,y+.15,z,.12,.55,12,Math.PI/2);hc('blackGlass',x,y+.15,z-.37,.05,.2,10,Math.PI/2);
        hc(['brass','bookS0','black','bookS4'][(r+i)%4],x,y+.15,z-.51,.052,.08,10,Math.PI/2);}}
    p.c('steel',fx+fw-.2,.75,-1.31,.03,.03,1.6,10);for(const s of [.1,1.5])hc('steel',fx+fw-.2,.75+s,-1.26,.018,.09,8,Math.PI/2);}
  wb('quartzVein',cw/2,ct,-.65,cw,.1,1.3);
  // green tile backsplash to the middle shelf, brass outlets, three floating shelves with LED strips
  wb('barGreenTile',cw/2,ct+.1,-.02,cw,5.85-ct-.1,.04);for(const x of [.6,3.5]){p.b('brass',x,3.4,-.05,.23,.38,.02);for(const y of [3.47,3.62])p.b('black',x,y,-.06,.12,.08,.01);}
  for(const y of [4.55,5.85,7.15]){wb(G,cw/2,y,-.46,cw,.17,.92);p.b('ledStrip',cw/2,y-.012,-.78,cw-.3,.012,.04);}
  {const t=4.72,t2=6.02,t3=7.32;
    let y=t;for(const [m,bh] of [['bookS5',.12],['bookS7',.1],['bookS3',.11],['bookS4',.09]]){p.b(m,.65,y,-.45,.95,bh,.65);y+=bh;}
    p.c('ceramicWhite',.6,y,-.45,.14,.11,.28,14);for(let j=0;j<6;j++)p.s('plantGreen',.6+.13*Math.cos(j*1.1),y+.36+.05*(j%3),-.45+.11*Math.sin(j*1.1),.08);
    const tum=[[0,0],[.1,0],[.11,.33],[.1,.33],[.09,.025],[0,.025]];for(let i=0;i<6;i++)p.g(Gl,L(tum),1.65+(i%3)*.24,t,-.3-Math.floor(i/3)*.25);
    for(const [x,r,hh] of [[2.75,.24,.66],[3.4,.22,.56]]){p.c('ceramicWhite',x,t,-.42,r,r,hh,20);p.c('ceramicWhite',x,t+hh,-.42,r+.01,r+.01,.06,20);p.s('ceramicWhite',x,t+hh+.08,-.42,.04);}
    p.g('ceramicWhite',L([[0,0],[.08,0],[.13,.15],[.08,.32],[.03,.4],[0,.4]]),3.95,t,-.4);
    for(let i=0;i<4;i++){const x=.35+i*.45;p.c('ceramicWhite',x,t2,-.4,.26,.24,.03,20);p.c('ceramicWhite',x,t2+.03,-.4,.15,.12,.26,16);p.c('ceramicWhite',x,t2+.29,-.4,.26,.24,.03,20);p.c('ceramicWhite',x,t2+.32,-.4,.15,.12,.26,16);}
    const wine=[[0,0],[.1,0],[.1,.01],[.012,.02],[.01,.25],[.06,.3],[.1,.4],[.095,.52],[.09,.52],[.092,.4],[.055,.31],[0,.29]];for(let i=0;i<8;i++)p.g(Gl,L(wine),2.3+(i%4)*.48,t2,-.25-Math.floor(i/4)*.3);
    const coupe=[[0,0],[.1,0],[.1,.01],[.012,.02],[.01,.32],[.06,.34],[.15,.4],[.16,.46],[.15,.46],[.055,.36],[0,.35]];for(let i=0;i<10;i++)p.g(Gl,L(coupe),.3+(i%5)*.4,t3,-.25-Math.floor(i/5)*.35);
    for(let i=0;i<4;i++)p.c('ceramicWhite',2.6+i*.4,t3,-.4,.11,.1,.38,16);
    // on the counter: two wine bottles, an amber pitcher, a sugar canister
    const bottle=[[0,0],[.12,0],[.125,.02],[.125,.6],[.1,.7],[.045,.78],[.04,.95],[.046,.97],[.046,1],[0,1]];p.g('bottleGreen',L(bottle),.5,ct+.1,-.55);p.g('blackGlass',L(bottle),.78,ct+.1,-.42);
    p.g('bottleAmber',L([[0,0],[.12,0],[.14,.18],[.1,.35],[.08,.42],[0,.42]]),3.0,ct+.1,-.45);p.c('ceramicWhite',3.6,ct+.1,-.5,.25,.25,.55,20);p.c('ceramicWhite',3.6,ct+.65,-.5,.26,.26,.05,20);}
  // tall cabinet: a drawer, a tall door and an upper door in walnut on a black reveal, brass pulls
  {const x0=cw,cx=cw+1.05;wb('black',cx,0,-.5,2.1,.33,1.0);wb(V,cx,.33,-.57,2.1,h-.33,1.14);
    for(const [a,b] of [[.36,1.6],[1.64,5.6],[5.64,h]]){wb(V,cx,a,-1.17,2.06,b-a-.02,.06);}
    pull(cx,1.25,.8,false);pull(x0+.2,2.6,1.6,true);pull(x0+.2,6.0,.9,true);}
  p.col(w/2,-.6,w,1.2,0,h);}
function hostChair(p){p.r('linen',0,1.4,0,1.85,.45,1.9,.12);p.r('linen',0,1.4,-.85,1.85,2.6,.32,.14);p.r('linen',0,3.75,-.78,1.95,.35,.55,.16);
  for(const [x,z] of [[-.75,-.8],[.75,-.8],[-.75,.75],[.75,.75]])p.c('walnutDark',x,0,z,.06,.05,1.42,8);}
function bistroChair(p){const k='black';p.c(k,0,1.45,0,.72,.72,.08,20);
  for(const [x,z] of [[-.55,-.5],[.55,-.5],[-.55,.5],[.55,.5]])p.c(k,x,0,z,.04,.04,1.45,6);
  p.g(k,new THREE.TorusGeometry(.6,.035,6,24,Math.PI),0,2.15,-.55,0,0,0);
  for(const s of [-1,1])p.g(k,new THREE.CylinderGeometry(.025,.025,1.3,5),0,2.05,-.6,0,0,s*.75);
  for(const s of [-1,1])p.c(k,s*.55,1.45,-.55,.035,.035,.95,6);
  p.g(k,new THREE.TorusGeometry(.5,.02,5,20),0,.55,0,Math.PI/2,0,0);}
function barStool(p){const k='black';p.r('linen',0,2.42,0,1.25,.22,1.25,.08);
  for(const [x,z] of [[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]])p.b(k,x,0,z,.1,2.45,.1);
  p.b(k,0,.9,-.5,1.0,.08,.08);p.b(k,0,.9,.5,1.0,.08,.08);p.b(k,-.5,.9,0,.08,.08,1.0);p.b(k,.5,.9,0,.08,.08,1.0);
  for(const s of [-1,1])p.b(k,s*.5,2.6,-.55,.1,1.05,.1);p.r('linen',0,3.15,-.57,1.05,.42,.1,.04);p.b(k,0,3.6,-.57,1.1,.08,.12);}
// ----- tables & storage -----
function coffeeTable(p,w,d){p.r('oakFurn',0,1.25,0,w,.18,d,.08);p.b('oakLight',0,1.05,0,w-.3,.2,d-.3);
  for(const [x,z] of [[-w/2+.2,-d/2+.2],[w/2-.2,-d/2+.2],[-w/2+.2,d/2-.2],[w/2-.2,d/2-.2]])p.b('oakFurn',x,0,z,.16,1.25,.16);
  p.b('oakLight',0,.3,0,w-.4,.06,d-.4);p.col(0,0,w,d,0,1.45);}
// a box with UVs in feet (u along x on the top and long faces, along z on the ends, v up the sides), for wood whose grain keeps its real
// scale on every part; o shifts the UVs so neighbouring parts don't show the same boards
function boxFt(w,h,d,o){const g=new THREE.BoxGeometry(w,h,d),P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;o=o||0;
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),ax=Math.abs(N.getX(i))>.5,ay=Math.abs(N.getY(i))>.5;U.setXY(i,(ax?z:x)+o,(ay?z:y)+o*.37);}return g;}
// the curved cove where a leg sweeps into an apron's underside: radius r, depth along z, running from the leg toward +x (s 1) or -x (s -1)
function coveGeo(r,dep,s){const pts=[[0,0],[s*r,0]];for(let i=1;i<=10;i++){const a=Math.PI/2+i/10*Math.PI/2;pts.push([s*(r+r*Math.cos(a)),-r+r*Math.sin(a)]);}
  return new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(q=>new THREE.Vector2(q[0],q[1]))),{depth:dep,bevelEnabled:false}).translate(0,0,-dep/2);}
// extendable walnut dining table, after the owner's photo: a top in two halves (the leaf seam across the middle) over a dark backer, with
// an eased underside edge; aprons flush with the legs' outer faces, the long ones split at the seam; legs 2.5" square with rounded edges
// that sweep into the aprons through curved coves; black levelling glides. w along x, d along z (feet); 30" high.
function walnutTable(p,w,d){const G='walnutGrain',H=2.5,tt=1/12,lg=2.5/12,ins=1/12,ah=3.5/12,at=.9/12,cr=2.5/12,gl=.02,yA=H-tt,
    lx=w/2-ins-lg/2,lz=d/2-ins-lg/2,ox=w/2-ins,oz=d/2-ins;
  // the top: two halves with a hairline seam over a dark backer, on a slightly smaller board that eases its underside edge
  for(const s of [-1,1])p.g(G,boxFt(w/2-.004,tt*.75,d),s*(w/4+.002),H-tt*.375,0);   // (no UV offset: the boards run on across the seam)
  p.b('cabGap',0,H-tt*.75-.002,0,.03,tt*.75,d-.02);p.g(G,boxFt(w-.04,tt*.25,d-.04,.6),0,yA+tt*.125,0);
  // aprons: the long ones in two halves at the seam (a dark reveal between), the short ones whole
  for(const s of [-1,1]){for(const h of [-1,1])p.g(G,boxFt(lx-.003,ah,at,h*.9+s),h*(lx/2+.0015),yA-ah/2,s*(oz-at/2));p.b('cabGap',0,yA-ah+.005,s*(oz-at/2),.02,ah-.01,at*.6);
    p.g(G,boxFt(at,ah,2*lz,s*.7),s*(ox-at/2),yA-ah/2,0);}
  // legs (rounded edges, grain running up them) on glides, and the coves into both aprons at each
  for(const sx of [-1,1])for(const sz of [-1,1]){const x=sx*lx,z=sz*lz;
    p.g('walnutGrainV',roundedGeo(lg,lg,yA-gl,.025).rotateX(-Math.PI/2),x,gl+(yA-gl)/2,z);p.c('black',x,0,z,.035,.035,gl+.005,12);
    p.g(G,coveGeo(cr,at,-sx),sx*(lx-lg/2),yA-ah,sz*(oz-at/2));p.g(G,coveGeo(cr,at,-sz),sx*(ox-at/2),yA-ah,sz*(lz-lg/2),0,-Math.PI/2,0);}
  p.col(0,0,w,d,0,H);}
// "transformer" extendable oak dining table, after the owner's photo: 45" round with the leaf out (leaf 0), 65" x 45" with its 20" leaf in
// (leaf 20); 30" high. The top: two half-round end boards (radius 22.5") and the leaf between them, on hairline seams over a dark backer,
// edges eased; an inset underframe; under each half a fluted drum (17" across, 48 half-round reeds) that travels with it, so leaf out the
// two drums stand side by side, 1/2" apart. Long side along x.
function transformerTable(p,leaf){const G='oakShelf',GV='oakShelfV',R=45/24,lf=leaf/12,L=lf+2*R,H=2.5,tt=1.1/12,sg=.004,bv=.012,yT=H-tt,fh=2/12,yF=yT-.01-fh,
    ex=(sh,d)=>new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSize:bv,bevelThickness:bv,bevelSegments:2,curveSegments:32}).rotateX(-Math.PI/2);
  // the two end boards (half discs from the leaf's edge, or each other) and the leaf, inset by the bevel so the outline is true
  for(const s of [-1,1]){const sh=new THREE.Shape(),x0=lf/2+sg+bv,r=R-bv;sh.moveTo(s*x0,-s*r);sh.absellipse(s*x0,0,r-bv-sg,r,-s*Math.PI/2,s*Math.PI/2,false);sh.closePath();   // (a hair shorter along x: the seam and bevel take it back)
    p.g(G,ex(sh,tt-2*bv),0,yT+bv,0);}
  if(lf){const sh=new THREE.Shape(),a=lf/2-sg-bv,r=R-bv;sh.moveTo(-a,-r);sh.lineTo(a,-r);sh.lineTo(a,r);sh.lineTo(-a,r);sh.closePath();p.g(G,ex(sh,tt-2*bv),0,yT+bv,0);}
  for(const x of lf?[-lf/2,lf/2]:[0])p.b('cabGap',x,yT+.01,0,.02,tt-.03,2*R-.06);
  // underframe: a rounded rail box set well in from the edge, a dark reveal under the top
  p.r(GV,0,yF,0,L-1.3,fh,2*R-1.3,.04);p.b('cabGap',0,yF+fh-.005,0,L-1.4,.015,2*R-1.4);
  // the fluted drums: a scalloped outline extruded up to the top (reeds round, grooves crisp), each on a plain recessed plinth
  {const N=48,Rd=8.5/12,dp=.35/12,sh=new THREE.Shape(),n=N*10;for(let k=0;k<=n;k++){const a=k/n*Math.PI*2,r=Rd-dp+dp*Math.sqrt(Math.abs(Math.sin(N*a/2)));const x=r*Math.cos(a),y=r*Math.sin(a);if(k)sh.lineTo(x,y);else sh.moveTo(x,y);}
    const geo=new THREE.ExtrudeGeometry(sh,{depth:yT-.045,bevelEnabled:false,curveSegments:1}).rotateX(-Math.PI/2);
    for(const s of [-1,1]){const x=s*(lf/2+Rd+.25/12);p.g(GV,geo,x,.04,0);p.c(GV,x,0,0,Rd-dp-.01,Rd-dp-.01,.045,40);}}
  p.col(0,0,L,2*R,0,H);}
// strapped teak bench, after the owner's photo (70" x 25.7" x 18.5"): a frame of round-edged rails on four round legs, cream webbing
// straps wrapped over the long rails, a boxed off-white cushion on them, and at each end a low loop rail (two posts and a top rail).
// Long side along x, +z its front (both sides look the same). (D is the frame: the rounded rails and the wrapped straps bring it to 25.7".)
function strapBench(p){const G='birchPly',GV='birchPlyV',W=70/12,D=25/12,H=18.5/12,rh=1.75/12,rw=1.5/12,yR=11.5/12-rh,lr=1.1/12,ep=1.25/12,ex=W/2-.13,cu=17.6/12;
  // the frame: front and back rails the full length, end rails between them (all with rounded edges)
  for(const s of [-1,1]){p.r(G,0,yR,s*(D/2-rw/2),W,rh,rw,.035);p.r(G,s*(W/2-rw/2),yR,0,rw,rh,D-2*rw+.02,.035);}
  // legs: round, 2.2" across, set in under the frame corners, on black glides
  for(const sx of [-1,1])for(const sz of [-1,1]){const x=sx*(W/2-.3),z=sz*(D/2-rw/2);p.c(GV,x,.02,z,lr,lr*.92,yR+.01-.02,20);p.c('black',x,0,z,lr*.8,lr*.8,.022,14);}
  // webbing: straps across the depth, over the long rails and wrapped down their outer faces
  const n=13;for(let i=0;i<n;i++){const x=-ex+.2+i*(2*ex-.4)/(n-1);p.g('jogMelange',boxFt(.17,.018,D+.02,i*.31),x,yR+rh+.009,0);for(const s of [-1,1])p.g('jogMelange',boxFt(.17,rh+.02,.016,i*.31),x,yR-.01+(rh+.02)/2,s*(D/2+.005));}   // (straps in the cushion's melange; feet UVs, offset per strap)
  // the cushion: a boxed off-white pad between the end loops
  p.r('jogMelange',0,yR+rh+.018,0,2*ex-ep-.04,cu-(yR+rh+.018),D-.08,.1);
  // end loops: two posts and a top rail across the depth at each end
  for(const s of [-1,1]){const x=s*ex;for(const z of [-1,1])p.r(GV,x,yR+rh,z*(D/2-ep/2-.02),ep,H-ep-(yR+rh),ep,.03);p.r(G,x,H-ep,0,ep,ep,D-.04,.04);}
  p.col(0,0,W,D,0,H);}
// bouclé bench on brushed brass, after the owner's photo (55.1" x 21.3" x 22.4" with its bolster): a boxed bouclé pad 7" thick on four
// thin brass legs joined by stretchers just under it, a 5.5" bolster lying front to back across the +x end with a bouclé strap down
// the front. Long side along x, +z its front.
function boucleBench(p){const W=55.1/12,D=21.3/12,H=22.4/12,br=2.75/12,ct=H-2*br,cb=ct-7/12,lr=.375/12,lx=W/2-6/12,lz=D/2-1.5/12,ys=cb-.04,B='brassBrushed',
    rail=(x0,z0,x1,z1)=>p.g(B,rodGeo([x0,ys,z0],[x1,ys,z1],.022,10),0,0,0);
  for(const sx of [-1,1])for(const sz of [-1,1]){p.c(B,sx*lx,.015,sz*lz,lr,lr,cb+.02-.015,14);p.c('black',sx*lx,0,sz*lz,lr*.9,lr*.9,.016,10);}
  for(const s of [-1,1]){rail(-lx,s*lz,lx,s*lz);rail(s*lx,-lz,s*lx,lz);}
  p.r('boucle',0,cb,0,W,ct-cb,D,.1);
  {const bx=W/2-8/12;p.g('boucle',new THREE.CylinderGeometry(br,br,D-4/12,24).rotateX(Math.PI/2),bx,ct+br,-.05);p.s('boucle',bx,ct+br,D/2-2/12-.05,br*.98,1,1,.25);
    p.r('boucle',bx,cb-.08,D/2+.012,.16,ct-cb+.08+br*.6,.035,.012);}
  p.col(0,0,W,D,0,ct);}
// upholstered oat-linen bench on two walnut slab legs, after the owner's photo (55.5" x 18.1" x 16.7"): a 7" pad with softly rounded
// edges; each slab (1.6" thick, the bench's full depth) rises into the pad so its round-topped front and back edges show in slots.
function slabBench(p){const W=55.5/12,D=18.1/12,H=16.7/12,cb=H-7/12,t=1.6/12,lx=W/2-9.5/12,sh=H-2/12;
  p.g('linenOat',softBoxGeo(W,H-cb,D,.2,8),0,cb+(H-cb)/2,0);   // (smooth rounds: softBoxGeo, not the faceted roundedGeo)
  for(const s of [-1,1]){p.g('walnutWarmV',softBoxGeo(t,sh-.02,D+.012,.065,5),s*lx,.02+(sh-.02)/2,0);for(const z of [-1,1])p.c('black',s*lx,0,z*(D/2-.12),.03,.03,.022,10);}
  p.col(0,0,W,D,0,H);}
// olive leather bolster bench on a walnut tray, after the owner's photo (60.5" x 19.5" x 18.5"): twelve 5" bolsters lying front to back
// side by side on a 1.25" walnut platform (17.5" deep, so the bolster ends overhang it), on six square legs that flare at the top.
function bolsterBench(p){const W=60.5/12,D=19.5/12,H=18.5/12,n=12,r=W/n/2,ft=H-2*r,th=1.25/12,Wf=W-.5/12,Df=17.5/12,L=D-2*r*.3;
  p.r('walnutMid',0,ft-th,0,Wf,th,Df,.035);
  {const a=.7/12,f=1.9/12,hl=ft-th,hf=3.2/12,t=1.3/12,s=new THREE.Shape();s.moveTo(-a,0);s.lineTo(a,0);s.lineTo(a,hl-hf);s.quadraticCurveTo(a,hl-.02,f,hl);s.lineTo(-f,hl);s.quadraticCurveTo(-a,hl-.02,-a,hl-hf);s.closePath();
    const lg=new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:8}).translate(0,0,-t/2);
    for(const x of [-(Wf/2-4.5/12),0,Wf/2-4.5/12])for(const z of [-1,1]){p.g('walnutMidV',lg,x,0,z*(Df/2-1.3/12));p.c('black',x,0,z*(Df/2-1.3/12),.025,.025,.015,8);}}
  for(let i=0;i<n;i++){const x=-W/2+r+i*2*r;p.g('leatherOlive',new THREE.CylinderGeometry(r*.97,r*.97,L,24).rotateX(Math.PI/2),x,ft+r,0);
    for(const z of [-1,1])p.s('leatherOlive',x,ft+r,z*L/2,r*.97,1,1,.3);}
  p.col(0,0,W,D,0,H);}
// a scalloped rug top (the braided jute one): W x D feet, nx scallops along x and nz along z, each just over a half circle, h thick; its
// bottom at 0. Every edge point is pushed in by the scallop's depth there, so the corners meet in a cusp. UVs 0-1 over the bounds.
// Built by hand with explicit normals (a flat top all facing up, a side band facing out): ExtrudeGeometry's computed normals came out
// zero on the sliver triangles along the curves, and a zero normal turns to NaN in the AO and bloom passes (black blocks along the edge).
function scallopRugGeo(W,D,nx,nz,h){const pts=[],edge=(x0,z0,dx,dz,L,n)=>{const a=L/n/2,R=a*1.04,m=Math.max(8,n*14);
    for(let k=0;k<m;k++){const s=k/m*L,u=s%(2*a)-a,dep=R-Math.sqrt(Math.max(0,R*R-u*u)),p=[x0+dx*s-dz*dep,z0+dz*s+dx*dep],q=pts[pts.length-1];if(!q||Math.hypot(p[0]-q[0],p[1]-q[1])>1e-4)pts.push(p);}};
  edge(-W/2,-D/2,1,0,W,nx);edge(W/2,-D/2,0,1,D,nz);edge(W/2,D/2,-1,0,W,nx);edge(-W/2,D/2,0,-1,D,nz);
  const top=new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,-z)))).rotateX(-Math.PI/2).translate(0,h,0).toNonIndexed(),tp=top.attributes.position.array;
  const P=[...tp],N=[],UV=[];for(let k=0;k<tp.length;k+=3){N.push(0,1,0);UV.push((tp[k]+W/2)/W,(D/2-tp[k+2])/D);}
  // the side band: one quad per edge segment, facing out (the loop runs with the rug's inside on its left, so out is (dz,-dx))
  for(let k=0;k<pts.length;k++){const [x0,z0]=pts[k],[x1,z1]=pts[(k+1)%pts.length],l=Math.hypot(x1-x0,z1-z0)||1,ox=(z1-z0)/l,oz=-(x1-x0)/l,u0=(x0+W/2)/W,v0=(D/2-z0)/D,u1=(x1+W/2)/W,v1=(D/2-z1)/D;
    for(const [x,y,z,u,v] of [[x0,0,z0,u0,v0],[x1,h,z1,u1,v1],[x1,0,z1,u1,v1],[x0,0,z0,u0,v0],[x0,h,z0,u0,v0],[x1,h,z1,u1,v1]]){P.push(x,y,z);N.push(ox,0,oz);UV.push(u,v);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));top.dispose();return g;}
// walnut sideboard, after the owner's photo (67" x 15.5" x 31.5"): a top overhanging 1/2" over the carcass, a recessed plinth, four doors
// (12.7") in two pairs either side of three equal drawers (15.2"), every front on a hairline reveal over a dark backer; across each pair
// of doors a fluted arch (half-round reeds about 1/2" apart, cut to a circle), and black finger-tab pulls on the drawers. Front +z.
function walnutSideboard(p){const G='walnutWarm',GV='walnutWarmV',W=67/12,D=15.5/12,H=31.5/12,ph=2.5/12,tt=1.2/12,Wc=W-1/12,Dc=D-.1,yT=H-tt,
    zF=-D/2+Dc,y0=ph+.01,y1=yT-.01,hF=y1-y0,gap=.008,ft=.06,zM=zF+ft/2;
  p.g(G,boxFt(W,tt,D,.3),0,H-tt/2,0);p.g(GV,boxFt(Wc,yT-ph,Dc,.8),0,(yT+ph)/2,-D/2+Dc/2);p.g(GV,boxFt(W-2/12,ph,D-1/12,.2),0,ph/2,-1/24);
  p.b('cabGap',0,y0-.005,zF+.002,Wc-.01,hF+.01,.004);
  // the four doors and the fluted arch across each pair
  const dw=1.058,dr=Wc-4*dw;for(const sx of [-1,1]){const cx=sx*(dr/2+dw);
    for(const h of [-1,1])p.g(GV,boxFt(dw-2*gap,hF,ft,sx*1.7+h*.6),cx+h*dw/2,y0+hF/2,zM);
    const r=.91,yc=y1-.263-r,n=44,pit=2*r/n;
    for(let i=0;i<n;i++){const x=-r+(i+.5)*pit,top=yc+Math.sqrt(r*r-x*x),len=top-y0-.01;
      p.g(GV,new THREE.CylinderGeometry(.019,.019,len,8,1,false,-Math.PI/2,Math.PI),cx+x,y0+.01+len/2,zF+ft);}}
  // three drawers with finger-tab pulls
  const dh=(hF-2*gap)/3;for(let k=0;k<3;k++){const yb=y0+k*(dh+gap);p.g(GV,boxFt(dr-2*gap,dh,ft,k*.45),0,yb+dh/2,zM);
    p.b('black',0,yb+dh-.04,zF+ft,.25,.03,.035);p.b('black',0,yb+dh-.012,zF+ft+.02,.25,.012,.02);}
  p.col(0,0,W,D,0,H);}
// shelving hung from the ceiling, after the owner's photo: three 1/2" glass shelves (green edges) on two brushed brass rods, each hung from
// a ceiling flange near the shelves' front; at each shelf a brass clamp holds the glass and an arm under it runs back to a round wall flange.
// Shelf tops stay 7/8" above ys (the decor and the plant model sit there). Front +z, back against the wall.
function hangingShelves(p,w,d,ys,ceil){const B='brassBrushed',sx=23/12,gt=.5/12,rr=.04,zr=d/2-.14,yb=ys[0]+1.75/24-gt-.22,e=.006,
    cyl=(r,h,ax)=>{const g=new THREE.CylinderGeometry(r,r,h,r<.03?8:16);return ax==='z'?g.rotateX(Math.PI/2):g;};
  for(const y of ys){const yc=y+1.75/24-gt/2;p.g('shelfGlass',boxFt(w-2*e,gt*.9,d-e),0,yc,-e/2);
    p.g('shelfGlassEdge',boxFt(w,gt,e),0,yc,d/2-e/2);for(const s of [-1,1])p.g('shelfGlassEdge',boxFt(e,gt,d-e),s*(w/2-e/2),yc,-e/2);}
  for(const s of [-1,1]){const x=s*sx;
    p.g(B,cyl(rr,ceil-yb),x,(ceil+yb)/2,zr);p.g(B,cyl(.2,.035),x,ceil-.018,zr);p.g(B,cyl(.065,.22),x,ceil-.145,zr);p.g(B,cyl(.05,.05),x,yb-.02,zr);
    for(const y of ys){const yc=y+1.75/24-gt/2,ya=yc-gt/2-.045;
      p.g(B,cyl(.075,.24,'z'),x,yc,zr);for(const z of [zr-.125,zr+.125])p.g(B,cyl(.082,.012,'z'),x,yc,z);
      p.g(B,cyl(.035,zr+d/2,'z'),x,ya,(zr-d/2)/2);p.g(B,cyl(.07,.13,'z'),x,ya,zr-.1);
      p.g(B,cyl(.17,.03,'z'),x,ya,-d/2+.015);p.g(B,cyl(.06,.09,'z'),x,ya,-d/2+.075);
      for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])p.g('cabGap',cyl(.016,.004,'z'),x+a*.115,ya+b*.115,-d/2+.031);}}}
// styling for the hanging shelves, in their own frame (shelf tops 7/8" above ys), kept inside the straps: on the bottom shelf a green wine
// bottle, an amber bottle and a clear corked one, and four tumblers; on the middle one a decanter of whisky with a brass stopper and four
// wine glasses; on the top one two small vases (the plant beside them is the owner's model, plant-dining-shelf in the models manifest)
function shelfDecor(p,ys){const t=ys.map(y=>y+1.75/24),G='glassware',L=pts=>lathe(pts,24);
  const bottle=[[0,0],[.12,0],[.125,.02],[.125,.6],[.1,.7],[.045,.78],[.04,.95],[.046,.97],[.046,1],[0,1]],sc=(k,ky)=>bottle.map(([r,y])=>[r*k,y*ky]);
  p.g('bottleGreen',L(bottle),-1.45,t[0],-.05);p.g('bottleAmber',L(sc(.9,.85)),-1.13,t[0],.1);p.g(G,L(sc(.95,.92)),-1.3,t[0],-.24);p.c('oakFurn',-1.3,t[0]+.9,-.24,.038,.04,.07,10);
  const tumbler=[[0,0],[.12,0],[.125,.33],[.115,.33],[.11,.025],[0,.025]];for(const [x,z] of [[.95,.05],[1.22,.13],[1.48,.02],[1.22,-.16]])p.g(G,L(tumbler),x,t[0],z);
  p.g(G,L([[0,0],[.15,0],[.16,.05],[.16,.45],[.1,.55],[.045,.6],[.045,.68],[0,.68]]),-.95,t[1],0);p.g('bottleAmber',L([[0,.02],[.145,.02],[.15,.05],[.15,.3],[0,.3]]),-.95,t[1],0);
  p.c('brass',-.95,t[1]+.66,0,.03,.03,.06,10);p.s('brass',-.95,t[1]+.75,0,.06);
  const wine=[[0,0],[.1,0],[.1,.01],[.012,.02],[.01,.25],[.06,.3],[.1,.4],[.095,.52],[.09,.52],[.092,.4],[.055,.31],[0,.29]];
  for(const [x,z] of [[.3,.08],[.6,-.1],[.9,.08],[1.2,-.1]])p.g(G,L(wine),x,t[1],z);
  p.g('ceramicWhite',L([[0,0],[.12,0],[.16,.15],[.14,.4],[.08,.55],[.09,.6],[0,.6]]),-1.25,t[2],0);p.g('ceramicBlack',L([[0,0],[.1,0],[.15,.2],[.1,.32],[0,.32]]),-.85,t[2],.05);}
function diningTable(p,w,d){p.r('oakFurn',0,2.35,0,w,.15,d,.06);p.b('oakFurn',0,2.05,0,w-.6,.3,d-.5);
  for(let x=-w/2+.6;x<=w/2-.55;x+=.12)for(const s of [-1,1])p.b('oakLight',x,2.08,s*(d/2-.24),.05,.22,.04);
  for(const [x,z] of [[-w/2+.35,-d/2+.35],[w/2-.35,-d/2+.35],[-w/2+.35,d/2-.35],[w/2-.35,d/2-.35]]){p.g('oakFurn',lathe([[0,0],[.1,0],[.13,.3],[.09,.6],[.11,1.6],[.13,1.9],[.15,2.05],[0,2.05]],12),x,0,z);}
  p.col(0,0,w,d,0,2.5);}
function dresser(p,w,d,h,m,o){o=o||{};p.b(m,0,.35,0,w,h-.35,d);p.b(m,0,h-.05,0,w+.08,.08,d+.06);
  const rows=o.rows||3;for(let r=0;r<rows;r++){const y=.45+r*(h-.55)/rows,hh=(h-.55)/rows-.06;const cols=o.cols||2;
    for(let c=0;c<cols;c++){const cw=(w-.2)/cols;p.b(m,-w/2+.1+cw*(c+.5),y,d/2+.01,cw-.06,hh,.04);p.b(o.pull||'brass',-w/2+.1+cw*(c+.5),y+hh/2-.03,d/2+.06,.35,.06,.05);}}
  for(const [x,z] of [[-w/2+.12,-d/2+.12],[w/2-.12,-d/2+.12],[-w/2+.12,d/2-.12],[w/2-.12,d/2-.12]])p.b(m,x,0,z,.16,.38,.16);p.col(0,0,w,d,0,h);}
function sideboardDemi(p){const m='walnutDark';const g=new THREE.CylinderGeometry(2.1,2.1,2.25,40,1,false,-Math.PI/2.4,Math.PI/1.2);
  p.g(m,g,0,1.68,-1.35,0,0,0);p.b(m,0,.55,-.5,3.6,2.25,.55);
  p.g(m,new THREE.CylinderGeometry(2.17,2.17,.08,40,1,false,-Math.PI/2.4,Math.PI/1.2),0,2.84,-1.35,0,0,0);
  for(const x of [-.7,.7])p.b('brass',x,2.4,.79,.18,.18,.04);
  for(const [x,z] of [[-1.55,-.6],[1.55,-.6],[-.9,.5],[.9,.5]])p.g(m,new THREE.CylinderGeometry(.05,.03,.56,6),x,.28,z);}
function nightstand(p,m){dresser(p,1.8,1.4,2.1,m||'oakFurn',{rows:2,cols:1});}
function bed(p,w,L,o){o=o||{};const fr=o.frame||'oakFurn';p.r(fr,0,.3,0,w+.25,.7,L+.2,.08);
  p.r(o.head||'linen',0,.4,-L/2-.05,w+.4,3.8,.4,.12);p.r('mattress',0,1.0,.05,w,.85,L-.1,.15);
  p.r(o.duvet||'duvet',0,1.55,.6,w+.2,.35,L-1.1,.15);p.r(o.throw||'duvetBlue',0,1.85,L/2-1.2,w+.24,.12,1.4,.05);
  for(const s of [-1,1]){p.r('pillowCream',s*w/4,1.85,-L/2+.75,w/2-.2,.55,1.1,.22);p.r('linen',s*w/4,1.95,-L/2+.45,w/2-.3,.9,.35,.18);}
  p.col(0,0,w+.4,L+.4,0,2.3);}
// ----- lighting -----
function tableLamp(p,x,y,z,kind){if(p.wp)LAMPS.push({v:p.wp(x,y+(kind==='black'?1.5:2.1),z),k:'lamp',inst:p._inst});if(kind==='ribbed'){p.g('ceramicWhite',lathe([[0,0],[.42,0],[.5,.25],[.55,.6],[.5,1.0],[.3,1.25],[.08,1.35],[0,1.35]],28),x,y,z);
    for(let k=1;k<6;k++)p.g('ceramicWhite',new THREE.TorusGeometry(.53-Math.abs(k-3)*.02,.02,4,28),x,y+.15*k+.1,z,Math.PI/2,0,0);
    p.c('brass',x,y+1.35,z,.02,.02,.5,6);p.g('shade',new THREE.CylinderGeometry(.6,.95,1.05,28,1,true),x,y+2.25,z);}
  else if(kind==='stacked'){for(const [yy,r] of [[.2,.35],[.6,.28],[.95,.3],[1.3,.2]])p.s('ceramicWhite',x,y+yy,z,r,1,.7,1);
    p.c('gold',x,y+1.4,z,.02,.02,.5,6);p.g('shade',new THREE.CylinderGeometry(.45,.75,.85,24,1,true),x,y+2.15,z);}
  else{p.c('blackMetal',x,y,z,.35,.4,.1,16);p.c('blackMetal',x,y,z,.04,.04,1.2,6);p.g('shade',new THREE.CylinderGeometry(.5,.7,.8,24,1,true),x,y+1.55,z);}}
// a straight tube between two local points (arrays or vectors): tripod legs, braces, studs, wires
function rodGeo(a,b,r,seg){const v=q=>q.isVector3?q.clone():new THREE.Vector3(...q),A=v(a),d=v(b).sub(A),g=new THREE.CylinderGeometry(r,r,d.length(),seg||12);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize()));return g.translate(A.x+d.x/2,A.y+d.y/2,A.z+d.z/2);}
const rodTo=(p,mat,a,b,r,seg)=>p.g(mat,rodGeo(a,b,r,seg),0,0,0);
// a knurled knob (axis y): a cylinder whose radius ripples twelve times round
function knurlGeo(r,h){const g=new THREE.CylinderGeometry(r,r,h,48,1),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i);if(Math.hypot(x,z)<1e-4)continue;
  const k=1+.07*Math.cos(12*Math.atan2(z,x));P.setX(i,x*k);P.setZ(i,z*k);}g.computeVertexNormals();return g;}
// tripod "satellite" studio floor lamp, after the owner's photo (63" tall, an 18.5" dish): a black tubular tripod (two legs in front, one
// behind) with a hub collar, telescoping sleeves, a centre column and three spreader braces; a flat strap yoke on the hub holding the dish
// on tilt studs with knurled knobs; the dish black outside and silver leaf inside, with a rolled rim, a rear housing, and a black dome cap on
// three wires in front of the bulb; the cord drops behind. The dish faces local +z, tilted up by `tilt`.
function satelliteLamp(p,tilt){const B='lampBlack',hubY=3.3,R=1.15,sy=1.12,yo=.935,cy=hubY+.24+yo,legTop=hubY-.06,V=(x,y,z)=>new THREE.Vector3(x,y,z);
  // hub collar (the legs hinge on it) with its lock knob at the back; the centre column down to the spreader hub
  p.g(B,lathe([[0,-.14],[.085,-.14],[.095,-.12],[.095,.1],[.085,.12],[.05,.13],[0,.13]],24),0,hubY,0);
  rodTo(p,B,[0,hubY-.02,-.09],[0,hubY-.02,-.2],.014,8);p.g('black',knurlGeo(.04,.05),0,hubY-.02,-.22,Math.PI/2,0,0);
  rodTo(p,B,[0,sy,0],[0,hubY-.14,0],.045,16);p.c(B,0,sy-.06,0,.06,.06,.12,20);p.c(B,0,sy-.13,0,.03,.045,.07,12);
  for(const az of [Math.PI/3,-Math.PI/3,Math.PI]){const sx=Math.sin(az),sz=Math.cos(az),top=V(sx*.1,legTop,sz*.1),ft=V(sx*R,.07,sz*R),at=t=>top.clone().lerp(ft,t);
    // the leg, its hinge lug, the telescoping sleeve with a lock knob, the rubber foot
    rodTo(p,B,top,ft,.042,14);p.b(B,sx*.11,legTop-.07,sz*.11,.05,.14,.08,az);rodTo(p,'black',at(.975),at(1.02),.05,14);
    rodTo(p,B,at(.36),at(.42),.05,14);{const m=at(.39);rodTo(p,B,m,[m.x+sx*.08,m.y,m.z+sz*.08],.01,6);p.g('black',knurlGeo(.026,.03),m.x+sx*.095,m.y,m.z+sz*.095,0,az+Math.PI/2,Math.PI/2);}
    // the spreader brace from the centre hub to a clamp on the leg
    const t=(legTop-sy)/(legTop-.07),L=at(t);rodTo(p,B,[sx*.06,sy,sz*.06],[L.x-sx*.04,sy,L.z-sz*.04],.022,10);rodTo(p,B,at(t-.017),at(t+.017),.056,14);}
  // the yoke: a flat strap bent into a half circle, on a stem and mount block over the hub; pivot bosses, studs, washers and knobs at its ends
  const ys=hubY+.13,yb=cy-yo;p.c(B,0,ys,0,.04,.05,yb-ys-.03,16);p.r(B,0,yb-.06,0,.18,.09,.12,.02);
  {const s=new THREE.Shape();s.absarc(0,0,yo,Math.PI,2*Math.PI,false);s.absarc(0,0,yo-.035,2*Math.PI,Math.PI,true);
    const g=new THREE.ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:2,curveSegments:40});g.translate(0,0,-.035);p.g(B,g,0,cy,0);}
  for(const s of [-1,1]){p.g(B,new THREE.CylinderGeometry(.055,.055,.045,20),s*(yo-.0175),cy,0,0,0,Math.PI/2);rodTo(p,B,[s*.65,cy,0],[s*(yo+.05),cy,0],.018,10);
    p.g(B,new THREE.CylinderGeometry(.045,.045,.012,20),s*(yo-.05),cy,0,0,0,Math.PI/2);p.r(B,s*.675,cy-.07,0,.03,.14,.16,.012);
    p.g(B,new THREE.CylinderGeometry(.03,.03,.03,16),s*(yo+.015),cy,0,0,0,Math.PI/2);p.g('black',knurlGeo(.06,.07),s*(yo+.065),cy,0,0,0,Math.PI/2);p.s('black',s*(yo+.1),cy,0,.05,.35,1,1);}
  // the dish, built along +y from its back pole, then turned to face +z tilted up and hung on the studs (.3 ft in from the pole)
  const M=new THREE.Matrix4().makeTranslation(0,cy,0).multiply(new THREE.Matrix4().makeRotationX(Math.PI/2-tilt)).multiply(new THREE.Matrix4().makeTranslation(0,-.3,0)),S=(mat,g)=>p.g(mat,g.applyMatrix4(M),0,0,0);
  const D=[[0,0],[.12,.008],[.24,.03],[.36,.07],[.47,.125],[.56,.19],[.64,.27],[.7,.35],[.74,.43],[.765,.5],[.775,.55]],ring=(r,tb,y,mat)=>S(mat||B,new THREE.TorusGeometry(r,tb,8,64).rotateX(Math.PI/2).translate(0,y,0));
  S(B,lathe(D,64));S('silverLeaf',lathe(D.map(([r,y])=>[r*.985,y+.012]).reverse(),64));ring(.775,.016,.55);
  // rear housing with a vent ring and cord gland; socket, bulb, and the dome cap on three wires
  S(B,lathe([[0,-.3],[.08,-.3],[.11,-.28],[.12,-.24],[.13,-.02],[.15,.01],[0,.01]],32));ring(.128,.01,-.12);S('black',new THREE.CylinderGeometry(.022,.03,.08,12).translate(0,-.34,0));
  S('brass',new THREE.CylinderGeometry(.05,.055,.13,20).translate(0,.075,0));ring(.056,.008,.13);S('light',new THREE.SphereGeometry(.1,20,14).translate(0,.24,0));
  S(B,new THREE.SphereGeometry(.3,40,10,0,Math.PI*2,0,1).translate(0,.36-.3*Math.cos(1),0));S(B,new THREE.CircleGeometry(.252,40).rotateX(Math.PI/2).translate(0,.36,0));ring(.252,.008,.36);
  for(let k=0;k<3;k++){const a=k*2*Math.PI/3;S(B,rodGeo([.05*Math.cos(a),.13,.05*Math.sin(a)],[.2*Math.cos(a),.36,.2*Math.sin(a)],.006,5));}
  // the light: always on, a warm spot from the bulb out along the dish's axis (the silver throwing it forward; SPOT_LAMPS, made in
  // buildKitchenLights), and in the evening the lamp pool's point light too
  const bulb=V(0,.24,0).applyMatrix4(M),aim=V(0,6,0).applyMatrix4(M);
  if(p.wp){LAMPS.push({v:p.wp(bulb.x,bulb.y,bulb.z),k:'lamp',inst:p._inst});SPOT_LAMPS.push({v:p.wp(bulb.x,bulb.y,bulb.z),t:p.wp(aim.x,aim.y,aim.z),inst:p._inst});}
  // the cord: out of the gland, down behind the back leg to the floor, with an inline switch
  {const g0=V(0,-.38,0).applyMatrix4(M),c=new THREE.CatmullRomCurve3([g0,V(.04,g0.y-.35,g0.z-.12),V(.12,hubY-.2,-.4),V(.14,1.6,-.85),V(.14,.4,-1.2),V(.15,.02,-1.45),V(.3,.02,-2.1)]);
    p.g('black',new THREE.TubeGeometry(c,90,.012,6),0,0,0);const q=c.getPoint(.93);p.r('black',q.x,.02,q.z,.07,.04,.13,.015);}
  p.col(0,-.29,2.0,1.75,0,5.3);}
function pendantCone(tag,x,z,yc,ylow){LAMPS.push({v:new THREE.Vector3(x,ylow+.3,z),k:'pendant'});const p=P(tag,x,0,z,0);p.c('blackMetal',0,yc-.08,0,.2,.2,.08,12);p.c('blackMetal',0,ylow+.95,0,.015,.015,yc-ylow-1,6);
  p.c('blackMetal',0,ylow+.85,0,.1,.12,.12,12);p.g('glass',new THREE.CylinderGeometry(.12,.55,.85,20,1,true),0,ylow+.42,0);p.s('light',0,ylow+.2,0,.1);}
function chandelier(tag,x,z,yc){LAMPS.push({v:new THREE.Vector3(x,yc-2.3,z),k:'chandelier'});const p=P(tag,x,0,z,0),yb=yc-2.6;p.c('brass',0,yc-.06,0,.25,.25,.06,16);p.c('brass',0,yb,0,.035,.035,yc-yb,8);
  p.g('brass',lathe([[0,0],[.18,.05],[.16,.3],[0,.4]],14),0,yb-.3,0);
  for(let i=0;i<6;i++){const a=i*Math.PI/3,r=1.15,cx=Math.cos(a)*r,cz=Math.sin(a)*r;
    beam(tag,'brass',[x,yb-.05,z],[x+cx*.95,yb-.05,z+cz*.95],.05,.05);p.c('brass',cx,yb-.15,cz,.06,.04,.12,8);p.c('ceramicWhite',cx,yb-.03,cz,.045,.045,.48,8);p.s('flame',cx,yb+.5,cz,.05,1,1.6,1);}}
// woven rattan globe pendant, after the owner's photo: a slightly flattened ball (diameter d) of thin rattan strips in two families of
// crossing spirals (the diamond lattice), open at the top and bottom with wrapped rims; a black canopy, cord and socket, and a warm bulb
// at the centre. Hung from the ceiling yc with its bottom at yb.
function wickerPendant(tag,x,z,yc,yb,d){const R=d/2,sq=.94,cy=yb+R*sq,p=P(tag,x,0,z,0),t0=.34,t1=2.84,N=56,pt=(th,ph)=>new THREE.Vector3(R*Math.sin(th)*Math.cos(ph),cy+R*sq*Math.cos(th),R*Math.sin(th)*Math.sin(ph));
  LAMPS.push({v:new THREE.Vector3(x,cy,z),k:'chandelier'});
  for(const s of [-1,1])for(let k=0;k<N;k++){const ph0=k*2*Math.PI/N+(s>0?0:Math.PI/N),pts=[];for(let i=0;i<=40;i++){const t=i/40;pts.push(pt(t0+(t1-t0)*t,ph0+s*2.4*t));}
    p.g('rattanHang',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.0055,3),0,0,0);}
  for(const [th,tb] of [[t0,.018],[t1,.026]])p.g('rattanHang',new THREE.TorusGeometry(R*Math.sin(th),tb,6,48).rotateX(Math.PI/2),0,cy+R*sq*Math.cos(th),0);
  const top=cy+R*sq*Math.cos(t0);p.c('blackHang',0,yc-.04,0,.25,.25,.04,24);p.c('blackHang',0,top,0,.009,.009,yc-.04-top,6);
  p.c('blackHang',0,cy+.08,0,.045,.05,top-cy-.08+.02,12);p.s('lightHang',0,cy-.02,0,.1,1,1.25,1);}
// paper saucer pendant, after the owner's photo (a Nelson-style saucer bubble lamp): a flat lens-shaped shade of glowing paper, d wide and
// h tall, nearly closed top and bottom, over 36 straight meridian ribs from the bottom opening to the top, hung on a white stem from a white
// round canopy; yb is the shade's bottom
function paperSaucer(tag,x,z,yc,yb,d,h){const R=d/2,hh=h/2,cy=yb+hh,p=P(tag,x,0,z,0),rr=y=>R*Math.pow(Math.max(0,1-Math.pow(Math.abs(y)/hh,1.6)),.6);
  LAMPS.push({v:new THREE.Vector3(x,cy,z),k:'chandelier'});
  const yB=-hh*.97,yT=hh*.985,prof=[];for(let i=0;i<=40;i++){const y=yB+(yT-yB)*i/40;prof.push([rr(y),y]);}p.g('shadeHang',lathe(prof,72),0,cy,0);
  for(let k=0;k<36;k++){const ph=k*2*Math.PI/36,pts=[];
    for(let i=0;i<=40;i++){const y=yB+(yT-yB)*i/40,r=rr(y)+.005;pts.push(new THREE.Vector3(r*Math.cos(ph),cy+y,r*Math.sin(ph)));}
    p.g('ribHang',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.0035,4),0,0,0);}
  for(const [y,tb] of [[yB,.01],[yT,.008]])p.g('ribHang',new THREE.TorusGeometry(rr(y),tb,6,48).rotateX(Math.PI/2),0,cy+y,0);
  const top=cy+yT;p.c('whiteHang',0,yc-.06,0,.3,.3,.06,32);p.c('whiteHang',0,top,0,.022,.022,yc-.06-top,10);p.c('whiteHang',0,top-.03,0,.05,.06,.05,16);
  p.c('blackHang',0,cy-.05,0,.035,.035,.15,10);p.s('lightHang',0,cy-.1,0,.11,1,1.2,1);}
function flushDrum(tag,x,z,yc,r){LAMPS.push({v:new THREE.Vector3(x,yc-1,z),k:'ceiling'});const p=P(tag,x,0,z,0);p.c('black',0,yc-.5,0,r,r,.45,28);p.c('shade',0,yc-.52,0,r-.04,r-.04,.04,28);p.c('black',0,yc-.06,0,.2,.2,.06,12);}
// 52" hugger ceiling fan with a light kit (upper-floor bedrooms): bronze canopy and motor, four bronze paddle blades pitched 12 degrees,
// and a frosted dome underneath that lights the room
function ceilingFan(tag,x,z,yc){LAMPS.push({v:new THREE.Vector3(x,yc-1.3,z),k:'ceiling'});const p=P(tag,x,0,z,0);
  p.c('bronze',0,yc-.12,0,.32,.36,.12,24);p.c('bronze',0,yc-.3,0,.18,.26,.18,20);p.c('bronze',0,yc-.62,0,.56,.5,.32,32);p.c('bronze',0,yc-.68,0,.5,.5,.06,32);
  p.g('shadeCeil',new THREE.SphereGeometry(.46,24,10,0,Math.PI*2,Math.PI/2,Math.PI/2),0,yc-.68,0,0,0,0,[1,.42,1]);
  const sh=new THREE.Shape(),L=1.75,pts=[];for(let i=0;i<=12;i++){const t=i/12;pts.push([t*L,.13+.15*Math.sin(Math.PI*Math.min(1,t*1.05))+.03*t]);}
  sh.moveTo(0,-.13);for(const [a,w] of pts)sh.lineTo(a,-w*.9);for(let i=pts.length-1;i>=0;i--)sh.lineTo(pts[i][0],pts[i][1]);sh.closePath();
  const blade=new THREE.ExtrudeGeometry(sh,{depth:.035,bevelEnabled:false});blade.rotateX(-Math.PI/2+.21);
  for(let k=0;k<4;k++){const a=k*Math.PI/2+.3,ca=Math.cos(a),sa=Math.sin(a);
    p.g('bronze',new THREE.BoxGeometry(.5,.05,.16),ca*.62,yc-.5,-sa*.62,0,a,0);
    p.g('fanBlade',blade,ca*.42,yc-.5,-sa*.42,0,a,0);}}
// 6" recessed can (family room, four-seasons room): a white trim ring flush with the ceiling at yc and a glowing lens, tilted (radians about
// x) to a sloped ceiling; its light hangs 1.6 ft down, so the ceiling round it doesn't take a hot spot
function canLight(tag,x,z,yc,tilt){const t=tilt||0;LAMPS.push({v:new THREE.Vector3(x,yc-1.6,z),k:'ceiling',i:.75});const p=P(tag,x,0,z,0);
  p.g('ceramicWhite',new THREE.CylinderGeometry(.34,.34,.03,28),0,yc-.015,0,t);p.g('shadeCeil',new THREE.CylinderGeometry(.25,.25,.03,24),0,yc-.025,0,t);}
function schoolhouse(tag,x,z,yc){LAMPS.push({v:new THREE.Vector3(x,yc-1,z),k:'ceiling'});const p=P(tag,x,0,z,0);p.c('brass',0,yc-.15,0,.25,.25,.15,16);p.g('frost',new THREE.SphereGeometry(.42,18,12,0,Math.PI*2,0,Math.PI*.62),0,yc-.55,0,Math.PI,0,0);}
// ----- decor -----
function art(tag,x,y,z,ry,w,h,mat,frame){const p=P(tag,x,y,z,ry);p.b(frame||'gold',0,-h/2,.03,w,h,.08);p.b('mat',0,-h/2+.12,.08,w-.24,h-.24,.02);
  p.b(mat,0,-h/2+.4,.095,w-.8,h-.8,.01);}
function mirror(tag,x,y,z,ry,w,h){const p=P(tag,x,y,z,ry);p.g('gold',roundedGeo(w,h,.1,.05),0,0,.05);p.g('mirror',roundedGeo(w-.24,h-.24,.03,.012),0,0,.1);
  const s=new THREE.Shape();s.absarc(0,0,w/2,0,Math.PI,false);s.lineTo(-w/2,0);p.g('gold',new THREE.ExtrudeGeometry(s,{depth:.1,bevelEnabled:false}),0,h/2,0);
  const s2=new THREE.Shape();s2.absarc(0,0,w/2-.12,0,Math.PI,false);s2.lineTo(-w/2+.12,0);p.g('mirror',new THREE.ExtrudeGeometry(s2,{depth:.03,bevelEnabled:false}),0,h/2,.09);}
function plant(p,x,y,z,kind){if(kind==='tall'){p.g('terracotta',lathe([[0,0],[.55,0],[.75,1.4],[0,1.4]],18),x,y,z);p.c('concrete',x,y+1.3,z,.7,.7,.06,16);
    for(let i=0;i<5;i++){const a=i*1.3,hh=2.5+i*.6;p.c('oakFurn',x+Math.cos(a)*.1,y+1.3,z+Math.sin(a)*.1,.03,.04,hh,5);
      for(let k=0;k<4;k++){const b=a+k*1.7;p.g('plantGreen',new THREE.SphereGeometry(.45,7,5),x+Math.cos(b)*.45,y+1.3+hh-.3-k*.55,z+Math.sin(b)*.45,0,b,.5,[1,.25,.65]);}}}
  else if(kind==='orchid'){p.g('terracotta',lathe([[0,0],[.28,0],[.33,.45],[0,.45]],16),x,y,z);for(let i=0;i<3;i++)p.g('plantGreen',new THREE.SphereGeometry(.3,6,4),x,y+.48,z,0,i*2,0,[1,.15,.35]);
    p.c('oakFurn',x,y+.45,z,.015,.015,1.4,4);for(let i=0;i<5;i++)p.s('flowerWhite',x+.08*Math.sin(i),y+1.2+i*.14,z+.1*i-.15,.13,1,.6,1);}
  else if(kind==='gladiolus'){p.g('ceramicWhite',lathe([[0,0],[.3,0],[.42,.4],[.3,.9],[.26,1.15],[.32,1.3],[0,1.3]],24),x,y,z);
    for(let i=0;i<7;i++){const a=i*.9,dx=Math.sin(a)*.45,dz=Math.cos(a)*.35,len=1.45;p.g('plantGreen',new THREE.CylinderGeometry(.03,.03,len,5),x+dx/2,y+1.25+.68,z+dz/2,Math.atan2(dz,1.35),0,-Math.atan2(dx,1.35));
      for(let k=0;k<3;k++)p.s('flowerWhite',x+dx*(1-k*.2),y+2.5-k*.25,z+dz*(1-k*.2),.12);}}
  else{p.g('terracotta',lathe([[0,0],[.3,0],[.36,.5],[0,.5]],16),x,y,z);p.s('plantGreen',x,y+.75,z,.42);}}
function drape(tag,a0,a1,ax,c,y0,y1){const n=Math.max(4,Math.round((a1-a0)/.22));
  for(let i=0;i<n;i++){const a=a0+(i+.5)*(a1-a0)/n,off=(i%2?.06:-.06);
    if(ax==='x')addGeo(tag,'curtain',new THREE.CylinderGeometry(.13,.15,y1-y0,8),M(a,(y0+y1)/2,c+off));else addGeo(tag,'curtain',new THREE.CylinderGeometry(.13,.15,y1-y0,8),M(c+off,(y0+y1)/2,a));}}
function rod(tag,a0,a1,ax,c,y){if(ax==='x'){box(tag,'brass',a0,a1,y-.05,y+.05,c-.05,c+.05);for(const a of [a0,a1])addGeo(tag,'brass',new THREE.SphereGeometry(.1,10,8),M(a,y,c));}
  else{box(tag,'brass',c-.05,c+.05,y-.05,y+.05,a0,a1);for(const a of [a0,a1])addGeo(tag,'brass',new THREE.SphereGeometry(.1,10,8),M(c,y,a));}}
// ----- bath -----
function toilet(p){p.r('porcelain',0,1.4,-.75,1.6,1.15,.62,.08);p.r('porcelain',0,2.5,-.75,1.7,.1,.7,.04);p.b('steel',-.55,2.25,-.43,.14,.05,.05);
  p.g('porcelain',lathe([[0,0],[.42,0],[.45,.5],[.62,1.15],[.66,1.32],[0,1.32]],24),0,0,.15,0,0,0,[1,1,1.3]);
  p.g('porcelain',new THREE.TorusGeometry(.55,.07,8,24),0,1.42,.17,Math.PI/2,0,0,[1,1.28,1]);p.r('porcelain',0,1.35,-.35,.8,.6,.55,.1);p.col(0,-.1,1.8,2.6,0,2.6);}
function vanity(p,w,d,o){o=o||{};const m=o.mat||'cab',sinks=o.sinks||1;p.b(m,0,.35,0,w,2.4,d);p.b('black',0,0,0,w-.1,.35,d-.2);
  p.b('quartz',0,2.75,.03,w+.06,.12,d+.06);const ww=w/sinks;
  for(let i=0;i<sinks;i++){const x=-w/2+ww*(i+.5);p.r('porcelain',x,2.62,.08,1.35,.2,1.0,.08);p.r('steel',x,2.82,.1,1.05,.03,.72,.01);
    p.c(o.tap||'brass',x,2.87,-d/2+.3,.05,.06,.75,10);
    p.c(o.tap||'brass',x,3.55,-d/2+.42,.035,.035,.32,8,Math.PI/2);for(const s of [-1,1])p.c(o.tap||'brass',x+s*.32,2.87,-d/2+.3,.05,.05,.22,8);
    for(const s of [-.25,.25])p.b(o.tap||'brass',x+s*ww*.6,1.6,d/2+.03,.05,.4,.05);}
  for(let i=0;i<sinks*2;i++)p.b(m,-w/2+(i+.5)*w/(sinks*2),.45,d/2+.005,w/(sinks*2)-.06,2.2,.02);
  p.col(0,0,w,d,0,2.9);}
// an asymmetric pebble mirror in a thin satin-gold tube frame, after the owner's photo: w x h feet, centred on the piece's origin, its back on the wall
// plane z, facing +z; flip mirrors the outline left to right. The outline is a closed Catmull-Rom curve through traced points (u,v in -1..1).
function pebbleMirror(p,w,h,flip){const f=flip?-1:1,r=.85/24,
    pts=[[-.32,.99],[.45,.86],[.84,.48],[.99,-.01],[.92,-.6],[.53,-.91],[-.23,-.99],[-.84,-.84],[-.99,-.4],[-.92,.12],[-.73,.61],[-.53,.9]],
    cv=new THREE.CatmullRomCurve3(pts.map(([u,v])=>new THREE.Vector3(f*u*(w/2-r),v*(h/2-r),0)),true,'centripetal'),
    sp=cv.getSpacedPoints(160);let s=new THREE.Shape(sp.map(q=>new THREE.Vector2(q.x,q.y)));
  p.g('gold',new THREE.TubeGeometry(cv,240,r,10,true),0,0,r+.01);
  p.g('mirror',new THREE.ShapeGeometry(s,1),0,0,r*.7+.01);p.g('black',new THREE.ShapeGeometry(s,1),0,0,.008);}
function bathMirror(tag,x,y,z,ry,w,h){const p=P(tag,x,y,z,ry);p.r('blackMetal',0,-h/2,.03,w,h,.08,.03);p.b('mirror',0,-h/2+.06,.06,w-.12,h-.12,.02);}
function tub(tag,x0,x1,z0,z1,y){box(tag,'porcelain',x0,x1,y,y+1.7,z0,z0+.3);box(tag,'porcelain',x0,x1,y,y+1.7,z1-.3,z1);
  box(tag,'porcelain',x0,x0+.35,y,y+1.7,z0,z1);box(tag,'porcelain',x1-.35,x1,y,y+1.7,z0,z1);box(tag,'porcelain',x0,x1,y,y+.5,z0,z1);
  box(tag,'porcelain',x0+.33,x1-.33,y+.5,y+.6,z0+.28,z1-.28);addCol(x0,x1,z0,z1,y,y+1.7);}
function showerTileWalls(tag,segs,y0,y1,m){for(const [x0,x1,z0,z1] of segs)box(tag,m||'showerTile',x0,x1,y0,y1,z0,z1);}
function showerHead(tag,x,y,z,dx,dz){const p=P(tag,x,y,z,0);p.c('steel',0,0,0,.03,.03,.6,8,Math.PI/2*Math.abs(dz),Math.PI/2*Math.abs(dx));
  addGeo(tag,'steel',new THREE.CylinderGeometry(.35,.25,.08,20),M(x+dx*.55,y-.15,z+dz*.55));addGeo(tag,'steel',new THREE.CylinderGeometry(.15,.15,.1,14),M(x,y-3.0,z));}
function glassPanel(tag,ax,c,a0,a1,y0,y1){PIECES.push({tag,ax,a0,a1,c,t:.1,y0,y1,glass:true});if(ax==='x'){box(tag,'glass',a0,a1,y0,y1,c-.03,c+.03);box(tag,'steel',a0,a1,y1-.05,y1,c-.05,c+.05);addCol(a0,a1,c-.1,c+.1,y0,y1);}
  else{box(tag,'glass',c-.03,c+.03,y0,y1,a0,a1);box(tag,'steel',c-.05,c+.05,y1-.05,y1,a0,a1);addCol(c-.1,c+.1,a0,a1,y0,y1);}}
// ----- appliances -----
// French-door fridge: two doors over a freezer drawer; long bar handles at the doors' inner edges and across the drawer, each on two
// standoffs that run from the door face to the bar
function fridge(p){p.b('steel',0,0,0,3.0,6.0,2.5);p.b('black',0,0,1.25,2.9,.35,.04);p.b('black',0,1.86,1.27,2.92,.04,.04);p.b('black',0,1.9,1.27,.02,4.0,.045);
  const fz=1.295,bz=1.5;
  for(const s of [-1,1]){p.b('steel',s*.745,1.9,1.27,1.47,4.0,.05);const hx=s*.2;p.c('steel',hx,2.45,bz,.045,.045,2.75,12);
    for(const yy of [2.6,5.05])p.b('steel',hx,yy,(fz+bz)/2,.07,.08,bz-fz+.02);}
  p.b('steel',0,.4,1.27,2.9,1.44,.05);p.g('steel',new THREE.CylinderGeometry(.045,.045,2.3,12),0,1.6,bz,0,0,Math.PI/2);
  for(const x of [-1.05,1.05])p.b('steel',x,1.56,(fz+bz)/2,.08,.08,bz-fz+.02);p.col(0,0,3,2.5,0,6);}
function washer(p,dryer){p.r('washer',0,0,0,2.25,3.2,2.4,.06);p.b('washer',0,3.05,-.9,2.25,.35,.5);
  p.g('steel',new THREE.TorusGeometry(.62,.08,10,28),0,1.6,1.2);p.c(dryer?'washer':'blackGlass',0,1.6,1.15,.58,.58,.06,24,Math.PI/2);
  p.c('steel',.7,3.2,-.65,.1,.1,.06,12,Math.PI/2);p.b('black',-.4,3.12,-.64,.7,.18,.02);p.col(0,0,2.3,2.5,0,3.4);}


// ----- soft-goods geometry: superellipsoid "soft boxes", draped throws, pleated curtains -----
function superBox(w,h,d,e,ez,pinch,seg,feet){const g=new THREE.SphereGeometry(1,seg||28,Math.round((seg||28)*.75)),p=g.attributes.position,uv=g.attributes.uv,sp=(v,k)=>Math.sign(v)*Math.pow(Math.abs(v),k);
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),X=sp(x,e),Y=sp(y,e);let Z=sp(z,ez);
    if(pinch)Z*=Math.max(.2,1-pinch*Math.pow(Math.abs(X),3)*Math.pow(Math.abs(Y),3)-pinch*.3*(Math.pow(Math.abs(X),8)+Math.pow(Math.abs(Y),8)));
    p.setXYZ(i,X*w/2,Y*h/2,Z*d/2);if(feet)uv.setXY(i,X*w/2+Z*d/4,Y*h/2);else uv.setXY(i,X*.5+.5,Y*.5+.5);}
  g.computeVertexNormals();return g;}
// a fluffed throw pillow, w x h feet across its face and t thick at the centre (face toward +z), centred: a front and a back surface meeting in a
// seam; full and round in the middle, thinning to pointed corners, the sides drawn in a little, and a soft karate-chop dent at the top centre.
// Grid rows bunch toward the edges (sine spacing) and normals come from the indexed surfaces, so it shades smoothly with no facets.
function pillowGeo(w,h,t,o){o=o||{};const N=56,c=o.draw??.07,chop=o.chop??.13,P=[],U=[],I=[],sp=s=>Math.sin(s*Math.PI/2);
  for(const side of [1,-1]){const b=P.length/3;
    for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const u=sp(-1+2*i/N),v=sp(-1+2*j/N),dent=chop*Math.exp(-u*u/.05)*Math.pow(Math.max(0,v),4);
      let x=u*w/2*(1-c*(1-v*v)),y=v*h/2*(1-c*(1-u*u))-dent*h/2,z=side*t/2*Math.pow(Math.max(0,(1-u*u)*(1-v*v)),.42)*(1-.45*dent/Math.max(chop,1e-6)*Math.max(0,v));
      P.push(x,y,z);U.push((u+1)/2,(v+1)/2);}
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=b/1+j*(N+1)+i,b2=a+1,c2=a+N+1,d=c2+1;if(side>0)I.push(a,b2,d,a,d,c2);else I.push(a,d,b2,a,c2,d);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  // the seam: front and back rows meet at the same points, so give both the averaged (outward) normal there
  const Q=g.attributes.position,Nn=g.attributes.normal,M=(N+1)*(N+1);for(let k=0;k<M;k++){const j=Math.floor(k/(N+1)),i=k%(N+1);if(i&&i<N&&j&&j<N)continue;
    let x=Nn.getX(k)+Nn.getX(k+M),y=Nn.getY(k)+Nn.getY(k+M),z=Nn.getZ(k)+Nn.getZ(k+M),l=Math.hypot(x,y,z);
    // (two corners touch only one sliver triangle, whose area rounds to zero: a zero normal turns to NaN in the AO and bloom passes, black blocks,
    // so any normal that comes out short takes the edge's outward direction instead)
    if(l<.5){x=Q.getX(k)/(w/2);y=Q.getY(k)/(h/2);z=0;l=Math.hypot(x,y)||1;}Nn.setXYZ(k,x/l,y/l,z/l);Nn.setXYZ(k+M,x/l,y/l,z/l);}
  for(let k=0;k<Nn.count;k++)if(!(Math.hypot(Nn.getX(k),Nn.getY(k),Nn.getZ(k))>.5))Nn.setXYZ(k,0,0,k<M?1:-1);   // (a last guard: never a zero or NaN normal)
  return g;}
function rotE(ry,lean,roll){const m=new THREE.Matrix4().makeRotationY(ry||0).multiply(new THREE.Matrix4().makeRotationX(lean||0)).multiply(new THREE.Matrix4().makeRotationZ(roll||0));const e=new THREE.Euler().setFromRotationMatrix(m);return [e.x,e.y,e.z];}
function throwGeo(prof,width,amp,seed){const pts=[];for(let i=0;i<prof.length-1;i++){const [z0,y0]=prof[i],[z1,y1]=prof[i+1],n=Math.max(1,Math.ceil(Math.hypot(z1-z0,y1-y0)/.07));for(let k=0;k<n;k++)pts.push([z0+(z1-z0)*k/n,y0+(y1-y0)*k/n]);}pts.push(prof[prof.length-1]);
  const M=Math.ceil(width/.07)+1,N=pts.length,P=[],U=[],I=[];let s=0;
  for(let i=0;i<N;i++){if(i)s+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);const a=pts[Math.max(0,i-1)],b=pts[Math.min(N-1,i+1)];let tz=b[0]-a[0],ty=b[1]-a[1];const tl=Math.hypot(tz,ty)||1;tz/=tl;ty/=tl;
    for(let j=0;j<M;j++){const x=-width/2+width*j/(M-1),r=amp*(Math.sin(x*3.3+s*1.6+seed)*.55+Math.sin(x*7.9-s*1.1+seed*2.3)*.25+Math.sin(s*4.2+seed)*.2)*(.35+.65*Math.min(1,s/1.2));
      P.push(x+Math.sin(s*2.1+seed)*.05,pts[i][1]+tz*r,pts[i][0]-ty*r);U.push(x,s);}}
  for(let i=0;i<N-1;i++)for(let j=0;j<M-1;j++){const a=i*M+j,b=a+1,c=a+M,d=c+1;I.push(a,c,b,b,c,d);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g;}
function curtainGeo(w,h){const M=Math.ceil(w/.05)+1,N=Math.ceil(h/.25)+1,P=[],U=[],I=[];
  for(let i=0;i<N;i++){const y=h*i/(N-1),flare=1+.35*(1-y/h);for(let j=0;j<M;j++){const x=-w/2+w*j/(M-1);P.push(x*flare*.92,y,Math.sin(x/.42*Math.PI*2)*.1*flare+Math.sin(x*1.7+y*.6)*.02);U.push(x,y);}}
  for(let i=0;i<N-1;i++)for(let j=0;j<M-1;j++){const a=i*M+j,b=a+1,c=a+M,d=c+1;I.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g;}
function ovalGeo(rx,rz,th,hole){const s=new THREE.Shape();s.absellipse(0,0,rx,rz,0,Math.PI*2,false,0);if(hole){const h=new THREE.Path();h.absellipse(0,0,rx-hole,rz-hole,0,Math.PI*2,true,0);s.holes.push(h);}
  return new THREE.ExtrudeGeometry(s,{depth:th,bevelEnabled:!hole,bevelThickness:.02,bevelSize:.025,bevelSegments:3,curveSegments:48});}
function legTo(p,mat,a,b,r0,r1){const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize()),e=new THREE.Euler().setFromQuaternion(q);
  p.g(mat,new THREE.CylinderGeometry(r1,r0,L,12),(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,e.x,e.y,e.z);}

function buildFurniture(){
  const e1=E[1],e2=E[2],e3=E[3],e4=E[4];
  const T=(tag,x,y,z,ry,name)=>{const p=P(tag,x,y,z,ry);p._tag=tag;p._grp=new THREE.Box3();FURN.push(p._grp);const h=here();p._owner={key:'FU@'+locKey(h),kind:'furniture',fn:'T',loc:h,label:name||''};
    const k=p._owner.key;INST_N[k]=(INST_N[k]||0)+1;p._inst={key:k+'#'+INST_N[k],n:INST_N[k],okey:k,tag:phTag(tag),ph:PH,buckets:new Map(),cols:[],lights:[],grp:p._grp,dx:0,dz:0,ry:0,ry0:ry||0,ox:x,oz:z};INSTS.push(p._inst);return p;};
  // a wall-mounted piece (mirrors, art): built like T, its origin y the height it hangs at and rw a turn in the wall's plane (radians, counterclockwise as seen
  // from the room); Arrange slides it on the wall (x, y and z along the wall) and turns it about the wall's normal (local +z turned by ry) instead of on the floor
  const TW=(tag,x,y,z,ry,name,rw)=>{const p=T(tag,x,y,z,ry,name);Object.assign(p._inst,{wall:true,oy:y,rw0:rw||0,rw:0,dy:0});return p;};
  // ================= FAMILY ROOM (level 2), styled after the reference photo =================
  const SB=(p,mat,x,y,z,w,h,d,e,ez,o)=>{o=o||{};const [rx,ry,rz]=o.rot||[o.rx||0,0,0];p.g(mat,superBox(w,h,d,e,ez,o.pinch||0,o.seg||26,o.unit?false:true),x,y,z,rx,ry,rz);};
  const pillowAt=(p,mat,x,y,z,ry,s,lean,roll)=>SB(p,mat,x,y,z,s,s,.5,.38,.85,{pinch:.6,seg:30,unit:/Stripe|Chevron/.test(mat),rot:rotE(ry,lean,roll)});
  // rug: ivory shag with broken black stripes and fringed ends
  {const p=T('2',8.0,e2,8.5,0,'geometric shag rug');p.b('rugGeo',0,0,0,79/12,.06,9);}   // 6'7" x 9', the owner's photo (rugGeo)
  // sage sectional, return section along the windows (with the corner seat)
  {const p=T('2',0,e2,0,0,'sectional, window side');
    for(const [x,z] of [[4.8,1.2],[4.8,3.9],[9.2,1.2],[9.2,3.9],[13.75,1.2],[13.75,3.9]])p.c('walnutDark',x,0,z,.075,.05,.3,12);
    SB(p,'olive',9.25,.78,2.85,8.2,.95,2.5,.14,.14);SB(p,'olive',9.275,1.35,1.3,9.35,2.1,.6,.13,.2);SB(p,'olive',13.65,1.35,2.85,.6,2.1,2.5,.2,.13);
    SB(p,'olive',4.875,1.225,2.55,.55,1.85,3.1,.16,.16);
    for(const [a,b] of [[5.15,7.04],[7.04,8.93],[8.93,10.85]]){SB(p,'olive',(a+b)/2,1.51,3.09,b-a-.04,1.98,.52,.2,.6,{rx:-Math.PI/2});SB(p,'olive',(a+b)/2,2.1,1.95,b-a-.05,1.7,.72,.26,.7,{rot:rotE(0,-.12,0)});}
    SB(p,'olive',11.865,1.51,3.09,1.95,1.98,.52,.2,.6,{rx:-Math.PI/2});SB(p,'olive',11.75,2.1,1.95,1.7,1.7,.72,.26,.7,{rot:rotE(0,-.12,0)});
    SB(p,'olive',12.98,2.1,3.2,1.78,1.7,.72,.26,.7,{rot:rotE(-Math.PI/2,-.12,0)});SB(p,'olive',12.98,2.1,1.98,.74,1.7,.74,.3,.3);
    pillowAt(p,'pillowMustard',5.75,2.25,2.6,0,1.55,-.38,.1);pillowAt(p,'pillowTaupe',7.0,2.28,2.62,0,1.6,-.34,-.06);pillowAt(p,'pillowStripe',8.3,2.25,2.6,0,1.55,-.36,.05);
    p.g('knitIvory',throwGeo([[3.45,1.84],[2.75,1.86],[2.42,2.02],[2.33,2.6],[2.24,3.02],[1.98,3.1],[1.62,3.02],[1.32,2.52],[1.05,2.47],[.95,2.0],[.92,1.45]],2.3,.07,1.3),10.4,0,0);}
  // sage sectional, long section along the east wall
  {const p=T('2',0,e2,0,0,'sectional, wall side');
    for(const [x,z] of [[11.05,4.3],[13.75,4.3],[11.05,7.9],[13.75,7.9],[11.05,11.5],[13.75,11.5]])p.c('walnutDark',x,0,z,.075,.05,.3,12);
    SB(p,'olive',12.1,.78,7.625,2.5,.95,7.05,.14,.14);SB(p,'olive',13.65,1.35,7.9,.6,2.1,7.6,.2,.13);SB(p,'olive',12.4,1.225,11.425,3.1,1.85,.55,.16,.16);
    for(const [a,b] of [[4.12,6.46],[6.46,8.8],[8.8,11.13]]){SB(p,'olive',11.865,1.51,(a+b)/2,1.97,b-a-.04,.52,.2,.6,{rx:-Math.PI/2});SB(p,'olive',12.98,2.1,(a+b)/2,b-a-.05,1.7,.72,.26,.7,{rot:rotE(-Math.PI/2,-.12,0)});}
    pillowAt(p,'pillowStripe2',12.3,2.25,5.1,-Math.PI/2,1.55,-.36,.08);pillowAt(p,'pillowRust',12.32,2.22,9.35,-Math.PI/2,1.45,-.4,-.1);pillowAt(p,'pillowChevron',12.3,2.25,10.5,-Math.PI/2,1.55,-.35,.06);
    p.g('knitMustard',throwGeo([[9.9,1.84],[10.6,1.85],[11.05,1.98],[11.17,2.22],[11.42,2.27],[11.7,2.22],[11.8,1.9],[11.85,1.2],[11.93,.5],[12.1,.18]],2.6,.08,4.1),12.15,0,0);}
  // oval oak coffee table on splayed legs, with books, a candle and a sprig in a vase
  {const p=T('2',8.1,e2,7.7,0,'oval coffee table');
    p.g('oakFurn',ovalGeo(1.08,2.02,.07),0,1.33,0,-Math.PI/2,0,0);p.g('oakFurn',ovalGeo(.92,1.82,.16,.07),0,1.17,0,-Math.PI/2,0,0);
    for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]])legTo(p,'oakFurn',[sx*.62,1.24,sz*1.3],[sx*.78,0,sz*1.56],.065,.045);
    p.r('book1',-.12,1.45,.68,.95,.13,.7,.02,.18);p.r('pages',-.12,1.455,.68,.9,.11,.66,.01,.18);p.r('book2',-.08,1.58,.64,.82,.1,.6,.02,-.12);
    p.c('glass',.32,1.45,-.25,.17,.17,.42,24);p.c('ceramicWhite',.32,1.46,-.25,.14,.14,.28,20);p.c('black',.32,1.74,-.25,.006,.006,.05,4);p.s('flame',.32,1.81,-.25,.03,1,1.8,1);
    p.g('ceramicWhite',lathe([[0,0],[.1,0],[.15,.12],[.13,.32],[.07,.44],[.08,.5],[0,.5]],24),-.25,1.45,-.95);
    for(let i=0;i<6;i++){const a=i*1.05,l=.5+.12*(i%3);legTo(p,'plantGreen',[-.25,1.9,-.95],[-.25+Math.cos(a)*.18,1.9+l,-.95+Math.sin(a)*.18],.01,.008);
      for(let k=1;k<4;k++)p.s('plantGreen',-.25+Math.cos(a)*.18*k/3,1.9+l*k/3,-.95+Math.sin(a)*.18*k/3,.06,1,.3,.6);}}
  // tripod floor lamp with a linen drum shade by the window
  {const p=T('2',2.1,e2,1.6,0,'tripod floor lamp');for(const a of [Math.PI/2,Math.PI/2+2.094,Math.PI/2+4.189])legTo(p,'oakLight',[0,4.55,0],[Math.cos(a)*.8,0,Math.sin(a)*.8],.045,.035);
    p.c('blackMetal',0,4.45,0,.08,.08,.25,16);p.c('blackMetal',0,4.7,0,.02,.02,.55,8);p.g('shade',new THREE.CylinderGeometry(.62,.68,.85,48,1,true),0,5.45,0);
    p.g('blackMetal',new THREE.TorusGeometry(.68,.012,6,48),0,5.03,0,Math.PI/2,0,0);p.s('light',0,5.25,0,.12);LAMPS.push({v:p.wp(0,5.25,0),k:'lamp',inst:p._inst});}
  // mantel styling: dark bowl, white vase, trailing pothos
  {const p=T('2',1.75,e2+4.85,7.35,0,'mantel bowl');p.g('ceramicBlack',lathe([[0,0],[.16,0],[.3,.07],[.37,.2],[.35,.22],[.29,.11],[.15,.05],[0,.05]],32),0,0,0);}
  {const p=T('2',1.78,e2+4.85,7.85,0,'mantel vase');p.g('ceramicWhite',lathe([[0,0],[.13,0],[.2,.24],[.17,.6],[.09,.86],[.11,.95],[0,.95]],32),0,0,0);}
  {const p=T('2',1.82,e2+4.85,12.15,0,'trailing pothos');p.g('ceramicWhite',lathe([[0,0],[.19,0],[.23,.42],[.2,.42],[0,.42]],28),0,0,0);
    for(let k=0;k<14;k++){const a=rr(0,6.28),r=rr(0,.2);p.s('plantGreen',Math.cos(a)*r,.48+rr(0,.2),Math.sin(a)*r,.13,1,.3,.75);}
    for(let v=0;v<6;v++){let px=rr(.05,.2),pz=rr(-.25,.25),py=.42;const len=rr(1.4,2.6);for(let t=0;t<len;t+=.16){const nx=Math.min(.36,px+.08),ny=py-.16,nz=pz+rr(-.05,.05);
        legTo(p,'plantGreen',[px,py,pz],[nx,ny,nz],.008,.008);p.s('plantGreen',nx+(Math.floor(t/.16)%2?.07:-.02),ny,nz+(Math.floor(t/.16)%2?.06:-.06),.1,1,.28,.8);px=nx;py=ny;pz=nz;}}}
  // frame TV in art mode
  {const p=P('2',1.735,e2+6.425,9.8,Math.PI/2);p.b('artTV',0,-.9,0,3.35,1.8,.015);}
  // large concentric-arc print above the sofa
  // over the sectional: the owner's jungle-and-waterfalls print, 84" x 40", in a thin oak frame; its bottom 3.2 ft up (about 9" over the
  // sofa's back), its top clear of the beam along this wall (which comes down to 7.38 ft)
  {const p=P('2',13.93,e2+3.2+20/12,6.6,-Math.PI/2);p.b('oakLight',0,-20/12-.06,.04,7+.12,40/12+.12,.12);p.b('artJungle',0,-20/12,.105,7,40/12,.01);}
  // cream linen curtains hung just under the perimeter beam
  {const p=P('2',0,e2,0,0),ht=CEIL[2]-.72-e2;for(const cx of [3.45,12.15])p.g('linen2',curtainGeo(1.7,ht),cx,.04,.6);}
  box('2','blackMetal',2.4,13.4,CEIL[2]-.74,CEIL[2]-.68,.56,.64);for(const x of [2.4,13.4])addGeo('2','blackMetal',new THREE.SphereGeometry(.07,10,8),M(x,CEIL[2]-.71,.6));
  // ceiling beams
  // (in beamWood: the Fine Grained Wood photo of the addition's patio posts)
  for(const z of [0.55,4.6,8.9,13.2,17.5])box('C2','beamWood',0.3,14.2,CEIL[2]-.62,CEIL[2],z-.32,z+.32);
  box('C2','beamWood',0.4,1.05,CEIL[2]-.62,CEIL[2],0.3,19.6);box('C2','beamWood',13.5,14.15,CEIL[2]-.62,CEIL[2],0.3,19.6);
  // recessed cans between the beams, two per bay
  for(const z of [2.575,6.75,11.05,15.35])for(const x of [4.6,10.2])canLight('C2',x,z,CEIL[2]);
  // ================= EXISTING BEDROOM (level 2; the primary bath in the addition's plan 2) =================
  PH='c1';
  {const p=T('2',3.95,e2,26.0,Math.PI/2,'bedroom king bed');bed(p,6.4,6.8,{});}   // (king, 76" x 80"; set half a foot south so the dresser keeps some room)
  for(const z of [21.65,30.35]){const p=T('2',1.25,e2,z,Math.PI/2);nightstand(p);tableLamp(p,0,2.1,-.1,'black');}
  {const p=T('2',5.6,e2,20.55,0);dresser(p,4.4,1.6,2.9,'oakFurn',{rows:3,cols:2});}
  art('2',0.62,e2+7.3,26.0,Math.PI/2,2.6,2.0,'artLandscape','gold');
  PH=null;
  // ================= BATH (level 2): vanity, toilet, shower =================
  {const p=T('2',17.55,e2,25.4,-Math.PI/2);p._tag='2';vanity(p,2.6,1.8,{mat:'doorWhite',tap:'steel'});}
  bathMirror('2',18.25,e2+7.0,25.4,-Math.PI/2,2.0,2.6);
  {const p=T('2',17.72,e2,27.82,-Math.PI/2);toilet(p);}
  showerTileWalls('2',[[13.85,18.25,31.18,31.28],[13.85,13.95,29.0,31.3],[18.15,18.25,29.0,31.3]],e2,e2+7.2);
  box('2','showerTile',13.9,18.2,e2,e2+.12,29.1,31.25);glassPanel('2','x',29.15,13.9,15.6,e2+.15,e2+6.9);
  showerHead('2',16,e2+6.6,31.05,0,-1);
  // ================= MAIN LEVEL: living room =================
  {const p=T('3',22.82,e3,5.73,0,'living room rug');p.b('rugAbstract',0,0,0,13.5,.04,9.5);}   // 13'6" x 9'6", the owner's photo (rugAbstract)
  // the owner's other rugs for this spot, switched with the abstract one by Arrange mode's Model chips (manifest choice "living-rug"):
  // Ruggable Lumi Grid 8x10, West Elm Pierce & Ward Deco Border 9x12, Flowing Lines 9x12, Leni about 8x13 (sizes from the photos' proportions)
  {const p=T('3',22.73,e3,6.23,-0.0175,'living rug, Lumi grid');p.b('rugLumi',0,0,0,10,.04,8);}
  {const p=T('3',22.9,e3,6.57,3.1242,'living rug, Deco border');p.b('rugDeco',0,0,0,12,.04,9);}
  {const p=T('3',22.4,e3,6.4,0,'living rug, Flowing lines');p.b('rugFlow',0,0,0,12,.04,9);}
  {const p=T('3',22.4,e3,6.4,0,'living rug, Leni stripe');p.b('rugLeni',0,0,0,13,.04,8);}
  {const p=T('3',22.4,e3,6.4,0,'living rug, Kilim triangles');p.b('rugTri',0,0,0,10,.04,8);}   // flat-weave kilim of rust, taupe and sky-blue triangles on cream, 8x10 (photo proportions)
  {const p=T('3',22.4,e3,6.4,0,'living rug, Rust check');p.b('rugCheck',0,0,0,10,.04,8);}   // flat-weave check of rust squares in a cream and taupe grid with charcoal crossings, 8x10 (photo proportions)
  {const p=T('3',22.4,e3,6.4,0,'living rug, Green blocks');p.b('rugGreen',0,0,0,12,.04,9);}   // hand-knotted overlapping blocks of sage, moss and olive green, 9x12 (the owner's size)
  {const p=T('3',22.4,e3,6.4,0,'living rug, Brick carve');p.b('rugBrick',0,0,0,12,.05,9);}   // rust pile carved in a brick-bond pattern, 9x12 (relief from the photo)
  {const p=T('3',22.65,e3,5.65,0,'living rug, Scallop jute');p.g('rugScallop',scallopRugGeo(12,9,15,12,.04),0,0,0);}   // braided olive jute with a scalloped edge (15 x 12 scallops, as the photo), 9x12
  {const p=T('3',22.4,e3,6.4,0,'living rug, Dash stripe');p.b('rugDash',0,0,0,12,.05,9);}   // sand pile with carved dashes between thin stripes, 9x12 (relief from the photo)
  {const p=T('3',22.4,e3,6.4,0,'living rug, Gold line');p.b('rugGold',0,0,0,12,.04,9);}   // terracotta flatweave with fine gold lines across the centre and mauve blocks at the ends, 9x12 (texture redrawn after the owner's photo)
  {const p=T('3',22.4,e3,6.4,0,'living rug, Cell lines');p.b('rugCell',0,0,0,12,.05,9);}{const p=T('3',22.4,e3,6.4,0,'living rug, Arc moon');p.b('rugArc',0,0,0,12,.04,9);}   // ivory pile with carved rust cell lines; ivory with navy arcs, a navy half-moon and two rust dots; both 9x12 from the owner's photos
  {const p=T('3',22.05,e3,.3+.2+25.7/24,0,'window bench');strapBench(p);}   // under the living room window (centred on it, 2.4" off the wall, clear of the stool); the swivel chairs stand in front
  {const p=T('3',22.05,e3,.5+21.3/24,0,'window bench, boucle');boucleBench(p);}{const p=T('3',22.05,e3,.5+18.1/24,0,'window bench, linen slab');slabBench(p);}{const p=T('3',22.05,e3,.5+19.5/24,0,'window bench, bolster');bolsterBench(p);}   // the other window benches (manifest choice window-bench), 2.4" off the wall
  {const p=TW('3',28.4,4.55,.3,0,'pebble mirror, right',0);pebbleMirror(p,27/12,66/12,true);}   // pebble mirror (27" x 66", gold) right of the living room window (the left one was removed), 1.5" past its casings (the left one 1.5" from the corner), tops level with its head; TW: Arrange slides them on the wall and turns them in its plane
  {const p=T('3',15.9,e3,11.4,2.23,'satellite floor lamp');satelliteLamp(p,20*Math.PI/180);}
  // over the sofa, on wall W10 (living-side face x 14.45): the owner's ibex print, 48" tall and 66.5" wide (its image's 1.386 ratio), in a
  // thin oak frame, its bottom 3" over the sofa's 38.7" back (top about 6" under the 8 ft ceiling), centred on the sofa
  {const h=4,w=h*684/460,p=P('3',14.47,e3+38.7/12+3/12+h/2,6.58,Math.PI/2);p.b('oakLight',0,-h/2-.05,.04,w+.1,h+.1,.12);p.b('artArches',0,-h/2,.105,w,h,.01);}   // the abstract arches print over the sofa (71.4" x 48", owner's image; it replaced the ibex print)
  // ================= dining =================
  {const p=T('3',37.6,e3,5.4,0,'dining rug');p.b('rugDining',0,0,0,10.2,.04,7.6);}
  {const p=T('3',37.6,e3,5.4,0,'walnut dining table');walnutTable(p,5,3);}   // 60" x 36", the owner's photo
  {const p=T('3',37.6,e3,5.4,0,'transformer dining table');transformerTable(p,20);}   // 65" x 45", its leaf in; the default dining-table choice (manifest dining-table-transformer)
  {const p=T('3',37.6,e3,5.4,0,'transformer round table');transformerTable(p,0);}   // the same table leaf out, 45" round (manifest dining-table-transformer-round)
  // on wall W48 (z 10.6; face 10.35): the sideboard just in front of the chair rail (which stands 0.08 ft off the wall at 31-34"), clear of
  // the plant in the north-east corner, and the hanging shelves centred over it
  {const p=T('3',38.44,e3,10.26-15.5/24,Math.PI,'walnut sideboard');walnutSideboard(p);}
  {const p=T('3',38.44,e3,10.32-11/24,Math.PI,'hanging shelves');hangingShelves(p,5,11/12,[4.4,5.6,6.8],CEIL[3]-e3);shelfDecor(p,[4.4,5.6,6.8]);}
  paperSaucer('3',37.6,5.4,CEIL[3],e3+2.5+32/12,26/12,10/12);   // 26" x 10" saucer bubble lamp, its bottom 32" over the walnut table (the rattan globe and the brass chandelier before)
  // ================= kitchen =================
  const ct=e3+3.0;
  // cabinet fronts, after the listing photo: flat slab doors and drawers with even reveals over a dark backer, brass bar pulls on
  // standoffs, and hollow glass-front cabinets stacked at the top of the uppers. A face runs along x (ax 'x', face at z=f) or along z
  // (ax 'z', face at x=f); s is the direction the face looks (+1 or -1).
  const K=(ax,a0,a1,y0,y1,d0,d1,mat)=>ax==='x'?box('3',mat,a0,a1,y0,y1,Math.min(d0,d1),Math.max(d0,d1)):box('3',mat,Math.min(d0,d1),Math.max(d0,d1),y0,y1,a0,a1);
  const at=(ax,a,y,d)=>ax==='x'?[a,y,d]:[d,y,a];
  const pull=(ax,f,s,a,y,len,dir)=>{const d=f+s*.06,ends=dir==='v'?[[a,y-len/2+.05],[a,y+len/2-.05]]:[[a-len/2+.05,y],[a+len/2-.05,y]];
    for(const [aa,yy] of ends)K(ax,aa-.022,aa+.022,yy-.022,yy+.022,d,d+s*.085,'brass');
    const m=new THREE.Matrix4();if(dir==='h'){if(ax==='x')m.makeRotationZ(Math.PI/2);else m.makeRotationX(Math.PI/2);}
    m.setPosition(...at(ax,a,y,d+s*.105));addGeo('3','brass',new THREE.CylinderGeometry(.022,.022,len,10),m);};
  // kind: 'door' | 'drawer' | 'glass'; p: [pull position along the face, pull height, pull length, 'v'|'h'] or null
  const front=(ax,f,s,a0,a1,y0,y1,kind,p)=>{const g=.022,d0=f+s*.012,d1=f+s*.06;K(ax,a0,a1,y0,y1,f,d0,'cabGap');
    if(kind==='glass'){const w=.16;K(ax,a0+g,a1-g,y0+g,y0+g+w,d0,d1,'cab');K(ax,a0+g,a1-g,y1-g-w,y1-g,d0,d1,'cab');K(ax,a0+g,a0+g+w,y0+g+w,y1-g-w,d0,d1,'cab');K(ax,a1-g-w,a1-g,y0+g+w,y1-g-w,d0,d1,'cab');
      K(ax,a0+g+w,a1-g-w,y0+g+w,y1-g-w,f+s*.034,f+s*.04,'cabGlass');}
    else K(ax,a0+g,a1-g,y0+g,y1-g,d0,d1,'cab');
    if(p)pull(ax,f,s,p[0],p[1],p[2],p[3]);};
  // door pull near the opening edge ('l' = a0 side, 'r' = a1 side), high on base doors, low on uppers; drawer pull centred
  const dp=(a0,a1,side,y,len)=>[side==='l'?a0+.2:a1-.2,y,len||.55,'v'],wp=(a0,a1,y,len)=>[(a0+a1)/2,y,len||Math.min(.75,(a1-a0)*.5),'h'];
  // hollow glass-front cabinet: shell, back, a shelf and a few white pieces of tableware behind the glass
  const glassBox=(ax,f,s,a0,a1,y0,y1)=>{const wall=f-s*1.05;K(ax,a0,a1,y0,y1,wall,wall+s*.05,'cabInner');
    K(ax,a0,a0+.05,y0,y1,wall,f,'cab');K(ax,a1-.05,a1,y0,y1,wall,f,'cab');K(ax,a0,a1,y0,y0+.05,wall,f,'cabInner');K(ax,a0,a1,y1-.05,y1,wall,f,'cab');
    const dm=(wall+f)/2,n=Math.max(1,Math.round((a1-a0)/.7));
    for(let i=0;i<n;i++){const a=a0+(a1-a0)*(i+.5)/n;if(i%2)addGeo('3','ceramicWhite',new THREE.CylinderGeometry(.2,.12,.16,16),M(...at(ax,a,y0+.13,dm)));
      else addGeo('3','ceramicWhite',new THREE.CylinderGeometry(.07,.09,.42,14),M(...at(ax,a,y0+.26,dm)));}};
  // upper column: a solid door below and a glass cabinet above, to the ceiling; cols doors across
  const upper=(ax,f,s,a0,a1,y0,yS,y1,cols,pullSide)=>{K(ax,a0,a1,y0,yS,f-s*1.05,f,'cab');glassBox(ax,f,s,a0,a1,yS,y1);
    for(let i=0;i<cols;i++){const b0=a0+(a1-a0)*i/cols,b1=a0+(a1-a0)*(i+1)/cols,side=cols===2?(i?'l':'r'):pullSide;
      front(ax,f,s,b0,b1,y0,yS,'door',dp(b0,b1,side,y0+.45,.5));front(ax,f,s,b0,b1,yS,y1,'glass',null);}};
  const by0=e3+.38,by1=ct-.15,drawers=(ax,f,s,a0,a1,ys)=>{for(let i=0;i<ys.length-1;i++)front(ax,f,s,a0,a1,ys[i],ys[i+1],'drawer',wp(a0,a1,ys[i+1]-.32));};
  const D3=[by0,e3+1.15,e3+1.98,by1],D2=[by0,e3+1.65,by1],C=CEIL[3];

  // ---- south run under the window (fronts face north, z=29.25)
  box('3','cab',25.7,35.3,e3+.35,ct-.12,29.25,31.3);box('3','black',25.75,35.25,e3,e3+.35,29.4,31.3);
  box('3','quartz',25.7,29.4,ct-.12,ct,29.15,31.3);box('3','quartz',31.0,35.3,ct-.12,ct,29.15,31.3);box('3','quartz',29.4,31.0,ct-.12,ct,29.15,29.6);box('3','quartz',29.4,31.0,ct-.12,ct,30.7,31.3);
  front('x',29.25,-1,25.75,27.72,by0,by1,'door',dp(25.75,27.72,'r',by1-.45));
  front('x',29.25,-1,29.68,30.75,by0,by1,'door',dp(29.68,30.75,'r',by1-.45));front('x',29.25,-1,30.75,31.82,by0,by1,'door',dp(30.75,31.82,'l',by1-.45));
  drawers('x',29.25,-1,31.85,33.5,D3);
  // dishwasher: stainless door, black control strip, bar handle on standoffs
  box('3','steel',27.75,29.65,e3+.38,ct-.15,29.12,29.28);box('3','blackGlass',27.75,29.65,ct-.42,ct-.15,29.115,29.12);
  addGeo('3','steel',new THREE.CylinderGeometry(.035,.035,1.6,10),new THREE.Matrix4().makeRotationZ(Math.PI/2).setPosition(28.7,ct-.62,28.97));for(const x of [27.98,29.42])box('3','steel',x-.03,x+.03,ct-.65,ct-.59,28.97,29.12);
  // undermount sink and faucet
  box('3','steel',29.4,31.0,ct-.75,ct-.11,29.6,30.7);addGeo('3','black',new THREE.CylinderGeometry(.12,.12,.02,14),M(30.2,ct-.1,30.15));
  {const p=T('3',30.2,ct,31.0,0);p.c('black',0,0,0,.09,.11,.15,12);p.c('black',0,.1,0,.05,.05,1.2,8);p.g('black',new THREE.TorusGeometry(.35,.05,8,16,Math.PI),0,1.3,-.35,0,Math.PI/2,0);p.c('black',0,.95,-.7,.05,.05,.35,8);}
  // ---- east run with the cooktop (fronts face west, x=33.5)
  box('3','cab',33.5,35.3,e3+.35,ct-.12,21.9,29.25);box('3','black',33.6,35.3,e3,e3+.35,22,29.25);box('3','quartz',33.4,35.3,ct-.12,ct,21.9,29.25);
  drawers('z',33.5,-1,21.95,23.6,D3);drawers('z',33.5,-1,23.6,25.5,D2);drawers('z',33.5,-1,25.5,27.4,D2);
  front('z',33.5,-1,27.4,29.2,by0,by1,'door',dp(27.4,29.2,'l',by1-.45));
  box('3','blackGlass',33.7,35.1,ct,ct+.03,24.5,26.6);for(const [z,x] of [[25,34.1],[26.1,34.1],[25,34.75],[26.1,34.75]])addGeo('3','steel',new THREE.TorusGeometry(.22,.015,4,20),new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(x,ct+.04,z));
  // ---- uppers: solid doors below, glass-front cabinets above, all the way to the ceiling
  upper('x',30.25,-1,25.7,27.15,e3+4.6,e3+6.9,C-.02,1,'r');        // west of the window
  upper('x',30.25,-1,32.65,35.3,e3+4.6,e3+6.9,C-.02,2);            // east of the window
  upper('z',34.25,-1,21.9,24.35,e3+4.6,e3+6.9,C-.02,2);            // cooktop wall, by the fridge
  upper('z',34.25,-1,24.35,26.75,e3+6.0,e3+6.9,C-.02,2);           // over the cooktop (shorter, above the hood)
  upper('z',34.25,-1,26.75,30.25,e3+4.6,e3+6.9,C-.02,2);           // cooktop wall, by the window
  // warm LED strips under the uppers (they glow in the evening preset)
  for(const [x0,x1] of [[25.75,27.1],[32.7,35.25]])box('3','ledStrip',x0,x1,e3+4.57,e3+4.6,30.35,30.55);
  for(const [z0,z1] of [[21.95,24.3],[26.8,30.2]])box('3','ledStrip',34.35,34.55,e3+4.57,e3+4.6,z0,z1);
  // slim under-cabinet hood: stainless body with a front lip and a light strip underneath
  box('3','hoodSteel',33.95,35.3,e3+5.55,e3+6.0,24.4,26.7);box('3','hoodSteel',33.9,33.98,e3+5.5,e3+5.75,24.4,26.7);box('3','light',34.3,35.1,e3+5.54,e3+5.55,24.7,26.4);
  // backsplash (white subway): counter to the uppers, under and above the window, and up to the hood
  box('3','subway',25.7,27.15,ct,e3+4.6,31.26,31.3);box('3','subway',32.65,35.3,ct,e3+4.6,31.26,31.3);box('3','subway',27.15,32.65,ct,e3+3.45,31.26,31.3);
  box('3','subway',27.15,32.65,e3+7.4,C,31.26,31.3);
  box('3','subway',35.26,35.3,ct,e3+4.6,21.9,31.3);box('3','subway',35.26,35.3,e3+4.6,e3+5.55,24.35,26.75);
  // ---- fridge wall: the fridge, a two-door cabinet above it, a filler panel
  {const p=T('3',34.05,e3,19.8,-Math.PI/2);fridge(p);}
  box('3','cab',32.75,35.3,e3+6.05,C-.02,18.25,21.35);box('3','cab',32.75,35.3,e3,C-.02,21.35,21.9);
  front('z',32.75,-1,18.25,19.8,e3+6.05,C-.02,'door',dp(18.25,19.8,'r',e3+6.45,.45));front('z',32.75,-1,19.8,21.35,e3+6.05,C-.02,'door',dp(19.8,21.35,'l',e3+6.45,.45));
  // ---- west tall wall (fronts face east, x=25.75): a full-height pantry door, a stacked pair of pantry doors, and the oven tower with a
  // door above the double wall oven and a drawer below it
  box('3','cab',23.85,25.75,e3,C-.02,20.6,27.35);box('3','black',25.73,25.76,e3,e3+.35,20.6,27.35);
  front('z',25.75,1,20.65,22.85,by0,C-.04,'door',dp(20.65,22.85,'r',e3+3.8,1.6));
  for(const [a0,a1,side] of [[22.85,24.15,'r'],[24.15,25.45,'l']]){front('z',25.75,1,a0,a1,by0,e3+4.4,'door',dp(a0,a1,side,e3+3.6,.9));front('z',25.75,1,a0,a1,e3+4.4,C-.04,'door',dp(a0,a1,side,e3+4.95,.9));}
  front('z',25.75,1,25.45,27.35,by0,e3+1.36,'drawer',wp(25.45,27.35,e3+1.04));
  front('z',25.75,1,25.45,27.35,e3+5.55,C-.04,'door',wp(25.45,27.35,e3+5.9,.7));
  box('3','steel',25.73,25.8,e3+3.4,e3+5.5,25.55,27.2);box('3','blackGlass',25.79,25.83,e3+3.7,e3+5.0,25.75,27.0);box('3','steel',25.8,25.9,e3+5.2,e3+5.28,25.8,26.95);
  box('3','steel',25.73,25.8,e3+1.4,e3+3.35,25.55,27.2);box('3','blackGlass',25.79,25.83,e3+1.6,e3+2.9,25.75,27.0);box('3','steel',25.8,25.9,e3+3.1,e3+3.18,25.8,26.95);
  // corner base beside the tower
  box('3','cab',23.85,25.75,e3+.35,ct-.12,27.35,31.3);box('3','quartz',23.85,25.85,ct-.12,ct,27.35,31.3);box('3','black',25.6,25.76,e3,e3+.35,27.35,29.25);
  front('z',25.75,1,27.4,29.2,by0,by1,'door',dp(27.4,29.2,'l',by1-.45));
  addCol(23.85,25.75,20.6,31.3,e3,e3+3);addCol(25.7,35.3,29.15,31.3,e3,e3+3);addCol(33.4,35.3,21.9,29.25,e3,e3+3);addCol(32.75,35.3,18.25,21.9,e3,e3+8);
  // bar peninsula toward the living room
  box('3','cab',24.0,27.28,e3+.35,ct-.12,12.75,14.6);box('3','cab',28.47,31.6,e3+.35,ct-.12,12.75,14.6);box('3','cab',27.28,28.47,e3+.35,e3+.92,12.75,14.6);box('3','cab',27.28,28.47,ct-.25,ct-.12,12.75,14.6);box('3','quartz',23.95,31.6,ct-.12,ct,12.7,14.65);
  // kitchen side, after the listing photo (west to east): a drawer over a door, a microwave drawer over a warming drawer, a wine fridge,
  // then two drawer-over-door stacks; dark toe kick; white tile between the counter and the raised bar ledge, with two outlets
  {const F=14.6,yd=by1-.55;box('3','black',24.05,31.6,e3,e3+.35,12.8,14.45);
    for(const [a0,a1,side] of [[24.0,25.25,'r'],[28.5,30.05,'r'],[30.05,31.6,'l']]){front('x',F,1,a0,a1,yd,by1,'drawer',wp(a0,a1,by1-.27,.55));front('x',F,1,a0,a1,by0,yd,'door',dp(a0,a1,side,yd-.4,.5));}
    // microwave drawer: stainless body, black glass window and touch strip, no handle; warming drawer below with a bar handle
    const m0=25.28,m1=27.22,yM=ct-1.25;box('3','cabGap',25.25,27.25,by0,by1,F,F+.012);
    box('3','steel',m0,m1,yM,by1-.02,F,F+.07);box('3','blackGlass',m0+.18,m1-.18,yM+.15,by1-.32,F+.07,F+.075);box('3','blackGlass',m0+.1,m1-.1,by1-.25,by1-.08,F+.07,F+.075);
    box('3','steel',m0,m1,by0+.02,yM-.04,F,F+.07);addGeo('3','steel',new THREE.CylinderGeometry(.03,.03,1.5,10),new THREE.Matrix4().makeRotationZ(Math.PI/2).setPosition((m0+m1)/2,yM-.32,F+.16));
    for(const x of [m0+.25,m1-.25])box('3','steel',x-.025,x+.025,yM-.345,yM-.295,F+.07,F+.16);
    // wine fridge: stainless frame, tinted glass door with racks and bottle ends behind, a drawer below
    const w0=27.28,w1=28.47,yW=e3+.92;box('3','cabGap',27.25,28.5,by0,by1,F,F+.012);front('x',F,1,27.25,28.5,by0,yW,'drawer',wp(27.25,28.5,yW-.25,.55));
    box('3','black',w0+.05,w1-.05,yW+.02,by1-.05,F-1.4,F-1.38);box('3','cabGlass',w0+.12,w1-.12,yW+.12,by1-.18,F+.02,F+.06);
    box('3','steel',w0,w0+.12,yW,by1,F+.02,F+.06);box('3','steel',w1-.12,w1,yW,by1,F+.02,F+.06);box('3','steel',w0,w1,yW,yW+.12,F+.02,F+.06);box('3','steel',w0,w1,by1-.18,by1,F+.02,F+.06);
    for(let k=0;k<4;k++){const y=yW+.28+k*.38;box('3','walnutDark',w0+.1,w1-.1,y-.02,y,F-1.3,F-.05);for(const x of [w0+.35,w0+.6,w0+.85])addGeo('3',k%2?'blackGlass':'leather',new THREE.CylinderGeometry(.11,.11,.9,10),new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(x,y+.12,F-.6));}
    // tile backsplash up to the bar ledge, and two outlets
    box('3','subway',24.0,31.6,ct,e3+3.36,12.75,12.79);for(const x of [26.0,29.6])box('3','ceramicWhite',x-.1,x+.1,ct+.12,ct+.3,12.79,12.81);}
  box('3','wall',24.0,31.6,e3,e3+3.36,12.45,12.75);box('3','barTile',24.0,31.6,e3+.3,e3+3.36,12.42,12.45);box('3','trim',24.0,31.6,e3,e3+.3,12.4,12.45);
  box('3','wall',23.97,24.0,e3+.3,e3+3.36,12.45,12.75);box('3','trim',23.95,24.0,e3,e3+.3,12.42,12.75);box('3','quartz',23.85,31.6,e3+3.36,e3+3.48,11.75,12.95);addCol(23.85,31.6,11.75,14.65,e3,e3+3.6);
  for(const x of [25.2,27.6,30.0])pendantCone('C3',x,13.3,CEIL[3],e3+5.15);
  flushDrum('C3',29.7,22.5,CEIL[3],.9);KITCHEN_LIGHTS.drum=new THREE.Vector3(29.7,CEIL[3]-.55,22.5);
  // (the house's plants are imported models now: assets/models/manifest.json, plant-*)
  {const p=T('3',27.7,ct,30.95,0);p.c('ceramicWhite',0,0,0,.22,.18,.35,12);for(let i=0;i<7;i++)p.s('pillowOchre',.12*Math.cos(i),.45+.06*(i%3),.12*Math.sin(i),.08);}
  // ================= foyer & hall =================
  schoolhouse('C3',21.0,28.8,CEIL[3]);schoolhouse('C3',21.3,16.0,CEIL[3]);
  // upper-floor bedrooms: a ceiling fan with a light, centred in each room, and no other ceiling lights
  ceilingFan('C4',6.25,6.7,CEIL[4]);ceilingFan('C4',6.25,23.85,CEIL[4]);
  // ================= FOUR-SEASONS ROOM, gallery, suite (level 2, new) =================
  PH='a';
  // recessed cans as in the family room, in two of the bays between the beams, square to the sloped ceiling (its underside, 0.55 under the roof line)
  for(const z of [3.3,8.5])for(const x of [-17.5,-11.4,-5.3])canLight('C2',x,z,addRoofY(z)-.55,-Math.atan(addRoofY(z+.5)-addRoofY(z-.5)));
  {const p=T('2',-11.4,e2,3.7,0,'four-seasons rug');p.b('rugLiving',0,0,0,9,.04,7);}
  {const p=T('2',-18.6,e2,8.6,0,'reading nook rug');p.c('rugTeddy',0,0,0,2.5,2.5,.035,48);}   // a 5' round rug under the recliner and ottoman
  {const p=T('2',-11.4,e2,7.5,Math.PI,'four-seasons sofa');sofa(p,8.2,3.0,{mat:'fabricGrey',pillows:['pillowBlue','pillowOchre','pillowCream']});}
  {const p=T('2',-14.3,e2,0.4,.25,'four-seasons armchair 1');loungeChair(p,'fabricCream');} {const p=T('2',-8.5,e2,0.4,-.25,'four-seasons armchair 2');loungeChair(p,'fabricCream');}   // (each also offers the living room's chair models: manifest choices fs-chair-1 and -2)
  // along the suite wall (W76, both plans): a floor-to-ceiling walnut bookcase on the west 60% with an Eames-style lounge chair and
  // ottoman as a reading nook (or open shelving: manifest choice fs-bookcase), and a wet bar (wine fridge, no sink; walnut, or birch plywood with the open shelving) on the rest, up to the gallery
  {const h=addRoofY(11.5)-.45-e2+.02;{const p=T('2',-16.3,e2,12.7,0,'four-seasons bookcase');bookWall(p,9.8,h,1.17);}{const p=T('2',-16.3,e2,12.7,0,'four-seasons open shelving');openShelves(p,9.8,h);}{const p=T('2',-11.4,e2,12.7,0,'four-seasons wet bar');wetBar(p,6.5,h,'walnutMid');}{const p=T('2',-11.4,e2,12.7,0,'four-seasons wet bar, birch');wetBar(p,6.5,h,'birchPly');}}   // (one wet bar shows: birch with the open shelving, walnut otherwise; manifest fs-bookcase hidePieces)
  {const p=T('2',-19.1,e2,9.3,Math.PI-.35,'reading lounge chair');eamesLounge(p);} {const p=T('2',-18.28,e2,7.05,Math.PI-.35,'lounge ottoman');eamesOttoman(p);}
  // ---------- plan 1: the suite (entry, walk-in closet, primary bedroom and bath) ----------
  PH='1';
  art('2',-2.45,e2+6.3,18.18,Math.PI,2.2,1.6,'artLandscape','gold');
  // closet rods & shelves
  for(const z of [13.15,18.15]){const s=z<15?1:-1;box('2','doorWhite',-21.2,-12.9,e2+5.6,e2+5.7,z,z+s*1.3);addGeo('2','steel',new THREE.CylinderGeometry(.04,.04,8.2,8),new THREE.Matrix4().makeRotationZ(Math.PI/2).setPosition(-17.05,e2+5.4,z+s*.8));
    for(let x=-20.8;x<-13.4;x+=.55)box('2',['linen','doorGrey','pillowBlue','fabricCream'][Math.floor(Math.abs(x*7))%4],x,x+.3,e2+2.4,e2+5.3,z+s*.45,z+s*1.25);}
  {const p=T('2',-7.75,e2,13.4,0);p.r('oakFurn',0,1.4,0,3.2,.2,1.1,.04);for(const s of [-1,1])p.b('oakFurn',s*1.4,0,0,.15,1.4,1.0);}
  // primary bedroom (on the outside walls): the bed against the bath wall facing the west window, a dresser under that window
  {const p=T('2',-11.25,e2,26.2,-Math.PI/2,'primary bed');bed(p,6.4,7.0,{head:'fabricGrey',throw:'linen'});}
  for(const z of [22.0,30.4]){const p=T('2',-8.35,e2,z,-Math.PI/2,'primary nightstand');nightstand(p,'walnutDark');tableLamp(p,0,2.1,-.1,'ribbed');}
  {const p=T('2',-15.8,e2,26.2,-Math.PI/2,'bed bench');p.r('linen',0,1.3,0,4.8,.35,1.4,.12);for(const s of [-1,1])p.b('walnutDark',s*2.2,0,0,.12,1.3,1.2);}
  {const p=T('2',-20.35,e2,26.15,Math.PI/2,'primary dresser');dresser(p,4.6,1.7,2.9,'walnutDark',{rows:3,cols:2});}
  art('2',-7.75,e2+7.5,26.2,-Math.PI/2,3.2,2.2,'artBotanical','gold');
  {const p=T('2',-13.0,e2,26.2,0,'primary suite rug');p.b('rugFamily',0,0,0,8,.04,10);}
  // primary bath (beside the existing bedroom): a 61" double vanity and the toilet on the east wall, and a curbless glassed wet room in dark
  // grey tile under the frosted window, with a 60" x 30" freestanding tub along the south wall; the shower head and the way in are on the
  // bedroom-wall side
  {const p=T('2',-1.25,e2,21.25,-Math.PI/2,'double vanity');p._tag='2';vanity(p,5.1,1.9,{mat:'cab',sinks:2});}
  for(const z of [19.97,22.53])bathMirror('2',-0.35,e2+7.2,z,-Math.PI/2,1.8,2.6);
  {const p=T('2',-1.37,e2,24.95,-Math.PI/2,'toilet');toilet(p);}
  {const dk='showerTileDark';showerTileWalls('2',[[-7.3,-4.75,32.1,32.2],[-1.75,-0.3,32.1,32.2],[-7.3,-7.2,26.4,32.2],[-0.4,-0.3,26.4,32.2]],e2,e2+7.6,dk);showerTileWalls('2',[[-4.75,-1.75,32.1,32.2]],e2,e2+2.0,dk);showerTileWalls('2',[[-4.75,-1.75,32.1,32.2]],e2+6.8,e2+7.6,dk);
    box('2',dk,-7.25,-0.35,e2,e2+.04,26.45,32.15);}glassPanel('2','x',26.4,-4.8,-0.35,e2+.05,e2+7.0);showerHead('2',-7.2,e2+6.8,28.0,1,0);
  {const p=T('2',-4.65,e2,30.6,0,'freestanding tub');p.g('porcelain',ovalGeo(2.5,1.25,1.85,.16),0,0,0,-Math.PI/2);p.g('porcelain',ovalGeo(2.4,1.15,.5),0,0,0,-Math.PI/2);
    p.c('steel',2.85,0,0,.06,.07,3.1,12);p.c('steel',2.52,2.7,0,.04,.04,.7,10,0,Math.PI/2);p.c('steel',2.2,2.8,0,.05,.05,.25,10);p.col(0,0,5.3,2.6,0,1.85);}
  // ---------- plan 2 (the owner's office plan): office and primary bedroom in the addition, the old bedroom made the primary bath ----------
  PH='2';
  // office: desk under the west window with a desk chair, a reading chair and side table in the corner, a long low credenza on the south wall
  {const p=T('2',-19.9,e2,17.6,Math.PI/2,'office desk');p.r('walnutWarm',0,2.35,0,4.6,.13,2.0,.03);p.b('walnutWarm',1.35,1.75,-.05,1.5,.6,1.8);
    for(const [x,z] of [[-2.2,-.88],[-2.2,.88],[2.2,-.88],[2.2,.88]])p.b('blackMetal',x,0,z,.12,2.35,.12);p.b('blackMetal',-.45,1.95,-.88,3.4,.4,.06);
    p.b('black',-.3,2.48,.15,1.15,.04,.8);p.b('black',-.3,2.52,-.25,1.15,.75,.04,-.25);tableLamp(p,1.55,2.48,-.55,'black');p.col(0,0,4.6,2.0,0,2.5);}
  {const p=T('2',-17.9,e2,17.6,-Math.PI/2,'desk chair');p.c('blackMetal',0,.12,0,.05,.05,1.05,10);
    for(let i=0;i<5;i++){const a=i*Math.PI*2/5;p.b('blackMetal',Math.sin(a)*.5,.08,Math.cos(a)*.5,.09,.07,1.0,a);p.c('black',Math.sin(a)*.95,0,Math.cos(a)*.95,.07,.07,.12,10);}
    p.r('leather',0,1.2,.05,1.65,.3,1.6,.12);p.r('leather',0,1.55,-.78,1.55,1.6,.24,.12);p.b('blackMetal',0,1.15,-.7,.12,.5,.12);p.col(0,0,2.0,2.0,0,3.2);}
  {const p=T('2',-19.4,e2,14.6,Math.PI/4,'office reading chair');loungeChair(p,'fabricCream');}
  {const p=T('2',-17.1,e2,13.75,0,'office side table');p.c('blackMetal',0,0,0,.4,.42,.05,24);p.c('blackMetal',0,.05,0,.06,.06,1.7,10);p.c('walnutWarm',0,1.75,0,.72,.72,.08,32);p.col(0,0,1.45,1.45,0,1.85);}
  {const p=T('2',-11.05,e2,20.15,Math.PI,'office credenza');dresser(p,10.0,1.3,2.3,'walnutWarm',{rows:2,cols:5,pull:'blackMetal'});}
  art('2',-11.05,e2+5.4,20.75,Math.PI,4.4,2.4,'artLandscape','oakLight');
  {const p=T('2',-11.6,e2,16.6,0,'office rug');p.b('rugLiving',0,0,0,8,.04,5);}
  // primary bedroom: the bed against the office wall between nightstands, a dresser on the east wall, two chairs by the windows
  {const p=T('2',-11.8,e2,25.0,0,'primary bed');bed(p,6.4,7.0,{head:'fabricGrey',throw:'linen'});}
  for(const x of [-16.15,-7.45]){const p=T('2',x,e2,22.0,0,'primary nightstand');nightstand(p,'walnutDark');tableLamp(p,0,2.1,-.1,'ribbed');}
  {const p=T('2',-1.15,e2,26.0,-Math.PI/2,'primary dresser');dresser(p,4.6,1.7,2.9,'walnutDark',{rows:3,cols:2});}
  for(const [x,ry] of [[-5.7,Math.PI+.3],[-2.5,Math.PI-.3]]){const p=T('2',x,e2,30.0,ry,'primary bedroom armchair');loungeChair(p,'fabricCream');}
  art('2',-11.8,e2+6.0,21.25,0,4.0,2.0,'artBotanical','gold');
  {const p=T('2',-11.8,e2,26.4,0,'primary bedroom rug');p.b('rugFamily',0,0,0,10,.04,8);}
  // primary bath (the old bedroom, the owner's layout): the toilet on the family-room wall, two 33.5" x 22" vanities facing
  // each other (the hall-side one flush in the old closet's corner), and a curbless glassed wet room across the window wall with a
  // 60" x 30" freestanding tub along the bath closet (its floor filler on the room side) and an open shower on the hall side
  {const p=T('2',9.4,e2,20.9,0,'toilet');toilet(p);}
  for(const [x,ry] of [[5.32,Math.PI/2],[12.48,-Math.PI/2]]){const p=T('2',x,e2,24.75,ry,'vanity');p._tag='2';vanity(p,2.8,1.83,{mat:'cab',sinks:1});}
  bathMirror('2',4.45,e2+7.0,24.75,Math.PI/2,1.9,2.6);bathMirror('2',13.35,e2+7.0,24.75,-Math.PI/2,1.9,2.6);
  showerTileWalls('2',[[4.4,4.5,26.2,31.3],[13.3,13.4,26.2,31.3],[4.4,5.7,31.2,31.3],[10.3,13.4,31.2,31.3]],e2,e2+7.2);showerTileWalls('2',[[5.7,10.3,31.2,31.3]],e2,e2+2.6);
  box('2','showerTile',4.4,13.4,e2,e2+.04,26.2,31.3);glassPanel('2','x',26.2,4.5,8.0,e2+.05,e2+6.9);glassPanel('2','x',26.2,10.0,13.3,e2+.05,e2+6.9);showerHead('2',13.3,e2+6.8,28.75,-1,0);
  {const p=T('2',5.8,e2,28.75,Math.PI/2,'freestanding tub');p.g('porcelain',ovalGeo(2.5,1.25,1.85,.16),0,0,0,-Math.PI/2);p.g('porcelain',ovalGeo(2.4,1.15,.5),0,0,0,-Math.PI/2);
    p.c('steel',0,0,1.6,.06,.07,3.1,12);p.c('steel',0,2.7,1.27,.04,.04,.7,10,Math.PI/2);p.c('steel',0,2.8,.95,.05,.05,.25,10);p.col(0,0,5.3,2.6,0,1.85);}
  // bath closet: shelf, rod and clothes along its west wall
  box('2','doorWhite',0.3,2.3,e2+5.6,e2+5.7,23.4,31.3);addGeo('2','steel',new THREE.CylinderGeometry(.04,.04,7.9,8),new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(1.3,e2+5.4,27.35));
  for(let z=23.7;z<31.0;z+=.55)box('2',['linen','doorGrey','pillowBlue','fabricCream'][Math.floor(Math.abs(z*7))%4],0.9,1.7,e2+2.4,e2+5.3,z,z+.3);
  PH=null;
  // ================= THE PATIO AS IT STANDS (current state; under the four-seasons room once it is built) =================
  // grey-brown wicker sofa and two armchairs with white cushions round a wood coffee table on a blue and white rug (the listing photo)
  PH='c';{const py=-16.05;{const p=T('1',-14.6,py,0.9,0,'patio rug');p.b('rugLiving',0,0,0,7.4,.04,5.6);}
    {const p=T('1',-14.6,py,3.6,Math.PI,'patio wicker sofa');sofa(p,6.6,2.8,{mat:'wicker',pillows:['fabricCream','fabricCream']});}
    {const p=T('1',-16.7,py,-1.4,.12,'patio wicker armchair');loungeChair(p,'wicker');}{const p=T('1',-12.5,py,-1.4,-.12,'patio wicker armchair');loungeChair(p,'wicker');}
    coffeeTable(T('1',-14.6,py,1.0,0,'patio coffee table'),3.6,1.9);
    {const p=T('1',-10.4,py,-2.2,0,'patio planter');plant(p,0,0,0,'tall');}}PH=null;
  // ================= LEVEL 4 BATHS (fixtures only) =================
  {const p=T('4',16.45,e4,20.6,-Math.PI/2);p._tag='4';vanity(p,1.9,1.6,{mat:'doorWhite',tap:'steel'});}bathMirror('4',17.08,e4+7.0,20.6,-Math.PI/2,1.6,2.4);
  {const p=T('4',16.5,e4,22.6,-Math.PI/2);toilet(p);}
  tub('4',12.4,17.1,24.3,26.6,e4);showerTileWalls('4',[[12.4,17.1,26.55,26.6]],e4+1.7,e4+7);showerHead('4',12.65,e4+6.4,25.4,1,0);
  {const p=T('4',13.2,e4,27.75,0);p._tag='4';vanity(p,1.6,1.5,{mat:'doorWhite',tap:'steel'});}
  {const p=T('4',14.85,e4,27.95,0);toilet(p);}
  showerTileWalls('4',[[15.8,18.25,31.25,31.3],[18.2,18.25,27.0,31.3]],e4,e4+7);box('4','showerTile',15.8,18.25,e4,e4+.12,27,31.3);
  glassPanel('4','z',15.8,27.1,31.25,e4+.15,e4+6.9);showerHead('4',18.1,e4+6.4,29.2,-1,0);
  // upper-floor primary bedroom, a nursery (owner's layout; colours and feel from the inspiration photo). The recliner, crib and daybed
  // are imported models (assets/models/manifest.json)
  // an 8' x 10' rug, its long side across the room, under the front of the crib, recliner and daybed
  // (its pattern: the owner's charcoal floral rug, assets/textures/rug_floral_charcoal_8x10.jpg)
  {const p=T('4',6.25,e4,26.4,0,'8x10 charcoal floral rug');p.b('rugNurseryBig',0,0,0,10,.03,8);}
  // two-column toy cubbies under the west window, beside the closets (their back to the wall)
  {const p=T('4',.78,e4,18.75,-Math.PI/2,'light-oak toy cubbies with fabric bins'),cols=2,t=.07,W=2*1.38+t,H=2.0,D=.95;
    p.b('oakLight',0,0,0,W,t,D);p.b('oakLight',0,H-t,0,W,t,D);p.b('oakLight',0,H/2-t/2,0,W,t,D);p.b('oakLight',0,0,D/2-.03,W,H,.06);
    for(let k=0;k<=cols;k++)p.b('oakLight',-W/2+t/2+k*(W-t)/cols,0,0,t,H,D);
    const bins=[['fabricCream',0,0],['olive',1,0],['linen2',0,1]],cw=(W-t)/cols;
    for(const [m,c,r] of bins)p.r(m,-W/2+t+cw*(c+.5)-t/2,t+.02+r*(H/2),-.06,cw-.2,H/2-t-.22,D-.2,.05);
    p.col(0,0,W,D,0,H);}
  // Babyletto Gelato 3-drawer changer dresser (33.5" W x 19.25" D x 36.5" H with its removable changing tray, babyletto.com), all in the
  // crib's honey wood (cribWood): a case with softly rounded edges on four short round feet with gold tips, three drawer fronts with a
  // pair of round knobs each, and the empty tray on top. Against the front wall under
  // the front window (the bathroom door, in the corner beyond it, keeps its swing clear); a second one in the bedroom across the hall,
  // against its rear wall under the window (the crib takes its north wall), facing into the room
  for(const [x,z,ry,nm] of [[8.4,30.5,0,'Babyletto Gelato 3-drawer changer dresser, honey wood'],[6.9,1.15,Math.PI,'Babyletto Gelato changer dresser, second bedroom']]){
    const p=T('4',x,e4,z,ry,nm),W=33.5/12,D=19.25/12,H=36.5/12,leg=.36,top=34.5/12,zf=-D/2;
    p.r('cribWood',0,leg,0,W,top-leg,D,.09);
    const d0=leg+.12,d1=top-.12,gap=.035,dh=(d1-d0-2*gap)/3;
    for(let i=0;i<3;i++){const y=d0+i*(dh+gap);p.r('cribWood',0,y,zf-.03,W-.24,dh,.07,.025);
      for(const kx of [-W*.25,W*.25])p.c('cribWood',kx,y+dh/2-.06,zf-.12,.065,.055,.12,20,Math.PI/2);}
    for(const sx of [-1,1])for(const sz of [-1,1]){const x=sx*(W/2-.22),z=sz*(D/2-.2);p.c('cribWood',x,.05,z,.075,.055,leg-.05,18);p.c('gold',x,0,z,.056,.056,.06,18);}
    const tw=32.5/12,td=17.5/12,rh=H-top,rw=.07;p.r('cribWood',0,top,0,tw,.05,td,.02);
    for(const sz of [-1,1])p.r('cribWood',0,top,sz*(td/2-rw/2),tw,rh,rw,.03);for(const sx of [-1,1])p.r('cribWood',sx*(tw/2-rw/2),top,0,rw,rh,td,.03);
    p.col(0,0,W,D,0,H);}
  // second bedroom: an 8' x 10' rug, its long side along the room, under the front of the crib (an imported model, on the north wall) and
  // the changer dresser; its pattern is the owner's confetti-check rug, assets/textures/rug_confetti_check_8x10.jpg
  {const p=T('4',4.9,e4,6.4,0,'8x10 confetti check rug');p.b('rugCheck',0,0,0,8,.03,10);}
  cap('3',32.8,35.3,18.3,21.3,0,6);cap('3',23.85,25.75,20.6,27.35,0,7.6);cap('3',32.75,35.3,21.35,21.9,0,7.95);
  cap('2',0.3,1.6,7.0,12.6,e2,CEIL[2]);cap('X',-1.85,-0.3,6.9,12.9,-17,18.2);
  // ================= LOWER LEVEL: laundry & mechanicals =================
  // sitting room (listing photos): a brass sputnik light with ten globe bulbs; teddy rugs in it and the room past the cased opening, 8 in
  // from the walls (built like floors, so the photo texture tiles at its real size)
  {const p=T('1',25.3,e1,6.15,0,'sitting room teddy rug');p.g('rugTeddy',boxFt(20.8-16/12,.05,11.7-16/12),0,.025,0);}
  {const p=T('1',40.2,e1,4.65,0,'side room teddy rug');p.g('rugTeddy',boxFt(8.2-16/12,.05,8.7-16/12),0,.025,0);}
  {const yc=CEIL[1],x=25.1,z=6.2,yh=yc-1.45;LAMPS.push({v:new THREE.Vector3(x,yh,z),k:'chandelier'});const p=P('C1',x,0,z,0,'sitting room light');
    p.c('brass',0,yc-.05,0,.22,.22,.05,16);p.c('brass',0,yh,0,.03,.03,yc-yh,8);p.g('brass',new THREE.SphereGeometry(.1,14,10),0,yh,0);
    for(let i=0;i<10;i++){const az=i*Math.PI/5+.2,el=(i%2?.38:-.3)+(i%3-1)*.12,L=1.05+(i%3)*.18,dx=Math.cos(el)*Math.cos(az)*L,dy=Math.sin(el)*L,dz=Math.cos(el)*Math.sin(az)*L;
      beam('C1','brass',[x,yh,z],[x+dx,yh+dy,z+dz],.035,.035);p.c('brass',dx*1.02,yh+dy*1.02-.04,dz*1.02,.045,.045,.08,8);p.g('light',new THREE.SphereGeometry(.15,14,10),dx*1.1,yh+dy*1.1,dz*1.1);}}
  // home theatre mock-up (the user's photo) on the sitting room's west wall, W19 (inside face x 14.9, z 0.3 to 12.0): a 100" 16:9 ALR screen
  // (picture 87.2" x 49") centred on it, 2.4 ft up; a long low console under it, its top slab flush with the two-drawer body, on slim black
  // legs; an ultra-short-throw laser projector on the console (bronze fabric grille round three sides, brushed top, the rear lid tilted open
  // over the lens, which faces the screen). Each faces the room (+x); their backs are local -z.
  {const zc=6.15;
    {const p=T('1',15.0,e1,zc,Math.PI/2,'ALR projector screen'),w=87.2/12,h=49/12,f=.05;p.b('black',0,2.4,0,w+2*f,h+2*f,.12);p.b('alrScreen',0,2.4+f,.061,w,h,.004);}
    {const p=T('1',15.0+.1+.78,e1,zc,Math.PI/2,'media console'),L=8.4,D=1.45,y0=.42,y1=1.13;
      for(const [x,z] of [[-L/2+.6,-D/2+.3],[L/2-.6,-D/2+.3],[-L/2+.6,D/2-.3],[L/2-.6,D/2-.3]])p.c('blackMetal',x,0,z,.04,.04,y0,10);
      p.b('blackMetal',0,y0-.03,0,L-1.0,.03,D-.5);p.b('consoleWalnut',.05,y0,0,L,y1-y0,D);
      p.b('consoleWalnut',.05,y1+.02,0,L,.12,D);p.b('black',.05,y1,0,L-.4,.02,D-.2);   // the top slab, flush with the body, floating on a shadow line
      for(const s of [-1,1]){p.b('consoleWalnut',.05+s*L/4,y0+.06,D/2,L/2-.08,y1-y0-.12,.02);p.b('black',.05+s*(L/2-.6),y0+.5,D/2+.012,.5,.025,.01);}   // drawer fronts, finger pulls
      p.b('black',.05,y0+.04,D/2+.006,.025,y1-y0-.08,.01);}
    {const p=T('1',15.95,e1+1.27,zc,Math.PI/2,'UST laser projector'),W=1.75,D=1.15;
      for(const [x,z] of [[-W/2+.15,-D/2+.15],[W/2-.15,-D/2+.15],[-W/2+.15,D/2-.15],[W/2-.15,D/2-.15]])p.c('black',x,0,z,.05,.05,.025,12);
      p.r('projGrille',0,.025,0,W,.29,D,.035);p.b('black',0,.31,0,W-.01,.014,D-.01);p.r('projBody',0,.32,0,W,.1,D,.03);
      p.b('tvScreen',0,.418,-D/2+.24,W*.62,.012,.3);p.b('steel',0,.421,D/2-.13,.22,.004,.05);
      const a=.38,zh=-D/2+.42,L=.4;p.g('projBody',new THREE.BoxGeometry(W*.66,.025,L),0,.43+Math.sin(a)*L/2,zh-Math.cos(a)*L/2,a,0,0);}}
  // washer and dryer side by side against the laundry's west wall (W18, x 18.5), facing into the room
  {const p=T('1',20.1,e1,29.9,Math.PI/2,'washer');washer(p,false);} {const p=T('1',20.1,e1,27.5,Math.PI/2,'dryer');washer(p,true);}
  for(const inst of INSTS){const b=inst.grp;if(b.isEmpty())continue;const h=b.max.y-b.min.y,a=(b.max.x-b.min.x)*(b.max.z-b.min.z);if(h<.35||a>140||a<.04)continue;
    const r=[b.min.x+.08,b.max.x-.08,b.min.z+.08,b.max.z-.08];inst.cols.push({c:phase(inst.ph,()=>addCol(r[0],r[1],r[2],r[3],b.min.y,b.max.y)),r});}   // (in the piece's house state)
}
