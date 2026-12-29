
/* R12.16: common simulated Kubernetes table presentation. */
function r1216Table(t){
 if(typeof t!=='string')return t;
 const lines=t.split('\n'); if(!/^NAME\s+/.test(lines[0]))return t;
 const rows=lines.map(x=>x.trim().split(/\s+/)); const h=rows[0];
 if(rows.some(r=>r.length!==h.length))return t;
 const deployment=h.join(' ')==='NAME READY UP-TO-DATE AVAILABLE';
 if(deployment){h.push('AGE');rows.slice(1).forEach(r=>r.push('<unknown>'));}
 const widths=h.map((_,i)=>Math.max(...rows.map(r=>r[i].length)));
 return rows.map(r=>r.map((v,i)=>i===r.length-1?v:v.padEnd(widths[i]+3)).join('')).join('\n');
}
(()=>{const old=print;print=function(t,cls=''){if(!cls&&current()?.section===1)t=r1216Table(t);return old(t,cls)};
 const prev=execute;execute=function(raw,echo=true){const q=current();if(q?.id==='K8-05'&&/^kubectl\s+get\s+(?:deploy|deployments|deployment)(?:\s+gpu-app)?\s*$/.test(raw.trim())){if(echo)print(prompt()+' '+raw,'cmdline');const scaled=stage>=1;print('NAME READY UP-TO-DATE AVAILABLE\ngpu-app '+(scaled?'3/3 3 3':'3/5 5 3'));return;}return prev(raw,echo)};
})();
