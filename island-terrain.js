/* One anchored island mesh per subject. Coordinates are east, up and south. */
(() => {
  'use strict';
  const turn = Math.PI * 2;
  const themes = {
    'integrated-1': {meadow:['#417d76','#528477','#638f7c','#487c80'], rim:'#385e61', stone:['#465680','#576e94','#4c5c84','#374265','#667d91'], seam:'#93cbe7', path:'#bfc8bf', pools:'#6cb9de', accent:'#98e4ff', sky:'#385584', woods:'#325967'},
    'integrated-2': {meadow:['#d7be8f','#e8cf9d','#efdbb3','#d9caa4'], rim:'#6b9b96', stone:['#55808b','#698c99','#4a7381','#3c6479','#84999a'], seam:'#7aebe1', path:'#f9e5be', pools:'#4ed2ce', accent:'#ffada6', sky:'#077885', woods:'#448d89'},
    physics: {meadow:['#754d49','#896652','#93634d','#795b50'], rim:'#653c38', stone:['#453744','#634748','#392e3b','#675049','#53414b'], seam:'#ffab43', path:'#d9a36a', pools:'#ff6e21', accent:'#ffd66c', sky:'#904e46', woods:'#967b4e'},
    mechanics: {meadow:['#deebf3','#e9f3fa','#d2e1ed','#f0f5fc'], rim:'#b3c9d7', stone:['#75849b','#8b9bb5','#5b6981','#677c98','#a6b4c9'], seam:'#c4f3ff', path:'#aeb6bd', pools:'#88cfed', accent:'#edfbff', sky:'#7287ac', woods:'#35635f'},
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
    // Offset the four plots so their doorways are visible on the first approach.
    const start=2.86;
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
    // Keep the snowman's clearing free of trees from all viewing angles.
    const snowClearing={x:-1.36,z:4.23};
    function safe(x,z,pad=1.4){
      return sites.every(s=>Math.hypot(s.x-x,s.z-z)>pad)
        && (slug!=='mechanics'||Math.hypot(x-snowClearing.x,z-snowClearing.z)>1.04);
    }
    function rock(x,z,w,h,color) {
      cyl(x,0,z,w*.88,w,h*.48,color,6);shard(x,h*.48,z,w,h*.52,color,-w*.15);
      if(slug==='mechanics')shard(x-w*.06,h*.67,z,w*.70,h*.37,'#e6eef9',-w*.09);
    }
    function pine(x,z,height) {
      cyl(x,0,z,.055,.044,height*.40,'#785f4b',7);
      for(let j=0;j<3;j++){
        const y=height*(.16+j*.19),r=height*(.24-j*.048);
        cyl(x,y,z,r,0,height*(.46-.042*j),j===1&&slug==='mechanics'?'#527e76':theme.woods,7);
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
    function coralBranch(x,y,z,dx,dy,dz,width,color) {
      const a=[],b=[];
      for(let i=0;i<5;i++){
        const angle=i*turn/5,rx=Math.cos(angle)*width,rz=Math.sin(angle)*width;
        a.push([x+rx,y,z+rz]);b.push([x+dx+rx*.60,y+dy,z+dz+rz*.60]);
      }
      for(let i=0;i<5;i++)face([a[i],b[i],b[(i+1)%5],a[(i+1)%5]],color);
      cap(b,color);
    }
    // Small sculptural accents use a few broad facets, readable from the map
    // as well as from the camera's low approach to the neighbouring doorway.
    function beam(a,b,r,color,n=5,emissive=false) {
      const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz);
      if(!len)return;
      const ax=dx/len,ay=dy/len,az=dz/len;
      const horizontal=Math.hypot(ax,az);
      const ux=horizontal?az/horizontal:1,uz=horizontal?-ax/horizontal:0;
      const vx=ay*uz,vy=az*ux-ax*uz,vz=-ay*ux;
      const low=[],high=[];
      for(let k=0;k<n;k++){
        const c=r*Math.cos(turn*k/n),s=r*Math.sin(turn*k/n);
        low.push([a[0]+c*ux+s*vx,a[1]+s*vy,a[2]+c*uz+s*vz]);
        high.push([b[0]+c*ux+s*vx,b[1]+s*vy,b[2]+c*uz+s*vz]);
      }
      for(let k=0;k<n;k++){
        const j=(k+1)%n;
        face([low[k],low[j],high[j],high[k]],color,emissive);
      }
      face(high,color,emissive);
    }
    function orb(x,y,z,rx,ry,rz,color,n=10) {
      const point=(k,lat)=>[x+rx*Math.cos(lat)*Math.cos(k*turn/n),y+ry*Math.sin(lat),z+rz*Math.cos(lat)*Math.sin(k*turn/n)];
      for(let k=0;k<n;k++){
        const j=(k+1)%n;
        const rings=[-.91,-.31,.31,.91].map(lat=>[point(k,lat),point(j,lat)]);
        face([[x,y-ry,z],rings[0][0],rings[0][1]],color);
        for(let r=0;r<rings.length-1;r++)face([rings[r][0],rings[r+1][0],rings[r+1][1],rings[r][1]],color);
        face([rings[3][0],[x,y+ry,z],rings[3][1]],color);
      }
    }
    function arcLoop(cx,cy,cz,r,basisU,basisV,thickness,color,glow=false) {
      const point=a=>[cx,cy,cz].map((v,i)=>v+r*(basisU[i]*Math.cos(a)+basisV[i]*Math.sin(a)));
      for(let j=0;j<16;j++)beam(point(j*turn/16),point((j+1)*turn/16),thickness,color,4,glow);
    }
    function snowman(x,z,s,hat,scarf) {
      const at=(a,b,c)=>[x+a*s,b*s,z+c*s];
      const ball=(a,b,c,rx,ry,rz,color,n)=>orb(...at(a,b,c),rx*s,ry*s,rz*s,color,n);
      ball(0,.34,0,.40,.35,.39,'#e7f4fc',12);
      ball(0,.80,0,.31,.29,.30,'#f1f8f9',12);
      ball(0,1.18,.015,.239,.225,.233,'#fffaf0',12);
      cyl(x,.978*s,z,.246*s,.237*s,.094*s,scarf,12);
      face([at(.06,1.048,.232),at(.161,1.027,.217),at(.218,.736,.257),at(.117,.710,.302)],scarf);
      for(let i=0;i<2;i++){
        const sign=i?1:-1;
        ball(sign*.086,1.225,.224,.030,.032,.024,'#3c3b40',6);
        beam(at(sign*.25,.82,.01),at(sign*.54,1.012,.034),.031*s,'#70513a');
        beam(at(sign*.44,.94,.02),at(sign*.45,1.065,.013),.020*s,'#70513a');
      }
      const baseNose=[at(-.045,1.15,.223),at(0,1.222,.22),at(.044,1.15,.223),at(0,1.124,.23)];
      for(let j=0;j<4;j++)face([baseNose[j],at(.075,1.185,.421),baseNose[(j+1)%4]],'#f2913e',true);
      for(const [y,front] of [[.88,.277],[.72,.29],[.44,.377]])ball(0,y,front,.030,.035,.022,'#494044',6);
      cyl(x,1.342*s,z,.282*s,.284*s,.055*s,hat,12);
      cyl(x,1.397*s,z,.177*s,.157*s,.204*s,hat,10);
      cyl(x,1.416*s,z,.180*s,.176*s,.054*s,scarf,10);
      cyl(x,1.60*s,z,.159*s,.146*s,.030*s,'#edf6ff',10);
    }
    function showpieces() {
      if(slug==='mechanics'){
        snowman(snowClearing.x,snowClearing.z,1.13,'#294e63','#d95744');
        snowman(snowClearing.x-.67,snowClearing.z-.29,.61,'#b34e49','#47a4a3');
        // A wayfinding pennant beside a pair of crossed skis.
        beam([-2.58,.05,3.85],[-2.20,1.25,3.91],.048,'#b8644a',5);
        beam([-2.21,.05,3.94],[-2.60,1.16,3.88],.049,'#3a8a95',5);
      }else if(slug==='physics'){
        for(const x of [-.54,.54]){
          cyl(x,.11,0,.23,.23,.10,'#5f433d',4);
          cyl(x,.21,0,.146,.105,.71,'#e6ae53',4);
          cyl(x,.92,0,.105,0,.20,'#ffda74',4,true);
        }
        // A gilded solar barque rides above the central lava basin.
        const bow=[[-.70,.33,.14],[-.43,.09,.14],[.40,.09,.14],[.70,.38,.14],[.44,.22,.14],[-.43,.22,.14]];
        face(bow,'#f3bd55');face(bow.map(([x,y,z])=>[x,y,-z]).reverse(),'#c47a37');
        arcLoop(0,.57,0,.29,[1,0,0],[0,1,0],.045,'#ffcf67',true);
      }else if(slug==='integrated-1'){
        cyl(0,.11,0,.29,.22,.11,'#768a98',10);
        cyl(0,.22,0,.12,.10,.40,'#c69d52',8);
        orb(0,.87,0,.155,.155,.155,'#7ecfe1',10);
        arcLoop(0,.87,0,.48,[1,0,0],[0,.88,.475],.025,'#edc471',true);
        arcLoop(0,.87,0,.45,[0,.19,.982],[.98,.195,-.037],.021,'#cfa45e',true);
        beam([-.12,.29,0],[.15,1.46,0],.018,'#9bc8d6',5);
      }else if(slug==='em-quantum'){
        cyl(0,.11,0,.32,.25,.12,'#6a668f',6);
        cyl(0,.64,0,.055,.252,.31,'#9aa6e8',6);
        cyl(0,.95,0,.252,0,.40,'#a3f4e8',6,true);
        arcLoop(0,.75,0,.53,[1,0,0],[0,.40,.915],.019,'#d9aafb',true);
        for(let j=0;j<3;j++){
          const a=j*turn/3;
          cyl(.53*Math.cos(a),.26,.53*Math.sin(a),.066,0,.25,'#edcafa',5,true);
        }
      }else if(slug==='integrated-2'){
        // A scallop viewed from both sides: ribs fan out from its hinge.
        const hinge=[0,.14,0];
        for(let j=0;j<12;j++){
          const edge=i=>{
            const a=(i/12-.5)*Math.PI*.98;
            return [.58*Math.sin(a),.30+.56*Math.cos(a),-.01-.22*Math.cos(a)];
          };
          const a=edge(j),b=edge(j+1);
          const rib=[(a[0]+b[0])*.50,(a[1]+b[1])*.50+.028,(a[2]+b[2])*.50+.035];
          face([hinge,a,rib],j%2?'#f0a4ab':'#efbdad');
          face([hinge,rib,b],j%2?'#e798a7':'#ead2bd');
        }
        orb(0,.28,.22,.185,.185,.18,'#fff6d8',12);
        for(const [x,y,z,sign] of [[-2.14,1.24,3.56,1],[-2.63,1.52,3.61,1],[2.35,1.07,-3.37,-1]]){
          orb(x,y,z,.23,.09,.075,'#f9ad59',8);
          face([[x-sign*.17,y,z],[x-sign*.34,y+.105,z],[x-sign*.34,y-.085,z]],'#e78366');
          orb(x+sign*.145,y+.024,z+.047,.022,.022,.02,'#393f56',6);
        }
      }else if(slug==='experiments'){
        cyl(0,.12,0,.61,.55,.055,'#539267',10);
        for(let j=0;j<8;j++){
          const a=j*turn/8,c=Math.cos(a),s=Math.sin(a);
          const pt=(r,h,side)=>[r*c-side*s,h,r*s+side*c];
          const base=pt(.08,.18,0),tip=pt(.51,.51+.07*(j%2),0),ridge=pt(.31,.37,0);
          face([base,pt(.29,.22,.138),tip,ridge],'#ed93ad');
          face([base,ridge,tip,pt(.29,.23,-.138)],'#f5b7ba');
        }
        orb(0,.32,0,.14,.16,.14,'#f6ce76',8);
      }
    }
    showpieces();
    for(let i=0;i<65;i++){
      const a=between(0,turn),r=between(4.36,5.85),x=r*Math.cos(a),z=r*Math.sin(a)*.93;
      if(!safe(x,z))continue;
      if(i%4===0){rock(x,z,between(.16,.34),between(.15,.38),choose(theme.stone));continue;}
      if(slug==='integrated-1'||slug==='mechanics')pine(x,z,between(.55,1.42));
      else if(slug==='experiments'){
        grove(x,z,between(.52,1.2));
        if(i%3===0){
          const flowers=choose(['#ed99b6','#f5bb86','#ead6f4']);
          for(let j=0;j<5;j++){
            const a=j*turn/5;
            cyl(x+Math.cos(a)*.28,.035,z+Math.sin(a)*.28,.065,.07,.055,flowers,5);
          }
        }
      }
      else if(slug==='integrated-2'){
        const hue=choose(['#eb758c','#f19961','#c57db9','#f2ba94']);
        const h=between(.54,.91);
        coralBranch(x,0,z,0,h,0,.076,hue);
        for(let j=0;j<4;j++){
          const dx=Math.cos(j*1.57)*.18,dz=Math.sin(j*1.57)*.18,base=h*(.18+j*.1);
          coralBranch(x,base,z,dx,.12,dz,.049,hue);
          coralBranch(x+dx,base+.12,z+dz,dx*.24,h*.31,dz*.24,.036,hue);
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
