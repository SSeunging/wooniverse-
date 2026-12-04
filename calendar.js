(() => {
  const $=id=>document.getElementById(id);
  const cal=$('calendar'), ed=$('editor');
  const pad=n=>String(n).padStart(2,'0');
  const today=()=>new Date(Date.now()+9*3600000).toISOString().slice(0,10);
  const date=s=>new Date(s+'T12:00:00Z');
  const label=s=>date(s).toLocaleDateString('ko-KR',{timeZone:'UTC',month:'long',day:'numeric',weekday:'short'});
  const color=type=>'var(--'+(['시험','수행평가'].includes(type)?type:'알림')+')';
  let selected=today(), notices=[], status='일정을 불러오고 있어요.', request=0;
  function el(tag,text=''){
    const item=document.createElement(tag);
    item.textContent=text;
    return item;
  }
  function card({type,title,body}){
    const item=el('article');
    item.style.setProperty('--dot',color(type));
    item.append(el('small',type),el('h4',title),el('p',body.join('\n')));
    return item;
  }
  function render(){
    const now=today(), upcoming=notices.filter(n=>n.day>=now).sort((a,b)=>a.day.localeCompare(b.day))[0];
    $('today').querySelector('span').textContent=label(now);
    const ticker=$('nextNotice');
    ticker.hidden=!upcoming;
    if(upcoming){
      const distance=(date(upcoming.day)-date(now))/86400000;
      ticker.textContent=(distance?'D-'+distance:'오늘')+' · '+upcoming.title;
      ticker.onclick=()=>openCalendar(upcoming.day);
    }
    const [y,m]=selected.split('-').map(Number);
    $('monthName').textContent=y+'년 '+m+'월';
    $('prev').disabled=y===1900&&m===1;
    $('next').disabled=y===2100&&m===12;
    const days=$('days'), restoreFocus=days.contains(document.activeElement);
    days.replaceChildren();
    for(let i=0;i<new Date(Date.UTC(y,m-1,1)).getUTCDay();i++) days.append(el('span'));
    const count=new Date(Date.UTC(y,m,0)).getUTCDate();
    for(let i=1;i<=count;i++){
      const key=y+'-'+pad(m)+'-'+pad(i), btn=el('button',String(i));
      const matches=notices.filter(n=>n.day===key);
      btn.className='day'+(key===now?' today':'');
      btn.setAttribute('aria-pressed',String(key===selected));
      if(key===now)btn.setAttribute('aria-current','date');
      const names=matches.map(n=>n.type+' '+n.title).join(', ');
      btn.setAttribute('aria-label',label(key)+' '+names);
      btn.title=names;
      const marks=el('span');marks.className='marks';
      for(const c of new Set(matches.map(n=>color(n.type)))){
        const mark=el('i');mark.style.setProperty('--dot',c);marks.append(mark);
      }
      btn.append(marks);btn.onclick=()=>{selected=key;render()};
      days.append(btn);
    }
    if(restoreFocus)days.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    $('picked').textContent=label(selected);
    const rows=notices.filter(n=>n.day===selected).map(card);
    $('entries').replaceChildren(...rows);
    if(status || !rows.length)$('entries').append(el('p',status||'이날 등록된 일정이 없어요.'));
    const general=notices.filter(n=>!n.day);
    $('general').replaceChildren();
    if(general.length)$('general').append(el('h3','일반 공지'),...general.map(card));
  }
  async function refresh(){
    const id=++request;
    try{
      const res=await fetch('./notices.txt',{cache:'no-store'});
      if(!res.ok)throw Error();
      const raw=await res.text();
      if(id!==request)return;
      notices=parseNotices(raw).map(n=>{
        const match=n.title.match(/^(\d{4}-\d\d-\d\d)\s+(.+)$/);
        if(match && match[1]>='1900-01-01' && match[1]<='2100-12-31' &&
           Number.isFinite(+date(match[1])) && date(match[1]).toISOString().startsWith(match[1])){
          return {...n,day:match[1],title:match[2],body:n.body.map(l=>l.replace(/^\| ?/,''))};
        }
        return n;
      });
      status='';
    }catch{
      if(id!==request)return;
      status='최신 공지를 불러오지 못했어요. 잠시 후 달력을 다시 열어 주세요.';
    }
    render();
  }
  function move(n){
    const day=date(selected);day.setUTCDate(1);day.setUTCMonth(day.getUTCMonth()+n);
    selected=day.toISOString().slice(0,10);render();
  }
  function openCalendar(day){
    selected=day;render();cal.showModal();refresh();
  }
  $('prev').onclick=()=>move(-1);
  $('next').onclick=()=>move(1);
  $('now').onclick=()=>{selected=today();render()};
  $('today').onclick=$('notices').onclick=()=>openCalendar(today());
  for(const box of [ed,cal])box.querySelector('.close').onclick=()=>box.close();
  function route(){
    if(location.hash==='#notices')openCalendar(today());
    else followBookmark();
  }
  cal.onclose=()=>{
    if(location.hash==='#notices')history.replaceState(null,'',location.pathname+location.search);
  };
  render();refresh();route();
  window.addEventListener('hashchange',route);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});

  // This gate is only for the form. GitHub enforces repository write access.
  function step(id){
    for(const k of ['unlock','write','publish'])$(k).hidden=k!==id;
    ed.scrollTop=0;
  }
  let attempt=0;
  $('add').onclick=()=>{
    attempt++;step('unlock');$('pass').value='';$('error').textContent='';
    $('write').reset();$('when').value=selected;ed.showModal();$('pass').focus();
  };
  ed.onclose=()=>{attempt++;$('pass').value='';step('unlock');refresh()};
  $('unlock').onsubmit=async event=>{
    event.preventDefault();
    const id=++attempt, enc=new TextEncoder();
    const bytes=enc.encode($('pass').value);
    $('pass').value='';
    try{
      const key=await crypto.subtle.importKey('raw',bytes,'PBKDF2',false,['deriveBits']);
      const result=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode('WOONIVERSE-calendar-3ff42e'),iterations:310000,hash:'SHA-256'},key,256);
      if(!ed.open||id!==attempt)return;
      const hex=Array.from(new Uint8Array(result),v=>v.toString(16).padStart(2,'0')).join('');
      if(hex!=='e2c5b78f8a152483a290c1101bbcf1709456bc6c55b016341e710734cc31df60'){
        $('error').textContent='암호가 맞지 않아요.';$('pass').focus();return;
      }
      step('write');$('subject').focus();
    }catch{$('error').textContent='HTTPS 주소에서 다시 열어 주세요.'}
  };
  $('write').onsubmit=e=>{
    e.preventDefault();
    const title=$('subject').value.trim();
    if(!title){$('subject').value='';$('subject').reportValidity();return}
    const body=$('bodyText').value.trim();
    const lines=['['+$('kind').value+'] '+$('when').value+' '+title];
    if(body)lines.push(...body.split('\n').map(line=>'| '+line));
    $('snippet').value=lines.join('\n')+'\n\n';
    $('copied').textContent='';step('publish');$('copy').focus();
  };
  $('back').onclick=()=>step('write');
  $('copy').onclick=async()=>{
    try{
      await navigator.clipboard.writeText($('snippet').value);
      $('copied').textContent='복사했어요. GitHub를 열어 공지를 저장하세요.';
    }catch{
      $('snippet').focus();$('snippet').select();
      $('copied').textContent='선택한 내용을 직접 복사해 주세요.';
    }
  };
})();
