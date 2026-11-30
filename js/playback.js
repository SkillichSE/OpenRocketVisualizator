// flight phase name
const phase=()=>{if(!playing&&T<=pts[0].t+.001)return 'STANDBY';const dep=ev.RECOVERY_DEVICE_DEPLOYMENT;if(T>=ev.GROUND_HIT-.01)return 'LANDING';if(dep!==undefined&&T>=dep)return 'PARACHUTE DESCENT';
  if(T>=ev.APOGEE)return 'DESCENT';if(ev.BURNOUT!==undefined&&T>=ev.BURNOUT)return 'COASTING';return maxThr>1?'ENGINE BURN':'ASCENT';};
// descent pose: canopy axis and swing, rocket hanging under it, topple and canopy collapse after touchdown
const cl01=x=>Math.min(1,Math.max(0,x)),ease=x=>x*x*(3-2*x),nlerp=(d,t,f)=>{d.lerp(t,f);if(d.lengthSq()<1e-6)d.copy(t);return d.normalize();};
const upClamp=v=>{if(v.y<.35){v.y=.35;v.normalize();}return v;};
function descent(pos,dir,vel,sc){const L=modelLen*sc,dep=ev.RECOVERY_DEVICE_DEPLOYMENT,ld=Math.max(0,T-ev.GROUND_HIT),tau=dep!==undefined?T-dep:-1,has=tau>=0,
    r={P:pos.clone(),D:dir.clone(),chute:has,tau,cl:0,axis:UP.clone(),A:null},D=r.D,landAx=landDir.clone().multiplyScalar(.98).addScaledVector(UP,.12).normalize();
  if(has){const sp=vel.length(),w=cl01(sp/30)*ease(cl01(tau/.8)),ax=upClamp(UP.clone().multiplyScalar(1-.5*w).addScaledVector(vel,-.9*w/(sp||1)).normalize()),
      e1=new THREE.Vector3().crossVectors(ax,Math.abs(ax.y)>.9?new THREE.Vector3(1,0,0):UP).normalize(),e2=new THREE.Vector3().crossVectors(ax,e1),A0=.2*Math.exp(-tau/9)+.05;
    ax.addScaledVector(e1,A0*Math.sin(1.35*tau+.7)).addScaledVector(e2,.8*A0*Math.sin(1.1*tau+2.1)).normalize();upClamp(ax);
    const cl=ld>0?ease(cl01((ld-.25)/3)):0;if(cl>0)nlerp(ax,landAx,cl);r.cl=cl;r.axis=ax;
    const hb=ease(cl01((tau-.35)/1.6)),hang=ax.clone().addScaledVector(e1,.35*Math.sin(.9*tau)).normalize();nlerp(D,hang,hb);}
  if(ld>0){const f=cl01(ld/1.1),g=f*f,fin=landDir.clone().multiplyScalar(.998).addScaledVector(UP,.05).normalize();nlerp(D,fin,g);
    if(ld>1.1){const q=ld-1.1;D.y+=.11*Math.exp(-q*4.5)*Math.abs(Math.sin(q*8));D.normalize();}
    r.P.y+=bodyR*sc*g;}
  r.A=r.P.clone().addScaledVector(D,L);return r;}
