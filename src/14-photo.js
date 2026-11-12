// 14-photo.js: "Photo for Gemini": a photographic capture of the walk view, to paste into Gemini (Nano Banana) with the house-photoreal skill
"use strict";
// ================= PHOTO FOR GEMINI =================
// The walk view, re-shot the way an interior photographer would: a 20 mm full-frame lens (3:2, a wide interior view), the camera levelled at 4.5 ft with a
// vertical lens shift that keeps the framing the walker had (so verticals stay straight), everything in focus (no depth of field,
// colour fringing or vignette, which an image model can mistake for real detail), rendered off screen at 2048 x 1365 with the full Ultra
// pipeline and its whole accumulation, and the room-light probes built first. The PNG goes to the clipboard (and can be downloaded), and
// "shot notes" describe the room, the furniture in view, the light (the camera's compass direction, the sun relative to it, and for each of the
// room's windows whether direct sun comes through, which way the beams travel and where the patches land, from rays against the scene)
// and the real materials in view (a grid of rays through the frame, each surface's MAT key or model "material" put into words), for Gemini.
const PHOTO={busy:false,W:2048,H:1365,lensMM:20,eye:4.5,blob:null,url:null,notes:'',name:'house.png'};
const photoRaf=()=>new Promise(r=>requestAnimationFrame(()=>r()));
const LIGHT_NOTES={morning:'Early morning: crisp, clean sunlight and a clear blue sky; the room\'s ambient light is slightly cool.',
  midday:'Midday: bright, high sun with crisp shadows; neutral-to-cool daylight.',
  afternoon:'Afternoon: warm sunlight and soft natural daylight; the ambient skylight is slightly cool.',
  golden:'Golden hour: low, warm orange sun, long soft shadows, glowing highlights.',
  dusk:'Evening: deep blue dusk outside the windows; inside, the warm lamps and ceiling lights are on and are the main light, with a soft cool glow from the windows.'};
// the photographic camera: level, 20 mm on a 36 x 24 mm frame, lens shift up or down to where the walker was looking
function photoCamera(){const W=PHOTO.W,H=PHOTO.H,t=12/PHOTO.lensMM,c=Math.max(-.45,Math.min(.45,Math.tan(WLK.pitch))),k=Math.abs(c)/(2*t);
  const H2=Math.round(H*(1+2*k)),y=c>0?0:H2-H,T=t*H2/H,cam=new THREE.PerspectiveCamera(2*Math.atan(T)*180/Math.PI,W/H2,.25,650);
  cam.position.set(WLK.x,WLK.f+PHOTO.eye,WLK.z);cam.rotation.set(0,WLK.yaw,0,'YXZ');cam.userData.shift={H2,y};cam.updateProjectionMatrix();cam.updateMatrixWorld();
  // a stand-in with the photo's own frustum (no shift bookkeeping), for picking what is in view
  const fc=cam.clone();fc.setViewOffset(W,H2,0,y,W,H);fc.updateProjectionMatrix();fc.updateMatrixWorld();return {cam,fc};}
function photoRoom(){const w=whereText();return w||'the house';}
// the room the walker stands in (its rectangles: a room can be several), or null outside
function photoRoomRects(){let best=null;for(const r of SPEC.rooms){const e=E[r.lv];if(WLK.x>=r.x0&&WLK.x<=r.x1&&WLK.z>=r.z0&&WLK.z<=r.z1&&Math.abs(WLK.f-e)<2.8&&(!best||Math.abs(WLK.f-e)<Math.abs(WLK.f-E[best.lv])))best=r;}
  return best?SPEC.rooms.filter(r=>r.lv===best.lv&&r.name===best.name):null;}
