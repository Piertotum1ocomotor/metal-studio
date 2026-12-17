'use strict';
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const price=n=>n.toLocaleString('ru-RU',{useGrouping:'always'})+' ₽',mega=$('#mega'),items=$('#items'),filters=$('#filters'),cats=$('#categories');
const themeKey=document.body.className+'-studio-theme';
function theme(n){
 document.body.dataset.theme=n;
 $$('[data-themeid]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeid===String(n))));
 try{localStorage.setItem(themeKey,n)}catch{}
}
try{theme(localStorage.getItem(themeKey)||2)}catch{theme(2)}
$$('[data-themeid]').forEach(b=>b.onclick=()=>{theme(b.dataset.themeid);$('#themes').close()});
function menu(show){
 mega.hidden=!show;
 $$('[aria-controls=mega]').forEach(b=>b.setAttribute('aria-expanded',show))
}
$$('[aria-controls=mega]').forEach(b=>b.onclick=()=>menu(mega.hidden))
$('.close').onclick=()=>menu(false)
document.addEventListener('click',e=>{if(!e.target.closest('[aria-controls=mega]')&&(!mega.contains(e.target)||e.target.closest('a,button')))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!mega.hidden){menu(false);$('.mob-menu').offsetWidth?$('.mob-menu').focus():$('.cat-btn').focus()}})
let timer;
$$('.copy').forEach(b=>b.onclick=async()=>{
 const a=b.previousElementSibling,mail=a.textContent.trim();
 let msg='Почта скопирована'
 try{await navigator.clipboard.writeText(mail)}catch{
 const r=document.createRange();r.selectNodeContents(a);getSelection().removeAllRanges();getSelection().addRange(r);
 try{if(!document.execCommand('copy'))throw Error();getSelection().removeAllRanges()}catch{msg='Скопируйте адрес вручную: '+mail}}
 const t=$('#toast');t.textContent=msg;t.hidden=false;clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,2500)
})
function catalog(){menu(false);$('#catalog').scrollIntoView()}


