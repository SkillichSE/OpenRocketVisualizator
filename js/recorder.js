// draw frame with telemetry overlay
function compose(){const c=renderer.domElement,o=rec.o,ov=o.ov,w=rec.cv.width,h=rec.cv.height,x=rec.cx,u=h/900,s=w/innerWidth,mw=Math.min(w*.42,900*u),x0=(w-mw)/2,yT=h-40*u,W='#fff',M='rgba(255,255,255,.62)';
  x.drawImage(c,0,0,w,h);
  let g;if(ov&&(o.hud||o.timer||o.track)){g=x.createLinearGradient(0,h-260*u,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.88)');x.fillStyle=g;x.fillRect(0,h-260*u,w,260*u);}
  if(ov&&(o.name||o.tel)){g=x.createLinearGradient(0,0,0,110*u);g.addColorStop(0,'rgba(0,0,0,.7)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,110*u);}
  const tx=(t,px,py,sz,wt,col,al,ls)=>{x.font=`${wt} ${sz*u}px Barlow,"DIN Alternate",Arial,sans-serif`;x.fillStyle=col;x.textAlign=al;if('letterSpacing' in x)x.letterSpacing=ls*u+'px';x.fillText(t,px,py);};
  if(pipR&&ov&&o.pip){x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=1;x.strokeRect(pipR.x*s,pipR.y*s,pipR.w*s,pipR.h*s);const cx=(pipR.x+pipR.w/2)*s,ty=pipR.y*s+19*u,lb=pipR.t.toUpperCase();
    tx(lb,cx,ty,11,600,W,'center',2.4);const hw=x.measureText(lb).width/2;x.fillStyle='#f33';x.beginPath();x.arc(cx-hw-12*u,ty-4*u,3.5*u,0,7);x.fill();}
  if(ov&&rec.plan&&rec.lab)tx(rec.lab,w/2,40*u,12,500,M,'center',3);
  if(ov&&o.name)tx((tel.name||'Rocket Flight 3D').toUpperCase(),28*u,40*u,15,600,W,'left',5.5);
  if(ov&&o.hud){tx('SPEED',28*u,h-118*u,11,500,M,'left',2);tx(tel.v,28*u,h-70*u,46,600,W,'left',1);const vw=x.measureText(tel.v).width;tx('KM/H',28*u+vw+10*u,h-70*u,14,500,M,'left',2);tx('THRUST '+tel.f+' N',28*u,h-42*u,11,500,M,'left',2);
    tx('ALTITUDE',w-28*u,h-118*u,11,500,M,'right',2);tx(tel.au.toUpperCase(),w-28*u,h-70*u,14,500,M,'right',2);const uw=x.measureText(tel.au.toUpperCase()).width+10*u;tx(tel.a,w-28*u-uw,h-70*u,46,600,W,'right',1);tx('APOGEE '+tel.m+' '+tel.mu.toUpperCase(),w-28*u,h-42*u,11,500,M,'right',2);}
  if(ov&&o.timer){tx(tel.ph.toUpperCase(),w/2,h-128*u,12,500,M,'center',3.5);tx(tel.T,w/2,h-86*u,40,600,W,'center',3);}
  if(ov&&o.tel){const st=(a,xx,al)=>a.forEach(([l,v,un,fr],i)=>{const y=112*u+i*56*u,bx=al==='left'?xx:xx-80*u;tx(l.toUpperCase(),xx,y,10,500,M,al,2);
      if(al==='left'){tx(v,xx,y+24*u,22,600,W,al,.5);const vw=x.measureText(v).width;tx(un.toUpperCase(),xx+vw+7*u,y+24*u,11,500,M,al,1.5);}
      else{tx(un.toUpperCase(),xx,y+24*u,11,500,M,al,1.5);const uw=x.measureText(un.toUpperCase()).width+7*u;tx(v,xx-uw,y+24*u,22,600,W,al,.5);}
      x.fillStyle='rgba(255,255,255,.2)';x.fillRect(bx,y+32*u,80*u,2*u);x.fillStyle=W;x.fillRect(bx,y+32*u,80*u*fr,2*u);});st(tel.L,28*u,'left');st(tel.R,pipR&&o.pip?pipR.x*s-18*u:w-28*u,'right');}
  if(ov&&o.track){const X=t=>(t-tel.w0)/((tel.w1-tel.w0)||1),cl=v=>Math.min(1,Math.max(0,v)),hx=x0+mw*cl(X(tel.tt));
    x.fillStyle='rgba(255,255,255,.3)';x.fillRect(x0,yT-u,mw,2*u);x.fillStyle=W;x.fillRect(x0,yT-u,hx-x0,2*u);x.fillRect(hx-1.5*u,yT-8*u,3*u,16*u);
    evT.forEach(([n,t,d,L])=>{const q=X(t);if(q<-.02||q>1.02)return;const px=x0+mw*q;x.save();x.translate(px,yT);x.rotate(Math.PI/4);x.fillStyle=tel.tt>=t?W:'#000';x.strokeStyle=W;x.lineWidth=u;x.fillRect(-4*u,-4*u,8*u,8*u);x.strokeRect(-4*u,-4*u,8*u,8*u);x.restore();if(L.vis)tx(n,px,L.up?yT-14*u:yT+24*u,10,500,M,'center',1.4);});}}
// export options
const expOpts=()=>{const g=i=>$(i).checked,o={tel:g('xTel'),hud:g('xHud'),timer:g('xTimer'),track:g('xTrack'),name:g('xName'),pip:g('xPip'),path:g('xPath'),trail:g('xTrail'),drop:g('xDrop')};o.ov=o.tel||o.hud||o.timer||o.track||o.name||o.pip;return o;};
// video interface presets
const xIds=['xName','xTel','xHud','xTimer','xTrack','xPip','xPath','xTrail','xDrop'],xSet=v=>{xIds.forEach(i=>{$(i).checked=v;$(i).dispatchEvent(new Event('change',{bubbles:true}));});};$('xAll').onclick=()=>xSet(true);$('xNone').onclick=()=>xSet(false);
function setRes(w){renderer.setPixelRatio(w>0?w/innerWidth:devicePixelRatio);renderer.setSize(innerWidth,innerHeight);}
function expSize(){const r=$('xres').value;if(r!=='win')setRes(+r);const c=renderer.domElement,cw=(r==='win'?Math.min(c.width,1920):c.width)&~1;return [cw,Math.round(cw*c.height/c.width)&~1];}
function endRec(){if(rec&&rec.plan&&rec.cs){groundOff();$('cam').value=rec.cs.c;camSync();camera.position.copy(rec.cs.p);controls.target.copy(rec.cs.t);camera.fov=50;camera.updateProjectionMatrix();}
  sSpd=0;rec=null;setRes(0);$('exp').textContent='Export video';}
// cinematic preset: pad cam slow motion, handheld slow motion, chase cam, then handheld to apogee and a little after the parachute opens
function buildPlan(){const t0=pts[0].t,size=modelLen*(+$('sc').value||1),up=pts.find(p=>p.h>Math.max(30,size*6)),w=Math.min(4,Math.max(1.5,(up?up.t-t0:3)+.6)),
    dep=ev.RECOVERY_DEVICE_DEPLOYMENT,end=Math.min(tEnd,(dep!==undefined?dep:ev.APOGEE)+4),t3=Math.min(end,t0+w+3.5),sp4=Math.max(1,(end-t3)/45);
  return [{cam:'pad',t0,t1:t0+w,sp:.25},{cam:'ground',t0,t1:Math.min(end,t0+w+1.5),sp:.25},{cam:'follow',t0,t1:t3,sp:.5},{cam:'ground',t0:t3,t1:end,sp:sp4}].filter(s=>s.t1>s.t0+.05);}
// frame by frame time table for the offline render
function planTimes(plan,fps){const t=[],s=[],v=[];plan.forEach((g,i)=>{const n=Math.ceil((g.t1-g.t0)/g.sp*fps);for(let j=0;j<n;j++){t.push(Math.min(g.t1,g.t0+j*g.sp/fps));s.push(i);v.push(g.sp);}});
  const L=plan.length-1,e=plan[L].t1;for(let j=0;j<Math.round(fps*.5);j++){t.push(e);s.push(L);v.push(plan[L].sp);}return {t,s,sp:v};}
// switch to a plan segment
function planEnter(i){const s=rec.plan[i];rec.si=i;T=s.t0;groundOff();$('cam').value=s.cam;camSync();sSpd=s.sp;sPrev=T-.001;sBurn=false;sIdx=0;
  rec.lab=({pad:'PAD CAM · GOPRO',ground:'HANDHELD CAM',follow:'CHASE CAM'})[s.cam]+(s.sp<1?' · SLOW MOTION':'');gs.zs=1e9;gs.pp=null;update();if(s.cam==='follow')chaseInit();}
// live mode: advance time inside the plan
function planStep(dt){const p=rec.plan,s=p[rec.si];T+=dt*s.sp;if(T>=s.t1){T=s.t1;if(rec.si+1>=p.length)return false;planEnter(rec.si+1);}return true;}
const saveBlob=(b,ext)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='rocket-flight.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);};
// stop recording
function stopRec(){if(!rec)return;if(rec.off)rec.stop=true;else if(rec.mr&&rec.mr.state!=='inactive')rec.mr.stop();}
// real time recording with sound
function startLive(o,plan){const [cw,chh]=expSize(),cv=document.createElement('canvas');cv.width=cw;cv.height=chh;
  const wa=sndOn(),mt=(wa?['video/mp4;codecs=avc1.640033,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/webm;codecs=vp9,opus']:[]).concat(['video/mp4;codecs=avc1','video/webm;codecs=vp9','video/webm']).find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t));
  if(!mt){setRes(0);return msg('Video recording is not supported in this browser: use Chrome or Edge');}
  const vs=cv.captureStream(+$('xfps').value||30),as=sndStream();if(as)as.getAudioTracks().forEach(a=>vs.addTrack(a));
  const parts=[],mr=new MediaRecorder(vs,{mimeType:mt,videoBitsPerSecond:(+$('xbr').value||12)*1e6});
  mr.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};
  mr.onstop=()=>{saveBlob(new Blob(parts,{type:mt}),mt.includes('mp4')?'mp4':'webm');endRec();msg('Video saved to your downloads');};
  rec={cv,cx:cv.getContext('2d'),mr,o,plan};T=pts[0].t;if(plan){groundOff();rec.cs={c:$('cam').value,p:camera.position.clone(),t:controls.target.clone()};planEnter(0);}playing=true;mr.start(250);$('panel').classList.add('min');$('exp').textContent='Stop recording';msg('Recording in real time at the selected speed. It stops after landing.');}