// the named furniture in the frame and in this room (T pieces with a name, imported models), nearest first
function photoFurniture(fc){const rr=photoRoomRects(),inRoom=c=>!rr||rr.some(r=>c.x>=r.x0-.5&&c.x<=r.x1+.5&&c.z>=r.z0-.5&&c.z<=r.z1+.5&&Math.abs(c.y-E[r.lv])<9);const fr=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(fc.projectionMatrix,fc.matrixWorldInverse)),out=[],seen=new Set();
  for(const i of INSTS){if(!i.group||!i.group.visible||i.hiddenByModel)continue;const name=i.isModel?i.model.m.name:((REG.get(i.okey)||{}).label||'');if(!name||seen.has(name))continue;
    const b=new THREE.Box3().setFromObject(i.group);if(b.isEmpty())continue;const c=b.getCenter(new THREE.Vector3()),d=c.distanceTo(fc.position);
    if(d>32||!fr.intersectsBox(b)||!inRoom(c))continue;seen.add(name);out.push([d,name]);}
  return out.sort((a,b)=>a[0]-b[0]).map(x=>x[1]);}
// ---- light: where the camera faces, where the sun is, which windows it shines through and where its patches land ----
// compass bearings from the plan axes (true north is (x,z)=(.707,-.707), as in DIRS); 0 = north, 90 = east
const phBear=(x,z)=>((Math.atan2(x*.707+z*.707,x*.707-z*.707)*180/Math.PI)+360)%360;
const PH_16=['north','north-northeast','northeast','east-northeast','east','east-southeast','southeast','south-southeast','south','south-southwest','southwest','west-southwest','west','west-northwest','northwest','north-northwest'];
const phCompass=b=>PH_16[Math.round(b/22.5)%16];
// a bearing relative to the camera's ('straight ahead', 'ahead and to the left', 'to the right', 'behind the camera'...)
function phRel(rb){rb=((rb%360)+540)%360-180;const a=Math.abs(rb),s=rb<0?'left':'right';
  return a<20?'straight ahead':a<65?'ahead and to the '+s:a<115?'to the '+s:a<160?'behind the camera, to the '+s:'behind the camera';}
// the direction sunbeams travel, in words relative to the camera
const phTravel=rb=>phRel(rb).replace('straight ahead','away from the camera').replace(/^behind the camera$/,'toward the camera').replace('behind the camera, to the','toward the camera and to the');
// the walls as built in the shown house state and plan (a wall with cur or p2 resolved to the variant shown)
function photoWalls(){const k=phKey(),out=[];
  for(const w of SPEC.walls){if(w.cur||w.p2){const b=Object.assign({},w,{cur:null,p2:null}),v=[[w.p2?(w.cur||w.ph==='a'?'1':'c1'):'a',b]];
      if(w.p2)v.push(['2',Object.assign({},b,w.p2)]);if(w.cur)v.push(['c',Object.assign({},b,w.cur)]);for(const [p,x] of v)if(phIn(p,k))out.push(x);}
    else if(phIn(w.ph,k))out.push(w);}
  return out;}
// what a ray can hit for these notes: visible meshes, minus the sky, the cutaway twins and the grass blades; glass is looked through
function photoHitList(){const out=[];scene.traverseVisible(o=>{if(o.isMesh&&o!==SKY&&!o.userData.isTwin&&!(o.userData.tag&&tagBase(o.userData.tag)==='grass'))out.push(o);});return out;}
const photoSeeThru=m=>!m||Array.isArray(m)||m===MAT.glass||m===MAT.cabGlass||m===MAT.shelfGlass||(m.transparent&&m.opacity<.5);
function photoCast(rc,list){for(const h of rc.intersectObjects(list,false)){if(photoSeeThru(h.object.userData.baseMat||h.object.material))continue;return h;}return null;}
// what a ray hit, in words: a furniture piece's name, or the floor / wall / ceiling
function photoSurfaceName(h){const i=h.object.userData.inst;if(i){const n=i.isModel?i.model.m.name:((REG.get(i.okey)||{}).label||'');if(n)return 'the '+n;}
  const ny=h.face?h.face.normal.clone().transformDirection(h.object.matrixWorld).y:0;return ny>.7?'the floor':ny<-.7?'the ceiling':'the wall';}