const sizes='6 8 10 12 14 16 18 20 22 25 28 32 36 40';
const stock=[
 ['Арматура',48900,{'Рифлёная А500С':sizes,'Гладкая А240':'6 8 10 12 14 16 18 20 22 25 28 32','Рифлёная А400':sizes}],
 ['Труба профильная',56800,{'Квадратная':'15×15 20×20 25×25 30×30 40×40 50×50 60×60 80×80 100×100 120×120 140×140 160×160 180×180 200×200','Прямоугольная':'20×10 30×20 40×20 40×25 50×25 60×30 60×40 80×40 80×60 100×50 100×60 120×60 120×80 140×80 160×80 180×100 200×100'}],
 ['Труба круглая',55000,{'Водогазопроводная':'15 20 25 32 40 50 65 80 100','Оцинкованная ВГП':'15 20 25 32 40 50 65 80 100','Электросварная':'20 25 32 38 42 48 57 76 89 108 114 133 159 219 273 325 377 426 530 630','Бесшовная':'32 38 42 48 57 76 89 108 114 133 159 219 273 325'}],
 ['Лист стальной',52900,{'Горячекатаный':'1,5 2 2,5 3 4 5 6 8 10 12 14 16 18 20 22 25 28 30 32 36 40 45 50 60 70 80 90 100','Холоднокатаный':'0,5 0,6 0,7 0,8 0,9 1 1,2 1,5 2 2,5 3','Оцинкованный':'0,4 0,45 0,5 0,55 0,6 0,65 0,7 0,8 0,9 1 1,2 1,5 2','Рифлёный':'3 4 5 6 8 10','Низколегированный 09Г2С':sizes}],
 ['Уголок',51600,{'Равнополочный':'25×25 32×32 35×35 40×40 45×45 50×50 56×56 63×63 70×70 75×75 80×80 90×90 100×100 110×110 125×125 140×140 160×160 200×200','Неравнополочный':'32×20 40×25 50×32 63×40 75×50 90×56 100×63 125×80 160×100'}],
 ['Балка двутавровая',72900,{'Нормальная':'10Б1 12Б1 14Б1 16Б1 18Б1 20Б1 20Б2 25Б1 25Б2 30Б1 30Б2 35Б1 40Б1 45Б1 50Б1 55Б1 60Б1','Широкополочная':'20Ш1 25Ш1 30Ш1 35Ш1 40Ш1 50Ш1 60Ш1','Колонная':'20К1 25К1 30К1 35К1 40К1'}],
 ['Швеллер',62500,{'Параллельные грани':'5П 6,5П 8П 10П 12П 14П 16П 18П 20П 22П 24П 27П 30П 36П 40П','Уклон граней':'5У 6,5У 8У 10У 12У 14У 16У 18У 20У 22У 24У 27У 30У 36У 40У'}],
 ['Проволока',57100,{'Вязальная':'0,8 1 1,2 1,4 1,6 1,8 2 2,5 3 4 5 6','Оцинкованная':'1 1,2 1,4 1,6 1,8 2 2,5 3 4 5 6','ВР-1':'3 4 5'}],
 ['Сетка сварная',66000,{'Кладочная':'50×50×3 50×50×4 50×50×5 100×100×4 100×100×5','Арматурная':'100×100×6 100×100×8 150×150×6 150×150×8 200×200×8 200×200×10'}],
 ['Круг стальной',54500,{'Горячекатаный':sizes+' 45 50 55 60 65 70 75 80 85 90 95 100 110 120 130 140 150 160 180 200','Калиброванный':sizes}],
 ['Полоса',55900,{'Горячекатаная':'20×4 25×4 30×4 40×4 40×5 40×6 50×5 50×6 60×6 80×8 100×10','Оцинкованная':'25×4 30×4 40×4 40×5 50×5'}],
 ['Квадрат',56300,{'Горячекатаный':sizes+' 45 50 60 70 80 90 100','Калиброванный':sizes}]
]
const search=$('.search input')
const sheet='0,5 0,6 0,7 0,8 0,9 1 1,2 1,5 2 2,5 3 4 5 6 8 10 12 14 16 18 20 22 25 28 30 32 35 40 45 50'
const bars=sizes+' 42 45 48 50 55 60 65 70 75 80 85 90 95 100 110 120 130 140 150 160 170 180 190 200'
const pipe='15×2 20×2 25×2 32×2 38×2 40×3 48×3 57×3 76×3 89×4 108×4 114×4 133×5 159×5 219×6 273×8 325×8'
const angle='25×25×3 32×32×3 40×40×4 50×50×5 63×63×5 75×75×6 90×90×7 100×100×8'
const strip='20×4 25×4 30×4 40×4 40×5 40×6 50×5 50×6 60×6 80×8 100×10'
const profile='15×15×1,5 20×20×2 25×25×2 30×30×2 40×20×2 40×40×2 50×50×3 60×40×3 60×60×3 80×40×3 80×80×4 100×100×4'
const pv='406 408 410 506 508 510 606 608 610'
stock.push(
 ['Чёрный прокат',48900,{'Арматура композитная':'4 6 8 10 12 14 16 18 20','Профнастил С8':'0,4 0,45 0,5 0,55 0,6','Лист просечно-вытяжной ПВЛ':pv,'Лягушка арматурная':'70 90 100 120 140 150 160 180 190 200 220','Закладные детали по чертежу':'*','Катанка':'5,5 6 6,5 8 10 12'}],
 ['Оцинкованный прокат',67800,{'Полоса оцинкованная':strip,'Труба оцинкованная':pipe,'Труба ВГП оцинкованная':'15 20 25 32 40 50 65 80 100','Труба профильная оцинкованная':profile,'Лист оцинкованный ПВЛ':pv,'Уголок оцинкованный':angle,'Круг оцинкованный':bars,'Квадрат оцинкованный':sizes,'Катанка оцинкованная':'5,5 6 8 10 12','Рабица оцинкованная':'20×20 25×25 35×35 45×45 50×50 60×60'}],
 ['Нержавеющая сталь',158000,{'Лист нержавеющий':sheet,'Труба нержавеющая':pipe,'Круг нержавеющий':bars,'Уголок нержавеющий':angle,'Полоса нержавеющая':strip,'Квадрат нержавеющий':sizes,'Шестигранник нержавеющий':sizes,'Фитинги нержавеющие':'15 20 25 32 40 50 65 80 100','Трубопроводная арматура':'15 20 25 32 40 50 65 80 100','Сварочная проволока':'0,8 1 1,2 1,6 2'}],
 ['Специальные стали',79800,{'Балка 09Г2С':stock[5][2]['Нормальная'],'Круг 40Х':bars,'Лист 09Г2С':stock[3][2]['Горячекатаный'],'Труба 09Г2С':pipe,'Уголок 09Г2С':angle,'Швеллер 09Г2С':stock[6][2]['Параллельные грани'],'Шестигранник 40Х':sizes}],
 ['Цветной прокат',213000,Object.fromEntries(['Алюминий','Дюраль','Латунь','Медь','Титан','Бронза'].flatMap(m=>[[m+' · лист',sheet],[m+' · круг',bars],[m+' · труба',pipe]]))],
 ['Кровельные материалы',70200,{'Металлочерепица':'0,45 0,5 0,55','Профнастил С21':'0,4 0,45 0,5 0,55 0,6 0,7','Фальцевая кровля':'0,45 0,5 0,55 0,6 0,7','Гибкая черепица':'*','Натуральная черепица':'*','Композитная черепица':'*','Наплавляемая кровля':'*','Ондулин':'*','Шифер':'*','Водостоки':'90 100 125 150','Доборные элементы':'*'}],
 ['Металлоконструкции',109000,Object.fromEntries(['Металлические ограждения','Навесы и козырьки','Лестничные ограждения','Лестничные марши','Пожарные лестницы','Закладные детали','Каркасы зданий','Связи и прогоны','Регистры отопления','Металлические ангары','Художественная резка','Подкрановые пути','Заборы-жалюзи','Сэндвич-панели'].map(n=>[n,'*']))]
)
const selectImage=(i,t)=>i<12?i:/[Тт]руб/.test(t)?2:/[Кк]руг/.test(t)?9:/[Уу]голок/.test(t)?4:/[Аа]рматур/.test(t)?0:/[Пп]олос/.test(t)?10:/[Кк]вадрат/.test(t)?11:/[Лл]ист/.test(t)?3:null
const alloys={14:['AISI 304','AISI 316L','AISI 321'],16:{Алюминий:['АД1','АМг3','АМг5'],Дюраль:['Д16','Д16Т'],Латунь:['Л63','ЛС59-1'],Медь:['М1','М2'],Титан:['ВТ1-0','ВТ1-00'],Бронза:['БрАЖ9-4']}}
function extra(i,j,name,type,size){
 const marks=i===16?alloys[16][type.split(' ')[0]]:i===14&&j<7?alloys[14]:['']
 const unit=/ПВЛ|Балка|Швеллер/.test(type)?'':' мм'
 marks.forEach(mark=>products.push({i,j,name:name+' · '+type+(mark?' '+mark:'')+(size==='*'?'':' · '+size+unit)}))
}
const toggleSearch=$('.search-toggle')
toggleSearch.onclick=()=>{
 const v=$('.search').classList.toggle('expanded')
 toggleSearch.setAttribute('aria-expanded',v)
 if(v)search.focus()
}


