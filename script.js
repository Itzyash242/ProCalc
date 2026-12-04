const $=s=>document.getElementById(s);
let expr='',justEval=false,deg=true,inv=false,mem=0,hist=loadH(),shown='0',err='';

/* ---------- Evaluator (safe recursive-descent parser, no eval) ---------- */
const rd=v=>Math.abs(v)<1e-12?0:v;
const toR=x=>deg?x*Math.PI/180:x, fromR=x=>deg?x*180/Math.PI:x;
const fact=n=>{if(n<0||n>170||Math.floor(n)!==n)return NaN;let r=1;for(let i=2;i<=n;i++)r*=i;return r};
const F={
  sin:x=>rd(Math.sin(toR(x))),cos:x=>rd(Math.cos(toR(x))),
  tan:x=>(deg&&Math.abs(x%180)===90)?NaN:rd(Math.tan(toR(x))),
  asin:x=>fromR(Math.asin(x)),acos:x=>fromR(Math.acos(x)),atan:x=>fromR(Math.atan(x)),
  log:Math.log10,ln:Math.log,abs:Math.abs,sqrt:Math.sqrt
};
function tokenize(s){
  const re=/\s*(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+|[a-zπ]+|[-+−×÷*\/^()!%√])/y,t=[];
  while(re.lastIndex<s.length){
    const m=re.exec(s);
    if(!m){if(!s.slice(re.lastIndex).trim())break;throw 0}
    t.push(m[1]);
  }
  return t;
}
function evaluate(s){
  let open=0;for(const c of s){if(c==='(')open++;else if(c===')')open--}
  s+=')'.repeat(Math.max(0,open));
  const t=tokenize(s);let i=0;
  const peek=()=>t[i],next=()=>t[i++];
  const isStart=x=>x!==undefined&&(/^[\d.a-zπ]/.test(x)||x==='('||x==='√');
  function ex(){let v=term();while(['+','-','−'].includes(peek())){const o=next(),r=term();v=o==='+'?v+r:v-r}return v}
  function term(){let v=un();for(;;){const p=peek();
    if(p==='×'||p==='*'){next();v*=un()}
    else if(p==='÷'||p==='/'){next();v/=un()}
    else if(isStart(p)){v*=un()}
    else break}return v}
  function un(){const p=peek();if(p==='-'||p==='−'){next();return -un()}if(p==='+'){next();return un()}return pw()}
  function pw(){const b=po();if(peek()==='^'){next();return Math.pow(b,un())}return b}
  function po(){let v=pr();for(;;){const p=peek();if(p==='!'){next();v=fact(v)}else if(p==='%'){next();v/=100}else break}return v}
  function pr(){
    const x=next();if(x===undefined)throw 0;
    if(x==='('){const v=ex();if(next()!==')')throw 0;return v}
    if(x==='√')return Math.sqrt(pr());
    if(x==='π')return Math.PI;
    if(x==='e')return Math.E;
    if(/^[\d.]/.test(x))return parseFloat(x);
    if(F[x])return F[x](pr());
    throw 0;
  }
  const v=ex();if(i<t.length)throw 0;return v;
}
const fmt=v=>{if(!isFinite(v))throw 0;return String(parseFloat(v.toPrecision(12)))};