// the glazed openings in the exterior walls of the room the camera stands in: facing, place relative to the camera, size
function photoWindows(fc,rr){if(!rr)return [];const e=E[rr[0].lv],out=[],fwd=new THREE.Vector3(0,0,-1).applyQuaternion(fc.quaternion);
  const inRoom=(x,z)=>rr.some(r=>x>=r.x0-.05&&x<=r.x1+.05&&z>=r.z0-.05&&z<=r.z1+.05);
  for(const w of photoWalls()){if(!w.ext)continue;const ax=(w.z0===w.z1)?'x':'z',c=ax==='x'?w.z0:w.x0,side=w.ext.side||1;
    for(const o of w.ops){if(!['win','slide','gdoor'].includes(o.k)||o.y1<e+1||o.y0>e+8)continue;
      const nx=ax==='x'?0:side,nz=ax==='x'?side:0,px=ax==='x'?o.c:c,pz=ax==='x'?c:o.c;if(!inRoom(px-nx*.7,pz-nz*.7))continue;
      const ctr=new THREE.Vector3(px,(o.y0+o.y1)/2,pz),v=ctr.clone().project(fc),inF=Math.abs(v.x)<=1.02&&Math.abs(v.y)<=1.02&&ctr.clone().sub(fc.position).dot(fwd)>0;
      out.push({ax,nx,nz,ctr,face:phBear(nx,nz),inF,sx:v.x,kind:o.k==='win'?'window':o.k==='slide'?'sliding glass door':'glass door',panes:o.n||0,w:o.w,y0:o.y0,y1:o.y1});}}
  return out;}
function photoLight(fc){const P=PRESETS[LOOK.preset],rr=photoRoomRects(),sd=LOOK.sunDir,lines=[],list=photoHitList(),rc=new THREE.Raycaster();
  const fwd=new THREE.Vector3(0,0,-1).applyQuaternion(fc.quaternion),cb=phBear(fwd.x,fwd.z),sb=phBear(sd.x,sd.z),elev=Math.round(Math.asin(Math.max(-1,Math.min(1,sd.y)))*180/Math.PI);
  const sunUp=!P.lamps&&sd.y>.02;
  lines.push('Camera direction: facing '+phCompass(cb)+' (compass bearing '+Math.round(cb)+'°).');
  lines.push(sunUp?'Sun: '+elev+'° above the horizon in the '+phCompass(sb)+', which is '+phRel(sb-cb).replace(/^(straight ahead|ahead and to the \w+|to the \w+)$/,'$1 of the camera')+'. '+(elev<15?'Very low sun: long, raking, warm beams that reach deep into the room.':elev<35?'Low-to-mid sun: sunbeams slant well into the room.':'High sun: short, steep beams; sun patches stay close to the windows.')
    :P.lamps?'Sun: set, so there is no direct sunlight. The lamps and ceiling fixtures that are on are the main light, with faint blue dusk light at the windows.':'Sun: below the horizon; no direct sunlight.');
  const wins=photoWindows(fc,rr);
  if(!wins.length){if(rr)lines.push('This room has no exterior windows: its daylight is all indirect, bounced in through the doorways from the neighbouring rooms.');return lines;}
  lines.push('Windows of this room (light should enter through exactly these):');
  const sunH=new THREE.Vector3(sd.x,0,sd.z).normalize(),beam=sd.clone().negate();let anySun=false;
  for(const W of wins){const t=new THREE.Vector3(W.ax==='x'?1:0,0,W.ax==='x'?0:1);
    const where=W.inF?'in the frame, '+(W.sx<-.33?'on the left':W.sx>.33?'on the right':'in the centre'):'out of the frame, '+phRel(phBear(W.ctr.x-fc.position.x,W.ctr.z-fc.position.z)-cb);
    const desc=(W.panes>1&&W.kind==='window'?W.panes+'-pane ':'')+W.kind+', '+W.w.toFixed(1)+' ft wide, facing '+phCompass(W.face)+', '+where;
    const inc=sunUp?sunH.x*W.nx+sunH.z*W.nz:0;
    if(inc<.08){lines.push('- '+desc+': no direct sun on this side'+(P.lamps?'; dark blue dusk outside.':'; soft, even, slightly cool blue skylight only.'));continue;}
    // how much of the opening sees the sun (trees and the house's own wings and roofs can shade it): 9 rays toward the sun from just outside
    let lit=0;for(const a of [-.35,0,.35])for(const b of [.2,.5,.8]){const p=W.ctr.clone().addScaledVector(t,a*W.w);p.y=W.y0+b*(W.y1-W.y0);p.x+=W.nx*.45;p.z+=W.nz*.45;
      rc.set(p,sd);rc.far=400;if(!photoCast(rc,list))lit++;}
    const f=lit/9;if(f<.15){lines.push('- '+desc+': the sun is on this side but blocked outside (trees or the house), so only bright open shade comes in.');continue;}
    anySun=true;
    // where the beams land: rays from across the opening, inward along the sunlight
    const hits=new Map();for(const a of [-.4,-.13,.13,.4])for(const b of [.25,.75]){const p=W.ctr.clone().addScaledVector(t,a*W.w);p.y=W.y0+b*(W.y1-W.y0);p.x-=W.nx*.3;p.z-=W.nz*.3;
      rc.set(p,beam);rc.far=60;const h=photoCast(rc,list);if(h){const s=photoSurfaceName(h);hits.set(s,(hits.get(s)||0)+1);}}
    const land=[...hits.entries()].sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
    lines.push('- '+desc+': '+(f>.8?'direct sun streams in':'sun comes in partly dappled by leaves')+', '+(inc>.7?'almost straight into the room':'at a slant')+', the beams travelling '+phTravel(phBear(beam.x,beam.z)-cb)
      +(land.length?'; crisp warm sun patches, cut by the shadows of the window frame and muntins, fall on '+land.slice(0,3).join(', '):'')+'.');}
  lines.push(anySun?'Contrast: the sun patches are warm and bright; the rest of the room is lit by softer skylight bouncing off the floor and walls, cooler in tone. All sun shadows point the same way, '+phTravel(phBear(beam.x,beam.z)-cb)+'.'
    :P.lamps?'':'No sunbeams in this room: soft, directionless daylight, brightest near the windows and falling off across the room, with gentle contact shadows only.');
  return lines.filter(Boolean);}
