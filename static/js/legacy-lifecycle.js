
const v411OldExecute=execute, v411OldLoad=load;
const v411IDs=new Set(['BC-13','BC-14','BC-15','BC-18','M06-BC','BC-23','BC-24','BC-26','BC-28','BC-29','BC-30']);
let v411ExclusionSaved=false;
load=function(i){v411ExclusionSaved=false;return v411OldLoad(i)};
const v411Dialog=document.createElement('dialog');v411Dialog.style.cssText='width:min(650px,90vw);background:#181d22;color:#e8edf2;border:1px solid #526145;border-radius:10px;padding:20px';v411Dialog.innerHTML='<h3>Edit excludelistupdate</h3><p>Simulated BCM property editor. Save the edited list, then commit.</p><textarea spellcheck="false" style="width:100%;height:180px;background:#101418;color:white;font-family:monospace"></textarea><p><button>Save</button> <button>Cancel</button></p>';document.body.append(v411Dialog);
let v411Edit=null;const v411Text=v411Dialog.querySelector('textarea');const v411Buttons=v411Dialog.querySelectorAll('button');
function v411Advance(step){stage++;print(step.out||'');if(stage===current().steps.length&&!exam)print('All scenario checkpoints satisfied. Click Check answer.','sys')}
v411Buttons[0].onclick=()=>{if(!v411Edit||v411Edit.index!==index||v411Edit.stage!==stage){v411Dialog.close();return}let lines=v411Text.value.split('\n').map(x=>x.trim()).filter(Boolean);if(lines.length!==1||lines[0]!=='/var/log/**'){print('Edit must remove only /etc/app.conf and preserve unrelated exclusions.','error');return}v411ExclusionSaved=true;v411Dialog.close();if(v411Edit.batch){v411Advance(current().steps[stage]);v411ExclusionSaved=false}else print('Changes staged. Use commit to apply.','sys')};v411Buttons[1].onclick=()=>v411Dialog.close();
function v411Open(batch){v411Edit={index,stage,batch};v411Text.value='/etc/app.conf\n/var/log/**';v411Dialog.showModal()}
execute=function(raw,echo=true){let q=current(),c=norm(raw),st=q.steps[stage];let say=(o,cls='')=>{if(echo)print(prompt()+' '+raw,'cmdline');if(o!==null)print(o,cls)};
if(q.section===2&&cmMode&&/^set \S+/.test(c)&&!cmParts.some(x=>/^use |^add |^clone /.test(x))){let direct=c.match(/^set (\S+) (\S+) (.+)$/);if(direct&&['category','device'].includes(cmParts[0])&&['softwareimage','category','ip','mac','disksetup'].includes(direct[2])){say('Staged (simulated). Use commit to apply.');cmParts=[cmParts[0],'use '+direct[1],'set '+direct[2]+' '+direct[3]];setprompt();return}say('No object selected. Use the appropriate object name first.','error');return}
if(q.section===2&&cmMode&&/^(device|category|softwareimage) use \S+$/.test(c)){let a=c.split(' ');say(null);cmParts=[a[0],'use '+a[2]];setprompt();return}
if(!v411IDs.has(q.id))return v411OldExecute(raw,echo);
let parts=cmMode&&cmParts.length?cmParts.concat(c):null;let canonical=parts?'cmsh -c "'+parts.join('; ')+'"':c;
// Accept documented object-selection shorthand and explicit target options.
canonical=canonical.replace(/(cmsh -c ["'])(device|category|softwareimage) use (\S+);/,'$1$2; use $3;');
let power=canonical.match(/^cmsh -c ["']device; (?:use (\S+); )?power(?: -n (\S+))? (on|reset|status)(?: -n (\S+))?["']$/);if(power){let n=power[1]||power[2]||power[4],a=power[3];if(n&&a==='status'){let state=v42BCState(q).nodes[n]?.status;let on=q.steps.slice(0,stage).some(x=>x.cmd.includes('use '+n+'; power '));say(n+': '+(on||(q.sourceId||q.id)==='BC-14'||state==='UP'?'ON':'OFF')+' (simulated)');return}if(n)canonical='cmsh -c "device; use '+n+'; power '+a+'"'}
if(st&&st.cmd.includes('set excludelistupdate; commit')){let expected=st.cmd.replace('; commit','');if(cmMode&&c==='set excludelistupdate'&&equalCmd(canonical,expected)){say(null);v411Open(false);return}if(!cmMode&&equalCmd(canonical,st.cmd)){say(null);v411Open(true);return}if(cmMode&&c==='commit'&&v411ExclusionSaved){say(null);v411Advance(st);v411ExclusionSaved=false;return}}
if(st&&(!cmMode||!/^commit$/.test(c))&&[st.cmd,...st.aliases].some(x=>equalCmd(canonical,x))&&(/power (?:on|reset)|imageupdate|excludelistupdate|chroot|rpm --root|^ssh .*lsblk|^ssh .*rpm|^cm-(?:wlm|kubernetes)-setup|disksetup|softwareimage.*get|get softwareimage/.test(st.cmd)|| (cmMode&&/; (?:show|status)"$/.test(st.cmd)))){say(null);v411Advance(st);return}
if(/synclog/.test(c)&&['BC-24','BC-30'].includes(q.sourceId||q.id)){say('Dry-run sync log (simulated): /etc/app.conf'+(q.steps.slice(0,stage).some(x=>x.cmd.includes('imageupdate -n'))?' would change':' — no preview completed'));return}
if(/get excludelistupdate/.test(c)&&['BC-24','BC-30'].includes(q.sourceId||q.id)){say((q.steps.slice(0,stage).some(x=>x.cmd.includes('set excludelistupdate'))?'':'/etc/app.conf\n')+'/var/log/**');return}
return v411OldExecute(raw,echo)
};
