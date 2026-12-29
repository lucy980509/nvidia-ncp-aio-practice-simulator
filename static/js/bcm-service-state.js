// BC-25: simulated service state and independent task completion, not command-string ordering.
(()=>{
 const oldExecute=execute,oldLoad=load,oldGrade=grade;let flags=[false,false,false,false],running=false;
 const isLab=()=>current().id==='BC-25';
 const sync=()=>{stage=flags.filter(Boolean).length;};
 load=function(i){flags=[false,false,false,false];running=false;return oldLoad(i)};
 function words(raw){return (raw.match(/"[^"]*"|'[^']*'|[^\s]+/g)||[]).map(s=>s.replace(/^(['"])(.*)\1$/,'$2'))}
 function logQuery(a){
  if(a[0]==='journalctl'){
   let unit=null,n=null,reverse=false;
   for(let i=1;i<a.length;i++){let x=a[i];if(x==='-u'||x==='--unit')unit=a[++i];else if(x.startsWith('--unit='))unit=x.slice(7);else if(x.startsWith('-u')&&x.length>2)unit=x.slice(2);else if(x==='-n'||x==='--lines'){let v=a[++i];if(!/^\d+$/.test(v||''))return null;n=+v}else if(/^(?:-n|--lines=)\d+$/.test(x))n=+x.replace(/^(?:-n|--lines=)/,'');else if(x==='--since'||x==='--until'||x==='-S'||x==='-U'){if(!a[++i])return null}else if(/^(?:--since|--until)=.+$/.test(x)){}else if(x==='-r'||x==='--reverse')reverse=true;else if(['-b','--boot','-e','--pager-end','--no-pager','-x','-xe','-ex','-f','--follow','-q','--quiet'].includes(x)){}else return null;}
   return /^cmd(?:\.service)?$/.test(unit||'')?{n,reverse,journal:true}:null;
  }
  if(!['tail','head','cat','less','more'].includes(a[0])||a.at(-1)!=='/var/log/cmdaemon')return null;
  let opts=a.slice(1,-1),n=['head','tail'].includes(a[0])?10:null;
  for(let i=0;i<opts.length;i++){let x=opts[i];if(x==='-n'||x==='--lines'){let v=opts[++i];if(!/^\d+$/.test(v||''))return null;n=+v}else if(/^-(?:n)?\d+$|^--lines=\d+$/.test(x))n=+x.replace(/^(?:--lines=|-n?)/,'');else if(['-f','--follow','-F'].includes(x)&&a[0]==='tail'){}else return null;}
  return {n,head:a[0]==='head',journal:false};
 }
 execute=function(raw,echo=true){if(!isLab()||cmMode||host!=='headnode')return oldExecute(raw,echo);let a=words(raw.trim());if(!running&&a[0]==='cmsh'){if(echo)print(prompt()+' '+raw,'cmdline');print('cmsh: unable to connect to CMDaemon (simulated).','error');return}if(a[0]==='sudo')a.shift();if(a[0]==='systemctl')a=[a[0],...a.slice(1).filter(x=>!['--no-pager','-l','--full','--quiet','-q'].includes(x))];let out=null,was=flags.every(Boolean);let q=logQuery(a);
  if(q){let entries=['Dec 10 10:00:00 headnode cmd[1024]: CMDaemon initialized','Dec 10 10:15:00 headnode cmd[1024]: Daemon stopped'];if(running)entries.push('Dec 10 10:20:00 headnode systemd[1]: Started cmd.service.','Dec 10 10:20:01 headnode cmd[2048]: CMDaemon running');if(q.reverse)entries.reverse();if(q.n!==null)entries=q.n===0?[]:q.head?entries.slice(0,q.n):entries.slice(-q.n);out=entries.join('\n')||'(no entries)';if(q.journal)out='[Simulated journal; timestamps and time filters are illustrative]\n'+out;if(entries.some(x=>x.includes('Daemon stopped')))flags[1]=true;
  }else if(a[0]==='systemctl'&&['status','is-active','restart','start','stop'].includes(a[1])&&/^cmd(?:\.service)?$/.test(a[2]||'')&&a.slice(3).every(x=>['--no-pager','-l','--full','--quiet','-q'].includes(x))){let op=a[1];if(op==='status'||op==='is-active'){if(running)flags[3]=true;else flags[0]=true;out=op==='is-active'?(running?'active':'inactive'):'● cmd.service - CMDaemon (simulated)\n   Loaded: loaded\n   Active: '+(running?'active (running)':'inactive (dead)');}else if(op==='stop'){running=false;flags[2]=false;flags[3]=false;out='';}else{running=true;flags[2]=true;flags[3]=false;out='';}}
  if(out===null)return oldExecute(raw,echo);if(echo)print(prompt()+' '+raw,'cmdline');if(out)print(out);sync();setprompt();if(!was&&flags.every(Boolean)&&!exam)print('All scenario checkpoints satisfied. Click Check answer.','sys');
 };
 grade=function(){if(!isLab())return oldGrade();sync();if(flags.every(Boolean))return oldGrade();let q=current();if(!exam)Array.from($('tasks').children).forEach((li,i)=>{li.className=flags[i]?'task-ok':'task-bad';li.querySelector('.taskmark').textContent=flags[i]?'✓':'×';li.querySelector('.taskstatus').textContent=flags[i]?'Correct':'Incomplete'});let d=$('gradeout');d.classList.remove('hidden');d.replaceChildren();let h=document.createElement('b');h.className='warn';h.textContent='Not complete · '+(stage*25)+'%';d.append(h);q.steps.forEach((s,i)=>{let r=document.createElement('div');r.className=flags[i]?'pass':'muted';r.textContent=(flags[i]?'✓ ':'○ ')+s.check;d.append(r)});if(exam)examScores[index]=stage*25;};$('grade').onclick=grade;
})();