// ---- materials: what each surface in the frame really is, so the image model renders it as the real thing ----
const MAT_REAL={oak:'solid white-oak hardwood boards, each plank slightly different in tone, real grain, fine seams, satin polyurethane catching soft window reflections',
  laminate:'pale oak-look plank flooring, satin',slate:'herringbone tile, honed, with fine grout lines',tread:'stair treads, satin',
  wall:'painted drywall, eggshell finish with a very faint roller texture',wallCream:'painted drywall, eggshell finish with a very faint roller texture',
  wallGreige:'painted drywall, eggshell finish with a very faint roller texture',charcoal:'painted drywall, deep matte finish',sage:'painted drywall, eggshell finish',
  slatePaint:'painted drywall, matte finish',charcoalTrim:'chair rail in satin paint',ceiling:'flat white painted ceiling',
  trim:'white semi-gloss painted trim and casings, crisp edges with a soft sheen',doorWhite:'white semi-gloss painted panel door',doorGrey:'satin painted door',
  doorWood:'dark stained solid-wood door',beam:'rough-sawn timber beams, saw marks and open grain',beamWood:'stained timber, visible grain',
  brick:'real clay brick, mortar joints, slight brick-to-brick colour variation',brickWhite:'painted brick, mortar joints showing through the paint',stone:'natural stone',
  cab:'painted cabinetry, smooth satin paint',cabDark:'painted cabinetry, satin',quartz:'white quartz countertop, polished, soft reflections',quartzVein:'veined quartz countertop, polished',
  subway:'glazed subway tile, glossy, each tile slightly uneven',tileBath:'glazed ceramic tile, glossy',showerTile:'glazed ceramic tile, glossy',showerTileDark:'glazed ceramic tile, glossy',
  barTile:'glazed handmade tile, glossy and slightly uneven',barGreenTile:'glossy handmade zellige-style tile, each tile uneven with pooled glaze',
  steel:'brushed stainless steel with directional brushing and real reflections',hoodSteel:'brushed stainless steel',brass:'polished brass, warm reflections',
  brassBrushed:'brushed brass',gold:'gilded metal, warm reflections',blackMetal:'matte black powder-coated metal',ironHammered:'hand-hammered black iron',
  bronze:'oil-rubbed bronze',mirror:'clear mirror glass reflecting the room',lampBlack:'matte black metal',
  leather:'full-grain aniline leather: natural creases, pores and a soft satin sheen, slightly lighter on worn edges',leatherBlack:'black leather, soft sheen',
  leatherOlive:'olive full-grain leather, natural grain and creases, soft sheen',boucle:'bouclé upholstery: dense looped yarn texture, soft and matte',
  linenOat:'linen upholstery with a visible slub weave',linen:'linen upholstery, visible weave',linen2:'linen with natural slub and soft folds',
  fabricCream:'woven upholstery, matte',fabricGrey:'woven upholstery, matte',olive:'woven upholstery fabric',jogMelange:'heathered melange knit fabric, fine mottled texture',
  knitIvory:'chunky hand-knit throw',knitMustard:'chunky hand-knit throw',duvet:'cotton duvet, soft creases',duvetBlue:'cotton duvet, soft creases',
  oakFurn:'solid oak, visible grain, matte oil finish',oakLight:'light oak, visible grain, matte finish',walnutDark:'dark walnut, fine grain, satin finish',
  consoleWalnut:'walnut veneer, figured grain, satin finish',cribWood:'honey-toned solid wood, clear satin finish',walnutMid:'walnut, visible grain, satin oil finish',
  walnutMidV:'walnut, visible grain, satin oil finish',rattan:'natural rattan, hand-woven strands',wicker:'woven wicker',paperRib:'ribbed paper shade, glowing softly',
  shade:'linen lamp shade, softly translucent',ceramicWhite:'glazed ceramic',ceramicBlack:'matte ceramic',terracotta:'unglazed terracotta',plantGreen:'live plant, real leaves',
  porcelain:'glossy porcelain',tvScreen:'black glass screen, faint reflections',glassware:'clear glass',velvet:'velvet, soft directional pile'};