/* ---------- Input handling ---------- */
function add(k){
  const isOp='+−×÷'.includes(k),isNum=/^[\d.]$/.test(k);
  if(justEval){if(!(isOp||'^!%'.includes(k)))expr='';justEval=false}
  const last=expr.slice(-1);
  if(isOp){
    if(!expr){if(k!=='−')return}
    else if(last==='('){if(k!=='−')return}
    else if('+−×÷'.includes(last)){
      if(k==='−'&&'×÷'.includes(last)){}else expr=expr.slice(0,-1);
    }
  }
  if(k==='.'&&(/[\d.]*$/.exec(expr)[0]).includes('.'))return;
  if('^!%'.includes(k)&&(!expr||'+−×÷^('.includes(last)))return;
  expr+=k;
}
function equals(){
  if(!expr)return;
  try{
    const r=fmt(evaluate(expr));
    hist.unshift({e:expr,r});if(hist.length>50)hist.pop();
    expr=r;justEval=true;err='';
  }catch(e){err='Invalid expression'}
}
function press(k){
  err='';
  if(k==='AC'){expr='';justEval=false}
  else if(k==='⌫'){justEval=false;expr=expr.replace(/(?:a?(?:sin|cos|tan)|log|ln|abs)\($|.$/,'')}
  else if(k==='='){equals()}
  else if(k==='±'){
    justEval=false;
    const m=/^−\((.*)\)$/.exec(expr);
    if(m)expr=m[1];else if(expr.startsWith('−'))expr=expr.slice(1);else expr=expr?'−('+expr+')':'−';
  }
  else if(k==='deg'){deg=!deg}
  else if(k==='inv'){inv=!inv;buildSci()}
  else if(['MC','MR','M+','M−'].includes(k)){memory(k)}
  else add(k);
  render();
}
function memory(k){
  if(k==='MC'){mem=0;return}
  if(k==='MR'){add(fmt(mem));return}
  try{
    const v=evaluate(expr.replace(/[+−×÷^\-(]+$/,'')||'0');
    mem=k==='M+'?mem+v:mem-v;
  }catch(e){err='Invalid expression'}
}

/* ---------- Rendering ---------- */
function render(){
  let top,big;
  if(justEval){top=hist[0].e+' ='; big=expr}
  else{
    top=expr;
    if(!expr)big='0';
    else try{big=fmt(evaluate(expr.replace(/[+−×÷^\-(]+$/,'')))}catch(e){big=shown}
  }
  shown=big;
  $('expr').textContent=top;
  const r=$('res');
  r.textContent=err||big;
  r.className='res'+(err?' err':big.length>13?' s':big.length>9?' m':'');
  $('expr').scrollLeft=1e6;
  $('sDeg').textContent=deg?'DEG':'RAD';
  $('sM').textContent=mem!==0?'M':'';
  $('sInv').textContent=inv?'2nd':'';
  renderHist();
}
function loadH(){try{return JSON.parse(localStorage.getItem('pc_hist'))||[]}catch(e){return[]}}
function renderHist(){
  try{localStorage.setItem('pc_hist',JSON.stringify(hist))}catch(e){}
  const h=$('hist');
  if(!hist.length){h.innerHTML='<div class="empty">No history yet</div>';return}
  h.innerHTML='';
  hist.forEach(x=>{
    const b=document.createElement('button');b.className='row';
    b.innerHTML='<small></small><span></span>';
    b.firstChild.textContent=x.e+' =';b.lastChild.textContent=x.r;
    b.onclick=()=>{expr=x.r;justEval=false;err='';render()};
    h.appendChild(b);
  });
  const c=document.createElement('button');c.className='clr';c.textContent='Clear history';
  c.onclick=()=>{hist=[];renderHist()};h.appendChild(c);
}

/* ---------- Keys ---------- */
function mk(parent,list){
  parent.innerHTML='';
  list.forEach(([label,key,cls])=>{
    const b=document.createElement('button');
    b.textContent=label;b.className=cls||'';b.setAttribute('aria-label',label);
    b.onclick=()=>press(key);parent.appendChild(b);
  });
}
function buildSci(){
  mk($('sci'),[
    inv?['sin⁻¹','asin(','fn sm']:['sin','sin(','fn'],
    inv?['cos⁻¹','acos(','fn sm']:['cos','cos(','fn'],
    inv?['tan⁻¹','atan(','fn sm']:['tan','tan(','fn'],
    [deg?'Rad':'Deg','deg','fn sm'],
    inv?['10ˣ','10^(','fn sm']:['log','log(','fn'],
    inv?['eˣ','e^(','fn sm']:['ln','ln(','fn'],
    ['√','√(','fn'],['x²','^2','fn'],
    ['xʸ','^','fn'],['1/x','1÷(','fn sm'],['n!','!','fn'],['2nd','inv','fn sm'],
    ['π','π','fn'],['e','e','fn'],['(','(','fn'],[')',')','fn']
  ]);
}
mk($('main'),[
  ['MC','MC','fn sm'],['MR','MR','fn sm'],['M+','M+','fn sm'],['M−','M−','fn sm'],
  ['AC','AC','fn'],['⌫','⌫','fn'],['%','%','fn'],['÷','÷','op'],
  ['7','7'],['8','8'],['9','9'],['×','×','op'],
  ['4','4'],['5','5'],['6','6'],['−','−','op'],
  ['1','1'],['2','2'],['3','3'],['+','+','op'],
  ['±','±','fn'],['0','0'],['.','.'],['=','=','eq']
]);
buildSci();

/* ---------- Toggles & keyboard ---------- */
function toggle(btn,el){btn.onclick=()=>{const on=!el.classList.contains('on');el.classList.toggle('on',on);btn.setAttribute('aria-pressed',on)}}
toggle($('bSci'),$('sci'));toggle($('bHist'),$('hist'));
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||!$('p-calc').classList.contains('on')||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
  const k=e.key;let m=null;
  if(/^[0-9.]$/.test(k))m=k;
  else if(k==='+')m='+';else if(k==='-')m='−';else if(k==='*'||k==='x')m='×';else if(k==='/')m='÷';
  else if('^()!%'.includes(k)&&k.length===1)m=k;
  else if(k==='Enter'||k==='=')m='=';
  else if(k==='Backspace')m='⌫';
  else if(k==='Escape'||k==='Delete')m='AC';
  else if(k==='p')m='π';
  if(m!==null){e.preventDefault();if(document.activeElement&&document.activeElement.tagName==='BUTTON')document.activeElement.blur();press(m)}
});
render();

/* ---------- App shell ---------- */
const nf=n=>isFinite(n)?parseFloat(n.toPrecision(10)).toLocaleString('en-US',{maximumFractionDigits:8}):'—';
const inr=n=>isFinite(n)?'₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2}):'—';
const toast=m=>{const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),1400)};
const copy=t=>navigator.clipboard.writeText(t).then(()=>toast('Copied: '+t),()=>toast('Copy failed'));
$('bCopy').onclick=()=>copy($('res').textContent);
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('#tabs button,.panel').forEach(x=>x.classList.remove('on'));
  b.classList.add('on');$('p-'+b.dataset.t).classList.add('on')});
