/* One anchored island mesh per subject. Coordinates are east, up and south. */
(() => {
  'use strict';
  const turn = Math.PI * 2;
  const themes = {
    'integrated-1': {meadow:['#499f86','#58ab85','#6ab486','#53a78e'], rim:'#385e51', stone:['#506791','#637a9b','#596c92','#404e70','#72869f'], seam:'#88dcd6', path:'#ddd1ac', pools:'#59d1d5', accent:'#80ffe7', sky:'#285c8b', woods:'#468765'},
    'integrated-2': {meadow:['#d7be8f','#e8cf9d','#efdbb3','#d9caa4'], rim:'#6b9b96', stone:['#55808b','#698c99','#4a7381','#3c6479','#84999a'], seam:'#7aebe1', path:'#f9e5be', pools:'#4ed2ce', accent:'#ffada6', sky:'#077885', woods:'#448d89'},
    physics: {meadow:['#927761','#a18a65','#9d816b','#90826a'], rim:'#74544d', stone:['#55465a','#76616b','#493e54','#78605b','#595069'], seam:'#ff913f', path:'#e6b98a', pools:'#ff922c', accent:'#ffd66c', sky:'#8a4c42', woods:'#967b4e'},
    mechanics: {meadow:['#aac2ba','#c1d0c7','#cbd8cf','#afc6c1'], rim:'#647d7f', stone:['#73829c','#8390a8','#5b6981','#637691','#a3acba'], seam:'#b9edfa', path:'#d4c4a5', pools:'#70c9dc', accent:'#daefff', sky:'#6868a0', woods:'#406d67'},
    'em-quantum': {meadow:['#9f8daf','#ae99bd','#a08aa8','#ab9dc1'], rim:'#776583', stone:['#665a80','#877599','#5a5077','#665b85','#9687a4'], seam:'#d499ff', path:'#d8cced', pools:'#8f8fe2', accent:'#e7b2ff', sky:'#79448a', woods:'#666c91'},
    experiments: {meadow:['#79a36b','#86ae73','#93b878','#76a778'], rim:'#527451', stone:['#5c7566','#708779','#4d655f','#687b78','#899b85'], seam:'#9ee8a3', path:'#dfce99', pools:'#69bba2', accent:'#c1ed91', sky:'#356e65', woods:'#54874e'}
  };
  function make(slug,count) {
    const theme=themes[slug];
    let seed=7211+Object.keys(themes).indexOf(slug)*257;
    const rand=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
    const between=(a,b)=>a+(b-a)*rand();
    const choose=list=>list[Math.floor(rand()*list.length)];
    const faces=[];
    const face=(points,color,emissive=false)=>faces.push({points,color,emissive});
    // Upward winding for slabs/roads whose plan is specified on an x/z map.
    const cap=(points,color,emissive)=>face(points.slice().reverse(),color,emissive);
    const cyl=(x,y,z,rb,rt,h,color,n=8,emissive=false) => {
      const low=[],high=[];
      for(let k=0;k<n;k++) {
        const a=k*turn/n;
        low.push([x+rb*Math.cos(a),y,z+rb*Math.sin(a)]);
        high.push([x+rt*Math.cos(a),y+h,z+rt*Math.sin(a)]);
      }
      if(rt)cap(high,color,emissive);
      for(let k=0;k<n;k++){
        const j=(k+1)%n;
        if(rt)face([low[k],high[k],high[j],low[j]],color,emissive);
        else face([low[k],high[k],low[j]],color,emissive);
      }
    };
    function shard(x,y,z,r,h,color,lean=.09) {
      const pts=[],n=5;
      for(let j=0;j<n;j++){const a=j*turn/n;pts.push([x+r*Math.cos(a),y,z+r*Math.sin(a)]);}
      const end=[x+lean,y+h,z+lean*.6];
      for(let j=0;j<n;j++){
        const k=(j+1)%n;
        face(h>0?[pts[j],end,pts[k]]:[pts[k],end,pts[j]],color);
      }
    }
    const levels=36;
    const angles=Array.from({length:levels},(_,i)=>(i+between(-.18,.18))*turn/levels);
    const outline=angles.map(a=>6.22+.26*Math.cos(3*a+.6)+.21*Math.sin(5*a)+between(-.17,.17));
    const ring=(scale,height,jitter,shift=0) => angles.map((a,i)=>{
      const r=outline[i]*scale+between(-jitter,jitter);
      return [r*Math.cos(a+shift),height+(height<-.18?between(-jitter,jitter):0),r*Math.sin(a+shift)*.95];
    });
    const rings=[ring(.31,0,.12),ring(.66,0,.18),ring(.90,0,.07),ring(1,-.045,.01),
      ring(1.001,-.27,.06),ring(.984,-1.06,.14,.014),ring(.86,-1.95,.27,-.026),
      ring(.68,-2.85,.36,.065),ring(.41,-3.8,.43,.1),ring(.19,-4.7,.25,-.05)];
    for(let i=0;i<levels;i++) {
      const j=(i+1)%levels;
      cap([[0,0,0],rings[0][i],rings[0][j]],choose(theme.meadow));
      for(let l=1;l<rings.length;l++){
        const upper=rings[l-1],lower=rings[l];
        const pick=()=>l<4?choose(theme.meadow):l===4?theme.rim:choose(theme.stone);
        face([upper[i],upper[j],lower[j]],pick());
        face([upper[i],lower[j],lower[i]],pick());
      }
      const inner=rings[rings.length-1];
      face([inner[i],inner[j],[.18,-5.22,-.25]],choose(theme.stone));
    }
    // Basalt spurs share their upper sections with the cliff, exposing a broken silhouette.
    for(let i=0;i<31;i++){
      const a=i*turn/31+between(-.045,.045),r=between(4.3,5.72);
      shard(r*Math.cos(a),-.59,r*Math.sin(a)*.92,between(.3,.78),-between(1.22,2.65),choose(theme.stone),between(-.2,.2));
    }
    for(let i=0;i<9;i++){
      const a=(i+.55)*turn/9;
      const x=5.34*Math.cos(a),z=5.07*Math.sin(a);
      shard(x,-.82,z,.20,-between(.86,1.63),theme.seam);
      shard(x+.2,-.78,z-.12,.13,-between(.61,.95),theme.seam);
    }
    // The main pedestrian loop sits on the topsoil, just outside the lamp-lined plaza.
    // The archive occupies the final plot. Start it on the near side at first arrival.
    const start=count===5?2.42:2.86;
    const sites=Array.from({length:count},(_,i)=>{
      const a=start+i*turn/count;
      return {x:3.77*Math.cos(a),z:3.55*Math.sin(a)};
    });
    function strip(a,b,width,color,y=.06,height=0) {
      const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);
      if(d<1e-6)return;
      const nx=-dz/d*width/2,nz=dx/d*width/2;
      cap([[a.x+nx,y,a.z+nz],[a.x-nx,y,a.z-nz],[b.x-nx,y+height,b.z-nz],[b.x+nx,y+height,b.z+nz]],color);
    }
    const walkRadius=2.0;
    const loop=Array.from({length:24},(_,i)=>({x:walkRadius*Math.cos(i*turn/24),z:walkRadius*Math.sin(i*turn/24)}));
    const plazaR=slug==='physics'?1.03:1.12;
    cyl(0,.012,0,plazaR,plazaR,.065,theme.path,24);
    cyl(0,.077,0,plazaR*.80,plazaR*.80,.016,theme.stone[1],24);
    cyl(0,.093,0,plazaR*.66,plazaR*.66,.015,theme.pools,24);
    for(let i=0;i<24;i++)strip(loop[i],loop[(i+1)%24],.34,theme.path);
    for(const plot of sites){
      const d=Math.hypot(plot.x,plot.z);
      const u={x:plot.x/d,z:plot.z/d};
      strip({x:u.x*.92,z:u.z*.92},plot,.37,theme.path,.066);
      for(const sign of [-1,1]){
        const x=2.48*u.x-.34*sign*u.z,z=2.48*u.z+.34*sign*u.x;
        cyl(x,0,z,.047,.035,.23,theme.rim,6);
        cyl(x,.23,z,.062,.062,.09,'#fff0ba',6,true);
      }
    }
    // Vegetation and mineral outcrops stay outside the building footprints.
    function safe(x,z,pad=1.4){return sites.every(s=>Math.hypot(s.x-x,s.z-z)>pad);}
    function rock(x,z,w,h,color) {
      cyl(x,0,z,w*.88,w,h*.48,color,6);shard(x,h*.48,z,w,h*.52,color,-w*.15);
    }
    function pine(x,z,height) {
      cyl(x,0,z,.055,.044,height*.40,'#785f4b',7);
      for(let j=0;j<3;j++){
        const y=height*(.16+j*.19),r=height*(.24-j*.048);
        cyl(x,y,z,r,0,height*(.46-.042*j),j===1?'#568e7e':theme.woods,7);
        if(slug==='mechanics')cyl(x,y+height*.105,z,r*.72,0,height*(.357-.042*j),'#f0f5ec',7);
      }
    }
    function grove(x,z,h){
      cyl(x,0,z,.09,.068,h*.63,'#7c6751',7);
      for(let j=0;j<5;j++){
        const a=j*turn/5,dx=x+Math.cos(a)*h*.17,dz=z+Math.sin(a)*h*.17;
        cyl(dx,h*.46,dz,h*.25,h*.28,h*.18,j%2?theme.woods:'#7fa260',8);
        cyl(dx,h*.64,dz,h*.28,.03,h*(.22+rand()*.18),j%2?theme.woods:'#8bb674',8);
      }
    }
    for(let i=0;i<65;i++){
      const a=between(0,turn),r=between(4.36,5.85),x=r*Math.cos(a),z=r*Math.sin(a)*.93;
      if(!safe(x,z))continue;
      if(i%4===0){rock(x,z,between(.16,.34),between(.15,.38),choose(theme.stone));continue;}
      if(slug==='integrated-1'||slug==='mechanics')pine(x,z,between(.55,1.42));
      else if(slug==='experiments')grove(x,z,between(.52,1.2));
      else if(slug==='integrated-2'){
        const hue=choose(['#f09a94','#eead79','#c792bd','#efc9a2']);
        cyl(x,0,z,.075,.055,.45,hue,6);
        for(let j=0;j<4;j++){
          const dx=Math.cos(j*1.57)*.13,dz=Math.sin(j*1.57)*.13;
          cyl(x+dx,.08,z+dz,.06,.035,between(.23,.59),hue,6);
        }
      }else{
        const hue=slug==='em-quantum'?choose(['#b18ce5','#a6c5e8','#f1b9e9']):choose(theme.stone);
        shard(x,0,z,between(.10,.24),between(.32,1.14),hue,between(-.12,.12));
        shard(x+.15,0,z+.04,.1,between(.32,.58),hue,-.08);
      }
    }
    for(let i=0;i<6;i++){
      const at=(i*6+2)%levels,t=rings[3][at],a=angles[at],ux=Math.cos(a),uz=Math.sin(a);
      if(!safe(t[0]*.86,t[2]*.86,1.13))continue;
      if(slug==='experiments'){
        for(let k=-1;k<=1;k++) {
          const x=t[0]-uz*k*.12,z=t[2]+ux*k*.12;
          const deep=between(1.05,2.3);
          face([[x-.04,-.03,z],[x+.04,-.03,z],[x+ux*.13,-deep,z+uz*.13]],'#5c9367');
        }
      }else {
        const width=slug==='physics'?.18:between(.14,.26);
        const p0={x:t[0]*.71,z:t[2]*.71},p1={x:t[0]*.84-uz*.15,z:t[2]*.84+ux*.15},p2={x:t[0],z:t[2]};
        if(safe(p0.x,p0.z,1.24))strip(p0,p1,width,theme.pools,.045);
        strip(p1,p2,width*1.25,theme.pools,.046);
        const deep=between(1.22,2.9);
        for(let k=0;k<3;k++){
          const offset=(k-1)*width*.34;
          const x=t[0]-uz*offset,z=t[2]+ux*offset,w=width*(k===1?.28:.19);
          const x1=x+ux*.10,z1=z+uz*.10,x2=x+ux*.17,z2=z+uz*.17;
          const col=k===1?theme.seam:theme.pools,end=-deep*(k===1?1:.70);
          face([[x+uz*w,.04,z-ux*w],[x-uz*w,.04,z+ux*w],[x1-uz*w,-.65,z1+ux*w],[x1+uz*w,-.65,z1-ux*w]],col,true);
          face([[x1+uz*w,-.65,z1-ux*w],[x1-uz*w,-.65,z1+ux*w],[x2,end,z2]],col,true);
        }
      }
    }
    // Add a few asymmetric pieces of drifting scree, distinct from the connected campus.
    for(let i=0;i<7;i++){
      const a=(i+.62)*turn/7,r=between(6.15,6.80),h=between(-2.2,-1.35);
      shard(Math.cos(a)*r,h,Math.sin(a)*r*.89,between(.09,.25),-between(.27,.59),choose(theme.stone));
    }
    return {faces,sites,theme};
  }
  window.IslandTerrain={make};
})();
