(() => {
 const main=document.querySelector('main'),sky=main.querySelector('.sky'),dust=document.querySelector('#dust');
 const motion=document.querySelector('#motion'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const planets=[...document.querySelectorAll('.planet')];
 const coursePicker = document.getElementById('course-picker');
 const courses = new Map(planets.map(planet => [planet.hash, planet]));
 let chosenPlanet;

 function courseLink(destination, slug, section) {
   const address = new URL(destination, document.baseURI);
   address.searchParams.set('course', slug);
   address.hash = section;
   return address.href;
 }
 function syncCourse() {
   const planet = courses.get(location.hash);
   if (!planet) {
     if (coursePicker.open) coursePicker.close();
     return;
   }
   chosenPlanet = planet;
   const slug = planet.hash.substring('#course/'.length);
   document.getElementById('course-title').textContent = planet.textContent.trim();
   document.getElementById('course-image').src = planet.querySelector('img').src;
   coursePicker.style.setProperty('--tone', planet.style.getPropertyValue('--tone'));
   coursePicker.style.setProperty('--hue', planet.style.getPropertyValue('--hue') || '0deg');
   document.getElementById('course-library').href = courseLink(learningSites.library, slug, 'library');
   document.getElementById('course-labs').href = courseLink(learningSites.labs, slug, 'base');
   document.getElementById('course-problems').href = courseLink(learningSites.practice, slug, 'problems');
   if (!coursePicker.open) coursePicker.showModal();
 }
 function closeCourse() {
   if (history.state?.fromPlanetMap) {
     history.back();
   } else {
     history.replaceState(history.state, '', location.pathname + location.search);
     syncCourse();
   }
 }
 planets.forEach(planet => planet.addEventListener('click', event => {
   if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
   event.preventDefault();
   history.pushState({fromPlanetMap:true}, '', planet.hash);
   syncCourse();
 }));
 coursePicker.querySelector('.close').onclick = closeCourse;
 coursePicker.addEventListener('cancel', event => {event.preventDefault();closeCourse();});
 coursePicker.addEventListener('close', () => chosenPlanet?.focus({preventScroll:true}));
 window.addEventListener('popstate', syncCourse);
 window.addEventListener('hashchange', syncCourse);
 syncCourse();
 let paused=reduced.matches, t=0, angle=0,target=0,last=0,drawSun;
 function sync(){
   main.classList.toggle('paused',paused);
   motion.setAttribute('aria-pressed',String(paused));
   motion.textContent=paused?'움직임 재생':'움직임 멈춤';
 }
 motion.onclick=()=>{paused=!paused;sync()};
 reduced.onchange=()=>{paused=reduced.matches;sync()};sync();
 document.getElementById('turn').onclick=()=>{target+=2*Math.PI/planets.length};
 main.onpointermove=e=>{
   if(paused||e.pointerType!=='mouse')return;
   sky.style.setProperty('--px',(0.5-e.clientX/innerWidth)*2+'%');
   sky.style.setProperty('--py',(0.5-e.clientY/innerHeight)*2+'%');
 };
 const ctx=dust.getContext('2d');
 const sparks=Array.from({length:130},()=>[Math.random(),Math.random(),Math.random()*6]);
 let w,h,dirty=true;
 new ResizeObserver(()=>{
    w=dust.clientWidth;h=dust.clientHeight;
    const d=Math.min(devicePixelRatio,1.5);
    dust.width=w*d;dust.height=h*d;ctx.setTransform(d,0,0,d,0,0);dirty=true;
 }).observe(main);
 function paint(){
   ctx.clearRect(0,0,w,h);
   for(const [u,v,k] of sparks){
     const f=.5+.5*Math.sin(k*6+t*(.5+k*.17)),x=u*w,y=v*h;
     ctx.fillStyle=k>3?'#ffdc97':'#e3f2ff';ctx.globalAlpha=.2+.78*f;
     const r=(k>.6?1.3:4)*(.35+f);
     ctx.fillRect(x-r,y-.5,r*2,1);ctx.fillRect(x-.5,y-r,1,2*r);
   }
   ctx.globalAlpha=1;
   const a=t%8;
   if(a<1.4){
     const x=w*(.65+.28*Math.sin(Math.floor(t/8)*17))-a*w*.36,y=h*.05+a*h*.27;
     const g=ctx.createLinearGradient(x,y,x+w*.13,y-h*.098);
     g.addColorStop(0,'rgba(177,218,255,'+Math.sin(a*Math.PI/1.4)+')');g.addColorStop(1,'transparent');
     ctx.strokeStyle=g;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w*.13,y-h*.098);ctx.stroke();
   }
 }
 function frame(time){
   requestAnimationFrame(frame);
   if(!w||!h||time-last<31||document.hidden||document.querySelector('dialog[open]'))return;
   const dt=Math.min(.05,(time-last)/1000);last=time;
   if(angle!==target){
     angle=paused||target-angle<.002?target:angle+(target-angle)*(1-Math.exp(-6*dt));
     planets.forEach((p,i)=>{
       const a=(i-2)*2*Math.PI/planets.length+angle;
       p.style.left=(50+38*Math.cos(a))+'%';
       p.style.top=(50+40*Math.sin(a))+'%';
     });
   }
   if(paused&&!dirty)return;
   if(!paused)t+=dt;
   paint();if(drawSun)drawSun(t,dirty);dirty=false;
 }
 requestAnimationFrame(frame);
 async function orrery(){
   const T=await import('./three.module.js');
   const canvas=document.querySelector('#orrery');
   const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
   renderer.setPixelRatio(Math.min(devicePixelRatio,2));
   const scene=new T.Scene(),cam=new T.OrthographicCamera(-2.5,2.5,2.5,-2.5,.1,20);
   cam.position.z=7;
   const globe=new T.Mesh(new T.SphereGeometry(1,56,40),new T.ShaderMaterial({
     uniforms:{time:{value:0}},
     vertexShader:'varying vec3 p; varying vec3 n;void main(){p=position;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:`
     varying vec3 p,n;
     uniform float time;
     float hash(vec3 q){q=fract(q*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
     float noise3(vec3 q){
       vec3 i=floor(q),f=smoothstep(0.,1.,fract(q)),a=vec3(1,0,0),b=a.yxz,c=a.yzx;
       return mix(mix(mix(hash(i),hash(i+a),f.x),mix(hash(i+b),hash(i+a+b),f.x),f.y),
                  mix(mix(hash(i+c),hash(i+a+c),f.x),mix(hash(i+b+c),hash(i+a+b+c),f.x),f.y),f.z);
     }
     void main(){
       vec3 q=p*6.+noise3(p*4.-time*.12)*1.7;
       float f=.48*noise3(q)+.26*noise3(q*2.7)+.16*noise3(q*7.)+.1*noise3(q*22.);
       vec3 col=mix(vec3(.86,.19,.03),vec3(1.,.72,.12),smoothstep(.23,.57,f));
       col+=vec3(.42,.55,.92)*smoothstep(.48,.75,f);
       col+=vec3(.52,.57,.4)*pow(1.-abs(normalize(n).z),2.);
       gl_FragColor=vec4(col,1.);
     }`
   }));
   scene.add(globe,new T.AmbientLight(0xffdfba,1.5));
   for(const [x,y,z] of [[2,3,4],[-3,-1,-1]]){
     const light=new T.DirectionalLight(0xfff7dd,3.8);light.position.set(x,y,z);scene.add(light);
   }
   const metal=new T.MeshPhongMaterial({color:0xe9ad55,specular:0xffefcc,shininess:78});
   const tracks=[];
   for(let i=0;i<3;i++){
     const group=new T.Group(),radius=1.42+i*.29;
     for(const r of [radius,radius+.053])group.add(new T.Mesh(new T.TorusGeometry(r,r===radius?.028:.011,10,132),metal));
     const bead=new T.Mesh(new T.SphereGeometry(.095+i*.012,24,16),metal);
     group.add(bead);scene.add(group);tracks.push({bead,group,radius});
   }
   drawSun=(t,resize)=>{
     if(resize)renderer.setSize(canvas.clientWidth,canvas.clientWidth,false);
     globe.rotation.y=t*.08;globe.material.uniforms.time.value=t;
     tracks.forEach(({group,radius,bead},i)=>{
       group.rotation.set(1.13+.16*Math.sin(t*.11+i),0,.36+i*1.04+t*.052,'ZYX');
       const a=t*(.48-i*.08)+3*i;
       bead.position.set(radius*Math.cos(a),radius*Math.sin(a),0);
     });
     renderer.render(scene,cam);
   };
   dirty=true;
 }
 orrery().catch(()=>{}); // The CSS sun remains clickable without WebGL.
})();