const root=document.documentElement;
try{root.dataset.theme=localStorage.getItem('pc_theme')||(matchMedia('(prefers-color-scheme:light)').matches?'light':'dark')}catch(e){}
$('bTheme').onclick=()=>{const t=root.dataset.theme==='light'?'dark':'light';root.dataset.theme=t;try{localStorage.setItem('pc_theme',t)}catch(e){}};

/* ---------- Unit converter ---------- */
const U={Length:{m:1,km:1e3,cm:.01,mm:.001,mi:1609.344,yd:.9144,ft:.3048,in:.0254},
Weight:{kg:1,g:.001,mg:1e-6,tonne:1e3,lb:.45359237,oz:.0283495},
Area:{'m²':1,'km²':1e6,ha:1e4,acre:4046.8564,'ft²':.09290304},
Volume:{L:1,mL:.001,'m³':1e3,gal:3.785412,cup:.2365882},
Speed:{'m/s':1,'km/h':1/3.6,mph:.44704,knot:.514444},
Time:{s:1,min:60,h:3600,day:86400,week:604800},
Data:{B:1,KB:1024,MB:1048576,GB:1073741824,TB:1099511627776},
Temperature:{'°C':1,'°F':1,K:1}};
const opts=a=>a.map(k=>`<option>${k}</option>`).join('');
function conv(){
  const c=$('cCat').value,f=$('cFrom').value,t=$('cTo').value,x=parseFloat($('cIn').value);
  if(isNaN(x)){$('cOut').textContent='—';return}
  let r;
  if(c==='Temperature'){const C=f==='°C'?x:f==='°F'?(x-32)*5/9:x-273.15;r=t==='°C'?C:t==='°F'?C*9/5+32:C+273.15}
  else r=x*U[c][f]/U[c][t];
  $('cOut').innerHTML=`<small>${nf(x)} ${f} =</small>${nf(r)} ${t}`;
}
function units(){const k=Object.keys(U[$('cCat').value]);$('cFrom').innerHTML=opts(k);$('cTo').innerHTML=opts(k);$('cTo').selectedIndex=1;conv()}
$('cCat').innerHTML=opts(Object.keys(U));
$('cCat').onchange=units;$('cFrom').onchange=$('cTo').onchange=conv;$('cIn').oninput=conv;
$('cSwap').onclick=()=>{const a=$('cFrom').value;$('cFrom').value=$('cTo').value;$('cTo').value=a;conv()};
units();