const MAT_RE=[[/^rug/,'wool area rug with real pile and soft fibres, pattern exactly as shown'],[/^pillow/,'woven throw pillow, soft fabric weave, plump with slight creases'],
  [/^art/,'framed print under real light'],[/^book|^pages/,'real books'],[/^curtain|^drape/,'heavy fabric drapery with soft folds']];
function photoMaterials(fc){const rc=new THREE.Raycaster(),key=new Map();for(const k in MAT)if(MAT[k]&&MAT[k].isMaterial)key.set(MAT[k],k);
  // a grid of rays through the frame, against only the meshes in view within 40 ft (raycasting the whole house is slow)
  const fr=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(fc.projectionMatrix,fc.matrixWorldInverse)),sp=new THREE.Sphere();
  const list=photoHitList().filter(m=>{const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();sp.copy(g.boundingSphere).applyMatrix4(m.matrixWorld);return fr.intersectsSphere(sp)&&sp.center.distanceTo(fc.position)-sp.radius<40;});
  const arch={floor:new Map(),walls:new Map(),ceiling:new Map(),other:new Map()},furn=new Map(),bump=(m,s)=>m.set(s,(m.get(s)||0)+1);
  for(let iy=0;iy<14;iy++)for(let ix=0;ix<21;ix++){rc.setFromCamera(new THREE.Vector2((ix+.5)/21*2-1,(iy+.5)/14*2-1),fc);rc.far=40;
    const h=photoCast(rc,list);if(!h)continue;const tg=h.object.userData.tag?tagBase(h.object.userData.tag):'';if(tg==='site'||tg==='trees'||tg==='roof')continue;
    const m=h.object.userData.baseMat||h.object.material,k=key.get(m)||'',inst=h.object.userData.inst;
    let d=MAT_REAL[k];if(!d)for(const [re,s] of MAT_RE)if(re.test(k)){d=s;break;}
    if(inst){const n=inst.isModel?inst.model.m.name:((REG.get(inst.okey)||{}).label||'');if(!n)continue;if(!furn.has(n))furn.set(n,new Map());
      if(inst.isModel&&inst.model.m.material&&k.startsWith('model:'))d=inst.model.m.material;   // the manifest's own words for the product
      else if(!d&&k.startsWith('model:')){const nm=(m.name||'').toLowerCase().match(/leather|velvet|boucle|linen|fabric|wool|oak|walnut|wood|teak|metal|steel|brass|chrome|glass|marble|rattan|cane/);d=nm?nm[0]:'';}
      bump(furn.get(n),d||'');continue;}
    if(!d)continue;const ny=h.face?h.face.normal.clone().transformDirection(h.object.matrixWorld).y:0;
    bump(ny>.7&&h.point.y<fc.position.y-2?arch.floor:ny<-.7?arch.ceiling:/^(wall|wallCream|wallGreige|charcoal|sage|slatePaint|brick|brickWhite)$/.test(k)?arch.walls:arch.other,d);}
  const top=(m,n)=>[...m.entries()].filter(x=>x[0]).sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0]),sum=m=>[...m.values()].reduce((s,v)=>s+v,0),out=[];
  for(const [lab,m,n] of [['Floor',arch.floor,1],['Walls',arch.walls,2],['Ceiling',arch.ceiling,1],['Trim, doors and built-ins',arch.other,4]]){const t=top(m,n);if(t.length)out.push('- '+lab+': '+t.join('; ')+'.');}
  for(const [n,m] of [...furn.entries()].sort((a,b)=>sum(b[1])-sum(a[1]))){const t=top(m,3);out.push('- '+n+': '+(t.length?t.join('; '):'the real product\'s materials, true to life')+'.');}
  return out;}