// update scene for current time
function update(){let i=0;while(i<pts.length-2&&pts[i+1].t<=T)i++;
  const a=pts[i],b=pts[Math.min(i+1,pts.length-1)],k=b.t>a.t?Math.min(1,Math.max(0,(T-a.t)/(b.t-a.t))):0,sc=+$('sc').value||1;
  const pos0=a.v.clone().lerp(b.v,k),dir0=a.d.clone().lerp(b.d,k).normalize(),vel0=a.vel.clone().lerp(b.vel,k),roll=a.roll+(b.roll-a.roll)*k,th=a.th+(b.th-a.th)*k,dep=ev.RECOVERY_DEVICE_DEPLOYMENT;thNow=th;
  const ds=descent(pos0,dir0,vel0,sc),pos=ds.P,dir=ds.D;
  rocket.position.copy(pos);rocket.quaternion.setFromUnitVectors(UP,dir).multiply(new THREE.Quaternion().setFromAxisAngle(UP,roll));rocket.scale.setScalar(sc);
// flame size
  const fl=maxThr>0?th/maxThr:0,on=th>1;if(on&&!flWas)flOn=T;flWas=on;flame.visible=on;
  if(on){const ign=T<flOn?1:Math.min(1,(T-flOn)/.3),fz=(.82+.12*Math.sin(T*53)*Math.sin(T*17)+.2*Math.random())*(.35+.65*ign),
      h=modelLen*1.25*(.35+.65*fl)*fz*(1+.5*(1-ign)*0),w=bodyR*(1+.15*Math.random())*(1+.6*(1-ign)*(1-ign));
    fOut.scale.set(w*1.3,h*1.1,w*1.3);fMid.scale.set(w*.9,h*.8,w*.9);fIn.scale.set(w*.5,h*.45,w*.5);
    fOut.material.opacity=.35+.2*Math.random();fMid.material.opacity=.6+.25*Math.random();fIn.material.color.setRGB(1,.9+.1*Math.random(),.6+.25*ign);
    flame.rotation.set((Math.random()-.5)*.1,0,(Math.random()-.5)*.1);
    diam.forEach((m,i)=>{m.position.y=-h*(.18+i*.17);const q=w*(.5-.09*i)*(.7+.5*Math.random());m.scale.set(q,q*1.8,q);m.visible=fl>.3&&ign>.6;m.material.opacity=.4+.5*Math.random();});
    const gs2=bodyR*(16*fl+4)*(1+1.2*(1-ign));flameGlow.scale.set(gs2,gs2,1);flameGlow.position.y=-h*.12;flameGlow.material.opacity=Math.min(1,.4+.3*Math.random()+.5*(1-ign));
    flameLight.position.y=-h*.25;flameLight.distance=modelLen*sc*9;flameLight.intensity=(.9+.5*Math.random())*(.4+.6*fl)*(1+1.5*(1-ign));}
  else flameLight.intensity=0;
// smoke: dense, billowing, lingering; hot near the nozzle
  const sm=Math.max(modelLen*sc*.35,2);smoke.forEach(s=>{const age=T-s.t,vis=age>=0&&age<s.L;s.sp.visible=vis;if(vis){const q=Math.sqrt(age),sp=s.k===3?1.5:.55;
    s.sp.position.set(s.v.x+s.dx*sm*q*sp*.5,s.v.y+s.dy*sm*q*.3+sm*age*(s.k===3?.01:.05),s.v.z+s.dz*sm*q*sp*.5);
    const z=sm*s.big*(.5+q+age*.08);s.sp.scale.set(z,z,1);const f=Math.pow(1-age/s.L,1.4),hot=Math.max(0,1-age/.9);
    s.sp.material.opacity=Math.min(1,age/.1)*f*(s.k===2?.8:s.k===3?.3:.55);s.sp.material.color.setRGB(.93+.07*hot,.93-.08*hot,.93-.2*hot);s.sp.material.rotation=s.r+age*.12*s.rs;}});
// sparks thrown out of the motor
  if(sparkPts){const pa=sparkPts.geometry.attributes.position.array,ca=sparkPts.geometry.attributes.color.array;sparkPts.material.size=sm*.28;
    sparks.forEach((q,i)=>{const age=T-q.t,o=i*3;if(age>=0&&age<q.life){const f=1-age/q.life;pa[o]=q.v.x+q.d.x*sm*age*1.3;pa[o+1]=q.v.y+q.d.y*sm*age*1.3-sm*.9*age*age;pa[o+2]=q.v.z+q.d.z*sm*age*1.3;ca[o]=f;ca[o+1]=.35*f+.2*f*f;ca[o+2]=.08*f;}else{pa[o+1]=-1e6;ca[o]=ca[o+1]=ca[o+2]=0;}});
    sparkPts.geometry.attributes.position.needsUpdate=true;sparkPts.geometry.attributes.color.needsUpdate=true;}
// parachute
  chute.visible=ds.chute;if(ds.chute){chute.position.copy(ds.A);chute.scale.setScalar(modelLen*sc);chuteShape(ds.tau,ds.cl,ds.axis);}
// trail and ground line
  world.children[1].geometry.setDrawRange(0,i+2);
  {const r=rec&&rec.o,L=(i,k)=>r?r[k]:$(i).checked;world.children[0].visible=L('lnPath','path');world.children[1].visible=L('lnTrail','trail');drop.visible=L('lnDrop','drop');}
  const dp=drop.geometry.attributes.position;dp.setXYZ(0,pos.x,pos.y,pos.z);dp.setXYZ(1,pos.x,0,pos.z);dp.needsUpdate=true;
// follow camera
  if($('cam').value==='follow'){const dl=pos.clone().sub(controls.target);controls.target.add(dl);camera.position.add(dl);}
// onboard camera pose
  const mode=$('cview').value,L=modelLen,qb=$('stab').checked?new THREE.Quaternion().setFromUnitVectors(UP,dir):rocket.quaternion,right=new THREE.Vector3(1,0,0).applyQuaternion(qb),upv=new THREE.Vector3(0,0,1).applyQuaternion(qb);
  let at,look,up;if(mode==='fwd'||mode==='back'){at=pos.clone().addScaledVector(right,bodyR*1.7).addScaledVector(dir,L*.8);look=mode==='fwd'?dir.clone():dir.clone().negate();up=upv;}
  else if(mode==='side'){at=pos.clone().addScaledVector(right,bodyR+.01).addScaledVector(dir,L*.7);look=right.clone();up=dir.clone();}
  else{const sg=mode==='up'?1:-1;at=pos.clone().addScaledVector(dir,L*.28).addScaledVector(right,bodyR*1.6);
    look=dir.clone().multiplyScalar(sg).addScaledVector(right,.5).normalize();up=right.clone();}
  camB.position.copy(at);camB.up.copy(up);camB.lookAt(at.clone().add(look));camB.rotateX((+$('ctilt').value||0)*Math.PI/180);
// telemetry text
  const ph=phase(),idle=!playing&&T<=pts[0].t+.001;$('hP').textContent=!playing&&!idle&&T<tEnd?ph+' · PAUSED':ph;const s=Math.max(0,T-pts[0].t)|0,p2=n=>String(n).padStart(2,'0'),pr=(T-pts[0].t)/((tEnd-pts[0].t)||1),nf=x=>Math.round(x).toLocaleString('en-US');
  const ts='T+ '+p2(s/3600|0)+':'+p2(s/60%60|0)+':'+p2(s%60);$('hT').textContent=idle?'Launch':ts;$('hT').classList.toggle('go',idle);const au=x=>x>=1e4?[(x/1e3).toFixed(1),'km']:[nf(x),'m'],A=au(pos0.y),AM=au(maxAlt);$('hA').textContent=A[0];$('uA').textContent=A[1];evT.forEach(([n,t,d])=>d.classList.toggle('done',T>=t));$('hV').textContent=nf((a.sp+(b.sp-a.sp)*k)*3.6);$('hF').textContent=nf(th);$('hM').textContent=AM[0];$('uM').textContent=AM[1];
  tlStep();const tt=updTel(a,b,k,pos0,dir0);tel={L:tt.L,R:tt.R,w0,w1,ph,T:ts,v:$('hV').textContent,a:A[0],au:A[1],f:$('hF').textContent,m:AM[0],mu:AM[1],tt:T,name:$('bn').textContent,pr,t0:pts[0].t,span:(tEnd-pts[0].t)||1}}