// fast offline render frame by frame, no sound
async function startFast(o,plan){const fps=+$('xfps').value||30,[cw,chh]=expSize(),cv=document.createElement('canvas');cv.width=cw;cv.height=chh;
  const cfg={codec:'avc1.640033',width:cw,height:chh,bitrate:(+$('xbr').value||12)*1e6,framerate:fps};let ok=false;try{ok=(await VideoEncoder.isConfigSupported(cfg)).supported;}catch(e){}
  if(!ok){setRes(0);msg('This browser cannot encode H.264 at this size, recording in real time instead');return startLive(o,plan);}
  let aud=null;if(sndOn()&&window.AudioEncoder&&window.OfflineAudioContext)for(const [c,m] of [['mp4a.40.2','aac'],['opus','opus']]){const a={codec:c,sampleRate:48000,numberOfChannels:2,bitrate:128000};try{if((await AudioEncoder.isConfigSupported(a)).supported){aud={cfg:a,mc:m};break;}}catch(e){}}
  const muxer=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:'avc',width:cw,height:chh},audio:aud?{codec:aud.mc,numberOfChannels:2,sampleRate:48000}:undefined,fastStart:'in-memory'});
  let err=null;const enc=new VideoEncoder({output:(c,m)=>muxer.addVideoChunk(c,m),error:e=>{err=e;}});enc.configure(cfg);
  rec={off:true,cv,cx:cv.getContext('2d'),o,vt:0,stop:false,plan,si:-1};gs.zs=1e9;gs.pp=null;if(plan){groundOff();rec.cs={c:$('cam').value,p:camera.position.clone(),t:controls.target.clone()};}
  const dtS=(+$('spd').value||1)/fps,t0=pts[0].t,tp=plan?planTimes(plan,fps):null,n=tp?tp.t.length:Math.ceil((tEnd-t0)/dtS)+Math.round(fps*1.5);$('panel').classList.add('min');
  let abuf=null;if(aud){msg('Rendering sound');try{abuf=await sndRender(fps,n,dtS,t0,tp);}catch(e){abuf=null;}}
  playing=true;
  for(let i=0;i<n&&!rec.stop&&!err;i++){T=tp?tp.t[i]:Math.min(tEnd,t0+i*dtS);rec.vt=i/fps;rec.fr=i+1;if(tp&&tp.s[i]!==rec.si){planEnter(tp.s[i]);T=tp.t[i];}update();
    camStep(1/fps);
    renderAll();compose();
    const vf=new VideoFrame(cv,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});enc.encode(vf,{keyFrame:i%(fps*2)===0});vf.close();
    while(enc.encodeQueueSize>8&&!err)await new Promise(r=>setTimeout(r,4));
    if(i%6===0){const p=Math.round(100*i/n);$('exp').textContent='Stop rendering '+p+'%';msg('Rendering video '+p+'%');await new Promise(r=>setTimeout(r));}}
  playing=false;const done=Math.min(n,rec.fr||n);
  try{await enc.flush();
    if(abuf&&!err){const ae=new AudioEncoder({output:(c,m)=>muxer.addAudioChunk(c,m),error:e=>{err=e;}});ae.configure(aud.cfg);
      const L=abuf.getChannelData(0),R=abuf.numberOfChannels>1?abuf.getChannelData(1):L,N=Math.min(abuf.length,Math.round(done/fps*48000));
      for(let p=0;p<N;p+=4800){const m=Math.min(4800,N-p),d=new Float32Array(m*2);d.set(L.subarray(p,p+m),0);d.set(R.subarray(p,p+m),m);
        ae.encode(new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:m,numberOfChannels:2,timestamp:Math.round(p/48000*1e6),data:d}));}
      await ae.flush();}
    muxer.finalize();if(!err)saveBlob(new Blob([muxer.target.buffer],{type:'video/mp4'}),'mp4');}catch(e){err=e;}
  gs.zs=1e9;gs.pp=null;endRec();msg(err?'Video encoding failed: '+(err.message||err):sndOn()&&!abuf?'Video saved without sound: this browser cannot encode audio':'Video saved to your downloads');}
// start recording
function startRec(preset){if(rec)return stopRec();if(!pts.length)return msg('Load a flight first');
  const o=expOpts(),fast=$('xmode').value==='fast',plan=preset===true?buildPlan():null;
  if(fast&&window.VideoEncoder&&window.VideoFrame&&window.Mp4Muxer)return startFast(o,plan);
  if(fast)msg('Fast render needs a recent Chrome or Edge and an internet connection for the video library, recording in real time instead');
  startLive(o,plan);}
$('exp').onclick=()=>startRec();$('expP').onclick=()=>startRec(true);