function photoNotes(fc){const P=PRESETS[LOOK.preset],furn=photoFurniture(fc),light=photoLight(fc),mats=photoMaterials(fc);
  return ['Shot notes for the house-photoreal skill (keep everything in the image exactly where it is; these only name what is there).',
    'Room: '+photoRoom()+'.',
    'Time of day: '+(LIGHT_NOTES[LOOK.preset]||P.label),
    ...light,
    'Camera: '+PHOTO.lensMM+' mm wide-angle full-frame lens, level at 4.5 ft, vertical lines straight, f/8, everything sharp; 3:2 landscape.',
    furn.length?'Furniture and fixtures in view, nearest first: '+furn.join('; ')+'.':'',
    mats.length?'Materials in view (render each as the real material, keeping the colours of the render):':'',...mats,
    'Material realism: replace every flat or plastic-looking CG surface with the real material at true scale. Wood shows real grain and board-to-board variation; fabrics show their weave, pile, slub and soft creases where they are sat on or folded; leather shows grain, creases and a gentle sheen; painted walls are smooth with a faint roller texture; semi-gloss trim and lacquer have a soft sheen; stone, quartz and tile have real polish and grout; metals and glass reflect the room accurately. Gloss and roughness follow each material: matte things stay matte, polished things show crisp reflections of the windows. Add the micro-detail a camera sees (seams, stitching, edge wear, dust-free but lived-in) without changing any colour or shape.',
    'Make it a photograph of this exact room; do not add, remove or move anything.'].filter(Boolean).join('\n');}