// render main view and small window (onboard corner, or external when onboard is full screen)
function drawView(cam,x,y,w,h,onboard){cam.aspect=w/h;if(onboard)cam.fov=+$('cfov').value||75;cam.updateProjectionMatrix();
  renderer.setScissorTest(true);renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);sky.position.copy(cam.position);
  if(onboard){const chv=chute.visible,sc=+$('sc').value||1;rocket.scale.setScalar(1);rocket.visible=true;chute.visible=false;
    renderer.render(scene,cam);rocket.visible=true;rocket.scale.setScalar(sc);chute.visible=chv;}
  else renderer.render(scene,cam);renderer.setScissorTest(false);}
function renderAll(){const m=$('bmode').value,has=pts.length>0,full=m==='full'&&has,pip=(m==='pip'||full)&&has&&!(rec&&rec.o&&!rec.o.pip),W=innerWidth,H=innerHeight,pe=$('pip'),tab=$('pipTab');
  renderer.setScissorTest(false);renderer.setViewport(0,0,W,H);controls.enabled=!full&&$('cam').value!=='ground'&&$('cam').value!=='pad';
  pipSlide+=((pipHidden?1:0)-pipSlide)*.2;if(Math.abs((pipHidden?1:0)-pipSlide)<.002)pipSlide=pipHidden?1:0;
  if(full)drawView(camB,0,0,W,H,true);else{camera.aspect=W/H;camera.updateProjectionMatrix();sky.position.copy(camera.position);renderer.render(scene,camera);}
  if(pip){const w=Math.min(W*(+$('psz').value||34)/100,900),h=w*9/16,x0=W-w-10,x=x0+pipSlide*(w+10),y=H-h-64,top=64;
    const lab=full?'External cam':'Onboard cam - '+$('cview').selectedOptions[0].text;pe.firstElementChild.textContent=lab;
    if(pipSlide<1){drawView(full?camera:camB,x,y,w,h,!full);}
    Object.assign(pe.style,{display:pipSlide<1?'block':'none',left:x+'px',top:top+'px',width:w+'px',height:h+'px'});
    Object.assign(tab.style,{display:'block',left:(x-22)+'px',top:(top+h/2-22)+'px'});tab.textContent=pipHidden?'⟨':'⟩';
    pipR=pipSlide<.5?{x,y:top,w,h,t:lab}:null;pipRect={x:x0,y:top,w,h};
    if(full){camera.aspect=W/H;camera.updateProjectionMatrix();}}
  else{pe.style.display='none';tab.style.display='none';pipR=null;pipRect=null;}
  $('tr').style.right=(pipR?pipR.w*(1-pipSlide)+38:28)+'px';}
