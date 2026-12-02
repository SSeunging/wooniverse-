const gravity = 9.8;

function projectile(angle, speed) {
  const radians = angle * Math.PI / 180;
  const vx = speed * Math.cos(radians);
  const vy = speed * Math.sin(radians);
  const duration = 2 * vy / gravity;
  return {vx, vy, duration, range: vx * duration, peak: vy ** 2 / (2 * gravity)};
}

const labSettings = {
  motion: {controls:[['발사 각도',10,80,1,45,'°'],['초기 속력',5,25,1,18,' m/s']], model:'공기 저항을 무시하고 발사 높이와 착지 높이가 같다고 가정합니다.'},
  wave: {controls:[['진동수',0.5,3,0.1,1,' Hz'],['파장',0.5,4,0.1,2,' m']], model:'일정한 진폭의 파동입니다. 여기서는 파장과 진동수를 독립적으로 바꿀 수 있습니다.'},
  circuit: {controls:[['전압',0,12,1,6,' V'],['저항',1,12,1,3,' Ω']], model:'전원과 도선의 저항을 무시한 단일 저항 회로입니다. 점은 관습적인 전류의 방향을 나타냅니다.'}
};

function prepareCanvas(canvas) {
  const {width, height} = canvas.getBoundingClientRect();
  if (!width || !height) return null;
  const density = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.round(width * density);
  const h = Math.round(height * density);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(density, 0, 0, density, 0, 0);
  ctx.clearRect(0, 0, width, height);
  return {ctx, width, height};
}

function stroke(ctx, points, color, weight = 1, dashed = false) {
  ctx.beginPath();
  ctx.setLineDash(dashed ? [5, 4] : []);
  points.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  ctx.strokeStyle = color;
  ctx.lineWidth = weight;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.setLineDash([]);
}

function point(ctx, x, y, color, size = 4) {
  ctx.beginPath();
  ctx.arc(x,y,size,0,Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function mark(ctx, value, x, y, color = '#b6c4df') {
  ctx.font = '12px system-ui,sans-serif';
  ctx.fillStyle = color;
  ctx.fillText(String(value),x,y);
}

function chartGrid(ctx, l, t, r, b, columns, rows) {
  for (let i = 0; i <= columns; i++) {
    const x = l + (r-l)*i/columns;
    stroke(ctx,[[x,t],[x,b]],'#293755');
  }
  for (let i = 0; i <= rows; i++) {
    const y = t + (b-t)*i/rows;
    stroke(ctx,[[l,y],[r,y]],'#293755');
  }
}

function drawLab(canvas, key, a, b, phase, preview = false) {
  const area = prepareCanvas(canvas);
  if (!area) return;
  const {ctx,width,height} = area;
  const color = units[key].color;
  const left = preview ? 17 : 39;
  const top = preview ? 14 : 26;
  const right = width - 20;
  const base = height - (preview ? 16 : 32);
  const span = right - left;
  chartGrid(ctx,left,top,right,base, key === 'motion' ? 7 : 8, 5);
  if (key === 'motion') {
    const shot = projectile(a,b);
    const toX = x => left + x / 70 * span;
    const toY = y => base - y / 35 * (base-top);
    const at = fraction => {
      const t = shot.duration * fraction;
      return [toX(shot.vx*t),toY(shot.vy*t-gravity*t*t/2)];
    };
    stroke(ctx,[[left,top],[left,base],[right,base]],'#67799c');
    if (!preview) {
      for(let i=0;i<=70;i+=10) mark(ctx,i,toX(i)-5,base+17);
      for(let i=7;i<=35;i+=7) mark(ctx,i,left-21,toY(i)+4);
      mark(ctx,'높이 (m)',left,16);
      mark(ctx,'거리 (m)',right-47,height-3);
    }
    const coords = Array.from({length:81},(_,i) => at(i/80));
    const [x,y] = at(0.5);
    stroke(ctx,[[x,y],[x,base]],'#9e90ce',1,true);
    stroke(ctx,coords,color,2.7);
    point(ctx,x,y,'#e9e2ff',3);
    point(ctx,...at(phase),color,5);
  } else if (key === 'wave') {
    const middle = (top+base)/2;
    const coords = Array.from({length:361},(_,i) => {
      const t = i/360;
      return [left+span*t,middle-(base-top)*0.33*Math.sin(2*Math.PI*(8*t/b-phase))];
    });
    stroke(ctx,[[left,middle],[right,middle]],'#67799c');
    stroke(ctx,coords,color,2.7);
    if (!preview) {
      for(let i=0;i<=8;i++) mark(ctx,i,left+i*span/8-3,base+16);
      mark(ctx,'m',right+7,base+16);
      mark(ctx,'위치 (m)',right-50,height-3);
    }
  } else {
    const x1 = left + span*0.18;
    const x2 = right - span*0.17;
    const y1 = top + (base-top)*0.20;
    const y2 = base - (base-top)*0.19;
    const center = (x1+x2)/2;
    const mid = (y1+y2)/2;
    const size = Math.min(34,(x2-x1)*0.24);
    const resistor = Array.from({length:9},(_,i) => [center-size+i*size/4,y1+(i===0||i===8 ? 0 : i%2 ? -8 : 8)]);
    stroke(ctx,[[x1,mid-6],[x1,y1],...resistor,[x2,y1],[x2,y2],[x1,y2],[x1,mid+6]],color,2.5);
    stroke(ctx,[[x1-12,mid-6],[x1+12,mid-6]],color,2);
    stroke(ctx,[[x1-7,mid+6],[x1+7,mid+6]],color,2);
    mark(ctx,'+',x1-23,mid-8,color);
    mark(ctx,'−',x1-23,mid+15,color);
    mark(ctx,'R',center-5,y1-14,color);
    if (a > 0) point(ctx,x2,y1+(y2-y1)*phase,'#fff0d4',4);
  }
}

function resultText(key,a,b) {
  if (key === 'motion') {
    const {range,peak,duration} = projectile(a,b);
    return '도달 거리 '+range.toFixed(1)+' m · 최고 높이 '+peak.toFixed(1)+' m · 비행 시간 '+duration.toFixed(2)+' s';
  }
  if (key === 'wave') return '파동의 속력 v = fλ = '+(a*b).toFixed(2)+' m/s';
  return '전류 I = V/R = '+(a/b).toFixed(2)+' A';
}
