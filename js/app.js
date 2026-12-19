(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var slides=$$('.slide'),N=slides.length,cur=0;
var body=document.body;

function counters(el){
  $$('[data-count]',el).forEach(function(b){
    var to=+b.dataset.count,t0=null,dur=900;
    function step(t){if(!t0)t0=t;var p=Math.min((t-t0)/dur,1),e=1-Math.pow(1-p,3);b.textContent=Math.round(to*e).toLocaleString('en-US');if(p<1)requestAnimationFrame(step)}
    requestAnimationFrame(step);
  });
}
function go(i,push){
  i=Math.max(0,Math.min(N-1,i));
  slides.forEach(function(s,k){s.classList.toggle('on',k===i);s.classList.toggle('prev',k<i)});
  var changed=i!==cur;cur=i;
  slides[i].scrollTop=0;
  $('#count').textContent=(i+1)+' / '+N;
  $('#progress i').style.width=((i+1)/N*100)+'%';
  $('#prev').disabled=i===0;$('#next').disabled=i===N-1;
  $('#prev').style.opacity=i===0?.3:1;$('#next').style.opacity=i===N-1?.3:1;
  body.classList.toggle('cover-on',slides[i].classList.contains('cover'));
  var n=(window.NOTES||{})[i+1];$('#notetext').textContent=n||'（本頁無備註）';
  $$('#toc button').forEach(function(b,k){b.classList.toggle('cur',+b.dataset.go===i+1)});
  if(slides[i].querySelector('[data-count]'))counters(slides[i]);
  if(push!==false){try{history.replaceState(null,'','#'+(i+1))}catch(e){}}
  document.title=(i?slides[i].dataset.title+'｜':'')+'國家考試題庫複習系統簡介與操作手冊';
}
function next(){go(cur+1)}function prev(){go(cur-1)}

// TOC
(function(){
  var h='',last='';
  var names={'壹':'壹、系統簡介','貳':'貳、使用說明','參':'參、操作手冊'};
  slides.forEach(function(s,k){
    if(s.dataset.sec&&s.dataset.sec!==last){last=s.dataset.sec;h+='<div class="sec">'+names[last]+'</div>'}
    if(k===0)h+='<div class="sec">封面</div>';
    h+='<button data-go="'+(k+1)+'"><span class="n">'+(k+1)+'</span>'+s.dataset.title+'</button>';
  });
  $('#toc').innerHTML=h;
})();

// generic data-go
document.addEventListener('click',function(e){
  var g=e.target.closest('[data-go]');
  if(g){closeAll();go(+g.dataset.go-1);return}
  if(e.target.closest('[data-close]')){closeAll();return}
  var o=e.target.closest('#overlay,#help');if(o&&e.target===o){closeAll();return}
  var z=e.target.closest('[data-zoom]');
  if(z){var im=$('img',z);var lb=$('#lb');$('img',lb).src=im.src;$('img',lb).alt=im.alt;lb.hidden=false;return}
  if(e.target.closest('#lb')){$('#lb').hidden=true;return}
});
function closeAll(){$('#overlay').hidden=true;$('#help').hidden=true;$('#lb').hidden=true}
$('#prev').onclick=prev;$('#next').onclick=next;
$('#btnMenu').onclick=function(){$('#overlay').hidden=false};
$('#btnHelp').onclick=function(){$('#help').hidden=false};
$('#btnNotes').onclick=function(){var n=$('#notes');n.hidden=!n.hidden};
function fs(){if(!document.fullscreenElement){(document.documentElement.requestFullscreen||function(){}).call(document.documentElement)}else{document.exitFullscreen()}}
$('#btnFs').onclick=fs;

// keys
document.addEventListener('keydown',function(e){
  var t=e.target.tagName;if(t==='INPUT'||t==='TEXTAREA')return;
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  var k=e.key;
  if(k==='Escape'){closeAll();return}
  if(!$('#overlay').hidden||!$('#lb').hidden){return}
  if(k==='ArrowRight'||k==='PageDown'||(k===' '&&t!=='BUTTON')){e.preventDefault();next()}
  else if(k==='ArrowLeft'||k==='PageUp'){e.preventDefault();prev()}
  else if(k==='Home'){go(0)}else if(k==='End'){go(N-1)}
  else if(k==='m'||k==='M'){$('#overlay').hidden=false}
  else if(k==='n'||k==='N'){$('#notes').hidden=!$('#notes').hidden}
  else if(k==='f'||k==='F'){fs()}
  else if(k==='?'){$('#help').hidden=false}
});
// swipe
(function(){
  var x0,y0,t0;
  document.addEventListener('touchstart',function(e){var t=e.touches[0];x0=t.clientX;y0=t.clientY;t0=Date.now()},{passive:true});
  document.addEventListener('touchend',function(e){
    if(x0==null||!$('#lb').hidden||!$('#overlay').hidden)return;
    var t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;
    if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.8&&Date.now()-t0<700){dx<0?next():prev()}
    x0=null;
  },{passive:true});
})();
window.addEventListener('hashchange',function(){var n=parseInt(location.hash.slice(1),10);if(n&&n-1!==cur)go(n-1,false)});