let pipRect=null;
// main loop
let last=performance.now();
function frame(now){const dt=Math.min(.1,(now-last)/1000);last=now;if(rec&&rec.off){requestAnimationFrame(frame);return;}
  if(pts.length){if(rec&&rec.plan){if(playing&&!planStep(dt)){playing=false;if(!rec.end)rec.end=now+500;}}else if(playing){T+=dt*(+$('spd').value);if(T>=tEnd){T=tEnd;playing=false;}}update();sndTick();}
  camStep(dt);renderAll();if(rec&&tel)compose();if(rec&&T>=tEnd&&!rec.end)rec.end=now+1500;if(rec&&rec.end&&now>rec.end)stopRec();requestAnimationFrame(frame);}
// resize
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
addEventListener('resize',resize);

// handheld ground camera: sloppy operator with lag, shake and sudden zooms
const gs={on:false,sp:null,sv:null,pts:null,fov:60,fovT:60,aim:new THREE.Vector3(0,1,0),off:[0,0],pp:null,zs:1e9,zd:.4,zf:60,kick:0};
function groundSite(){const a=pts[0].v,top=pts.reduce((m,p)=>p.h>m.h?p:m,pts[0]).v,end=pts[pts.length-1].v,h=new THREE.Vector3(top.x-a.x+end.x-a.x,0,top.z-a.z+end.z-a.z);
  if(h.length()<5)h.set(1,0,0);h.normalize();const D=Math.min(2500,Math.max(80,ext*.15));return new THREE.Vector3(a.x-h.z*D-h.x*D*.35,1.7,a.z+h.x*D-h.z*D*.35);}
