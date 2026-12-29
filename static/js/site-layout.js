/* R7 — presentation-only controls. Never reload or reset a running lab. */
(()=>{
 const body=document.body,side=$('side'),toggle=$('sidebar-close');
 const key='gpuops-sidebar-collapsed-r7',small=matchMedia('(max-width:650px)');
 let preference=null;
 try{const v=localStorage.getItem(key);if(v==='true'||v==='false')preference=v==='true';}catch(e){}
 function apply(collapsed){
   if(collapsed&&side.contains(document.activeElement))toggle.focus({preventScroll:true});
   body.classList.toggle('sidebar-collapsed',collapsed);
   side.classList.toggle('open',!collapsed);
   toggle.setAttribute('aria-expanded',String(!collapsed));
   toggle.setAttribute('aria-label',collapsed?'Show course contents':'Hide course contents');
   toggle.title=collapsed?'Show course contents':'Hide course contents';
   toggle.textContent=collapsed?'›':'‹';
 }
 function set(collapsed){preference=collapsed;try{localStorage.setItem(key,String(collapsed));}catch(e){}apply(collapsed);}
 toggle.onclick=()=>set(!body.classList.contains('sidebar-collapsed'));
 
 small.addEventListener('change',()=>{if(preference===null)apply(small.matches)});
 apply(preference??small.matches);
 // The footer is shared by dashboard, labs and mock pages. Reuse existing navigation handlers.
 const home=()=>{$('brandhome').click();window.scrollTo(0,0)};
 $('footer-home-logo').onclick=home;$('footer-home').onclick=home;
 $('footer-practice').onclick=()=>{if(!exam){$('practicebtn').click();window.scrollTo(0,0)}};
 $('footer-mock').onclick=()=>{if(!exam){overview();window.scrollTo(0,0)}};
 $('footer-resources').onclick=()=>{if(!exam){home();const resource=[...document.querySelectorAll('#dashboard .dash-card')].find(x=>x.querySelector('h3')?.textContent==='Additional Resources');resource?.scrollIntoView({block:'start'});}};
 $('footer-top').onclick=()=>window.scrollTo(0,0);
 const sync=()=>{for(const id of ['footer-practice','footer-mock','footer-resources'])$(id).disabled=!!exam;};
 new MutationObserver(sync).observe($('practicebtn'),{attributes:true,attributeFilter:['disabled']});sync();
 const oldHome=$('brandhome').onclick; const goHome=()=>{oldHome();apply(body.classList.contains('sidebar-collapsed'));};$('brandhome').onclick=goHome;$('homebtn').onclick=goHome;
 const oldNav=nav;nav=function(){const r=oldNav();sync();return r;};
 const notice=$('labpage').querySelector('.notice');if(notice?.firstChild)notice.firstChild.textContent='Hybrid local lab · R11 Stateful Slurm + BCM';
})();
