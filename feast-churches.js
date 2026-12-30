/* Churches dedicated to today's saint, shown under "Observed today". Test a date: index.html?d=2027-04-23 */
(function(){
var box=document.getElementById('feastChurches'); if(!box) return;
/* [calendar title, church name, English, Malayalam] */
var S=[
[/St\. Mary(?! Magdalene)/,/St\.? Mary(?!\s*Magdalene)/,'St. Mary','വി. ദൈവമാതാവ്'],
[/St\. George/,/St\.? George/,'St. George','മാർ ഗീവറുഗീസ് സഹദാ'],
[/St\. Thomas(?! of Cana)/,/St\.? Thomas(?! of Cana)/,'St. Thomas','മാർത്തോമ്മാ ശ്ലീഹാ'],
[/Gregorios of Parumala/,/Gregorios/,'St. Gregorios','പരുമല മാർ ഗ്രീഗോറിയോസ്'],
[/Dionysius of Vattasseril/,/Dionysius/,'St. Dionysius','വട്ടശ്ശേരിൽ മാർ ദിവന്നാസ്യോസ്'],
[/St\. Basil(?! Yeldho)/,/Basil(?! Yeldho)/,'St. Basil','മാർ ബസേലിയോസ്'],
[/Basil Yeldho/,/Yeldho/,'St. Basil Yeldho','മാർ ബസേലിയോസ് യെൽദോ'],
[/St\. Peter/,/St\.? Peter/,'St. Peter','മാർ പത്രോസ് ശ്ലീഹാ'],
[/St\. (Peter and St\. )?Paul(?! the)/,/St\.? Paul|Peter (and|&) (St\.? )?Paul/,'St. Paul','മാർ പൗലോസ് ശ്ലീഹാ'],
[/St\. John the Baptist/,/John the Baptist/,'St. John the Baptist','യോഹന്നാൻ മാംദാന'],
[/St\. Stephen/,/St\.? Stephen/,'St. Stephen','മാർ സ്തേഫാനോസ് സഹദാ'],
[/St\. Kuriakose/,/Kuriakose(?! Mar)/,'St. Kuriakose','മാർ കുറിയാക്കോസ് സഹദാ'],
[/Shmuni/,/Shmuni/,'St. Shmuni','മർത്തശ്മൂനി'],
[/Behanan/,/Behanan/,'St. Behanan','മാർ ബഹനാൻ സഹദാ']
];
var names={}, today=[], all=false, picked=false, here=null, data=null;
var q=/[?&]d=(\d{4}-\d\d-\d\d)/.exec(location.search), n=new Date();
var day=q?q[1]:n.getFullYear()+'-'+('0'+(n.getMonth()+1)).slice(-2)+'-'+('0'+n.getDate()).slice(-2);
function get(u){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.json();});}
function ml(){return document.documentElement.lang==='ml';}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';';});}
function km(c){var r=Math.PI/180,a=here.latitude*r,b=c.lat*r;return 6371*Math.acos(Math.min(1,Math.sin(a)*Math.sin(b)+Math.cos(a)*Math.cos(b)*Math.cos((c.lon-here.longitude)*r)));}
var pick=document.createElement('label'), out=document.createElement('div');
pick.className='fc-pick'; pick.innerHTML='<span></span> <input type="date" min="2026-01-01" max="2027-12-31">';
box.appendChild(pick); box.appendChild(out);
var input=pick.querySelector?pick.querySelector('input'):{};
function draw(){
  var m=ml();
  if(pick.querySelector) pick.querySelector('span').textContent=m?'മറ്റൊരു ദിവസത്തെ പെരുന്നാൾ നോക്കുക':'Check another day’s feast';
  if(!today.length||!data){out.innerHTML=picked?'<p class="fc-none">'+(m?'ഈ ദിവസം പട്ടികയിലുള്ള വിശുദ്ധരുടെ പെരുന്നാളില്ല.':'No patron saint’s feast is listed for this day.')+'</p>':'';return;}
  out.innerHTML=today.map(function(s){
    var list=data.filter(function(c){return !c.status&&s[1].test(c.n);});
    if(!list.length) return '';
    list.sort(here?function(a,b){return km(a)-km(b);}:function(a,b){return a.n.localeCompare(b.n);});
    var rows=(all?list:list.slice(0,6)).map(function(c){
      var x=names[c.n];
      return '<li><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query='+(+c.lat)+','+(+c.lon)+'">'+esc(m&&x?x[1]:c.n)+'</a>'+(here?' <small>'+Math.round(km(c))+(m?' കി.മീ.':' km')+'</small>':'')+'</li>';
    }).join('');
    return '<div class="fc"><h3>'+(picked?(m?'പെരുന്നാൾ: '+s[3]:'Feast: '+s[2]):(m?'ഇന്നത്തെ പെരുന്നാൾ: '+s[3]:'Today’s feast: '+s[2]))+'</h3><p>'+(m?'ഈ നാമത്തിലുള്ള സ്ഥലങ്ങൾ: ':'Places dedicated in this name: ')+list.length.toLocaleString('en-IN')+'</p><ul>'+rows+'</ul>'+
      (list.length>6?'<button type="button" data-a="all">'+(all?(m?'ചുരുക്കുക':'Show fewer'):(m?'എല്ലാം കാണുക':'Show all'))+'</button>':'')+
      (navigator.geolocation&&!here?'<button type="button" data-a="near">'+(m?'എനിക്ക് അടുത്തുള്ളവ':'Nearest to me')+'</button>':'')+'</div>';
  }).join('');
}
box.addEventListener('click',function(e){
  var a=e.target.getAttribute('data-a');
  if(a==='all'){all=!all;draw();}
  if(a==='near') navigator.geolocation.getCurrentPosition(function(p){here=p.coords;draw();});
});
var st=document.createElement('style');
st.textContent='.fc-pick{display:block;max-width:64rem;margin:1.2rem auto 0;text-align:center;font-size:14px}.fc-pick input{margin-left:.4rem;padding:.3rem .6rem;border:1px solid rgba(186,148,80,.6);border-radius:8px;background:transparent;color:inherit}html.dark .fc-pick input{color-scheme:dark}.fc-none{text-align:center;opacity:.75}.fc{max-width:64rem;margin:1.2rem auto 0;padding:1.2rem 1.4rem;border:1px solid rgba(186,148,80,.45);border-radius:16px}.fc h3{font-family:Marcellus,Arima,serif;font-size:1.3rem;margin:0}.fc p{margin:.3rem 0 .7rem;opacity:.75;font-size:.9rem}.fc ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(16rem,1fr));gap:.4rem 1.2rem}.fc a{text-decoration:underline;text-underline-offset:3px;text-decoration-color:#BA9450}.fc button{margin:.9rem .5rem 0 0;padding:.4rem 1rem;border:1px solid rgba(186,148,80,.6);border-radius:999px;font-size:13px}';
document.head.appendChild(st);
function load(d){
  var want=d; day=d;
  get('calendar-'+d.slice(0,4)+'.json').then(function(cal){
    if(want!==day) return;
    var titles=cal.items.filter(function(i){return i.date===d&&i.category!=='sunday'&&i.category!=='layperson';}).map(function(i){return i.title_en;});
    today=S.filter(function(s){return titles.some(function(x){return s[0].test(x);});});
    if(!today.length||data){draw();return;}
    return Promise.all([get('malankara.json'),get('map-extra.json').catch(function(){return {};})]).then(function(r){
      data=Array.isArray(r[0])?r[0]:Object.values(r[0]).find(Array.isArray); names=r[1]; draw();
    });
  }).catch(function(){});
}
input.value=day;
input.onchange=function(){if(input.value){picked=true;all=false;load(input.value);}};
draw(); load(day);
new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