const hz=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return (x-Math.floor(x))*2-1;};
const nz=(x,sd)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return hz(i+sd*57)*(1-u)+hz(i+1+sd*57)*u;};
function groundCam(dt){const pos=rocket.position;
  if(gs.pts!==pts||!gs.sp)gs.sp=groundSite();
  if(gs.pts!==pts||!gs.on||gs.mode!=='g'){gs.pts=pts;gsEnter();gs.mode='g';gs.aim.copy(pos).sub(gs.sp);gs.fov=gs.fovT=60;gs.pp=null;gs.zs=1e9;}
  const now=rec&&rec.off?rec.vt:performance.now()/1000,k=Math.PI/180,d=Math.max(5,gs.sp.distanceTo(pos)),size=modelLen*(+$('sc').value||1);
  const gk=.08+.0045*(+$('gzoom').value||75),want=Math.min(70,Math.max(.3,2*Math.atan(size/(gk*d))/k));
  if(now>=gs.zs){const q=Math.min(1,(now-gs.zs)/gs.zd),e=q*q*(3-2*q);gs.fov=Math.exp(Math.log(gs.zf)+(Math.log(gs.fovT)-Math.log(gs.zf))*e);if(q>=1)gs.zs=1e9;}
  else if(gs.zs>1e8&&(want<gs.fovT*.45||want>gs.fovT*1.7)){gs.zf=gs.fov;gs.fovT=want<gs.fovT?want*(.85+.25*Math.random()):want;gs.zs=now+.25+Math.random()*.4;gs.zd=.3+Math.random()*.3;gs.kick=1;}
  if(gs.kick&&now>=gs.zs){gs.kick=0;gs.off[0]+=(Math.random()-.5)*.14*gs.fov*k;gs.off[1]+=(Math.random()-.5)*.14*gs.fov*k;}
// operator leads the rocket a little and tracks with a delay
  const v=gs.pp&&dt>0?pos.clone().sub(gs.pp).divideScalar(dt):new THREE.Vector3();gs.pp=pos.clone();if(v.length()>size*40)v.set(0,0,0);
  const tgt=pos.clone().addScaledVector(v,.18).sub(gs.sp).normalize(),rate=4.5+2*(1-Math.min(1,gs.fov/40));
  gs.aim.normalize().lerp(tgt,1-Math.exp(-dt*rate)).normalize();gs.off[0]*=Math.exp(-dt*3);gs.off[1]*=Math.exp(-dt*3);
// slow framing drift plus fine hand tremor from smooth noise
  const am=.06+.004*gs.fov,f=gs.fov*k,
    yaw=(nz(now*.5,1)*.5*f*.18+nz(now*1.8,2)*am*.5+nz(now*8,3)*am*.18)*k*(1)+gs.off[0],
    pit=(nz(now*.45,4)*.5*f*.15+nz(now*1.6,5)*am*.5+nz(now*7,6)*am*.18)*k+gs.off[1],
    rol=nz(now*.4,7)*.25*k;
  camera.position.copy(gs.sp);camera.up.copy(Math.abs(gs.aim.y)>.99?new THREE.Vector3(0,0,-1):UP);
  camera.lookAt(camera.position.clone().add(gs.aim));camera.rotateY(yaw);camera.rotateX(pit);camera.rotateZ(rol);
  camera.fov=gs.fov;controls.target.copy(camera.position).add(gs.aim);}
function gsEnter(){if(!gs.on){gs.on=true;gs.sv={p:camera.position.clone(),t:controls.target.clone()};}}
function groundOff(){if(!gs.on)return;gs.on=false;gs.mode='';camera.up.copy(UP);camera.fov=50;camera.position.copy(gs.sv.p);controls.target.copy(gs.sv.t);camera.updateProjectionMatrix();}

// static pad camera, GoPro style: wide lens at the foot of the rocket, shakes with the engine
function padCam(dt){const a=pts[0].v,size=modelLen*(+$('sc').value||1);
  if(gs.padPts!==pts||gs.mode!=='p'){gs.padPts=pts;gsEnter();gs.mode='p';
    const h=groundSite().sub(a);h.y=0;if(h.length()<1e-3)h.set(1,0,0);h.normalize().applyAxisAngle(UP,.85);gs.padH=h;}
  const D=Math.max(size*.5,3),t=rec&&rec.off?rec.vt:performance.now()/1000,f=maxThr>0?Math.min(1,thNow/maxThr):0,sh=f*size*.004;
  camera.position.copy(a).addScaledVector(gs.padH,D);camera.position.y=a.y+.4;
  camera.position.x+=nz(t*30,11)*sh;camera.position.y+=nz(t*34,12)*sh;camera.position.z+=nz(t*28,13)*sh;
  camera.up.copy(UP);camera.lookAt(a.x,a.y+size*.5,a.z);camera.rotateZ(.07+nz(t*25,14)*f*.012);camera.fov=95;controls.target.copy(a);}
// camera per frame
function camStep(dt){const c=$('cam').value;if(!pts.length)return;
  if(c==='ground')groundCam(dt);else if(c==='pad')padCam(dt);else{groundOff();if(c==='follow'&&rec&&rec.plan)chaseOrbit(dt);controls.update();}}
// chase camera for the preset: starts close to the rocket and slowly orbits it
function chaseInit(){const P=rocket.position,size=modelLen*(+$('sc').value||1),D=Math.max(size*4.5,6);controls.target.copy(P);
  camera.position.set(P.x+Math.cos(.9)*D,P.y+D*.22,P.z+Math.sin(.9)*D);camera.up.copy(UP);camera.fov=50;camera.updateProjectionMatrix();controls.update();}
function chaseOrbit(dt){const size=modelLen*(+$('sc').value||1),o=camera.position.clone().sub(controls.target);o.applyAxisAngle(UP,dt*.4);if(o.length()<size*14)o.multiplyScalar(1+dt*.15);camera.position.copy(controls.target).add(o);}
