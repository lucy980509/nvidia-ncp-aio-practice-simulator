/* Finite offline incident state models. No real commands run. */
function createBlindIncident(q){
 let host='headnode', observed=new Set(), isolated=false, tested=false, link=false, restored=false, verified=false;
 const ok=(out='')=>({out,error:false}),bad=out=>({out,error:true});
 function run(cmd){let c=cmd.trim().replace(/^sudo\s+/,'').replace(/\s+/g,' '), remote=c.match(/^ssh (node01|node02|headnode2|worker01)(?: (.+))?$/);if(remote){if(!remote[2]){host=remote[1];return ok('Connected to '+host)}let prev=host;host=remote[1];let r=run(remote[2]);host=prev;return r}if(c==='exit'){host='headnode';return ok('logout')}if(c==='hostname')return ok(host);if(c==='whoami')return ok('root');if(c==='pwd')return ok('/root');if(c==='help'||c==='?')return ok('Offline incident shell. Inspect inventory, services, logs and workload state. Use SSH to select the appropriate host. Unsupported commands return an error.');
 if(q.id==='BT-S10'){
  if(/^sinfo(?:\s.*)?$/.test(c)) {if(/(?:-R|--list-reasons)/.test(c)){if(isolated)observed.add('drain');return ok(isolated?'REASON NODELIST\ngpu-fault node01':'REASON NODELIST\n')}return ok('PARTITION AVAIL NODES STATE NODELIST\ngpu up 1 '+(isolated?'drain':'idle')+' node01\ngpu up 1 idle node02')}
  if(/^squeue(?:\s.*)?$/.test(c))return ok('JOBID PARTITION NAME ST NODELIST(REASON)');
  if(labSlurmNodeQuery(c)){let query=labSlurmNodeQuery(c),names=['node01','node02'];if(query.name&&!names.includes(query.name))return bad('slurm_load_node error: Invalid node name specified');return ok(names.filter(n=>!query.name||query.name===n).map(n=>labSlurmNodeRecord({name:n,gpu:2,status:n==='node01'&&isolated?'IDLE+DRAIN':'IDLE',partitions:'gpu',reason:n==='node01'&&isolated?'gpu-fault':null,...(query.details?{gresUsed:'gpu:0'}:{})},query.oneline)).join('\n\n'));}
  if(host==='node01'&&(/^(journalctl\s+(?:-k|--dmesg)(?:\s.*)?|dmesg(?:\s.*)?)$/.test(c))){observed.add('log');return ok('kernel: NVRM: Xid (PCI:0000:65:00): 79, GPU has fallen off the bus.')}
  if(/^nvidia-smi(?: -L)?$/.test(c)&&['node01','node02'].includes(host)){if(host==='node01'){observed.add('gpu');return ok('GPU 0: NVIDIA A100 (UUID: GPU-0001)\nUnable to determine the device handle for GPU 1: GPU is lost')}return ok('GPU 0: NVIDIA A100 (UUID: GPU-0003)\nGPU 1: NVIDIA A100 (UUID: GPU-0004)')}
  if(/^scontrol update\b/i.test(c)&&host==='headnode'&&/\b(?:NodeName|node)=node01\b/i.test(c)&&/\bstate=drain\b/i.test(c)&&/\breason=['"]?gpu-fault['"]?(?: |$)/i.test(c)){isolated=true;tested=false;observed.delete('drain');return ok()}
  if(/^scontrol update\b/i.test(c)&&/state=resume/i.test(c))return bad('Unsafe: GPU remains inaccessible. Keep the affected node out of scheduling.');
  if(/^srun\b/.test(c)&&/(?:-w\s+|--nodelist=)node02\b/.test(c)&&/--gres=gpu:1\b/.test(c)&&/nvidia-smi -L$/.test(c)){if(isolated)tested=true;return ok('GPU 0: NVIDIA A100 (UUID: GPU-0003)')}
 }
 if(q.id==='BT-C04'){
  if(c==='cmha status'||c==='cmsh status'){if(!link){observed.add(host==='headnode2'?'secondary':'primary');return ok(host==='headnode2'?'Local state: FENCING\nPeer: headnode unreachable on failover network\nTakeover: not confirmed':'Local state: ACTIVE\nPeer: headnode2 unreachable on failover network')}if(host==='headnode2')observed.add('secondary-ok');else observed.add('primary-ok');return ok('headnode: ACTIVE\nheadnode2: PASSIVE\nFailover network: OK\nSynchronization: OK')}
  if(host==='headnode2'&&/^ip (?:link (?:show|list)(?: dev)? eth1|addr show eth1)$/.test(c)){if(!link)observed.add('link');return ok('3: eth1: <BROADCAST,MULTICAST'+(link?',UP,LOWER_UP':'')+'> mtu 1500 state '+(link?'UP':'DOWN'))}
  if(host==='headnode2'&&/^ip link set(?: dev)? eth1 up$/.test(c)){link=true;restored=true;return ok()}
  if(/makeactive|power off|shutdown|reboot/.test(c))return bad('Not authorized: active peer ownership is preserved; restore failover connectivity first.');
 }
 if(q.id==='BT-K01'){
  const k=c.replace(/(?:^|\s)(?:-n|--namespace)(?:=|\s+)\S+/g,'').trim();
  if(/^kubectl get nodes?(?:\s.*)?$/.test(k))return ok('NAME STATUS ROLES AGE VERSION\nworker01 Ready <none> 7d v1.30.0');
  if(/^kubectl describe node worker01$/.test(k))return ok('Name: worker01\nConditions: Ready=True\nCapacity:\n  cpu: 8\n  nvidia.com/gpu: '+(restored?2:0)+'\nAllocatable:\n  nvidia.com/gpu: '+(restored?2:0));
  if(/^kubectl (?:get|describe) (?:ds|daemonsets?)(?:\s.*)?$/.test(k)){if(!restored)observed.add('ds');const all=/(?:^|\s)(?:-A|--all-namespaces(?:=true)?)(?=\s|$)/.test(c),rows=['nvidia-driver-daemonset',...(restored?['nvidia-device-plugin-daemonset']:[])].map(name=>[...(all?['gpu-operator']:[]),name,'1','1','1']);return ok(labReal.listTable([...(all?['NAMESPACE']:[]),'NAME','DESIRED','CURRENT','READY'],rows))}
  if(/^kubectl (?:get|describe) (?:clusterpolic(?:y|ies)(?:\.nvidia\.com)?)(?:[ /]cluster-policy)?(?:\s.*)?$/.test(k)){if(!restored)observed.add('policy');return ok('apiVersion: nvidia.com/v1\nkind: ClusterPolicy\nmetadata:\n  name: cluster-policy\nspec:\n  driver:\n    enabled: true\n  devicePlugin:\n    enabled: '+restored)}
  if(/^kubectl patch clusterpolic(?:y|ies)(?:\.nvidia\.com)?(?:[ /]cluster-policy)\b/.test(k)){let m=k.match(/(?:-p|--patch)(?:=|\s+)['"](.*)['"]$/);if(!m)return bad('error: patch payload required');try{let x=JSON.parse(m[1]);if(x.spec?.devicePlugin?.enabled===true&&Object.keys(x).length===1&&Object.keys(x.spec).length===1&&Object.keys(x.spec.devicePlugin).length===1){restored=true;return ok('clusterpolicy.nvidia.com/cluster-policy patched')}}catch(e){}return bad('error: only the approved component policy change is modeled')}
  if(/^kubectl rollout status (?:daemonset|ds)\/nvidia-device-plugin-daemonset(?:\s.*)?$/.test(k)){if(!restored)return bad('Error from server (NotFound): daemonsets.apps "nvidia-device-plugin-daemonset" not found');observed.add('rollout');return ok('daemon set "nvidia-device-plugin-daemonset" successfully rolled out')}
  if(/^kubectl (?:get|describe) pods?(?:[ /]gpu-test)?(?:\s.*)?$/.test(k)){if(restored&&observed.has('rollout'))verified=true;return ok(k.includes('describe')?'Name: gpu-test\nStatus: '+(restored?'Running':'Pending\nEvents: FailedScheduling: Insufficient nvidia.com/gpu'):'NAME READY STATUS RESTARTS AGE\ngpu-test '+(restored?'1/1 Running':'0/1 Pending')+' 0 5m')}
  if(host==='worker01'&&c==='nvidia-smi -L')return ok('GPU 0: NVIDIA A100\nGPU 1: NVIDIA A100');
 }
 return bad('Command not modeled in this incident: '+cmd);
 }
 return {run,prompt:()=>`root@${host}:~#`,checks:()=>q.id==='BT-S10'?[observed.has('log')&&observed.has('gpu'),isolated,isolated&&tested&&observed.has('drain')]:q.id==='BT-C04'?[['primary','secondary','link'].every(x=>observed.has(x)),restored,restored&&observed.has('secondary-ok')&&observed.has('primary-ok')]:[observed.has('ds')&&observed.has('policy'),restored,restored&&verified],completionInfo:()=>({names:[],properties:[],submodes:[]})};
}