// the capture itself; resolves to the PNG blob (or null if it could not run)
async function photoCapture(){if(PHOTO.busy||ST.view!=='walk')return null;
  const el=$('todBusy'),txt=$('busyText'),say=t=>{txt.textContent=t;};BUSY_N++;el.hidden=false;
  const q0=LOOK.quality,pr0=renderer.getPixelRatio();let url=null;
  try{if(typeof ARR!=='undefined'&&ARR.sel)arrSelect(null);
    if(q0!=='ultra'){say('Switching to Ultra…');setQuality('ultra');await photoRaf();}
    if(LOOK.quality!=='ultra')throw new Error('Ultra is not available on this device');
    // the room light for this preset and sun (built in the background once the view is still), so the photo has it
    const t0=performance.now();LOOK.lastMove=0;
    for(;;){await photoRaf();const want=!PRESETS[LOOK.preset].lamps&&true&&!!PIPE.enc;
      if(!want||GI.atlas[giKey()]||performance.now()-t0>90000)break;
      say(GI.job?'Lighting the rooms, '+Math.round((GI.job.pass+GI.job.i/GI.probes.length)/ULTRA.giPasses*100)+'%':'Lighting the rooms…');}
    // the photo: its own camera, render size and a full Ultra accumulation
    say('Writing the shot notes…');await photoRaf();await photoRaf();
    const {cam,fc}=photoCamera();PHOTO.notes=photoNotes(fc);
    PHOTO.busy=true;renderer.setPixelRatio(1);renderer.setSize(PHOTO.W,PHOTO.H,false);setupPipe(PHOTO.W,PHOTO.H);
    LOOK.lastMove=0;LAMP_SIG='';updateLampPool(cam.position);PIPE.n=0;
    while(PIPE.n<PIPE.max){renderHigh(cam);if(PIPE.n<PIPE.max){if(PIPE.n%4===0){say('Rendering the photo, '+Math.round(PIPE.n/PIPE.max*100)+'%');await photoRaf();}}}
    url=renderer.domElement.toDataURL('image/png');}
  catch(e){console.warn('photo',e);say('');alert('The photo could not be made: '+e.message);}
  finally{renderer.setPixelRatio(pr0);PHOTO.busy=false;setQuality(q0);LAMP_SIG='';dirty=true;txt.textContent='';
    if(--BUSY_N<=0){BUSY_N=0;el.hidden=true;}}
  if(!url)return null;
  const blob=await (await fetch(url)).blob();if(PHOTO.url)URL.revokeObjectURL(PHOTO.url);PHOTO.blob=blob;PHOTO.url=URL.createObjectURL(blob);
  PHOTO.name='house-'+photoRoom().replace(/,.*$/,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'-'+LOOK.preset+'.png';return blob;}
// clipboard helpers (they need a click: the first copy is handed the capture's promise at the moment of the click)
function photoCopyImage(p){if(!navigator.clipboard||!window.ClipboardItem)return Promise.reject(new Error('no clipboard'));
  return navigator.clipboard.write([new ClipboardItem({'image/png':p})]);}
function photoPanel(msg){const pn=$('shot');pn.style.display='block';$('shotImg').src=PHOTO.url;$('shotMsg').textContent=msg;}
function bindPhoto(){
  $('tPhoto').addEventListener('click',()=>{if(PHOTO.busy)return;const p=photoCapture();let copied=false;
    const cp=photoCopyImage(p.then(b=>{if(!b)throw new Error('no photo');return b;})).then(()=>{copied=true;},()=>{});
    p.then(async b=>{if(!b)return;await cp;photoPanel(copied?'Copied to the clipboard. Paste it into Gemini, then paste the shot notes.':'Press Copy image, paste it into Gemini, then paste the shot notes.');});});
  $('shotCopy').addEventListener('click',()=>{if(!PHOTO.blob)return;photoCopyImage(PHOTO.blob).then(()=>{$('shotMsg').textContent='Image copied. Paste it into Gemini.';},()=>{$('shotMsg').textContent='The browser blocked the clipboard: use Download instead.';});});
  $('shotNotes').addEventListener('click',()=>{navigator.clipboard.writeText(PHOTO.notes).then(()=>{$('shotMsg').textContent='Shot notes copied. Paste them under the image in Gemini.';},()=>{$('shotMsg').textContent='The browser blocked the clipboard.';});});
  $('shotSave').addEventListener('click',()=>{if(!PHOTO.url)return;const a=document.createElement('a');a.href=PHOTO.url;a.download=PHOTO.name;document.body.appendChild(a);a.click();a.remove();});
  $('shotClose').addEventListener('click',()=>{$('shot').style.display='none';});}
