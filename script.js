const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const brands=['Optimeal','Brit Care','Purina Pro Plan','Royal Canin','Josera','SeedEra','Сила рослин','Плантатор'];
$('#mq').innerHTML=[...brands,...brands].map(b=>`<span>${b}</span>`).join('');

const data=[['Грядка починається тут',['Насіння овочів','Зелень','Квіти','Добрива','Захист рослин','Ґрунт','Горщики','Касети для розсади','Поливальні насадки']],
['Для хвостатих і пернатих',['Сухий корм','Консерви','Ласощі','Наповнювачі','Шлейки й повідці','Одяг','Іграшки','Корм для птахів','Корм для гризунів','Клітки']],
['Корисні дрібниці',['Побутова хімія','Паперові вироби','Засоби гігієни','Господарські товари']]];
function show(i){$('#pill').style.transform=`translateX(${i*100}%)`;
$$('[role=tab]').forEach((t,j)=>t.setAttribute('aria-selected',i==j));
$('#panel').innerHTML=`<h3>${data[i][0]}</h3><ul>${data[i][1].map((x,k)=>`<li style="animation-delay:${k*45}ms">${x}</li>`).join('')}</ul>`}
$$('[role=tab]').forEach((t,i)=>t.onclick=()=>show(i));show(0);

document.addEventListener('pointermove',e=>{const g=e.target.closest('.btn,nav a,.tabs button,.glass');if(!g)return;const r=g.getBoundingClientRect();g.style.setProperty('--mx',e.clientX-r.left+'px');g.style.setProperty('--my',e.clientY-r.top+'px')});
if(!calm)$$('.card').forEach(c=>{c.onpointermove=e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(700px) rotateY(${x*12}deg) rotateX(${-y*12}deg)`};c.onpointerleave=c.onpointercancel=()=>c.style.transform=''});

const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){if(e.boundingClientRect.top>innerHeight*.5)e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1});
$$('main h2,.card,.tabs,#panel,.visit').forEach(el=>io.observe(el));

const lens=$('#lens'),stage=$('.stage');let drag,touched;
lens.onpointerdown=e=>{drag=[e.clientX-lens.offsetLeft,e.clientY-lens.offsetTop];touched=1;lens.setPointerCapture(e.pointerId)};
lens.onpointermove=e=>{if(!drag)return;lens.style.left=Math.max(0,Math.min(stage.clientWidth-130,e.clientX-drag[0]))+'px';lens.style.top=Math.max(0,Math.min(stage.clientHeight-130,e.clientY-drag[1]))+'px'};
lens.onpointerup=lens.onpointercancel=()=>drag=null;

/* liquid refraction: displacement map bends the backdrop at the rim (Chromium only) */
function liquid(el,id,depth,scale,blur){
 const w=el.offsetWidth,h=el.offsetHeight;if(!w||!h)return;const c=document.createElement('canvas');c.width=w;c.height=h;
 const x=c.getContext('2d'),im=x.createImageData(w,h),R=Math.min(parseFloat(getComputedStyle(el).borderRadius)>=50&&w==h?w/2:h/2,w/2,h/2);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const px=i+.5-w/2,py=j+.5-h/2,qx=Math.abs(px)-(w/2-R),qy=Math.abs(py)-(h/2-R);
  let nx,ny,d;
  if(qx>0&&qy>0){const l=Math.hypot(qx,qy);d=R-l;nx=qx/l;ny=qy/l}else if(qx>qy){d=R-qx;nx=1;ny=0}else{d=R-qy;nx=0;ny=1}
  const k=Math.pow(Math.max(0,1-d/depth),2),p=(j*w+i)*4;
  im.data[p]=128-nx*Math.sign(px)*k*127;im.data[p+1]=128-ny*Math.sign(py)*k*127;im.data[p+2]=128;im.data[p+3]=255}
 x.putImageData(im,0,0);
 document.getElementById(id)?.remove();
 $('#defs').insertAdjacentHTML('beforeend',`<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" width="${w}" height="${h}" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" result="s"/><feDisplacementMap in="s" in2="m" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/></filter>`);
 el.style.backdropFilter=`url(#${id}) saturate(1.7)`}
function build(){if(!/Chrome\//.test(navigator.userAgent))return;liquid(lens,'f0',48,70,0);$$('.liquid').forEach((e,i)=>liquid(e,'f'+(i+1),22,45,3));$$('.btn,nav a').forEach((e,i)=>liquid(e,'b'+i,14,24,2))}
build();document.fonts?.ready.then(build);let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(build,200)});

const gal=$('#gal');const step=d=>gal.scrollBy({left:d*gal.firstElementChild.offsetWidth,behavior:'smooth'});
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
gal.tabIndex=0;gal.onkeydown=e=>{if(e.key=='ArrowLeft')step(-1);if(e.key=='ArrowRight')step(1)};
const box=$('#box');$$('.gal button').forEach(b=>b.onclick=()=>{const i=b.firstElementChild;box.firstElementChild.src=i.src;box.firstElementChild.alt=i.alt;box.showModal()});box.onclick=()=>box.close();

const cv=$('#seeds'),g=cv.getContext('2d');let S=[];
function size(){cv.width=innerWidth;cv.height=innerHeight}size();addEventListener('resize',size);
for(let i=0;i<36;i++)S.push({x:Math.random(),y:Math.random(),r:2+Math.random()*5,v:.0002+Math.random()*.0007,a:Math.random()*6});
function tick(t){g.clearRect(0,0,cv.width,cv.height);
 for(const s of S){if(!calm)s.y=(s.y+s.v)%1.05;g.save();g.translate(s.x*cv.width+Math.sin(t/1400+s.a)*18,s.y*cv.height);g.rotate(s.a+t/2000);g.fillStyle=s.a>4.5?'rgba(255,155,74,.45)':'rgba(143,240,196,.35)';g.beginPath();g.ellipse(0,0,s.r*1.8,s.r*.8,0,0,7);g.fill();g.restore()}
 if(!calm){
  if(!touched){lens.style.left=(stage.clientWidth-130)*(.5+.4*Math.sin(t/2600))+'px';lens.style.top=(stage.clientHeight-130)*(.45+.25*Math.sin(t/1900))+'px'}
  requestAnimationFrame(tick)}}
requestAnimationFrame(tick);