// mode cards
$$('.card.mode').forEach(function(c,i,all){c.addEventListener('click',function(){all.forEach(function(x){x.classList.remove('on')});c.classList.add('on');
  var d=c.closest('.inner');d.classList.toggle('modes-on-2',i===1)})});
// chart hover link
$$('.grp,.exam').forEach(function(el){
  el.addEventListener('mouseenter',function(){var k=el.dataset.k;$$('.exam').forEach(function(x){x.classList.toggle('hl',x.dataset.k===k)});$$('.grp').forEach(function(x){x.classList.toggle('dim',x.dataset.k!==k)})});
  el.addEventListener('mouseleave',function(){$$('.exam').forEach(function(x){x.classList.remove('hl')});$$('.grp').forEach(function(x){x.classList.remove('dim')})});
});
// tooltip
var tip=$('#tip');
document.addEventListener('mousemove',function(e){
  var b=e.target.closest&&e.target.closest('[data-tip]');
  if(!b){tip.hidden=true;return}
  tip.textContent=b.dataset.tip;tip.hidden=false;tip.style.left=Math.min(e.clientX+14,innerWidth-tip.offsetWidth-8)+'px';tip.style.top=(e.clientY-34)+'px';
});
// faq
$$('.faqc .q').forEach(function(q){q.addEventListener('click',function(){var c=q.parentNode;var o=c.classList.toggle('open');q.setAttribute('aria-expanded',o)})});
$('#faqall').onclick=function(){var cs=$$('.faqc');var all=cs.every(function(c){return c.classList.contains('open')});cs.forEach(function(c){c.classList.toggle('open',!all);$('.q',c).setAttribute('aria-expanded',!all)})};
// table filter
(function(){
  var q=$('#q'),rows=$$('#qt tr'),orig=rows.map(function(r){return $$('th,td',r).map(function(c){return c.textContent})});
  function esc(s){return s.replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
  q.addEventListener('input',function(){
    var v=q.value.trim().toLowerCase(),shown=0;
    rows.forEach(function(r,i){
      var cells=$$('th,td',r),hit=!v||orig[i].join(' ').toLowerCase().indexOf(v)>-1;
      r.hidden=!hit;if(hit)shown++;
      cells.forEach(function(c,j){var t=orig[i][j];
        if(v&&hit){var p=t.toLowerCase().indexOf(v);c.innerHTML=p>-1?esc(t.slice(0,p))+'<mark>'+esc(t.slice(p,p+v.length))+'</mark>'+esc(t.slice(p+v.length)):esc(t)}else c.textContent=t});
    });
    $('#qe').hidden=shown>0;$('#qn').textContent=v?('符合 '+shown+' 項'):'';
  });
})();
// init
var start=parseInt(location.hash.slice(1),10);
go(start>0?start-1:0,false);
})();
