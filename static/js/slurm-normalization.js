
// V4.6: normalize only documented case-insensitive Slurm fields, not shell arguments globally.
const v46CanonPrevious=v42Canon;
function v46Format(s){return s.replace(/(["'])(.*?)\1/g,'$2').replace(/\s*,\s*/g,',');}
function v46Input(s){let c=s.trim();if(/^sacct\b/.test(c)){
 c=c.replace(/(?:--format(?:=|\s+)|-o(?:=|\s*))("[^"]*"|'[^']*'|[\w%.,]+(?:\s*,\s*[\w%.]+)*)/g,(_,v)=>'--format='+v46Format(v).toLowerCase());
 }if(/^scontrol\s+update\b/.test(c)){c=c.replace(/\b(NodeName|Node|State|JobId|Partition|NumCPUs|Reason)\s*=/gi,(_,k)=>({nodename:'NodeName',node:'NodeName',state:'State',jobid:'JobId',partition:'Partition',numcpus:'NumCPUs',reason:'Reason'}[k.toLowerCase()])+'=');c=c.replace(/\bState=([a-z_]+)\b/gi,(_,v)=>'State='+v.toUpperCase());}
 if(/^nvidia-smi\b/.test(c))c=c.replace(/(--(?:query-compute-apps|format))(?:=|\s+)("[^"]*"|'[^']*'|[\w.,]+(?:\s*,\s*[\w.]+)*)/g,(_,k,v)=>k+'='+v46Format(v));
 return c;}
v42Canon=function(s){let c=v46Input(s);if(/^nvidia-smi\b/.test(c)){let t=v42Tokens(c);return [t[0],...t.slice(1).sort()].join(' ');}return v46CanonPrevious(c)};
// Preserve format field order for rendering, but allow a reordered or expanded accounting query to satisfy a checkpoint if it contains the required columns.
const v46EqualPrevious=equalCmd;
function v46Accounting(s){let c=v42Canon(s);if(!c.startsWith('sacct '))return null;let m=c.match(/(?:^| )--format=([^ ]+)/);if(!m)return null;return {base:c.replace(m[0],'').trim(),fields:m[1].split(',').map(x=>x.split('%')[0])};}
equalCmd=function(a,b){if(v46EqualPrevious(a,b))return true;let x=v46Accounting(a),y=v46Accounting(b);return !!(x&&y&&x.base===y.base&&x.fields.length===y.fields.length&&new Set(x.fields).size===x.fields.length&&x.fields.every(f=>y.fields.includes(f)));};
// The simulator's accounting checkpoint prints a fixed column layout; canonicalize only equivalent column sets.
const v46ExecutePrevious=execute;
execute=function(raw,echo=true){let c=v46Input(raw);if(c!==raw&&echo){print(prompt()+' '+raw,'cmdline');v46ExecutePrevious(c,false);}else v46ExecutePrevious(c,echo);};
