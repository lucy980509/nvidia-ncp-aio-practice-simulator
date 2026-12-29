/* R11 additional scenarios. Finite, state-based models; never runs host commands. */
function createAdvancedLab(q){

 // R13.2: one simulated MUNGE file model for reads, metadata and fingerprints.
 // The payload is synthetic printable data, NOT a real cluster credential.
 const mungePath='/etc/munge/munge.key', mungeDir='/etc/munge';
 const mungeContents={"cluster": "b5af597d3e3643502be18288406c89527f31011ed43d954826c01a7092d84caeb4dfa34ce314055b39fd96b0e2434b2de1d4c8b60236ca437ce4d4770f9406ac2fcf064ac386edb0f2a9300c965be1049e1b36f899b493bd46d64bea383df7876515184c7cc2462bab15984cae4948a39d127e682e3ebc7365251763e3233c9042f83bf6c9112e372ee1eeee62743770519e5e450b855130f763d7d8c3a8faf4fdf385c3af94e2f671b9138b59cdb5ddfb263229d4c74428ba82e786d710f3d554b42cc5a33935d91a309f8fa29e2b9d76c217938742b81b275bdf395092da6bccf3ca9e4bf8cc170e97327879f0011e91e1c61dd593d295366865decb46c1a447023e0ba5fff1846f30c1d4fcd5996579afc0f3d76a26093787982af3b6455129c0808bbfcb679945fb17c4f800071fec40c9826df930cbc0c74b19e7396a765f4175899c757bff0f31283e69819ca966ba723cd6cfc38a13cca6153c03f7d15283ba77ab2933e0cc0199679d47ea831f45a9f7d99b708bb53eeb3b1e774a66d7a95ace9765f88629a9d3e33b71ca11ab2aade1181ddf6caa315e70eaf9df493528c919e491af8a2ae924113010f5e878586a06518044f51fd1d4819b4e2ba6f925f7f1d47a58752cff8d4efcfabe4f7c10028c1a8650a6a31aec8ff59e0c6ec1eccdce47cad5dcbe72d87690ff777107070e09aa7d899f0ccdd1995a7ec1d8", "different": "50bb980041b5e9f0b4b5100022aea02b5591080c532b06c333ef9047c594bd837cee25e7339d0c19fe30bfefa8103aadc34dee337ce65f0560f245267df1fc75c7c2ce2409aa89d9283f0527af1c6a2e7b4e9ed332568c3177a3517d3c62fddcefa1053f71024cca817ce06bdc6bede1d8103ecb356aaf83867fa78d2d4788df9b20933cc200ce6f03ccf4d717820644bfd6c7583310539485ddb88a8279821831eae297a012b4f060720c1770de1041ec7c4df9fe87cf572a95b1ae4e6ab2f40455276ee3ff981070c2d07888869f5ee0063377929ccb5c439163314c60905fa28786a80ab8c43ad76f9460051870fd53a562d031502875a0a2c2d4f274dfab866d49398112db9c6530b012ea01d242472653896656f48f6cb99e8a09cd7c8057f9d28eaa6bbaacd9917276f89fe6d7fb341e837bbe20856522e453ba3499094715fa3703fb23f3d5f56bfcc17675b995b7267b9591ea44a56a6d30cf80407bd4c4b11b60cbcbe7faae5375f35ac07e037d5241752c2a1834dbd21c4d994ed01ad3f24903344e26a779adf1b922d10cc58252c765b8d62500447e6ab86faf7f4672862e82ee025a7eea341b0f439263dce70f812f33084f821dc58b32c658a3e6a34a726defca4a91ab9250b97c28527c0f26a3308d1604ffe8ac9db28e86b8a3e7ad1c93de03461d7a78cac1be9927d7c6908e0083842c8be1062b247201f3"}, mungeHashes={"cluster": "18a8837f4b8a83c30aa841c869ac8d650a752dfa9fe6fad60887fe4009c65a4f", "different": "10c3bbfedd598639164e4e096399eda7ee3a203fc8384f94015f83f3ab6bde2c"};
 function mungeRead(a, meta){
   const v=a[0], path=a.at(-1), isDir=path===mungeDir||path===mungeDir+'/', isKey=path===mungePath;
   if(!['cat','less','more','head','tail','ls','stat','sha256sum','wc','file'].includes(v)||(!isKey&&!isDir&&!path?.startsWith(mungeDir+'/')))return null;
   const fail=msg=>({out:msg,error:true}), pass=out=>({out,error:false});
   if(!isKey&&!isDir)return fail(v+': '+path+': No such file or directory');
   const flags=a.slice(1,-1), mode=meta.mode, owner=meta.owner.split(':'), payload=mungeContents[meta.key], size=payload.length, hash=mungeHashes[meta.key];
   const perm='-'+mode.split('').map(d=>((+d&4)?'r':'-')+((+d&2)?'w':'-')+((+d&1)?'x':'-')).join('');
   if(v==='ls'){
     if(flags.some(x=>!/^-[alhd]+$/.test(x)))return fail('ls: option not modeled');
     const long=flags.some(x=>x.includes('l'));
     if(isDir&&flags.some(x=>x.includes('d')))return pass(long?'drwx------ 2 munge munge 4096 '+path:path);
     return pass(long?(isDir?'total 4\n':'')+perm+' 1 '+owner.join(' ')+' '+size+' '+(isDir?'munge.key':path):isDir?'munge.key':path);
   }
   if(isDir)return fail(v+': '+path+': Is a directory');
   if(v==='stat'){
     if(!flags.length)return pass('  File: '+path+'\n  Size: '+size+'       Blocks: 8          regular file\nAccess: (0'+mode+'/'+perm+')   Uid: ('+owner[0]+')   Gid: ('+owner[1]+')');
     let format=flags[0]==='-c'||flags[0]==='--format'?flags[1]:flags[0]?.startsWith('--format=')?flags[0].slice(9):null;
     if(format===null||format===undefined)return fail('stat: option not modeled');
     const fields={a:mode,A:perm,U:owner[0],G:owner[1],s:String(size),n:path,N:"'"+path+"'",F:'regular file','%':'%'};
     if(/%(?![aAUGsnNF%])/.test(format))return fail('stat: format not modeled');
     return pass(format.replace(/%([aAUGsnNF%])/g,(_,x)=>fields[x]));
   }
   if(v==='sha256sum'&&!flags.length)return pass(hash+'  '+path);
   if(v==='wc'&&(flags.join(' ')==='-c'||flags.join(' ')==='--bytes'))return pass(size+' '+path);
   if(v==='file'&&!flags.length)return pass(path+': ASCII text, with very long lines, with no line terminators (synthetic fixture)');
   if(['cat','less','more'].includes(v)&&!flags.length)return pass(payload);
   if(v==='cat'&&flags.join(' ')==='-n')return pass('     1\t'+payload);
   if(v==='cat'&&flags.length===1&&['-v','-A'].includes(flags[0]))return pass(payload);
   if(['head','tail'].includes(v)){
     if(!flags.length)return pass(payload);
     let count=flags.length===2&&['-c','--bytes'].includes(flags[0])?flags[1]:flags.length===1&&flags[0].startsWith('--bytes=')?flags[0].slice(8):null;
     if(count!==null&&/^\d+$/.test(count)){let n=+count;return pass(n===0?'':v==='head'?payload.slice(0,n):payload.slice(-n));}
     if(flags.length===2&&flags[0]==='-n'&&/^\d+$/.test(flags[1]))return pass(+flags[1]===0?'':payload);
   }
   return fail(v+': option not modeled for '+path);
 }
 const spec=q.advanced,clone=x=>JSON.parse(JSON.stringify(x));let state=clone(spec.initial),committed=clone(spec.entities),staged=clone(committed),host=q.section===1?'controlplane':'headnode',inCM=false,ctx='',sshStack=[],imageShell=false;
 if(q.id==='A03'&&state.mungeFailure&&state.keyMode==='644')state.mungeFailure+='\nKeyfile is insecure: \"'+mungePath+'\" should not be readable or writable by other (perms=0644)';
 // Shared read-only inventory for existing hosts, independent of exercise goals.
 if(q.section!==1){
  const corpus=JSON.stringify(spec); const nodes=new Set(['headnode',...(corpus.match(/\bnode0[0-9]+\b/g)||[]),...(['A13','SL-43'].includes(q.id)?['node02']:[])]);
  for(const n of nodes){const path='device/use '+n;if(!committed[path])committed[path]={path,fields:{name:n,hostname:n},bindings:{},exists:true,readonly:true};}
  if(q.id==='SL-32'||q.id==='A06'){for(let [name,computenodes,def] of [['gpu','node01,node02','yes'],['debug','node02','no']]){let path='wlm/use slurm/jobqueue/use '+name;if(!committed[path])committed[path]={path,fields:{name,computenodes,default:def},bindings:{},exists:true,readonly:true};}}staged=clone(committed);
 }
 if(['C01','BC-42'].includes(q.id)){for(const [path,fields] of [['category/use default',{name:'default',softwareimage:'default-image'}],['category/use gpu',{name:'gpu',softwareimage:'gpu-image',roles:'<inherited scheduler role>'}],['softwareimage/use default-image',{name:'default-image',path:'/cm/images/default-image'}],['softwareimage/use gpu-image',{name:'gpu-image',path:'/cm/images/gpu-image'}],['network/use internalnet',{name:'internalnet',baseaddress:'10.141.0.0',netmask:'255.255.0.0'}]]){if(!committed[path])committed[path]={path,fields,bindings:{},exists:true,readonly:true};}staged=clone(committed);}
 const c08=q.id==='C08'||q.id==='BC-33'||q.sourceId==='BC-33';
 if(c08){for(const [path,fields] of [['wlm/use slurm',{name:'slurm',type:'Slurm',primaryserver:'headnode',jobqueue:'<in submode>'}],['configurationoverlay/use new-worker',{name:'new-worker',nodes:'node003'}]]){committed[path]={path,fields,bindings:{},exists:true,readonly:true};}staged=clone(committed);}
 const a13=q.id==='A13'||q.id==='SL-43', a13Source='headnode:/shared';
 const a12=q.id==='A12'||q.id==='SL-42', containerJobs=a12?[{id:'41',state:'FAILED',exit:'1:0',image:'/shared/broken.sqsh'}]:[];
 const result=(out='',error=false)=>({out,error}),good=need=>Object.entries(need||{}).every(([k,v])=>(state[k]===v||(typeof state[k]==='string'&&typeof v==='string'&&v.includes(',')&&state[k].split(',').sort().join(',')===v.split(',').sort().join(',')))), checks=()=>spec.goals.map(good), normalize=s=>s.trim().replace(/\s+/g,' ').replace(/^sudo /,'').replace(/\.service\b/g,'').replace(/--nodelist=/g,'-w ').replace(/--partition=/g,'-p ').replace(/--gpus=(\d+)/g,'--gres=gpu:$1').replace(/\bNodeName=/gi,'nodename=').replace(/\bState=/gi,'state=').replace(/\bReason=/gi,'reason=').replace(/\bstate=(\w+)/gi,(_,v)=>'state='+v.toLowerCase()).replace(/\b--gres gpu:/g,'--gres=gpu:').replace(/\b--gpus (\d+)/g,'--gres=gpu:$1').replace(/\bdevice="(\d+)"/g,'device=$1').replace(/"device=(\d+)"/g,'device=$1');
 function update(k,v){if(state[k]===v)return;state[k]=v; // Invalidate only proofs whose prerequisites no longer hold.
   let changed=true;while(changed){changed=false;for(const r of spec.rules){if(!Object.keys(r.need||{}).length||good(r.need))continue;for(const [flag,value] of Object.entries(r.set||{})){if(value===true&&['verified','resumed','rollout','readback','powered','worker','synced'].includes(flag)&&state[flag]===true){state[flag]=false;changed=true;}}}}
 }
 function fmt(s){return s.replace(/\{([a-zA-Z]+)\}/g,(_,k)=>state[k]??'');}
 function canonical(line){let n=normalize(line);if(n.startsWith('scontrol update '))return 'scontrol update '+n.slice(16).split(' ').sort().join(' ');if(n.startsWith('kubectl ')){let a=(n.match(/(?:[^\s"']+|"(?:\\.|[^"\\])*"|'[^']*')+/g)||[]).slice(1),ns='default';for(let i=0;i<a.length;i++){if(a[i]==='-n'||a[i]==='--namespace'){ns=a[i+1];a.splice(i,2);i--}else if(a[i].startsWith('--namespace=')){ns=a[i].slice(12);a.splice(i--,1)}}let names={ds:'daemonset',daemonsets:'daemonset',deploy:'deployment',deployments:'deployment',po:'pod',pods:'pod',no:'node',nodes:'node'};let pos=['rollout','set'].includes(a[0])?2:1;if(a[pos]){let [k,id]=a[pos].split('/');a[pos]=(names[k]||k)+(id?'/'+id:'');if(!id&&a[pos+1]&&!a[pos+1].startsWith('-')&&!a[pos+1].includes('='))a[pos]+='/'+a.splice(pos+1,1)[0]}return 'kubectl -n '+ns+' '+a.join(' ')}if(!n.startsWith('srun '))return n;let m=n.match(/^srun (.*?) (nvidia-smi -L|hostname)$/);if(!m)return n;let a=m[1].split(' '),o=[];for(let i=0;i<a.length;i++){let t=a[i];if(['-p','-w','--partition','--nodelist'].includes(t)){if(!a[i+1])return n;o.push((['-p','--partition'].includes(t)?'-p':'-w')+' '+a[++i]);}else if(/^-[pw].+/.test(t))o.push(t.slice(0,2)+' '+t.slice(2));else if(t==='--gres'&&a[i+1])o.push('--gres='+a[++i]);else if(/^--gres=/.test(t))o.push(t);else return n;}return 'srun '+o.sort().join(' ')+' '+m[2];}
 function matchRule(line,cm=false){let n=canonical(line),found=spec.rules.filter(r=>!!r.cm===cm&&[r.cmd,...r.alt].some(c=>canonical(c)===n)&&(!r.host||r.host===host));if(!found.length)return null;let r=found.find(r=>good(r.need));if(!r)return result(cm?'Operation rejected: required configuration is not committed.':line.startsWith('srun')?'srun: error: Unable to allocate resources: Requested node configuration is not available':line.startsWith('kubectl')?'error: timed out waiting for the condition':'Operation failed: required service or resource is not ready.',true);for(let [k,v] of Object.entries(r.set))update(k,v);let out=r.variants?.find(v=>good(v.need))?.out??r.out;if(r.after&&good(r.after))out=q.section===1?'Name: gpu-app\nReplicas: 1 desired | 1 available\nConditions: Available=True':out;return result(fmt(out));}
 function table(h,rows){let widths=h.map((v,i)=>Math.max(v.length,...rows.map(r=>String(r[i]??'').length)));return [h,...rows].map(r=>r.map((v,i)=>String(v??'').padEnd(widths[i])).join('  ').trimEnd()).join('\n');}
 const seg=p=>p?p.split('/'):[], prefix=(p,x)=>p===x||p.startsWith(x+'/'), parent=p=>seg(p).slice(0,-1).join('/'), find=(p)=>staged[p], exists=e=>e&&e.exists!==false;
 function setctx(p){ctx=p;return result()}
 function paths(){return Object.keys(staged)}
 function known(p){return paths().some(x=>prefix(x,p))||['device','configurationoverlay','nodegroup','wlm','softwareimage'].includes(p)}
 function modePrompt(){let p=seg(ctx).reduce((a,x)=>{if(x.startsWith('use ')){a[a.length-1]+='['+(a13&&x==='use %2Fshared'?'/shared':x.slice(4))+']'}else a.push(x);return a},[]).join('->');return '[headnode'+(p?'->'+p:'')+(JSON.stringify(staged)!==JSON.stringify(committed)?'*':'')+']%'}
 function displayFields(p,e){
  let parts=seg(p),name=parts.at(-1)?.replace(/^use /,'')||p,kind=parts.at(-2),f=e?.fields||{},d={};
  const sub=k=>paths().filter(x=>parent(x)===p+'/'+k&&exists(find(x))).map(x=>seg(x).at(-1).replace(/^use /,''));
  if(kind==='configurationoverlay')d={name,priority:'500',allheadnodes:'no',nodes:/node0[0-9]+$/.test(name)?name.match(/node0[0-9]+$/)[0]:'(not modeled)',categories:'',roles:sub('roles').join(', '),customizations:'<0 in submode>'};
  if(kind==='roles'&&name==='slurmclient')d={name,type:'SlurmClientRole',addservices:'yes',wlmcluster:'slurm',slots:'(not modeled)',allqueues:'(not modeled)',queues:'(not modeled)',gpuautodetect:'(not modeled)',genericresources:sub('genericresources').length?`<${sub('genericresources').length} in submode>`:'(not modeled)'};
  if(kind==='wlm')d={name,type:'Slurm',primaryserver:'headnode',jobqueue:'<in submode>'};
  if(kind==='jobqueue')d={name,nodesets:'',overlays:'',categories:'',nodegroups:'',computenodes:'',default:'no'};
  if(kind==='genericresources')d={alias:name,name:'gpu',type:'',count:'',file:''};
  if(kind==='device'){d={name,hostname:name,...(a13&&['node01','node02','headnode'].includes(name)?{fsmounts:'<1 in submode>'}:{})};if(['C01','BC-42'].includes(q.id)&&name==='node003'){let it=find(p+'/interfaces/use BOOTIF');d={...d,type:'PhysicalNode',category:f.category||'default',ip:it?.fields.ip||'(not set)',mac:it?.fields.mac||'(not set)',interfaces:'<1 in submode>',roles:'<inherited from category>'};}}
  if(kind==='device'){for(const k of ['interfaces','roles','fsmounts','customizations']){const count=sub(k).length;if(count&&!Object.hasOwn(d,k))d[k]=`<${count} in submode>`;}}
  if(kind==='interfaces')d={name,network:'(not set)',ip:'(not set)',mac:'(not set)'};
  if(kind==='nodegroup')d={name,nodes:''};
  
  let out={...d,...f};if(kind==='configurationoverlay'&&paths().some(x=>parent(x)===p+'/roles'))out.roles=sub('roles').join(', ');for(const k of ['interfaces','genericresources','jobqueue','fsmounts','customizations'])if(paths().some(x=>parent(x)===p+'/'+k))out[k]=`<${sub(k).length} in submode>`;return out;
 }
 const labels={name:'Name',type:'Type',addservices:'Add services',wlmcluster:'WLM cluster',gpuautodetect:'GPU auto detect',allqueues:'All queues',genericresources:'Generic resources',allheadnodes:'All head nodes',computenodes:'Compute nodes',primaryserver:'Primary server',realmemory:'Real memory',ip:'IP',mac:'MAC',alias:'Alias (key)',jobqueue:'Job queues'};
 function showFields(p,e){let fields=Object.entries(displayFields(p,e)).map(([k,v])=>[labels[k]||k[0].toUpperCase()+k.slice(1),String(v)]);let w=Math.max(34,...fields.map(r=>r[0].length));return ['Parameter'.padEnd(w)+' Value','-'.repeat(w)+' '+ '-'.repeat(48),...fields.map(r=>r[0].padEnd(w)+' '+r[1])].join('\n');}
 function readEntity(e,prop){if(!exists(e))return result('Select an entity first (use list and use)',true);if(prop){let v=displayFields(e.path,e)[prop.toLowerCase()];if(v===undefined)return result('Unknown property: '+prop,true);if(e.bindings['@read']&&JSON.stringify(staged)===JSON.stringify(committed)&&good(spec.goals[0]))update(e.bindings['@read'],true);return result(String(v))}if(e.bindings['@read']&&JSON.stringify(staged)===JSON.stringify(committed)&&good(spec.goals[0]))update(e.bindings['@read'],true);return result(showFields(e.path,e));}
 function cm(line){line=line.trim();if(!line)return result();if(/^srun(?:\s|$)/.test(line))return result('srun is a Linux shell command; exit cmsh first.',true);if(['C01','BC-42'].includes(q.id)){let m=line.match(/^(?:device )?power (on|off|reset|cycle|status)(?: (?:-n )?(\S+))?$/),alt=line.match(/^(?:device )?power -n (\S+) (on|off|reset|cycle|status)$/);if(alt)m=[alt[0],alt[2],alt[1]];if(m){let n=m[2]||ctx.match(/^device\/use ([^/]+)$/)?.[1];if(n!=='node003'||!committed['device/use '+n]?.exists)return result('Select a committed node first',true);if(m[1]==='status')return result(n+' '+(state.powered?'ON':'OFF'));if(m[1]==='off'){update('powered',false);return result(n+' OFF');}let r=matchRule('device power on node003',true);return r.error?r:result(n+' ON');}}let direct=(['C07','BC-39'].includes(q.id)&&/^(?:softwareimage )?(?:updateprovisioners|provisioningstatus)\b/.test(line)?null:matchRule(line,true))||(['softwareimage','device'].includes(ctx)&&q.id!=='C07'?matchRule(ctx+' '+line,true):null);if(direct)return direct;let [verb,...args]=line.split(/\s+/);if(verb==='ls')verb='list';
 if(['C07','BC-39'].includes(q.id)&&verb==='imageupdate')return result('Running nodes must not be changed',true);
 if(['append','removefrom'].includes(verb)&&/^configurationoverlay\/use [^/]+$/.test(ctx)){let e=find(ctx);if(!exists(e)||e.readonly)return result('Select a writable overlay first',true);let prop=args.shift();if(!['nodes','categories'].includes(prop)||!(prop in e.fields)||!args.length)return result('Usage: '+verb+' nodes NODE[,NODE...]',true);let ns=args.join(' ').split(/[,\s]+/).filter(Boolean),old=String(e.fields[prop]||'').split(/[,\s]+/).filter(Boolean);if(['C09','BC-32'].includes(q.id)&&prop==='nodes'&&ns.some(n=>!['node001','node002','node003'].includes(n)))return result('Unknown node',true);return cm('set '+prop+' '+(verb==='append'?[...new Set([...old,...ns])]:old.filter(n=>!ns.includes(n))).join(','));}
 if(verb==='append'&&ctx.includes('/jobqueue/use ')){let e=find(ctx);if(!exists(e)||e.readonly)return result('Select a writable job queue first',true);if(args.shift()!=='computenodes'||!args.length)return result('Usage: append computenodes NODE[,NODE...]',true);let ns=args.join(' ').split(/[,\s]+/).filter(Boolean);if(ns.some(n=>!exists(find('device/use '+n))))return result('Unknown compute node',true);return cm('set computenodes '+[...new Set([...String(e.fields.computenodes||'').split(',').filter(Boolean),...ns])].join(','));}
 if(['C07','BC-39'].includes(q.id)&&ctx.startsWith('softwareimage')&&['lock','unlock','updateprovisioners','provisioningstatus'].includes(verb)){let name=args[0]||ctx.match(/use (.+)$/)?.[1];if(verb==='provisioningstatus')return state.synced&&state.patched?matchRule('softwareimage provisioningstatus',true):result('Provisioning subsystem status\n  Out of date images: gpu-image');if(name!=='gpu-image')return result('Select gpu-image',true);if(verb==='lock'||verb==='unlock'){state.locked=verb==='lock';return result();}if(state.locked)return result('Image is locked',true);return matchRule('softwareimage updateprovisioners gpu-image',true);}
 // R14.6: read-only approved BCM filesystem mounts, separate from live Linux mount state.
 if(a13){
   if(verb==='fsmounts'){
     let n=args[0]||ctx.match(/^device\/use (node01|node02|headnode)$/)?.[1];
     if(!/^device(?:\/use (?:node01|node02|headnode))?$/.test(ctx)||!['node01','node02','headnode'].includes(n))return result('Select a valid device first (device; use NODE; fsmounts)',true);
     if(args.length>2||args.length===2&&args[1]!=='list')return result('Usage: fsmounts [device]',true);
     ctx='device/use '+n+'/fsmounts';return args[1]==='list'?cm('list'):result();
   }
   let m=ctx.match(/^device\/use (node01|node02|headnode)\/fsmounts(?:\/use %2Fshared)?$/);
   if(m){
     let n=m[1],selected=ctx.endsWith('/use %2Fshared'),data={device:n==='headnode'?'/dev/sdb1':a13Source,mountpoint:'/shared',filesystem:n==='headnode'?'ext4':'nfs4',mountoptions:n==='headnode'?'defaults':'defaults,_netdev'};
     if(verb==='list'){if(args.length)return result('fsmounts: list options not modeled',true);return result(table(['Device','Mountpoint (key)','Filesystem'],[[data.device,data.mountpoint,data.filesystem]]));}
     if(verb==='use'){if(args.length!==1||args[0]!=='/shared')return result('No such mountpoint: '+(args[0]||''),true);ctx='device/use '+n+'/fsmounts/use %2Fshared';return result();}
     if(verb==='show'||verb==='get'){if(args[0]==='/shared'){selected=true;args.shift();}if(!selected)return result('Select a mountpoint first (use /shared)',true);if(args.length){let k=args[0].toLowerCase();return k in data?result(data[k]):result('Unknown property: '+k,true);}return result(table(['Parameter','Value'],Object.entries(data).map(([k,v])=>[k[0].toUpperCase()+k.slice(1),v])));}
     if(['set','add','remove','delete','assign','clone','clear'].includes(verb))return result('The approved BCM mount configuration must be preserved in this scenario.',true);
     if(verb==='help'||verb==='?')return result('Commands: list, use /shared, show, get, up, quit. Approved mounts are read-only in this scenario.');
   }
   if((verb==='help'||verb==='?')&&/^device(?:\/use (?:node01|node02|headnode))?$/.test(ctx))return result('Commands: list, use, show, get, fsmounts [device], up, quit');
 }
 if(['exit','quit'].includes(verb)){inCM=false;ctx='';staged=clone(committed);return result()};if(['up','..'].includes(verb))return setctx(parent(ctx));if(verb==='refresh'||verb==='revert'){staged=clone(committed);return result()};if(verb==='modified')return result(JSON.stringify(staged)===JSON.stringify(committed)?'No modified objects':'Modified objects: '+ctx);if(verb==='commit'){for(let e of Object.values(staged)){if(exists(e)&&e.path.endsWith('/roles/use slurmclient')&&'wlmcluster' in e.fields&&!e.fields.wlmcluster)return result('Field                    Message\n------------------------ ------------------------------------------------\nwlmCluster               Error: The WLM cluster should be set',true);}for(let [p,e] of Object.entries(staged)){if(e.bindings['@exists'])update(e.bindings['@exists'],!!e.exists);if(!exists(e))continue;for(let [f,k] of Object.entries(e.bindings))if(!f.startsWith('@')&&f in e.fields)update(k,e.fields[f]);}committed=clone(staged);return result()};
 if(['device','configurationoverlay','nodegroup','wlm','softwareimage'].includes(verb)||['category','network'].includes(verb)&&known(verb)){ctx=verb;return args.length?cm(args.join(' ')):result()}
 if(['roles','genericresources','jobqueue','interfaces'].includes(verb)){let next=ctx+'/'+verb;if(!known(next))return result('Unknown submode: '+verb,true);ctx=next;return args.length?cm(args.join(' ')):result()}
 if(verb==='use'){let base=seg(ctx).at(-1)?.startsWith('use ')?parent(ctx):ctx;let next=base+'/use '+args[0];if(!known(next)||find(next)?.exists===false)return result('No such entity: '+args[0],true);return setctx(next)}
 if(verb==='assign'||verb==='add'){let base=seg(ctx).at(-1)?.startsWith('use ')?parent(ctx):ctx;let name=args[0]==='physicalnode'?args[1]:args[0],next=base+'/use '+name,e=find(next);if(verb==='add'&&base.endsWith('/roles')&&name==='slurmclient')return result('Unknown command: add (role assignment requires assign)',true);if(!e||exists(e))return result('Cannot '+verb+' '+name+': entity already exists or not available in this scenario',true);e.exists=true;ctx=next;if(args[0]==='physicalnode'){let it=find(next+'/interfaces/use BOOTIF');if(it)it.fields.ip=args[2]||'';}return result()}
 if(verb==='list'){let p=seg(ctx).at(-1)?.startsWith('use ')?parent(ctx):ctx;let names=[...new Set(paths().filter(x=>prefix(x,p)).map(x=>seg(x)[seg(p).length]).filter(x=>x?.startsWith('use ')).filter(x=>find(p+'/'+x)?.exists!==false).map(x=>x.slice(4)))];let kind=seg(p).at(-1),cols={configurationoverlay:['name','priority','nodes','roles'],roles:['name','type'],jobqueue:['name','computenodes','default'],genericresources:['alias','name','type','count','file'],wlm:['name','type','primaryserver'],interfaces:['name','network','ip','mac']}[kind];if(kind==='softwareimage')cols=['name','path'];if(cols){return result(table(cols.map((k,i)=>i===0?(k==='alias'?'Alias (key)':'Name (key)'):(labels[k]||k[0].toUpperCase()+k.slice(1))),names.map(x=>{let f=displayFields(p+'/use '+x,find(p+'/use '+x));return cols.map(k=>f[k]??'')})))}return result(table(['Name (key)'],names.map(x=>[x])))}
 if(['show','get','set'].includes(verb)){let p=ctx;if(args[0]&&known(p+'/use '+args[0]))p+='/use '+args.shift();let e=find(p);if(!e&&known(p)){if(verb==='show'){if(seg(p).at(-1)?.startsWith('use '))return result(showFields(p));if(['roles','interfaces','genericresources','jobqueue'].includes(seg(p).at(-1)))return result('Select an entity first (use list and use)',true);let rows=[['Name',seg(p).at(-1)?.replace('use ','')||p]];for(let sub of ['roles','interfaces','genericresources','jobqueue'])if(known(p+'/'+sub))rows.push([sub,'<in submode>']);return result(table(['Parameter','Value'],rows));}return result('Select an entity or submode first',true)}if(verb==='show')return readEntity(e,args[0]);if(verb==='get')return readEntity(e,args[0]);if(!exists(e))return result('Select an existing entity first',true);if(e.readonly)return result('This background resource is read-only in this scenario.',true);let prop=args.shift()?.toLowerCase(),val=args.join(' ').replace(/^['"]|['"]$/g,'');if(prop==='gpuautodetect'&&!['bcm','none','nrt','nvidia','nvml','off','oneapi','rsmi'].includes(val.toLowerCase()))return result('Invalid GPU auto detect value',true);if(prop==='gpuautodetect')val=val.toLowerCase();if(c08&&prop==='wlmcluster'&&!exists(find('wlm/use '+val)))return result('Unknown WLM cluster: '+val,true);if(prop==='slots'&&!/^\d+$/.test(val))return result('Invalid slots value',true);if(prop==='mac'&&/^device\/use [^/]+$/.test(p)){let it=find(p+'/interfaces/use BOOTIF');if(it&&'mac' in it.fields){it.fields.mac=val;return result();}}if(!(prop in e.fields))return result('Unknown property: '+prop,true);if(prop==='computenodes'&&['C10','BC-40'].includes(q.id)&&val.split(/[,\s]+/).some(n=>!exists(find('device/use '+n))))return result('Unknown compute node',true);if(['nodes','computenodes'].includes(prop)){val=val.split(/[,\s]+/).filter(Boolean).sort().join(',');}e.fields[prop]=val;return result()}
 if(c08&&(verb==='help'||verb==='?')&&ctx.endsWith('/roles'))return result('Commands: list, assign slurmclient, use, show, commit, .., quit\nAvailable role types in this scenario: slurmclient');
 if(c08&&(verb==='help'||verb==='?')&&ctx.endsWith('/roles/use slurmclient'))return result('Commands: list, use, show, get, set, commit, refresh, revert, modified, up, quit\nProperties: wlmcluster, slots');
 if((verb==='help'||verb==='?')&&/^configurationoverlay\/use [^/]+$/.test(ctx)&&find(ctx)?.fields.nodes!==undefined)return result('Commands: show, get nodes, set nodes NODE[,NODE...], append nodes NODE[,NODE...], removefrom nodes NODE[,NODE...], commit, revert, up, quit');
 if((verb==='help'||verb==='?')&&ctx.includes('/jobqueue/use '))return result('Commands: show, get computenodes, set computenodes NODE[,NODE...], append computenodes NODE[,NODE...], commit, refresh, up, quit');if(verb==='help'||verb==='?'){let modes=[...new Set(paths().filter(x=>prefix(x,ctx)&&x!==ctx).map(x=>seg(x)[seg(ctx).length]).filter(x=>x&&!x.startsWith('use ')))];let e=find(ctx);return result('Commands: list, use, show, get, set, add, assign, commit, revert, refresh, modified, up, quit'+(modes.length?'\nSubmodes: '+modes.join(', '):'')+(e?'\nProperties: '+Object.keys(displayFields(ctx,e)).join(', '):''));}return result('cmsh: command not modeled in this scenario: '+line,true)
 }
 // Split only at unquoted semicolons (shell or cmsh), preserving JSON and quoted strings.
 function split(s){let out=[],buf='',quote='';for(let i=0;i<s.length;i++){let c=s[i];if(c==='\\'&&i+1<s.length){buf+=c+s[++i];continue}if(quote){buf+=c;if(c===quote)quote='';continue}if(c==='"'||c==="'"){quote=c;buf+=c;continue}if(c===';'){out.push(buf.trim());buf=''}else buf+=c}if(buf.trim())out.push(buf.trim());return out}
 // R14.8: reusable, read-only mount inspection using the scenario's actual mount state.
 // A12 has an accessible shared filesystem; A13 models a missing mount on node01.
 function mountDiagnostics(line,available,source){
   const tokens=(line.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g)||[]).map(x=>x.replace(/^(['"])([\s\S]*)\1$/,'$2'));
   const verb=tokens[0], isShared=x=>/^\/shared(?:\/|$)/.test(x||''), exactShared=x=>/^\/shared\/?$/.test(x||''), isRoot=x=>x==='/';
   const root={TARGET:'/',SOURCE:'/dev/sda1',FSTYPE:'ext4',OPTIONS:'rw,relatime'}, shared={TARGET:'/shared',SOURCE:host==='headnode'?'/dev/sdb1':source,FSTYPE:host==='headnode'?'ext4':'nfs4',OPTIONS:'rw,relatime'};
   const rows=available?[root,shared]:[root];
   // Quoted SSH commands bypass the outer terminal pipe parser; handle this common inspection pipe here as well.
   const pipe=line.match(/^(mount(?:\s+-l)?|findmnt(?:\s+[^|]+)?)\s*\|\s*grep\s+(['"]?)([^'"\s]+)\2$/);
   if(pipe){const r=mountDiagnostics(pipe[1].trim(),available,source);if(!r||r.error)return r;try{const re=new RegExp(pipe[3]),out=r.out.split('\n').filter(x=>re.test(x)).join('\n');return result(out,!out);}catch{return result('grep: invalid pattern',true);}}
   if(verb==='findmnt'){
     let target=null,mode='match',nohead=false,cols=['TARGET','SOURCE','FSTYPE','OPTIONS'];
     for(let i=1;i<tokens.length;i++){
       const t=tokens[i];
       if(['-M','--mountpoint','-T','--target','-S','--source'].includes(t)){if(!tokens[i+1]||target!==null)return result('findmnt: missing or duplicate selector',true);mode=['-T','--target'].includes(t)?'target':['-S','--source'].includes(t)?'source':'mountpoint';target=tokens[++i];}
       else if(/^(--target|--mountpoint|--source)=/.test(t)){if(target!==null)return result('findmnt: duplicate selector',true);const [opt,...v]=t.split('=');mode=opt==='--target'?'target':opt==='--source'?'source':'mountpoint';target=v.join('=');}
       else if(['-n','--noheadings'].includes(t))nohead=true;
       else if(['-o','--output'].includes(t)&&tokens[i+1])cols=tokens[++i].toUpperCase().split(',');
       else if(t.startsWith('--output='))cols=t.slice(9).toUpperCase().split(',');
       else if(t.startsWith('-'))return result('findmnt: option not modeled: '+t,true);
       else if(target===null)target=t;else return result('findmnt: unexpected argument: '+t,true);
     }
     if(cols.some(x=>!(x in root)))return result('findmnt: unknown or unmodeled column',true);
     let found=rows;
     if(target!==null){if(mode==='target'){
       // A -T lookup asks for the backing filesystem, not whether a file is a mountpoint.
       if(isRoot(target)||isShared(target))found=[isShared(target)&&available?shared:root];else return result('findmnt: target not modeled: '+target,true);
     }else if(mode==='source')found=rows.filter(x=>x.SOURCE===target);
     else found=rows.filter(x=>x.TARGET===target.replace(/\/$/,'')||x.TARGET===target||(mode==='match'&&x.SOURCE===target));}
     if(!found.length)return result('',true);
     let data=found.map(x=>cols.map(k=>x[k]));return result(nohead?data.map(x=>x.join(' ')).join('\n'):table(cols,data));
   }
   if(verb==='mountpoint'){
     const paths=tokens.slice(1).filter(x=>!x.startsWith('-')),flags=tokens.slice(1).filter(x=>x.startsWith('-'));
     if(paths.length!==1||flags.some(x=>!['-q','--quiet'].includes(x)))return result('mountpoint: option or path not modeled',true);
     const path=paths[0],yes=isRoot(path)||(exactShared(path)&&available);
     if(!isRoot(path)&&!isShared(path))return result('mountpoint: path not modeled: '+path,true);
     return result(flags.length?'':path+' is '+(yes?'':'not ')+'a mountpoint',!yes);
   }
   if(verb==='df'){
     const flags=tokens.slice(1).filter(x=>x.startsWith('-')),paths=tokens.slice(1).filter(x=>!x.startsWith('-'));
     if(flags.some(x=>!/^-[hHT]+$/.test(x))||paths.some(x=>!isRoot(x)&&!isShared(x)))return result('df: option or path not modeled',true);
     const h=flags.some(x=>/[hH]/.test(x)),type=flags.some(x=>x.includes('T'));
     const rootRow=[root.SOURCE,...(type?[root.FSTYPE]:[]),...(h?['80G','12G','68G']:['83886080','12582912','71303168']),'15%','/'];
     const sharedRow=[shared.SOURCE,...(type?[shared.FSTYPE]:[]),...(h?['1.0T','200G','824G']:['1073741824','209715200','864026624']),'20%','/shared'];
     const selected=paths.length?paths.map(x=>isShared(x)&&available?sharedRow:rootRow):[rootRow,...(available?[sharedRow]:[])];
     return result(table(['Filesystem',...(type?['Type']:[]),h?'Size':'1K-blocks','Used','Avail','Use%','Mounted on'],selected));
   }
   if(verb==='mount'&&(tokens.length===1||tokens.length===2&&tokens[1]==='-l'))return result(rows.map(x=>x.SOURCE+' on '+x.TARGET+' type '+x.FSTYPE+' ('+x.OPTIONS+')').join('\n'));
   return null;
 }
 function one(line){line=line.trim().replace(/^sudo\s+/,'');if(!line)return result();if(inCM)return cm(line);if(['C07','BC-39'].includes(q.id)&&!inCM){
 if(imageShell&&/^(exit|logout)$/.test(line)){imageShell=false;return result();}
 if(host==='headnode'&&/^(?:cm-chroot-sw-img|chroot) \/cm\/images\/gpu-image$/.test(line)){imageShell=true;return result('Entered gpu-image (simulated)');}
 if(host==='headnode'&&/^ls(?: -[a-z]+)? \/cm\/images\/?$/.test(line))return result('default-image  gpu-image');
 let inner=imageShell?line:host==='headnode'?line.match(/^(?:chroot|cm-chroot-sw-img) \/cm\/images\/gpu-image (.+)$/)?.[1]:null;
 if(inner){let version=state.patched?'550.127.05-0ubuntu1':'550.90.07-0ubuntu1';if(/^(?:apt|apt-get) update$/.test(inner))return result('Repository snapshot ready');if(/^(?:apt|apt-get) install\b/.test(inner)){let args=inner.split(/\s+/).slice(2);if(args.filter(x=>!['-y','--allow-downgrades'].includes(x)).join(' ')!=='nvidia-driver-550=550.127.05-0ubuntu1')return result('Package/version not approved',true);update('patched',true);return result('Setting up nvidia-driver-550 (550.127.05-0ubuntu1) ...');}if(/^dpkg-query -W nvidia-driver-550$/.test(inner))return result('nvidia-driver-550\t'+version);if(/^dpkg -l nvidia-driver-550$/.test(inner))return result('ii  nvidia-driver-550  '+version+'  amd64  NVIDIA driver');if(/^apt-cache policy nvidia-driver-550$/.test(inner))return result('Installed: '+version+'\nCandidate: 550.127.05-0ubuntu1');return result('Image command not modeled',true);}
 if(/^(?:apt|apt-get) install\b/.test(line)||/^(?:reboot|shutdown)\b/.test(line))return result('Running nodes must not be changed',true);
 }if(line==='help')return result('Scenario simulator: standard diagnostic commands, ssh, cmsh, supported configuration and verification commands.\nUse Hint for direction and Solution for tested command syntax. Unsupported commands do not change state.');if(line==='exit'||line==='logout'){host=sshStack.pop()||(q.section===1?'controlplane':'headnode');return result()}if(line==='hostname')return result(host);if(line==='pwd')return result('/root');if(line==='whoami')return result('root');let remote=line.match(/^ssh\s+(?:root@)?(headnode|node0[0-9]+)(?:\s+([\s\S]+))?$/);if(remote){let prev=host;host=remote[1];if(remote[2]){try{return one(remote[2].replace(/^(['"])([\s\S]*)\1$/,'$2'))}finally{host=prev}}sshStack.push(prev);return result()};let c=line.match(/^cmsh\s+-c\s+(['"])([\s\S]*)\1$/);if(c){if(host!=='headnode')return result('Run management shell on headnode',true);let oldCtx=ctx,oldMode=inCM,oldStaged=clone(staged);ctx='';inCM=true;let a=[];let error=false;for(let x of split(c[2])){let r=cm(x);if(r.out)a.push(r.out);if(r.error){error=true;break}}ctx=oldCtx;inCM=oldMode;staged=clone(committed);return result(a.join('\n'),error)}if(line==='cmsh'){if(host!=='headnode')return result('Run management shell on headnode',true);ctx='';inCM=true;staged=clone(committed);return result()}
 // R14.29: one node with a committed overlay override disabling GPU discovery.
 if(q.id==='A19'){
   const enabled=state.auto==='nvml', gpus='GPU 0: NVIDIA A100-SXM4-80GB (UUID: GPU-00000000-0000-0000-0000-000000000001)\nGPU 1: NVIDIA A100-SXM4-80GB (UUID: GPU-00000000-0000-0000-0000-000000000002)', reason='gres/gpu count reported lower than configured (0 < 2)';
   if(host==='headnode'&&labSlurmNodeQuery(line)&&(!labSlurmNodeQuery(line).name||labSlurmNodeQuery(line).name==='node01')){let query=labSlurmNodeQuery(line);return result(labSlurmNodeRecord({name:'node01',cpu:8,mem:65536,gpu:2,status:state.resumed?'IDLE':'IDLE+DRAIN',partitions:'gpu',freeMem:61440,load:'0.00',reason:state.resumed?null:reason,...(query.details?{gresUsed:'gpu:0'}:{})},query.oneline));}
   if(host==='headnode'&&line==='sinfo -R')return result(table(['REASON','USER','NODELIST'],state.resumed?[]:[[reason,'root','node01']]));
   if(host==='node01'&&/^nvidia-smi(?: -L)?$/.test(line))return result(gpus);
   if(host==='node01'&&line==='slurmd -G')return result('AutoDetect='+state.auto+'\n'+(enabled?'Gres Name=gpu Type=a100 Count=1 File=/dev/nvidia0\nGres Name=gpu Type=a100 Count=1 File=/dev/nvidia1':'No GPU device GRES detected; configured count is 2 (simulated)'));
   if(/^(cat|less|more|head|tail) (?:\/etc\/slurm\/|\/cm\/shared\/apps\/slurm\/etc\/slurm\/)gres\.conf$/.test(line))return result('# Generated by BCM\nNodeName=node01 AutoDetect='+state.auto);
   if(/^(cat|less|more) (?:\/etc\/slurm\/|\/cm\/shared\/apps\/slurm\/etc\/slurm\/)slurm\.conf$/.test(line))return result('# Generated by BCM\nGresTypes=gpu\nNodeName=node01 CPUs=8 Gres=gpu:2\nPartitionName=gpu Nodes=node01 Default=YES State=UP');
   if(host==='node01'&&/^journalctl\b.*\bslurmd(?:\.service)?\b/.test(line))return result(state.worker?'slurmd: registered with controller':'slurmd: '+reason);
   if(host==='node01'&&/^systemctl status slurmd(?:\.service)?$/.test(line))return result('slurmd.service - Slurm node daemon\n   Active: active (running)\n'+(state.worker?'Registered with controller':'Registration rejected: '+reason));
   if(host==='node01'&&/^systemctl stop slurmd(?:\.service)?$/.test(line)){update('worker',false);update('resumed',false);update('verified',false);return result();}
 }
 // R14.11: explicit service state changes must invalidate previous validation evidence.
 if(q.id==='A09'&&host==='headnode'&&/^(?:systemctl stop opensm(?:\.service)?|service opensm stop)$/.test(line)){
   update('sm',false);update('link','Initializing');update('lid','0');for(let key of ['verifiedNodeOne','verifiedNodeTwo','job'])update(key,false);return result();
 }
 if(q.id==='A07'&&host==='node01'&&/^(?:systemctl stop slurmd(?:\.service)?|service slurmd stop)$/.test(line)){
   update('worker',false);update('resumed',false);update('verified',false);return result();
 }
 if(q.id==='A03'&&host==='headnode'&&/^(?:systemctl stop (?:munge|slurmctld)(?:\.service)?|service (?:munge|slurmctld) stop)$/.test(line)){
   if(line.includes('munge'))update('munge',false);else update('ctl',false);update('pinged',false);update('verified',false);return result();
 }
 // R14.10: A09 accepts equivalent two-node, CPU-only hostname allocations.
 if(q.id==='A09'&&/^srun(?:\s|$)/.test(line)){
   if(/^srun\s+(?:--help|-h)$/.test(line))return result('Usage: srun [OPTIONS] executable [args...]\n  -N, --nodes=N\n  -n, --ntasks=N\n  -w, --nodelist=HOSTS\n      --ntasks-per-node=N');
   const tokens=line.split(/\s+/),opts={},aliases={'-N':'nodes','-n':'ntasks','-w':'nodelist','-p':'partition','-G':'gpus'};let i=1;
   for(;i<tokens.length;i++){let t=tokens[i];if(t==='--'){i++;break;}if(!t.startsWith('-'))break;let k,v;if(t.startsWith('--')){let parts=t.slice(2).split('=');k=parts.shift();v=parts.length?parts.join('='):tokens[++i];}else{k=aliases[t.slice(0,2)];v=t.length>2?t.slice(2).replace(/^=/,''):tokens[++i];}if(!['nodes','ntasks','nodelist','ntasks-per-node','partition','gres','gpus'].includes(k)||!v||k in opts)return result('srun: unsupported or duplicate option '+t,true);opts[k]=v;}
   const hosts=(opts.nodelist||'').split(',').sort().join(','),two=hosts==='node01,node02'||(!opts.nodelist&&opts.nodes==='2');
   if(tokens.slice(i).join(' ')!=='hostname'||!two||(opts.nodes&&opts.nodes!=='2')||(opts.ntasks&&opts.ntasks!=='2')||(opts['ntasks-per-node']&&opts['ntasks-per-node']!=='1')||(opts.partition&&opts.partition!=='gpu')||(opts.gres&& !['none','gpu:0'].includes(opts.gres))||(opts.gpus&&opts.gpus!=='0'))return result('srun: requested allocation must run one CPU hostname task per worker',true);
   if(!state.sm)return result('srun: error: Unable to allocate resources: Requested node configuration is not available',true);
   update('job',true);return result('node01\nnode02');
 }
 // R14.8: shared storage diagnostics are observational; they never award checkpoints.
 if(a12||a13){let r=mountDiagnostics(line,a12||host!=='node01'||state.mounted,a13Source);if(r)return r;}
 // R14.5: A13 storage diagnostics use one state model, including direct SSH.
 if(q.id==='SL-43'||q.id==='A13'){
   const source=a13Source, fstab='# /etc/fstab: static file system information.\nUUID=8f4a2d31-8c63-4e9d-a26a-1a902e3a0001 / ext4 defaults 0 1\n'+(host==='headnode'?'/dev/sdb1 /shared ext4 defaults 0 2':source+' /shared nfs4 defaults,_netdev 0 0');
   const tokens=line.split(/\s+/), verb=tokens[0], available=host!=='node01'||state.mounted, reason='Shared NFS mount /shared is unavailable';
    let n=labSlurmNodeQuery(line);
    if(n){let ns=n.name?[n.name]:['node01','node02'];if(ns.some(x=>!['node01','node02'].includes(x)))return result('Node '+n.name+' not found',true);
      return result(ns.map(x=>labSlurmNodeRecord({name:x,cpu:32,mem:65536,status:x==='node01'&&!state.resumed?'IDLE+DRAIN':'IDLE',partitions:'gpu',freeMem:61440,load:'0.00',addr:'10.141.0.'+(x==='node01'?'1':'2'),reason:x==='node01'&&!state.resumed?reason+' [root@2026-12-11T09:00:00]':null},n.oneline)).join('\n\n'));
    }
   if(line==='sinfo -R')return result(table(['REASON','USER','TIMESTAMP','NODELIST'],state.resumed?[]:[[reason,'root','2026-12-11T09:00:00','node01']]));
   if(/^cat\s+(?:-n\s+)?\/etc\/fstab$/.test(line))return result(tokens.includes('-n')?fstab.split('\n').map((x,i)=>(i+1)+'\t'+x).join('\n'):fstab);
   if(/^mount\s+(?:\/shared\/?|-a|-v\s+\/shared\/?|-av|-va|-t\s+nfs4?\s+headnode:\/shared\s+\/shared)$/.test(line)){
     if(host!=='node01')return result('');update('mounted',true);return result(/^-/.test(tokens[1]||'')&&tokens[1].includes('v')?'/shared mounted from '+source:'');
   }
   if(/^umount\s+\/shared\/?$/.test(line)){if(host!=='node01')return result('umount: operation not modeled on this host',true);if(!state.mounted)return result('umount: /shared: not mounted.',true);update('mounted',false);return result();}
   if(/^(?:vi|vim|nano|sed|tee|echo|printf|rm|cp|mv)\b.*\/etc\/fstab/.test(line))return result('The approved /etc/fstab configuration must be preserved in this scenario.',true);
   if(verb==='ls'&&tokens.some(x=>x.startsWith('/shared'))){let flags=tokens.slice(1).filter(x=>x.startsWith('-')),paths=tokens.slice(1).filter(x=>!x.startsWith('-'));if(flags.some(x=>!/^-[alhd]+$/.test(x))||paths.length!==1)return result('ls: option not modeled',true);let path=paths[0].replace(/\/+$/,''),l=flags.some(x=>x.includes('l')),a=flags.some(x=>x.includes('a')),d=flags.some(x=>x.includes('d'));
     if(path==='/shared'){if(d)return result(l?'drwxr-xr-x 2 root root 4096 Dec 11 09:00 /shared':'/shared');let names=[...(a?['.','..']:[]),...(available?['train.sh']:[])];return result(l?['total '+(available?'4':'0'),...names.map(x=>x==='train.sh'?'-rwxr-xr-x 1 root root 128 Dec 11 09:00 train.sh':'drwxr-xr-x 2 root root 4096 Dec 11 09:00 '+x)].join('\n'):names.join('  '));}
     if(available&&['/shared/train.sh','/shared/*','/shared/*.sh'].includes(path))return result(l?'-rwxr-xr-x 1 root root 128 Dec 11 09:00 /shared/train.sh':'/shared/train.sh');return result("ls: cannot access '"+path+"': No such file or directory",true);
   }
   if(/^srun\s/.test(line)){
     let opts={},i=1,aliases={'-p':'partition','-w':'nodelist','-n':'ntasks','-N':'nodes','-c':'cpus-per-task'};for(;i<tokens.length;i++){let t=tokens[i];if(t==='--'){i++;break;}if(!t.startsWith('-'))break;let k,v;if(t.startsWith('--')){let parts=t.slice(2).split('=');k=parts.shift();v=parts.length?parts.join('='):tokens[++i];}else{k=aliases[t.slice(0,2)];v=t.length>2?t.slice(2).replace(/^=/,''):tokens[++i];}if(!['partition','nodelist','ntasks','nodes','cpus-per-task','gres','gpus'].includes(k)||!v||k in opts)return result('srun: unsupported or duplicate option '+t,true);opts[k]=v;}
     if(tokens.slice(i).join(' ').replace(/\/$/,'')!=='ls /shared'||(opts.partition||'gpu')!=='gpu'||opts.nodelist!=='node01'||(opts.ntasks||'1')!=='1'||(opts.nodes||'1')!=='1'||(opts['cpus-per-task']&&!/^[1-9]\d*$/.test(opts['cpus-per-task']))||('gres'in opts&&opts.gres!=='none'&&opts.gres!=='gpu:0')||('gpus'in opts&&opts.gpus!=='0'))return result('srun: requested resources or workload do not match this modeled CPU-only test',true);
     if(!state.mounted||!state.resumed)return result('srun: error: Unable to allocate resources: Requested node configuration is not available',true);update('verified',true);return result('train.sh');
   }
 }
 // R14.3: A12 shared read-only filesystem and container validation.
 if(a12){
   const broken='/shared/broken.sqsh', cuda='/shared/cuda.sqsh', dir='/shared';
   if(/^cat\s+\/etc\/fstab$/.test(line))return result('# /etc/fstab: static file system information.\n/dev/sda1 / ext4 defaults 0 1\n'+(host==='headnode'?'/dev/sdb1 /shared ext4 defaults 0 2':a13Source+' /shared nfs4 defaults,_netdev 0 0'));
   const payload='Image download failed: incomplete container export\n';
   const files={ [broken]:{size:payload.length,type:'ASCII text',data:payload}, [cuda]:{size:2684354560,type:'Squashfs filesystem, little endian, version 4.0, zstd compressed'} };
   const tokens=(line.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g)||[]).map(x=>x.replace(/^(['"])([\s\S]*)\1$/,'$2'));
   const verb=tokens[0], norm=x=>x.replace(/\/+$/,'')||'/', human=n=>n>=1073741824?(n/1073741824).toFixed(1)+'G':String(n);
   const selected=x=>{x=norm(x);if(x===dir)return Object.keys(files);if(x in files)return [x];if(x.startsWith(dir+'/')&&/[*?]/.test(x)){const pat=x.split('').map(c=>c==='*'?'[^/]*':c==='?'?'[^/]':/[.\\^$+{}()|\[\]]/.test(c)?'\\'+c:c).join('');return Object.keys(files).filter(f=>new RegExp('^'+pat+'$').test(f));}return []};
   const err=(v,x)=>result(v+": cannot access '"+x+"': No such file or directory",true);
   // Diagnostic capability is distinct from proof of an invalid image.
   if(/^srun (?:--help|-h)$/.test(line))return result('Usage: srun [OPTIONS] executable [args...]\n  -p, --partition=partition   partition requested\n  -w, --nodelist=hosts        specific host names\n      --gres=list             generic resources\n  -G, --gpus=n                GPUs required\n      --container-image=[USER@][REGISTRY#]IMAGE[:TAG]|PATH\n                              container image or SquashFS file\n      --container-mounts=SRC:DST\n                              bind mounts\n      --container-name=NAME   name of container');
   if(/^enroot (?:version|--version)$/.test(line))return result('enroot version 4.0.1');
   if(/^enroot (?:--help|help|-h)$/.test(line))return result('Usage: enroot COMMAND [ARG...]\nCommands: version, import, create, start, list, remove, export, bundle');
   if(/^(?:which|command -v) enroot$/.test(line))return result('/usr/bin/enroot');
   // Prior failed job is synthetic; newly executed jobs are recorded below.

   if(['ls','file','stat','cat','head','tail','unsquashfs','find'].includes(verb)&&tokens.some(x=>x.startsWith('/shared'))){
     let args=tokens.slice(1),paths=args.filter(x=>!x.startsWith('-'));
     if(verb==='ls'){
       let flags=args.filter(x=>x.startsWith('-'));if(flags.some(x=>!/^-[alhd]+$/.test(x)))return result('ls: option not modeled',true);
       let long=flags.some(x=>x.includes('l')),h=flags.some(x=>x.includes('h')),d=flags.some(x=>x.includes('d')),a=flags.some(x=>x.includes('a')),out=[];
       for(let x of paths){let isdir=norm(x)===dir, names=selected(x);if(!names.length)return err(verb,x);if(isdir&&d){out.push(long?'drwxr-xr-x 2 root root 4096 Dec 11 09:00 '+x:x);continue;}
         if(isdir&&long)out.push('total '+(h?'2.5G':String(Math.ceil(files[cuda].size/1024)+4)));if(isdir&&a){out.push(...['.','..'].map(n=>long?'drwxr-xr-x 2 root root 4096 Dec 11 09:00 '+n:n));}
         out.push(...names.map(n=>{let name=isdir?n.split('/').at(-1):n;return long?'-rw-r--r-- 1 root root '+String(h?human(files[n].size):files[n].size).padStart(10)+' Dec 11 09:00 '+name:name;}));}
       return result(out.join(long?'\n':'  '));
     }
     if(verb==='find'){let root=norm(args[0]||'');if(root!==dir)return err(verb,root);let name=null;for(let i=1;i<args.length;i++){if(args[i]==='-name'&&args[i+1])name=args[++i];else if(args[i]==='-type'&&args[i+1]==='f')i++;else if(args[i]==='-maxdepth'&&args[i+1]==='1')i++;else return result('find: option not modeled',true);}return result((name?selected(dir+'/'+name):Object.keys(files)).join('\n'));}
     if(verb==='file'){
       let flags=args.filter(x=>x.startsWith('-'));if(flags.some(x=>!['-b','--brief'].includes(x)))return result('file: option not modeled',true);let out=[];for(let x of paths){if(norm(x)===dir){out.push((flags.length?'':x+': ')+'directory');continue;}let names=selected(x);if(!names.length)return err(verb,x);for(let n of names){if(n===broken)update('seen',true);out.push((flags.length?'':n+': ')+files[n].type);}}return result(out.join('\n'));
     }
     let x=norm(args.at(-1)||'');if(!(x in files))return err(verb,x);let f=files[x];
     if(verb==='stat'){let fmt=args[0]==='-c'||args[0]==='--format'?args[1]:args[0]?.startsWith('--format=')?args[0].slice(9):null;if(fmt!==null){let map={s:f.size,a:'644',A:'-rw-r--r--',U:'root',G:'root',n:x,F:'regular file','%':'%'};if(/%(?![saAUGnF%])/.test(fmt))return result('stat: format not modeled',true);return result(fmt.replace(/%([saAUGnF%])/g,(_,v)=>map[v]));}if(args.length!==1)return result('stat: option not modeled',true);return result('  File: '+x+'\n  Size: '+f.size+'\n  File type: regular file\nAccess: (0644/-rw-r--r--)  Uid: (0/root)  Gid: (0/root)');}
     if(verb==='unsquashfs'){if(args.length!==2||!['-s','-stat'].includes(args[0]))return result('unsquashfs: only read-only metadata inspection (-s) is modeled',true);if(x===broken){update('seen',true);return result("FATAL ERROR: Can't find a valid SQUASHFS superblock on "+x,true);}return result('Found a valid SQUASHFS 4:0 superblock on '+x+'.\nFilesystem size '+(f.size/1024/1024).toFixed(2)+' Mbytes\nCompression zstd\nBlock size 131072');}
     if(['cat','head','tail'].includes(verb)){if(x===cuda)return result('Binary image contents are not modeled; use file or unsquashfs -s.',true);if(args.length!==1)return result(verb+': option not modeled',true);update('seen',true);return result(f.data.trimEnd());}
   }
   if(verb==='srun'&&line.includes('--container-image')){
     let opts={},work=[],aliases={'-p':'partition','-w':'nodelist','-G':'gpus'};for(let i=1;i<tokens.length;i++){let t=tokens[i];if(t==='--'){work=tokens.slice(i+1);break;}if(t.startsWith('--')){let [k,...v]=t.slice(2).split('=');if(!['partition','nodelist','gres','gpus','container-image'].includes(k)||k in opts)return result('srun: unsupported or duplicate option '+t,true);opts[k]=v.length?v.join('='):tokens[++i];}else if(aliases[t.slice(0,2)]){let k=aliases[t.slice(0,2)];if(k in opts)return result('srun: duplicate option '+t,true);opts[k]=t.length>2?t.slice(2).replace(/^=/,''):tokens[++i];}else{work=tokens.slice(i);break;}}
     let img=opts['container-image'],gpu=opts.gres==='gpu:1'||opts.gres==='gpu:a100:1'||opts.gpus==='1';if(!gpu||('gres' in opts&&'gpus' in opts)||opts.nodelist!=='node01'||(opts.partition||'gpu')!=='gpu'||work.join(' ')!=='nvidia-smi -L')return result('srun: requested resources or workload do not match this modeled test',true);
     if(img===broken){containerJobs.push({id:String(41+containerJobs.length),state:'FAILED',exit:'1:0',image:img});update('seen',true);return result('slurmstepd: error: pyxis: container start failed: invalid squashfs\nslurmstepd: error: pyxis: enroot: '+img+': invalid SquashFS image\nsrun: error: node01: task 0: Exited with exit code 1',true);}
     if(img!==cuda)return result('slurmstepd: error: pyxis: cannot open container image '+img,true);containerJobs.push({id:String(41+containerJobs.length),state:'COMPLETED',exit:'0:0',image:img});update('verified',true);return result('GPU 0: NVIDIA A100-SXM4-80GB (UUID: GPU-00000000-0000-0000-0000-000000000001)');
   }
 }
 // A03: local MUNGE round-trip, tied to the simulated daemon state.
 if(q.id==='A03'){
   const a=(line.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g)||[]).map(x=>x.replace(/^(['"])([\s\S]*)\1$/,'$2'));
   if(host==='headnode'||host==='node01'||host==='node02'){
     let mode=host==='headnode'?(state.keyMode||'644'):'400',owner=host==='headnode'?(state.keyOwner||'munge:munge'):'munge:munge';
     const uid=u=>({root:0,munge:991})[u], m=parseInt(mode,8), prefix='Keyfile is insecure: "'+mungePath+'" ', issues=[];
     if(owner.split(':')[0]!=='munge')issues.push(prefix+'should be owned by UID 991 instead of UID '+uid(owner.split(':')[0]));if(m&0o060)issues.push(prefix+'should not be readable or writable by group (perms=0'+mode+')');if(m&0o006)issues.push(prefix+'should not be readable or writable by other (perms=0'+mode+')');if(!(m&0o400))issues.push('Failed to open keyfile "'+mungePath+'": Permission denied');const issue=issues.join('\n'), failureText=(failure,first,additional)=>failure.split('\n').map((v,i)=>(i?additional:first)+v).join('\n');
     if(a[0]==='getent'&&a[1]==='passwd'){let r=['root:x:0:0:root:/root:/bin/bash','munge:x:991:991:MUNGE:/var/lib/munge:/usr/sbin/nologin'].find(x=>[x.split(':')[0],x.split(':')[2]].includes(a[2]));return r?result(r):result('',true);}
     if(a[0]==='find'&&a.includes('-name')&&a[a.indexOf('-name')+1]==='munge.key')return result(mungePath);
     if(/^systemctl cat munge(?:\.service)?$/.test(line))return result('# /usr/lib/systemd/system/munge.service\n[Service]\nUser=munge\nGroup=munge\nExecStart=/usr/sbin/munged --key-file='+mungePath);
     if(/^journalctl\b.*(?:-u|-xeu|--unit[= ]+)\s*munge(?:\.service)?(?:\s|$)/.test(line)){let failure=host==='headnode'&&!state.munge?(state.mungeFailure??issue):'';return result('Dec 11 09:00:00 '+host+' munged[3001]: '+(failure?failureText(failure,'Error: ','Dec 11 09:00:00 '+host+' [Lab key check] '):host==='headnode'&&!state.munge?'Service inactive':'Started MUNGE authentication service'));}
     if(/^systemctl (?:status|is-active) munge(?:\.service)?$/.test(line)){let running=host!=='headnode'||state.munge,failure=running?'':state.mungeFailure??issue;return result(line.includes('is-active')?(running?'active':failure?'failed':'inactive'):(running?'●':'×')+' munge.service - MUNGE authentication service\n     Active: '+(running?'active (running)':failure?'failed (Result: exit-code)':'inactive (dead)')+'\n     ExecStart=/usr/sbin/munged --key-file='+mungePath+(failure?'\n'+failureText(failure,'     munged: Error: ','     [Lab key check] '):''));}
     if(host==='headnode'&&/^(?:systemctl (?:start|restart) munge(?:\.service)?|service munge restart)$/.test(line)){update('mungeFailure',issue);if(issue){update('munge',false);update('ctl',false);update('pinged',false);update('verified',false);return result('Job for munge.service failed. See journalctl -xeu munge.service for details.',true);}update('munge',true);return result();}
     if(/^systemctl (?:status|is-active) slurmctld(?:\.service)?$/.test(line)){if(host!=='headnode')return result('Unit slurmctld.service could not be found.',true);return result(line.includes('is-active')?(state.ctl?'active':'inactive'):'slurmctld.service - Slurm controller daemon\n     Active: '+(state.ctl?'active (running)':'inactive (dead)'));}
     if(host==='headnode'&&/^journalctl\b.*(?:-u|-xeu|--unit[= ]+)\s*slurmctld(?:\.service)?(?:\s|$)/.test(line))return result('slurmctld: '+(state.ctl?'started':!state.munge?'authentication service unavailable':'controller service inactive'));
     if(host==='headnode'&&/^(?:systemctl (?:start|restart) slurmctld(?:\.service)?|service slurmctld restart)$/.test(line)){update('pinged',false);update('verified',false);if(!state.munge){update('ctl',false);return result('Job for slurmctld.service failed. See journalctl -u slurmctld.',true);}update('ctl',true);return result();}
     if(/^(?:sinfo(?:\s|$)|squeue(?:\s|$)|srun(?:\s|$)|scontrol\s+ping$)/.test(line)&&(!state.ctl||(host==='headnode'&&!state.munge)))return result(a[0]+': error: Unable to contact slurm controller (connect/authentication failure)',true);
     if(line==='scontrol ping'){update('pinged',true);return result('Slurmctld(primary) at headnode is UP');}
 
     let r=mungeRead(a,{mode,owner,key:'cluster'});if(r)return r;
     if(host==='headnode'&&a.at(-1)===mungePath&&['chmod','chown'].includes(a[0])){
       if(a.length!==3)return result('Unsupported key metadata command options',true);
       if(a[0]==='chmod'){if(!/^0?[0-7]{3}$/.test(a[1]))return result('Invalid or unsupported mode',true);mode=a[1].slice(-3);update('keyMode',mode);}
       else{let [u,g]=a[1].replace('.',':').split(':'),[ou,og]=owner.split(':');u=u||ou;g=g||(a[1].endsWith(':')?u:og);if(!['root','munge'].includes(u)||!['root','munge'].includes(g))return result('chown: invalid user or group',true);owner=u+':'+g;update('keyOwner',owner);}
       update('secure',owner==='munge:munge'&&['400','600'].includes(mode));if(!state.secure)update('verified',false);
       update('perm','-'+mode.split('').map(d=>((+d&4)?'r':'-')+((+d&2)?'w':'-')+((+d&1)?'x':'-')).join(''));
       return result();
     }
   }
   if(/^(?:sudo\s+)?munge\s+(?:-n|--null)\s*\|\s*(?:sudo\s+)?unmunge$/.test(line)){
     if(host!=='headnode'&&host!=='node01'&&host!=='node02')return result('munge: host not modeled: '+host,true);
     if(host==='headnode'&&!state.munge)return result('munge: Error: Failed to access "/run/munge/munge.socket.2": No such file or directory\nunmunge: Error: No credential specified',true);
     return result('STATUS:          Success (0)\nENCODE_HOST:     '+host+'\nUID:             root (0)\nGID:             root (0)\nLENGTH:          0');
   }
   if(/^(?:man (?:munge|unmunge)|(?:munge|unmunge) (?:--help|-h))$/.test(line))return result('MUNGE local authentication test: munge -n | unmunge\nmunge -n, --null: encode an empty payload\nunmunge: decode and validate a credential from standard input');
 }
 // R14.36: scheduler inventory is a view of committed configuration, not BCM device inventory.
 // These are scenario fixtures; unknown CPU/GPU counts are intentionally omitted.
 const schedulerView=q.section===0||c08||['C01','C09','C10','BC-42','BC-32','BC-40'].includes(q.id);
 if(schedulerView){
   const nodeQuery=labSlurmNodeQuery(line);
   const infoQuery=/^sinfo(?:\s|$)/.test(line);
   if(nodeQuery||infoQuery){
     if(q.id==='A03'&&(!state.ctl||!state.munge))return result('scontrol: error: Unable to contact slurm controller (connect/authentication failure)',true);
     const records=new Map();
     const put=(name,partitions=['gpu'],extra={})=>records.set(name,{name,partitions,status:'IDLE',...(c08?{cpu:8,mem:32768,gpu:1,freeMem:31024,load:'0.00'}:{}),...extra});
     if(c08){
       put('node01');put('node02');
       if(state.assigned&&state.cluster==='slurm'&&Number(state.slots)>0)put('node003',['gpu'],{cpu:state.slots,gpu:1,status:state.slots==='8'?'IDLE':'DOWN',reason:state.slots==='8'?'':'CPU slot configuration mismatch'});
     }else if(['C01','BC-42'].includes(q.id)){
       put('node001');put('node002');
       if(state.registered&&state.category==='gpu'&&state.powered)put('node003',['gpu'],{gpu:1});
     }else if(['C09','BC-32'].includes(q.id)){
       for(const n of String(state.setting).split(',').filter(Boolean))put(n);
     }else if(['C10','BC-40'].includes(q.id)){
       const members=String(state.setting).split(',').filter(Boolean);
       for(const n of new Set(['node01','node02','node003',...members]))put(n,members.includes(n)?['gpu']:[],n==='node003'?{gpu:1}:{});
     }else if(q.id==='A19'){
       put('node01',['gpu'],{cpu:8,gpu:2,status:state.resumed?'IDLE':'IDLE+DRAIN',reason:state.resumed?'':'gres/gpu count reported lower than configured (0 < 2)'});
     }else{
       put('node01');put('node02');
       let queues=Object.values(committed).filter(e=>e.path.includes('/jobqueue/use ')&&'computenodes' in e.fields&&exists(e));
       if(queues.length){records.clear();for(const e of queues){let name=e.fields.name||e.path.split('/').at(-1).slice(4);for(const n of String(e.fields.computenodes||'').split(',').filter(Boolean)){if(!records.has(n))put(n,[]);records.get(n).partitions.push(name)}}}
       const n=records.get('node01');if(n){
         if(state.isolated||('resumed' in state&&!state.resumed)){n.status='IDLE+DRAIN';n.reason=state.isolated?(spec.rules.find(r=>/State=DRAIN/.test(r.cmd))?.cmd.match(/Reason=([^ ]+)/)?.[1]||'Administrative drain'):q.id==='A07'?'GPU driver or slurmd registration unavailable':q.id==='A13'||a13?'Shared filesystem unavailable or node not resumed':'Invalid or inconsistent registration';}
         if(['A07','A06','SL-32','A12','SL-42'].includes(q.id))n.gpu=1;
         if(['A08','SL-52','A10','SL-51','A11','SL-49'].includes(q.id))n.gpu=2;
         if(q.id==='A14'||q.id==='SL-40'||q.id==='FR-10'){n.gpu=2;if(Number(state.limit)>=2){n.status='ALLOCATED';n.gpuAlloc=2;}}
       }
     }
     if(nodeQuery){const rows=nodeQuery.name?[records.get(nodeQuery.name)].filter(Boolean):[...records.values()];if(!rows.length)return result('slurm_load_node error: Invalid node name specified',true);
       if(spec.rules.some(r=>r.cmd==='scontrol show node node01')&&rows.some(n=>n.name==='node01'))update('seen',true);
       if(q.section===0&&state.isolated&&rows.some(n=>n.name==='node01'))update('verified',true);
       return result(rows.map(n=>labSlurmNodeRecord({...n,...(nodeQuery.details&&n.gpu!==undefined?{gresUsed:'gpu:'+(n.gpuAlloc??(n.status==='IDLE'||n.status.includes('DRAIN')?0:'N/A'))}:{})},nodeQuery.oneline)).join('\n\n'));
     }
     let a=line.split(/\s+/).slice(1),nv=false,rv=false,long=false,nh=false,part=null,name=null,valid=true;
     for(let i=0;i<a.length;i++){let t=a[i],m=t.match(/^--(partition|nodes)=(.+)$/);if(m){if(m[1]==='partition')part=m[2];else name=m[2];}else if(['-p','--partition','-n','--nodes'].includes(t)){if(!a[i+1]||a[i+1].startsWith('-')){valid=false;break;}if(t==='-p'||t==='--partition')part=a[++i];else name=a[++i];}else if(/^-[pn].+/.test(t)){if(t[1]==='p')part=t.slice(2);else name=t.slice(2);}else if(t==='--Node')nv=true;else if(t==='--list-reasons')rv=true;else if(t==='--long')long=true;else if(t==='--noheader')nh=true;else if(/^-[NRelh]+$/.test(t)){nv||=t.includes('N');rv||=t.includes('R');long||=t.includes('l');nh||=t.includes('h');}else{valid=false;break;}}
     if(valid){let nodes=[...records.values()].filter(n=>(!name||name.split(',').includes(n.name))&&(!part||n.partitions.some(p=>part.split(',').includes(p))));
       if(q.section===0&&rv&&state.isolated)update('verified',true);
       if(Object.values(committed).some(e=>e.path.includes('/jobqueue/use ')&&'computenodes' in e.fields))update('seen',true);
       const st=n=>n.status.includes('DRAIN')?'drain':n.status==='ALLOCATED'?'alloc':n.status.toLowerCase();
       let cols,rows;if(rv){cols=['REASON','USER','NODELIST'];rows=nodes.filter(n=>n.reason).map(n=>[n.reason,'root',n.name]);}
       else if(nv){cols=['NODELIST','NODES','PARTITION','STATE'];rows=nodes.flatMap(n=>n.partitions.map(p=>[n.name,'1',p==='gpu'?'gpu*':p,st(n)]));if(long){cols.push('CPUS','GRES','REASON');rows=rows.map(r=>{let n=records.get(r[0]);return [...r,n.cpu??'N/A',n.gpu===undefined?'N/A':'gpu:'+n.gpu,n.reason||'none']});}}
       else{cols=['PARTITION','AVAIL','TIMELIMIT','NODES','STATE','NODELIST'];rows=nodes.flatMap(n=>n.partitions.map(p=>[p==='gpu'?'gpu*':p,'up','infinite','1',st(n),n.name]));}
       let out=table(cols,rows);return result(nh?out.split('\n').slice(1).join('\n'):out);
     }
   }
 }
 // Partition diagnostics use committed BCM queues, never the generic node list.
 let queues=Object.values(committed).filter(e=>e.path.includes('/jobqueue/use ')&&'computenodes' in e.fields);
 if(queues.length){let parts=line.split(/\s+/), show=line.match(/^scontrol show partition(?:\s+(\S+))?$/);
 let active=queues.filter(exists);for(let e of active)if(!e.fields.name)e.fields.name=e.path.split('/').at(-1).slice(4);let members=e=>String(e.fields.computenodes||'').split(',').filter(Boolean);
 if(show){let selected=active.filter(e=>!show[1]||e.fields.name===show[1]);if(!selected.length)return result('Partition '+(show[1]||'')+' not found',true);update('seen',true);return result(selected.map(e=>'PartitionName='+e.fields.name+' Nodes='+(members(e).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})).join(',')||'(null)')+' State=UP').join('\n'));}
 if(parts[0]==='sinfo'&&!parts.includes('-R')){let pi=parts.findIndex(x=>x==='-p'||x==='--partition'), filter=pi>=0?parts[pi+1]:parts.find(x=>x.startsWith('--partition='))?.split('=')[1], nv=parts.includes('-N')||parts.includes('--Node');let selected=active.filter(e=>!filter||filter.split(',').includes(e.fields.name));update('seen',true);let rows=selected.flatMap(e=>members(e).map(n=>nv?[n,'1',e.fields.name,(n==='node01'&&('resumed' in state&&!state.resumed||state.isolated))?'drain':'idle']:[e.fields.name,'up','infinite','1',(n==='node01'&&('resumed' in state&&!state.resumed||state.isolated))?'drain':'idle',n]));return result(table(nv?['NODELIST','NODES','PARTITION','STATE']:['PARTITION','AVAIL','TIMELIMIT','NODES','STATE','NODELIST'],rows));}
 }
 // Distinguish diagnostics that formerly shared a canned output.
 let nodeRule=spec.rules.find(r=>r.cmd==='scontrol show node node01');
 let drainRule=spec.rules.find(r=>/State=DRAIN/.test(r.cmd));
 let drained=!!state.isolated||('resumed' in state&&!state.resumed&&!!nodeRule);
 let reason=state.isolated?(drainRule?.cmd.match(/Reason=([^ ]+)/)?.[1]||'Administrative drain'):'Invalid or inconsistent registration';
 if(q.section===0&&nodeRule&&/^scontrol show node(?: node01)?$/.test(line)){
   update('seen',true);return result(labSlurmNodeRecord({name:'node01',status:drained?'IDLE+DRAIN':'IDLE',reason:drained?reason:null,partitions:'gpu',gpu:Object.values(committed).some(e=>e.path.endsWith('/roles/use slurmclient')&&'gpuautodetect' in e.fields)?4:undefined}));
 }
 if(q.section===0&&line==='sinfo -R'&&(nodeRule||drainRule)){
   if(state.isolated)update('verified',true);if(nodeRule)update('seen',true);
   return result(table(['REASON','USER','TIMESTAMP','NODELIST'],drained?[[reason,'root','2026-12-11T09:00:00','node01']]:[]));
 }
 if(q.section===0&&state.isolated&&line==='scontrol show node node01'){
   update('verified',true);return result(labSlurmNodeRecord({name:'node01',status:'IDLE+DRAIN',reason,partitions:'gpu'}));
 }
 if(q.section===0&&host==='node01'&&nodeRule&&/^slurmd -[GC]$/.test(line)){
   update('seen',true);let role=Object.values(committed).find(e=>e.path.endsWith('/roles/use slurmclient'));
   if(line.endsWith('-C'))return result('Hardware topology is not modeled for this scenario. Use nvidia-smi for GPU inventory where available.');
   let resources=Object.values(committed).filter(e=>e.path.includes('/genericresources/use ')&&exists(e));
   let auto=role?.fields.gpuautodetect;return result([...(auto!==undefined?['AutoDetect='+auto]:[]),...resources.map(e=>'Name='+e.fields.name+' Count='+e.fields.count+(e.fields.type?' Type='+e.fields.type:'')+(e.fields.file?' File='+e.fields.file:'')),...(auto==='nvml'?['GPU device discovery: simulated NVML detection enabled']:[])].join('\n')||'GRES device details are not modeled for this scenario.');
 }
 // QoS command parsing: case-insensitive keywords and selectable output fields.
 if(['SL-40','FR-10'].includes(q.id) && /^sacctmgr\b/i.test(line)){
   let m=line.match(/^sacctmgr\s+(?:(?:-i|--immediate)\s+)?(?:show|list)\s+qos(?:\s+(?:where\s+)?name=training)?(?:\s+(?:--)?format=([\w,]+))?$/i);
   if(m){let cols=(m[1]||'Name,MaxTRESPerJob').split(',').map(x=>x.toLowerCase());let fields={name:['Name','training'],maxtresperjob:['MaxTRESPJ','gres/gpu='+state.limit],maxtrespj:['MaxTRESPJ','gres/gpu='+state.limit]};if(cols.some(x=>!fields[x]))return result('Unknown or unmodeled format field',true);update('seen',true);return result(table(cols.map(x=>fields[x][0]),[cols.map(x=>fields[x][1])]));}
   m=line.match(/^sacctmgr\s+(?:(?:-i|--immediate)\s+)?modify\s+qos\s+(?:where\s+)?(?:name=)?(\S+)\s+set\s+(?:maxtresperjob|maxtrespj)=gres\/gpu=(\d+)$/i);
   if(m){if(m[1]!=='training')return result('No matching QoS',true);update('limit',m[2]);update('verified',false);return result(' Modified qos\n  training');}
 }
 // R14.59: query the same retained job records as sacct; inspection does not grant a repair checkpoint.
 if(a12 && /^scontrol\s+(?:(?:-o|--oneliner)\s+)?show\s+(?:job|jobs|jobid)(?:\s+\d+)?(?:\s+(?:-o|--oneliner))?$/i.test(line)){
   const m=line.match(/\b(?:job|jobs|jobid)(?:\s+(\d+))?/i), id=m[1], oneLine=/(?:^|\s)(?:-o|--oneliner)(?:\s|$)/.test(line);
   const selected=id?containerJobs.filter(j=>j.id===id):containerJobs;
   if(!selected.length)return result('slurm_load_jobs error: Invalid job id specified',true);
   return result(selected.map(j=>[
     'JobId='+j.id+' JobName=nvidia-smi',
     '   JobState='+j.state+' Reason='+(j.state==='FAILED'?'NonZeroExitCode':'None')+' Dependency=(null)',
     '   ExitCode='+j.exit,
     '   Partition=gpu NodeList=node01',
     '   NumNodes=1 NumCPUs=1 NumTasks=1',
     '   ReqTRES=cpu=1,gres/gpu=1 AllocTRES=cpu=1,gres/gpu=1',
     '   TresPerNode=gres/gpu:1'
   ].map(s=>oneLine?s.trim():s).join(oneLine?' ':'\n')).join(oneLine?'\n':'\n\n'));
 }
 // Shared accounting query parser for advanced scenarios with modeled job records.
 if(q.section===0 && /^sacct(?:\s|$)/.test(line)){
   let args=line.split(/\s+/).slice(1), ids=null, cols='JobID,JobName,Partition,AllocCPUS,State,ExitCode', nohead=false, pars=0;
   for(let i=0;i<args.length;i++){let t=args[i], m=t.match(/^(--jobs|--format|-j|-o)=(.*)$/);if(m){if(/jobs|-j/.test(m[1]))ids=m[2];else cols=m[2];}else if(['-j','--jobs','-o','--format'].includes(t)){if(!args[i+1])return result('sacct: missing option argument',true);if(t==='-j'||t==='--jobs')ids=args[++i];else cols=args[++i];}else if(/^-[jo].+/.test(t)){if(t[1]==='j')ids=t.slice(2);else cols=t.slice(2);}else if(['-n','--noheader'].includes(t))nohead=true;else if(['-P','--parsable2'].includes(t))pars=2;else if(['-p','--parsable'].includes(t))pars=1;else if(['-X','--allocations'].includes(t)){}else return result('sacct: unsupported option '+t,true);}
   if(ids!==null&&!/^\d+(,\d+)*$/.test(ids))return result('sacct: invalid or unmodeled job selector',true);
   let names={jobid:'JobID',jobidraw:'JobIDRaw',jobname:'JobName',partition:'Partition',state:'State',exitcode:'ExitCode',derivedexitcode:'DerivedExitCode',reqtres:'ReqTRES',alloctres:'AllocTRES',alloccpus:'AllocCPUS',qos:'QOS',nodelist:'NodeList'};
   let fields=cols.split(',').map(x=>x.replace(/%[-+]?\d+$/,'').toLowerCase());if(fields.some(x=>!names[x]))return result('sacct: unknown or unmodeled format field',true);
   let rows=[];if(['SL-40','FR-10'].includes(q.id)&&(!ids||ids.split(',').includes('42'))){let running=Number(state.limit)>=2;let z={jobid:'42',jobidraw:'42',jobname:'train',partition:'gpu',state:running?'RUNNING':'PENDING',exitcode:'0:0',derivedexitcode:'0:0',reqtres:'gres/gpu=2',alloctres:running?'gres/gpu=2':'',alloccpus:'',qos:'training',nodelist:running?'node01':'None assigned'};rows.push(fields.map(x=>z[x]));if(state.limit==='2'&&fields.includes('state'))update('verified',true);}
   if(a12){for(const j of containerJobs){if(ids&&!ids.split(',').includes(j.id))continue;let z={jobid:j.id,jobidraw:j.id,jobname:'nvidia-smi',partition:'gpu',state:j.state,exitcode:j.exit,derivedexitcode:j.state==='COMPLETED'?'0:0':'',reqtres:'gres/gpu=1',alloctres:'gres/gpu=1',alloccpus:'1',qos:'normal',nodelist:'node01'};rows.push(fields.map(x=>z[x]));}}
   let h=fields.map(x=>names[x]);if(pars)return result([...(nohead?[]:[h]),...rows].map(r=>r.join('|')+(pars===1?'|':'')).join('\n'));let out=table(h,rows);return result(nohead?out.split('\n').slice(1).join('\n'):out);
 }
 if(['SL-40','FR-10'].includes(q.id) && /^(?:scontrol show job(?:id)? 42|squeue(?: -j 42| --jobs=42)?)$/i.test(line)){
   let running=Number(state.limit)>=2;update('verified',state.limit==='2');return result(line.startsWith('scontrol')?'JobId=42 JobName=train\n   JobState='+(running?'RUNNING Reason=None':'PENDING Reason=QOSMaxGRESPerJob')+'\n   Partition=gpu QOS=training\n   ReqTRES=gres/gpu=2'+(running?' AllocTRES=gres/gpu=2\n   NodeList=node01':''):table(['JOBID','PARTITION','NAME','ST','NODELIST(REASON)'],[['42','gpu','train',running?'R':'PD',running?'node01':'(QOSMaxGRESPerJob)']]));
 }
 let r=matchRule(line);if(r)return r;
 if(/^(vi|vim|nano|sed\s+-i)\b.*(?:slurm\.conf|gres\.conf)/.test(line))return result('This configuration is generated by BCM. Modify the owning role/overlay and commit.',true);
 if(line==='sinfo'||line==='sinfo -N'||line==='sinfo -R'){let drained=state.isolated||('resumed'in state&&!state.resumed);let s=drained?'drain':'idle';return result(line==='sinfo -R'?table(['REASON','USER','NODELIST'],drained?[['See node diagnostics','root','node01']]:[]):line==='sinfo -N'?table(['NODELIST','NODES','PARTITION','STATE'],[['node01','1','gpu*',s],['node02','1','gpu*','idle']]):table(['PARTITION','AVAIL','TIMELIMIT','NODES','STATE','NODELIST'],[['gpu*','up','infinite','1',s,'node01'],['gpu*','up','infinite','1','idle','node02']]))}
 if(/^squeue (?:--start)(?: (?:-j|--jobs) ?=?42)?$/.test(line)&&q.section===0){let rows=[];if(['SL-40','FR-10'].includes(q.id)&&Number(state.limit)<2)rows.push(['42','gpu','train','PD','N/A','1','(QOSMaxGRESPerJob)']);return result(table(['JOBID','PARTITION','NAME','ST','START_TIME','NODES','NODELIST(REASON)'],rows));}
 if(line==='squeue')return result('JOBID PARTITION     NAME     USER ST       TIME  NODES NODELIST(REASON)');if(line==='scontrol ping')return result('Slurmctld(primary) at headnode is UP');if(line==='kubectl get pods'||line==='kubectl get nodes')return result('This scenario models specific resources; use the named resource in the task.');return result(line.split(/\s+/)[0]+': command or option not modeled in this scenario',true)
 }
 const migPolicy=['B07','K8-39'].includes(q.id)?createMigPolicyModel(state,update):null;
 return {migCommand:migPolicy?.run,migPolicyEdit:migPolicy?.edit,run(raw){let outputs=[],error=false;for(let line of split(raw)){let r=one(line);if(r.out)outputs.push(r.out);if(r.error){error=true;break}}return result(outputs.join('\n'),error)},checks,prompt(){return inCM?modePrompt():`root@${imageShell?"gpu-image":host}:~#`},state:()=>clone(state),completionInfo:()=>{let p=seg(ctx).at(-1)?.startsWith('use ')?parent(ctx):ctx;let names=[...new Set(paths().filter(x=>prefix(x,p)).map(x=>seg(x)[seg(p).length]).filter(x=>x?.startsWith('use ')).filter(x=>find(p+'/'+x)?.exists!==false).map(x=>x.slice(4)))];let submodes=[...new Set(paths().filter(x=>prefix(x,ctx)&&x!==ctx).map(x=>seg(x)[seg(ctx).length]).filter(x=>x&&!x.startsWith('use ')))];return {names,submodes,assignable:c08&&ctx.endsWith('/roles')&&!exists(find(ctx+'/use slurmclient'))?['slurmclient']:[],properties:find(ctx)?Object.keys(displayFields(ctx,find(ctx))):[]}},inventory:()=>{let inv={device:{},category:{},softwareimage:{}};for(let [p,e] of Object.entries(staged)){let parts=p.split('/');if(e.exists!==false&&parts.length===2&&parts[1].startsWith('use ')){let key=parts[0];if(!inv[key])inv[key]={};inv[key][parts[1].slice(4)]=e.fields}}return inv}};
}
/* Integrate without modifying existing models, mock sets, or real backend. */
(()=>{let prevLoad=load,prevExec=execute,prevPrompt=prompt,prevGrade=grade;const models=new Map(),active=()=>!!current()?.advanced, model=()=>{if(!models.has(index))models.set(index,createAdvancedLab(current()));return models.get(index)};function sync(){let c=model().checks();stage=c.every(Boolean)?current().steps.length:Math.floor(current().steps.length*c.filter(Boolean).length/c.length);}
 load=function(i){models.delete(i);let r=prevLoad(i);if(active()){$('term').replaceChildren();print('R12.14 · Additional scenario · Stateful offline model. Type help for available command guidance.','sys');setprompt();}return r};prompt=function(){return active()?model().prompt():prevPrompt()};execute=function(raw,echo=true){if(!active())return prevExec(raw,echo);if(!raw.trim())return;if(echo)print(prompt()+' '+raw,'cmdline');if(raw.trim()==='clear'){$('term').replaceChildren();return;}let r=model().run(raw);if(r.out)print(r.out,r.error?'error':'');sync();setprompt()};grade=function(){if(!active())return prevGrade();let c=model().checks(),pct=Math.round(100*c.filter(Boolean).length/c.length);sync();let out=$('gradeout');out.classList.remove('hidden');out.replaceChildren();let h=document.createElement('b');h.textContent=(pct===100?'PASS':'Not complete')+' · '+pct+'%';h.className=pct===100?'pass':'warn';out.append(h);Array.from($('tasks').children).forEach((li,i)=>{let ok=c[i];li.className=ok?'task-ok':'task-bad';li.querySelector('.taskmark').textContent=ok?'✓':'×';li.querySelector('.taskstatus').textContent=ok?'Correct':'Incomplete';let row=document.createElement('div');row.className=ok?'pass':'muted';row.textContent=(ok?'✓ ':'○ ')+current().tasks[i];out.append(row)});if(pct===100){progress[index]='done';save();nav()}else if(progress[index]==='done'){delete progress[index];save();nav()}};$('grade').onclick=grade;
})();
