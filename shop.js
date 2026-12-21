const $=s=>document.querySelector(s)
const room=$('#room'), main=$('main'), label=$('#label'), modal=$('dialog'), search=$('input')
const items=[
 ['校园画框',470,70,348,211,[
 ['cau-guide','农大生存指南 · CAU','校历、常用入口和校园生活指南'],
 ['cau-logistics-lookup','农大后勤速查','拖动时间轴，看看食堂和教室几点开门'],
 ['cau-freshman-pe-score-calculator','农大体育课成绩计算器','估算身体运动功能课程总成绩'],
 ['cau-one-day','农大的一天','从清晨到熄灯，逛一遍东校区']]],
 ['挂钟',850,80,196,198,[['minimal-clock','极简时钟','一块安静的大字时钟']]],
 ['旧皮球',1080,108,170,167,[['pe-score-calculator','体测成绩计算器','查单项得分，计算总成绩和等级'],['cau-freshman-pe-score-calculator','农大体育课成绩计算器','估算身体运动功能课程总成绩']]],
 ['玻璃展柜',1290,77,300,205,[['section-lab','截面实验室','切开立体，观察截面与相贯线']]],
 ['数学书',470,320,238,182,[['calculus-cheatsheet','高等数学必背手册','公式速查和自测']]],
 ['老电脑',750,313,245,190,[['taylor-lab','泰勒逼近','逐阶逼近函数，对照误差曲线']]],
 ['熔岩灯',1060,306,106,197,[['metaball-liquid','元球液体','拖动、融合、分离发光的液滴']]],
 ['牛顿摆',1245,333,222,167,[['physics-playground','物理实验场','从双摆到弹弓，动手玩 13 个实验']]],
 ['胶片相机',397,628,220,127,[['cau-one-day','农大的一天','翻看校园影像，走过九个时间点']]],
 ['关节木偶',654,519,150,239,[['verlet-sandbox','Verlet 沙盒','摆弄粒子和连杆，观察约束的作用']]],
 ['街机',848,535,220,230,[['helix-jump','螺旋坠落','转动螺旋塔，让小球穿过缺口']]],
 ['收银机',1204,518,290,204,[['projects','公开项目索引','打开图纸风格的原版导航，含脚本项目']]]
]
const all=[...new Map(items.flatMap(item=>item[5].map(p=>[p[0],{p,item}])).reverse()).values()].reverse()
let audio, audible=false,timer
function ring(notes=[523,784]){
 if(!audible)return
 audio??=new AudioContext()
 audio.resume()
 notes.forEach((f,i)=>{
 const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.09
 osc.frequency.value=f;gain.gain.setValueAtTime(.075,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.65)
 osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+.66)
 })
}
$('#sound').onclick=e=>{
 audible=!audible
 e.currentTarget.setAttribute('aria-pressed',audible)
 e.currentTarget.title=audible?'关闭音效':'开启音效'
 $('#waves').setAttribute('d',audible?'M16 8q4 4 0 8m3-12q8 8 0 16':'M16 9l6 6m0-6-6 6')
 ring()
}
function tip(b,msg,delay){
 clearTimeout(timer);timer=null
 const r=b.getBoundingClientRect()
 label.hidden=false;label.textContent=msg
 label.style.left=Math.max(6,Math.min(innerWidth-label.offsetWidth-6,r.left+(r.width-label.offsetWidth)/2))+'px'
 label.style.top=(r.top<105?r.bottom+5:r.top-49)+'px'
 if(delay)timer=setTimeout(hide,delay)
}
function hide(){clearTimeout(timer);timer=null;label.hidden=true}
main.onscroll=hide
function show(title,entries=all){
 hide();ring();$('h2').textContent=title
 search.hidden=entries!==all;search.value=''
 function render(){
 const list=$('#list');list.replaceChildren()
 for(const {p:[id,name,desc],item:[obj,x,y,w,h]} of entries){
 if(![id,name,desc,obj].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()))continue
 const a=document.createElement('a'),scale=52/Math.min(w,h)
 a.href=location.protocol==='file:'?'../'+id+'/index.html':'https://wtsswt.github.io/'+id+'/'
 a.target='_blank';a.rel='noopener'
 a.innerHTML='<span class="thumb"></span><span><b>'+name+'</b><small>'+desc+'</small></span>'
 Object.assign(a.firstChild.style,{backgroundSize:1672*scale+'px '+941*scale+'px',backgroundPosition:(25-(x+w/2)*scale)+'px '+(25-(y+h/2)*scale)+'px'})
 a.onclick=()=>ring([659,988])
 list.append(a)
 }
 if(!list.children.length)list.textContent='没有找到，换个词试试。'
 }
 search.oninput=render;render();modal.showModal()
}
$('#catalog').onclick=()=>show('项目目录 · '+all.length)
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{const r=modal.getBoundingClientRect();if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close()}
document.addEventListener('keydown',e=>{if(e.key==='/'&&!modal.open){e.preventDefault();show('项目目录 · '+all.length);search.focus()}})
let last
$('#dice').onclick=()=>{
 const pool=all.filter(v=>v!==last&&v.p[0]!=='projects')
 last=pool[Math.floor(Math.random()*pool.length)]
 show('抽到了「'+last.item[0]+'」',[last])
}
let pets=0
const extras=[
 ['摸摸店长',85,507,170,90,()=>['喵？','呼噜噜……','店长翻了个身。','今天也不营业，喵。'][pets++%4]],
 ['按一下铃',1383,724,89,64,()=>audible?'叮咚！':'叮咚！右上角可以打开音效'],
 ['拆礼物',141,659,181,105,()=>$('#dice').click()]
]
for(const [i,item] of [...items,...extras].entries()){
 const [name,x,y,w,h,data]=item,b=document.createElement('button'),project=Array.isArray(data)
 const title=project?name+' · '+(data.length>1?data.length+' 个项目':data[0][1]):name
 b.className='spot';b.setAttribute('aria-label',title)
 Object.assign(b.style,{left:x/16.72+'%',top:y/9.41+'%',width:w/16.72+'%',height:h/9.41+'%'})
 if(project)b.innerHTML='<span class="star" style="animation-delay:-'+(i*.37)+'s"><i class="spark"></i></span>'
 b.onpointerenter=e=>{if(e.pointerType==='mouse')tip(b,title)}
 b.onpointerleave=()=>{if(!timer)hide()}
 b.onfocus=()=>{if(b.matches(':focus-visible'))tip(b,title)}
 b.onblur=hide
 b.onclick=()=>{
 if(project)show(name,data.map(p=>({p,item})))
 else{const msg=data();if(msg){ring(i===12?[440,554,440]:[988,1318]);tip(b,msg,1900)}}
 }
 room.append(b)
}
for(let i=0;i<36;i++){
 const d=document.createElement('i');d.className='dust'
 Object.assign(d.style,{left:Math.random()*98+'%',top:Math.random()*93+6+'%',animationDelay:-Math.random()*7+'s'})
 room.append(d)
}
function center(){main.scrollLeft=(room.offsetWidth-innerWidth)*.5;main.scrollTop=(room.offsetHeight-innerHeight)*.5;hide()}
center();window.onresize=center
search.onkeydown=e=>{
 if(e.key==='Escape'){e.preventDefault();modal.close()}
}