const products=[]
stock.forEach(([name,cost,types],i)=>{
 cats.insertAdjacentHTML('beforeend','<div><button data-cat="'+i+'">'+name+'</button>'+Object.keys(types).map((type,j)=>'<button data-cat="'+i+'" data-sub="'+j+'">'+type+'</button>').join('')+'</div>')
 Object.entries(types).forEach(([type,s],j)=>s.split(' ').forEach(size=>{
  if(i>=12)return extra(i,j,name,type,size)
  const d=parseInt(size),thick=i===1?(d<25?['1,5','2']:d<50?['2','2,5','3']:d<100?['3','4','5']:['4','5','6','8']):i===2?(j<2?['обыкн.','усил.']:d<40?['2','2,5','3']:d<100?['3','3,5','4']:d<220?['4','5','6','8']:['6','8','10','12']):i===4?(d<40?[3,4]:d<60?[4,5]:d<100?[5,6,7]:[7,8,10,12]):['']
  thick.forEach(t=>products.push({i,j,name:name+' · '+type+' · '+(i===2&&j<2?'Ду '+size+' '+t:size+(t?'×'+t:'')+(i===5||i===6?'':' мм'))}))
 }))
})
items.insertAdjacentHTML('afterend','<div class="extra">'+stock.slice(12).map(([n,c],i)=>'<button data-cat="'+(i+12)+'"><strong>'+n+'</strong><span>'+('от '+price(c)+'/т')+'</span></button>').join('')+'</div>')
function home(){
 $('.extra').hidden=false
 search.value='';filters.innerHTML='';items.className='grid';
 items.innerHTML=stock.slice(0,12).map(([n,c,t],i)=>'<button class="stock" data-cat="'+i+'"><img src="assets/'+i+'.webp" alt=""><strong>'+n+'</strong><span>от '+price(c)+'/т</span></button>').join('')
}
function show(i=-1,j=-1,q=''){
 $('.extra').hidden=true
 const norm=str=>str.toLowerCase().replace(/[хx]/g,'×').replace(/ё/g,'е').replace(/\./g,',')
 const result=products.filter(p=>(i<0||p.i===i)&&(j<0||p.j===j)&&norm(q).trim().split(/\s+/).every(k=>norm(p.name).includes(k)))
 filters.innerHTML='<button class="chip" data-cat="-1">Все категории</button>'+(i>=0?Object.keys(stock[i][2]).map((t,k)=>'<button class="chip '+(k===j?'selected':'')+'" data-cat="'+i+'" data-sub="'+(k===j?-1:k)+'">'+t+'</button>').join(''):'')
 items.className='product-list'
 items.innerHTML=result.length?'':'<p>Товаров не найдено. Измените запрос или отправьте спецификацию.</p><button class="btn" onclick="openForm(\'request\')">Оставить заявку</button>'
 let count=0;
 function more(){
  result.slice(count,count+16).forEach(p=>{
   const img=selectImage(p.i,Object.keys(stock[p.i][2])[p.j])

   items.insertAdjacentHTML('beforeend','<div>'+(img==null?'':'<img alt="" src="assets/'+img+'.webp">')+'<b>'+p.name+'</b><label><input aria-label="Количество тонн" type="number" min="1" max="999999" step="1" value="1" required> т</label><button class="btn dark">В корзину</button></div>')
   const row=items.lastChild,input=row.querySelector('input')
   row.lastChild.onclick=()=>{if(input.reportValidity())addMetal(p.name,+input.value)}
  })
  count+=16
  if(count<result.length){
   items.insertAdjacentHTML('beforeend','<button class="btn">Показать ещё</button>')
   items.lastChild.onclick=e=>{e.target.remove();more()}
  }
 }
 more()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-cat]')
 if(b){search.value='';+b.dataset.cat<0?home():show(+b.dataset.cat,Number(b.dataset.sub??-1));catalog()}
 const s=e.target.closest('[data-service]');if(s)openForm('request',s.dataset.service)
})
if(search.value) search.value=''
search.oninput=()=>search.value.trim()?show(-1,-1,search.value):home()
$('.actions a').onclick=()=>home()
home()
