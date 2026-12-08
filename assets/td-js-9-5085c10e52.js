/* تدبّر — بديل المعالجات المضمّنة (onclick/onchange/onload) حتى تعمل سياسة CSP الصارمة بلا 'unsafe-inline' */
(function(){'use strict';
document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-tdcall]');if(!b)return;var f=b.getAttribute('data-tdcall');
  if(f==='print'){window.print();return}if(/^nq[A-Za-z]+$/.test(f)&&typeof window[f]==='function')window[f]()});
document.addEventListener('change',function(ev){var t=ev.target;if(t&&t.hasAttribute&&t.hasAttribute('data-tdtouch'))t.dataset.touched=1},true);
document.querySelectorAll('link[data-tdasync]').forEach(function(l){l.media='all'});
})();
