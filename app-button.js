/* "Add as an app" button. Also stops Android's own install pop-up. */
(function(){var ask=null;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();ask=e});
function add(){var ua=navigator.userAgent,ios=/iPad|iPhone|iPod/.test(ua),f=document.querySelector('footer')||document.getElementById('footer-placeholder');
 if(!f||!(ios||/Android/.test(ua))||matchMedia('(display-mode: standalone)').matches||navigator.standalone)return;
 var ml=document.documentElement.lang=='ml',w=document.createElement('div');w.style.cssText='text-align:center;padding:26px 16px';
 w.innerHTML='<button type="button" style="display:inline-flex;align-items:center;gap:10px;padding:10px 22px 10px 12px;border:1px solid #B88F3A;border-radius:999px;background:#F8F5EE;color:#3B3222;font:500 14px Inter,system-ui,sans-serif"><img src="/android-chrome-192x192.png" alt="" width="30" height="30" style="border-radius:8px"><span></span></button><p style="margin:10px 0 0;font-size:13px;color:#8B7355" hidden></p>';
 var p=w.querySelector('p');w.querySelector('span').textContent=ml?'മൊബൈലിൽ ആപ്പായി ചേർക്കുക':'Add as an app on your mobile';
 w.querySelector('button').onclick=function(){if(ask){ask.prompt();ask=null;return}p.hidden=false;p.textContent=ios?'In Safari, tap Share, then “Add to Home Screen”.':'Open your browser menu (⋮), then tap “Add to Home screen”.'};
 f.parentNode.insertBefore(w,f)}
document.readyState=='loading'?document.addEventListener('DOMContentLoaded',add):add()})();