/* ---------- Finance tools ---------- */
const T=[
['EMI / Loan',[['Loan amount (₹)',500000],['Interest rate (% p.a.)',9],['Tenure (years)',5]],([P,R,Y])=>{const r=R/1200,n=Y*12,e=r?P*r*(1+r)**n/((1+r)**n-1):P/n;return[['Monthly EMI',inr(e)],['Total interest',inr(e*n-P)],['Total payment',inr(e*n)]]}],
['GST',[['Amount (₹)',1000],['GST rate (%)',18]],([A,G])=>[['GST added',inr(A*G/100)],['Price incl. GST',inr(A*(1+G/100))],['Base if amount is GST-inclusive',inr(A/(1+G/100))]]],
['Discount',[['Original price (₹)',2000],['Discount (%)',25]],([P,D])=>[['You save',inr(P*D/100)],['Final price',inr(P*(1-D/100))]]],
['Compound Interest',[['Principal (₹)',100000],['Rate (% p.a.)',8],['Years',10],['Compounds per year',12]],([P,R,Y,N])=>{const m=P*(1+R/100/N)**(N*Y);return[['Maturity amount',inr(m)],['Interest earned',inr(m-P)]]}],
['Percentage',[['Value A',50],['Value B',200]],([A,B])=>[['A is what % of B',nf(A/B*100)+'%'],['% change A → B',nf((B-A)/A*100)+'%']]]
];
T.forEach(([name,fields,fn])=>{
  const d=document.createElement('div');d.className='card form';
  d.innerHTML=`<h3>${name}</h3>`+fields.map(([l,v])=>`<label>${l}<input type="number" value="${v}" step="any"></label>`).join('')+'<div class="out"></div>';
  const run=()=>{const v=[...d.querySelectorAll('input')].map(i=>parseFloat(i.value));
    d.querySelector('.out').innerHTML=v.some(isNaN)?'Enter all values':fn(v).map(([k,x])=>`<div class="kv"><span>${k}</span><b>${x}</b></div>`).join('')};
  d.oninput=run;run();$('fin').appendChild(d);
});

/* ---------- Programmer (number bases) ---------- */
const BASES={DEC:10,HEX:16,OCT:8,BIN:2},RX={10:/^-?\d+$/,16:/^-?[0-9a-f]+$/i,8:/^-?[0-7]+$/,2:/^-?[01]+$/};
function prog(){
  const base=+$('gBase').value,s=$('gIn').value.trim(),o=$('gOut');
  if(!s){o.innerHTML='';return}
  if(!RX[base].test(s)){o.innerHTML='<div class="kv"><span>Invalid digits for this base</span></div>';return}
  let n=0n;for(const ch of s.replace('-',''))n=n*BigInt(base)+BigInt(parseInt(ch,base));
  if(s[0]==='-')n=-n;
  o.innerHTML=Object.entries(BASES).map(([k,b])=>{const v=n.toString(b).toUpperCase();return `<button class="kv" data-v="${v}"><span>${k}</span><b>${v}</b></button>`}).join('');
}
$('gIn').oninput=$('gBase').onchange=prog;
$('gOut').onclick=e=>{const b=e.target.closest('[data-v]');if(b)copy(b.dataset.v)};
prog();
