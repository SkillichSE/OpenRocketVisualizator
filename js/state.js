// helpers and shared vectors
const UP=new THREE.Vector3(0,1,0),DOWN=new THREE.Vector3(0,-1,0),$=id=>document.getElementById(id),msg=t=>{const m=$('msg');m.textContent=t;m.style.color='';};
// shared flight state
let evT=[],tel=null,rec=null,pipR=null,keepSc=false;let mlat=111132,mlon=111320,lat0=null,lon0=null,csvLL=null;
// more shared state
let fitC=null,pipHidden=false,pipSlide=0,manualUntil=0,pts=[],ev={},T=0,tEnd=0,maxAlt=0,maxThr=0,ext=500,playing=false,objInfo=null,refDiam=null,modelLen=1.17,bodyR=.03,drop,smoke=[];

let sparks=[],sparkPts=null,landDir=new THREE.Vector3(1,0,0),thNow=0,sSpd=0;
// renderer
const renderer=new THREE.WebGLRenderer({antialias:true,logarithmicDepthBuffer:true});
renderer.setPixelRatio(devicePixelRatio);renderer.outputEncoding=THREE.sRGBEncoding;$('view').appendChild(renderer.domElement);
// scene and cameras
const scene=new THREE.Scene();scene.background=new THREE.Color(0xa9c4e8);scene.fog=new THREE.FogExp2(0xa9c4e8,0.00003);
const camera=new THREE.PerspectiveCamera(50,1,.5,2e6),camB=new THREE.PerspectiveCamera(75,16/9,.003,2e6);camera.position.set(300,200,300);
// orbit controls
const controls=new THREE.OrbitControls(camera,renderer.domElement);controls.enableDamping=true;
// lights
scene.add(new THREE.HemisphereLight(0xffffff,0x556677,.95));const sun=new THREE.DirectionalLight(0xffffff,.9);sun.position.set(1,2,1);scene.add(sun);
// sky dome
const sky=(()=>{const c=document.createElement('canvas');c.width=2;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);
  g.addColorStop(0,'#1d4f9c');g.addColorStop(.5,'#6ea0dc');g.addColorStop(.52,'#a9c4e8');g.addColorStop(1,'#a9c4e8');x.fillStyle=g;x.fillRect(0,0,2,256);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
  const m=new THREE.Mesh(new THREE.SphereGeometry(9e5,24,16),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false,depthWrite:false}));m.renderOrder=-100;scene.add(m);return m;})();
// ground disc
const disc=new THREE.Mesh(new THREE.CircleGeometry(3e5,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x6a7a58}));disc.position.y=-3;disc.renderOrder=-200;scene.add(disc);
// scene groups
const rocket=new THREE.Group(),holder=new THREE.Group(),world=new THREE.Group(),mapGroup=new THREE.Group();rocket.add(holder);scene.add(rocket,world,mapGroup);

// meters per degree at a latitude (wgs84 series)
function geoScale(la){const f=la*Math.PI/180;mlat=111132.92-559.82*Math.cos(2*f)+1.175*Math.cos(4*f);mlon=111412.84*Math.cos(f)-93.5*Math.cos(3*f)+.118*Math.cos(5*f);}
