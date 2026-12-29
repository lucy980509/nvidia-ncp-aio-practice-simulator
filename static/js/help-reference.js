/* R14.74: shared read-only offline command reference. Not a complete installed CLI manual. */
const labHelp=(()=>{
 const docs=new Map();
 const add=(key,summary,rows='',usage='',notes='')=>docs.set(key,{summary,rows:rows.split('\n').filter(Boolean).map(line=>{let i=line.indexOf(' | ');return i<0?[line,'']: [line.slice(0,i),line.slice(i+3)]}),usage:usage||key+' [OPTIONS]',notes});
 // General references reused from the earlier common diagnostic engine.
 for(const [key,d] of Object.entries(labCommon.referenceDocs())){
  docs.set(key,{summary:d.summary,usage:d.synopsis,rows:d.options.map(x=>{let m=x.match(/^(.+?)\s{2,}(.+)$/)||x.match(/^(.+?):\s+(.+)$/);return m?[m[1],m[2]]:[x,''];}),notes:d.notes,examples:d.examples});
 }
 const data=`
docker | Manage container images and containers
login | Authenticate to a registry
pull | Download an image
save | Export an image archive
load | Import an image archive
run | Create and start a container
images / image ls | List local images
image inspect | Display image metadata
info | Show Docker runtime information
ps | List containers

docker pull | Download a container image
--platform OS/ARCH | Select image platform (linux/arm64 or linux/amd64)
-a, --all-tags | Download all tagged images
-q, --quiet | Suppress progress output
IMAGE[:TAG] | Image reference to download

docker save | Export local images to a tar archive
-o, --output FILE | Write archive to a file instead of stdout
--platform OS/ARCH | Select platform variant when supported by Docker version
IMAGE[:TAG] | Image to save

docker login | Authenticate to a container registry
-u, --username USER | Registry username
-p, --password PASSWORD | Password (prefer stdin)
--password-stdin | Read credential from standard input
REGISTRY | Registry host, e.g. nvcr.io

docker run | Create and start a container from an image
--rm | Remove container after exit
--gpus all / COUNT | Request NVIDIA GPUs
--platform OS/ARCH | Select platform
-d, --detach | Run in background
-it | Interactive terminal
-v, --volume SRC:DST | Bind mount or volume
--name NAME | Container name
IMAGE COMMAND [ARGS] | Image and optional command

docker image | Manage images
ls | List local images
inspect | Display image metadata
pull | Download an image
save | Save image archive
load | Load image archive

docker images | List local container images
-a, --all | Include intermediate images
-q, --quiet | Display image IDs only
--format FORMAT | Format output

docker image ls | List local container images
-a, --all | Include intermediate images
-q, --quiet | Display image IDs only
--format FORMAT | Format output

docker image inspect | Show image metadata
-f, --format FORMAT | Format output using a Go template
IMAGE | Image reference

docker info | Display Docker system information
-f, --format FORMAT | Format output

docker ps | List containers
-a, --all | Include stopped containers
-q, --quiet | Display container IDs only

docker load | Load images from an archive
-i, --input FILE | Read archive from file
-q, --quiet | Suppress progress output

ctr | Direct containerd command-line client
-n, --namespace NAME | Select containerd namespace (k8s.io for Kubernetes)
-a, --address PATH | Containerd socket address
images | Manage stored images
containers | Manage container records
tasks | Manage running tasks
namespaces | Manage containerd namespaces

ctr images | Manage containerd images
import | Import image archive
ls, list | List images
pull | Pull image from registry
export | Export images to archive
rm | Remove image reference

ctr images import | Import a container image archive into containerd
ARCHIVE | TAR archive path
--platform OS/ARCH | Select platform content
--all-platforms | Import all platform content
Global -n, --namespace NAME | Select containerd namespace before images

ctr images ls | List images in the selected containerd namespace
-q, --quiet | Print image references only
Global -n, --namespace NAME | Select namespace before images

crictl | Inspect a CRI-compatible runtime
--runtime-endpoint PATH | Runtime socket endpoint
--image-endpoint PATH | Image service endpoint
images | List images visible through CRI
ps | List containers
pods | List Pod sandboxes
logs | Read container logs
info | Display runtime information
inspect | Inspect a container
inspectp | Inspect a Pod sandbox

crictl images | List images available to kubelet via CRI
-q, --quiet | Show image IDs only
IMAGE | Filter by image reference

crictl ps | List CRI containers
-a, --all | Include exited containers
-q, --quiet | Print IDs only
--name NAME | Filter container name

crictl pods | List Pod sandboxes
-q, --quiet | Print sandbox IDs only
--name NAME | Filter Pod name

crictl logs | Read a container log
-f, --follow | Follow output
--tail N | Show last N lines
CONTAINER_ID | Container ID

crictl info | Show CRI runtime information

crictl inspect | Inspect a container
CONTAINER_ID | Container ID

crictl inspectp | Inspect a Pod sandbox
POD_ID | Pod sandbox ID

uname | Print system and kernel information
-m, --machine | Machine hardware architecture
-s, --kernel-name | Kernel name
-r, --kernel-release | Kernel release
-v, --kernel-version | Kernel version
-a, --all | Print all system information

scp | Copy files between hosts over SSH
-r | Recursively copy directories
-P PORT | SSH port (uppercase P)
-p | Preserve times and modes
SOURCE [SOURCE ...] DEST | Source files and destination, e.g. user@host:/path/

cp | Copy files or directories
-r, -R | Copy directories recursively
-p | Preserve mode, ownership and timestamps where possible
SOURCE DEST | Source and destination

mv | Move or rename files
-i | Prompt before overwriting
SOURCE DEST | Source and destination

mkdir | Create directories
-p, --parents | Create missing parent directories
DIRECTORY | Directory path

rm | Remove files
-i | Prompt before removal
FILE | File to remove

dmesg | Read kernel ring buffer messages
-T, --ctime | Show human-readable timestamps
-w, --follow | Follow new messages
-l, --level LIST | Filter message levels
--color WHEN | Control colored output

journalctl | Query systemd journal logs
-k, --dmesg | Show current boot kernel messages
-u, --unit UNIT | Filter by systemd unit
-b, --boot [ID] | Select boot
-n, --lines N | Show last N entries
-f, --follow | Follow new entries
-e, --pager-end | Jump to end
-x, --catalog | Add catalog explanations
--no-pager | Disable pager

dcgmi | Data Center GPU Manager command-line interface
discovery | List and inspect GPUs
diag | Run GPU diagnostic tests
health | Configure and check background health watches
dmon | Monitor live GPU metrics
stats | Manage job-level statistics
group | Manage GPU groups

dcgmi discovery | Discover GPU devices known to DCGM
-l, --list | List discovered devices
-a, --all | Include inactive devices where supported
-i, --info ATTRIBUTES | Show selected device attributes

dcgmi diag | Run active GPU diagnostics
-r, --run LEVEL | Select diagnostic level (1 quick, 2 medium, 3 long)
-g, --group GROUP | Select GPU group
-i, --entity-id LIST | Select diagnostic entities (version dependent)
--help | Display options; availability depends on version

dcgmi health | Manage and inspect health watches
-s, --set SYSTEMS | Set watches: m memory, n NVLink, a all
-c, --check | Check watched health systems
-f, --fetch | Read current watch settings
-g, --group GROUP | Select GPU group

dcgmi dmon | Monitor live GPU telemetry
-e, --field-id LIST | Select metric field IDs
-i, --entity-id LIST | Select monitored entities (GPU IDs in older releases)
-d, --delay MS | Interval in milliseconds
-c, --count N | Number of samples
--list | List available fields

dcgmi stats | Collect job-level GPU statistics
-e, --enable | Enable statistics recording
-s, --jstart JOB | Start tracking job ID
-x, --jstop JOB | Stop tracking job ID
-j, --job JOB | Retrieve tracked job statistics
-v, --verbose | Detailed results
-g, --group GROUP | Select GPU group

nvsm | NVIDIA System Management for platform hardware health
show health | Inspect chassis/platform health
dump health | Collect platform diagnostic evidence

nvsm show | Display platform information
health | Show platform health

nvsm dump | Collect diagnostic evidence
health | Generate platform health bundle

nvidia-bug-report.sh | Collect NVIDIA driver and system diagnostic evidence
--safe-mode | Collect reduced report if normal collection hangs (version dependent)
--output-file FILE | Set report filename where supported

nvidia-smi mig | Inspect and configure MIG instances
-i, --id GPU | Select GPU
-lgip | List GPU instance profiles
-lgi | List GPU instances
-lci | List compute instances
-cgi PROFILE[,PROFILE] | Create GPU instances
-C | Create corresponding default compute instances
-cci [PROFILE] | Create compute instances; omit profile for default CI
-gi GI_ID[,GI_ID] | Select one or more GPU instances

nvidia-ctk | NVIDIA Container Toolkit configuration CLI
runtime configure | Configure a container runtime
cdi generate | Generate CDI device specification

nvidia-ctk runtime | Manage container runtime configuration
configure | Configure a runtime for NVIDIA GPU access

nvidia-ctk runtime configure | Configure NVIDIA container runtime integration
--runtime NAME | Runtime name (docker, containerd, etc.)
--config PATH | Runtime configuration file path
--dry-run | Preview configuration changes
--set-as-default | Set NVIDIA runtime as default where supported

iblinkinfo | Display InfiniBand links and negotiated speeds
-l, --line | Line-oriented output
-C CA | Select local channel adapter
-P PORT | Select local port

ibdiagnet | Diagnose InfiniBand fabric topology and link problems
-C CA | Select channel adapter where supported
-P PORT | Select local port where supported

ibtracert | Trace InfiniBand route between two endpoints
SOURCE_LID DEST_LID | Source and destination local identifiers
-G | Interpret addresses as GUIDs
-C CA | Select channel adapter
-P PORT | Select port

ibswitches | List discovered InfiniBand switches
-C CA | Select channel adapter
-P PORT | Select local port

sminfo | Query InfiniBand Subnet Manager status
LID | Optional subnet manager LID
-C CA | Select channel adapter
-P PORT | Select local port

ibnetdiscover | Discover InfiniBand topology
-C CA | Select channel adapter
-P PORT | Select local port

cmha | BCM high availability management
status | Inspect HA state
makeactive [HOST] | Select authorized active headnode
dbreclone HOST | Reclone database for named peer using approved recovery procedure

cmha status | Show high availability state

cmha makeactive | Change active headnode only after checking authority and fencing
HOST | Approved headnode where syntax accepts it

cmha dbreclone | Reclone BCM database according to site recovery procedure
HOST | Peer host as modeled in this lab; check installed version

runai | Manage NVIDIA Run:ai workloads and projects
workspace | Manage interactive workspaces
project | Inspect project quota and policies

runai workspace | Manage interactive GPU workspaces
list | List workspaces
describe NAME | Inspect workspace
submit NAME | Submit workspace

runai workspace list | List workspaces
-p, --project PROJECT | Filter by project

runai workspace describe | Show workspace details
-p, --project PROJECT | Select project
NAME | Workspace name

runai workspace submit | Submit an interactive workspace
-p, --project PROJECT | Target project
-i, --image IMAGE | Container image
--gpu-portion-request FLOAT | Fractional GPU request
NAME | Workspace name

runai project | Manage project-level quota and policies
list | List projects

runai project list | List projects and GPU quota information

ngc | NVIDIA NGC command-line interface
config set | Configure credentials
registry | Access NGC registry
fleet-command | Historical Fleet Command CLI used by lab

ngc fleet-command | Manage Fleet Command edge deployments (historical CLI)
location | Manage edge locations
deployment | Manage application deployments

ngc fleet-command location | Manage Fleet Command locations
list | List locations or systems
info | Show location or system details
create | Create location
add-system | Register a system

ngc fleet-command location list | List locations or systems
LOCATION: | Optional location selector
--column NAME | Select output column (repeatable)

ngc fleet-command location info | Inspect a location or enrolled system
LOCATION[:SYSTEM] | Location or system selector

ngc fleet-command location create | Create edge location
--address ADDRESS | Location address
--desc DESC | Description
--version VERSION | NodeStack version
--allow-high-availability | Allow HA at creation
NAME | Location name

ngc fleet-command location add-system | Register a system to a location
--desc DESC | Description
LOCATION:SYSTEM | Location and system identifier

ngc fleet-command deployment | Manage edge deployments
create | Create deployment
list | List deployments

ngc fleet-command deployment create | Create edge application deployment
--location LOCATION | Deployment target
--application ID | Application ID
--appconfig ID | Application configuration ID
NAME | Deployment name

ngc fleet-command deployment list | List deployments

ngc config set | Configure NGC CLI access

ngc registry | Manage registry content
image | Container image operations
model | Model operations

ngc registry image | Inspect and manage container images
list | List images visible in the selected context
info | Inspect a repository or image tag

ngc registry image list | List container images
--org NAME | Organization context
--team NAME | Team context where applicable
--format_type TYPE | Output representation where supported

ngc registry image info | Inspect container repository or tag metadata
IMAGE[:TAG] | Organization/repository and optional tag

ngc registry model | Inspect model registry assets
list | List model assets
info | Inspect model metadata

ngc registry model list | List accessible model assets
--org NAME | Organization context
--team NAME | Team context where applicable

ngc registry model info | Inspect model asset metadata
MODEL[:VERSION] | Model identifier and optional version

lfs | Lustre filesystem management
 df | Display space and inode information
getstripe | Inspect file striping
getdirstripe | Inspect directory metadata striping
setstripe | Set default data striping
setdirstripe | Set directory metadata striping
pool_list | List storage pools

lfs df | Display Lustre filesystem usage
-h | Human-readable units
-i | Inode usage
MOUNT | Filesystem mount point

lfs getstripe | Inspect file or directory stripe layout
PATH | File or directory

lfs getdirstripe | Inspect directory metadata striping
PATH | Directory

lfs setstripe | Set striping for new files or directory defaults
-p POOL | OST pool
-c COUNT | Stripe count
-S SIZE | Stripe size
PATH | File or directory

lfs setdirstripe | Create directory with metadata striping
-i MDT_INDEX | Metadata target index
-c COUNT | Number of metadata stripes
DIRECTORY | New directory path

lfs pool_list | List Lustre OST pools or members
FILESYSTEM[.POOL] | Filesystem or pool name

gdscheck | Check GPUDirect Storage platform support
-p | Display platform and driver readiness

iostat | Report CPU and storage I/O statistics
-x | Extended device statistics
-z | Omit inactive devices
-d | Device statistics only
-k | Show rates in kilobytes
-m | Show rates in megabytes
INTERVAL | Seconds between samples
COUNT | Number of reports (required for timed lab sampling)

modinfo | Inspect installed kernel module metadata
-F FIELD | Print selected metadata field
MODULE | Module name

lspci | List PCI devices
-nn | Show numeric and textual IDs
-v | Verbose device information
-s ADDRESS | Select PCI device

reboot | Restart the current host
--help | Show options for installed implementation

munge | Encode a MUNGE credential
-n, --null | Encode empty payload

unmunge | Decode and validate a MUNGE credential
-i FILE | Read credential from file instead of stdin

apt-get | Debian package management
install PACKAGE | Install package
-y, --assume-yes | Assume yes for prompts
update | Refresh package lists

 dpkg-query | Query Debian package database
-W, --show | Show installed package/version
-l, --list | List packages

vi | Edit a file using the offline editor
FILE | Open file
:w | Save changes
:q | Quit editor
:wq | Save and quit

vim | Edit a file
FILE | Open file

nano | Edit a file
FILE | Open file

sha256sum | Compute SHA-256 digest
FILE | File to hash

wc | Count lines, words and bytes
-c | Count bytes
-l | Count lines
-w | Count words

pwd | Print working directory

whoami | Print current effective user

id | Display user and group IDs
USER | Optional user name

sudo | Run a command as another user
-u USER | Select target user
COMMAND | Command to execute

history | Show shell command history

clear | Clear terminal display

exit | Leave current shell or SSH session

hostnamectl | Display host and operating system information
status | Show host status

cm-kubernetes-setup | Configure Kubernetes using BCM
-c CONFIG_FILE | Use saved configuration
--list-versions | Show Kubernetes versions
--list-operators-versions | Show operator versions
--list-operators | List operators
--cluster CLUSTER_NAME | Select cluster
--list-users | List configured users
--get-user USER | Inspect user permissions
--add-user USER | Add existing PAM user to Kubernetes
--modify-user USER | Modify Kubernetes user settings
--role ROLE | Set edit, admin, view or cluster-admin
--namespace NAMESPACE | Select namespace when supported by installed version
No arguments | Start interactive setup wizard

scontrol show | Display controller records
node [NAME] | Node details
job [ID] | Job details
partition [NAME] | Partition details
reservation [NAME] | Reservation details
config | Controller configuration

scontrol update | Modify Slurm controller records
NodeName=NAME | Select node
State=STATE | Set node state (DRAIN, RESUME, etc.)
Reason=TEXT | Record reason for administrative state
JobId=ID | Select job
Dependency=VALUE | Update job dependency
ReservationName=NAME | Select reservation
NodeCnt=N | Change reservation node count

scontrol reboot | Request scheduled node reboot
ASAP | Prevent new allocations while waiting for jobs
nextstate=RESUME|DOWN | State after reboot
NODELIST | Target nodes

scontrol create | Create controller object
reservation | Create reservation
ReservationName=NAME | Reservation name
StartTime=TIME | Reservation start
Duration=MINUTES | Reservation length
NodeCnt=N | Number of nodes
Accounts=LIST | Authorized accounts

sacctmgr | Manage Slurm accounting policies and associations
-i, --immediate | Commit without confirmation
show / list | Display accounting entities
add | Create account or user association
modify | Change accounting policy
where CONDITION | Filter affected records
format=FIELDS | Select display columns

sacctmgr show | Inspect accounting entities
qos | Quality of service policies
assoc | User/account associations
account | Accounts
user | Users
where CONDITION | Filter records
format=FIELDS | Select output fields
WithAssoc | Include associations when supported

sacctmgr add | Add accounting entity
account NAME | Add account
user NAME Account=ACCOUNT | Create user association
Description=TEXT | Account description
Organization=TEXT | Organization

sacctmgr modify | Modify accounting entity
qos | Modify QoS
account | Modify account
user | Modify user
where CONDITION | Limit selected records
set FIELD=VALUE | Update policy fields
MaxTRESPerJob | Per-job resource cap for QoS
GrpTRES | Aggregate resource limit

kubectl create secret | Create a Kubernetes Secret
 docker-registry | Registry authentication secret
generic | Generic secret
--dry-run=client | Generate without submitting
-o, --output yaml | Output YAML

kubectl create secret docker-registry | Create container registry authentication Secret
NAME | Secret name
--docker-server SERVER | Registry address
--docker-username USER | Registry username
--docker-password PASSWORD | Registry credential
--docker-email EMAIL | Registry email (optional)
--dry-run=client | Generate manifest only
-o, --output yaml | Print YAML
-n, --namespace NS | Target namespace

kubectl create job | Create a Job
NAME | Job name
--image IMAGE | Container image
--dry-run=client | Generate manifest only
-o, --output yaml | Print YAML
-- COMMAND [ARGS] | Command to execute
-n, --namespace NS | Target namespace

kubectl apply | Apply desired resource configuration
-f, --filename FILE | Manifest file or directory
-k, --kustomize DIR | Kustomization directory
-n, --namespace NS | Target namespace
--dry-run=client | Validate client-side without persisting

kubectl delete | Delete Kubernetes resources
TYPE NAME | Resource to delete
-f, --filename FILE | Select by manifest
-n, --namespace NS | Namespace
--ignore-not-found | Treat missing resource as success

kubectl edit | Edit live API resource
TYPE NAME | Resource to edit
-n, --namespace NS | Namespace
-o, --output FORMAT | Edit format (yaml/json)

kubectl patch | Patch a Kubernetes resource
TYPE NAME | Resource to patch
--type merge|json|strategic | Patch type
-p, --patch PATCH | Patch contents
--patch-file FILE | Read patch from file
-n, --namespace NS | Namespace

kubectl logs | Read container logs
POD / TYPE/NAME | Pod or workload reference
-c, --container NAME | Container name
-p, --previous | Previous terminated container
-f, --follow | Follow logs
--tail N | Last N lines
-n, --namespace NS | Namespace

kubectl exec | Execute a command inside a container
POD / TYPE/NAME | Pod or workload reference
-c, --container NAME | Container name
-i, --stdin | Pass standard input
-t, --tty | Allocate terminal
-n, --namespace NS | Namespace
-- COMMAND [ARGS] | Container command

kubectl rollout status | Watch rollout status
TYPE/NAME | Deployment, DaemonSet or StatefulSet
--timeout DURATION | Maximum wait time
--watch=false | Return current status without watching
-n, --namespace NS | Namespace

kubectl rollout restart | Restart a managed workload
TYPE/NAME | Deployment, DaemonSet or StatefulSet
-n, --namespace NS | Namespace

kubectl config | Manage kubeconfig contexts
get-contexts | List contexts
current-context | Show current context
use-context NAME | Select context
set-context NAME | Modify context
view | Display configuration

kubectl config get-contexts | List kubeconfig contexts
-o, --output name | List context names only

kubectl config use-context | Select kubeconfig context
NAME | Context name

kubectl config current-context | Show active context

kubectl config set-context | Set kubeconfig context fields
NAME | Context name
--cluster NAME | Cluster name
--user NAME | User name
--namespace NS | Default namespace
--current | Modify current context

kubectl label | Set resource labels
TYPE NAME KEY=VALUE | Resource and label
--overwrite | Replace existing label value
-n, --namespace NS | Namespace

kubectl taint | Set node taints
nodes NAME KEY=VALUE:EFFECT | Node and taint
KEY:EFFECT- | Remove matching taint
--overwrite | Replace existing taint

kubectl cordon | Mark node unschedulable
NODE | Target node

kubectl uncordon | Mark node schedulable
NODE | Target node

kubectl drain | Evict workloads for node maintenance
NODE | Target node
--ignore-daemonsets | Ignore DaemonSet-managed Pods
--delete-emptydir-data | Allow deletion of emptyDir data

kubectl cluster-info | Show cluster endpoint information

kubectl get events | Display cluster events
-A, --all-namespaces | All namespaces
--sort-by FIELD | Sort by field
-n, --namespace NS | Namespace

kubectl port-forward | Forward local port to a Pod or Service
TYPE/NAME LOCAL:REMOTE | Resource and port mapping
-n, --namespace NS | Namespace
--address ADDRESS | Local bind address

systemctl status | Display unit state and recent logs
UNIT | Service or other unit
--no-pager | Disable pager
-l, --full | Do not ellipsize

systemctl restart | Stop and start a unit
UNIT | Target service or unit

systemctl start | Activate a service now
UNIT | Target service or unit

systemctl stop | Stop a service
UNIT | Target service or unit

systemctl enable | Enable unit at boot
--now | Also start unit immediately
UNIT | Target service or unit

systemctl is-active | Check whether a unit is active
UNIT | Target unit

systemctl cat | Display unit files and drop-ins
UNIT | Target unit

systemctl show | Display unit properties
-p, --property NAME | Select property
UNIT | Target unit
`;
 for(const block of data.trim().split(/\n\s*\n/)){let [first,...rest]=block.split('\n');let [key,summary]=first.trim().split(' | ');add(key,summary,rest.map(x=>x.trim()).join('\n'));}
 // Preserve the existing useful command notes while filling missing option descriptions.
 const gloss={ '-n, --noheader':'Omit column headers','-h, --noheader':'Omit column headers','-l, --long':'Long output format','-p, --partition=LIST':'Select partitions','-p, --partition=NAME':'Select partition','-N, --nodes=N':'Number of nodes','-n, --ntasks=N':'Total tasks','-w, --nodelist=HOSTS':'Select hosts','--ntasks-per-node=N':'Tasks per node','--gres=gpu:N':'Request GPU resources per node','--gpus-per-node=N':'GPUs per node','--help-query-gpu':'List available GPU query fields','--help-query-compute-apps':'List compute process query fields','--format=csv[,noheader,nounits]':'Select CSV output format','-h, --help':'Show help','--help':'Show help','-e, --pager-end':'Jump to end','-x, --catalog':'Add catalog explanation','-S, --source=SOURCE':'Select source device','-n, --noheadings':'Omit headers','-r, --raw':'Raw output','-t TYPE':'Filesystem type','-o OPTIONS':'Mount options','-d, --ib-dev=DEVICE':'Select RDMA device','-i, --ib-port=PORT':'Select RDMA port','-n, --namespace=NAME':'Select namespace','-A, --all-namespaces':'All namespaces','--show-labels':'Show labels','--recursive':'Show nested fields','--api-version=VERSION':'Select API version','--image=IMAGE':'Container image','--dry-run=client':'Generate locally without persisting','-o, --output=yaml|json':'Select output format','--restart=Always|OnFailure|Never':'Container restart policy','-o, --output=wide|yaml|json|name':'Select output format','-o yaml':'Print YAML','-f FILE':'Manifest file','--timeout=DURATION':'Maximum wait','status':'Show status','restart':'Restart workload','history':'Show revision history','undo':'Revert rollout','--list-users':'List users','--get-user USER':'Inspect user','-c FILE':'Configuration file','--list-versions':'List versions','version':'Display version','import':'Import image','create':'Create object','start':'Start object','list':'List objects','remove':'Remove object','export':'Export object','--no-pager':'Disable pager','job NAME --image=IMAGE':'Create a Job using a container image','--image=IMAGE':'Container image'};
 const exact={scontrol:[['reboot [ASAP] [nextstate=STATE] NODELIST','Request a controlled node reboot'],['create reservation FIELD=VALUE','Create a reservation'],['show reservation [NAME]','Inspect reservations']],kubectl:[['config','Manage kubeconfig contexts'],['exec TYPE/NAME -- COMMAND','Run a command inside a container'],['delete TYPE NAME','Delete an API resource'],['label TYPE NAME KEY=VALUE','Manage resource labels'],['taint nodes NAME KEY=VALUE:EFFECT','Manage node taints']],srun:[['-A, --account=ACCOUNT','Select accounting account'],['-q, --qos=QOS','Select QoS']],squeue:[['--start','Show estimated start time of pending jobs']], 'nvidia-smi':[['mig','Manage MIG instances'],['-mig 0|1','Disable or enable MIG mode on selected GPU']],sacct:[['--format=FIELDS','Choose accounting fields, including DerivedExitCode where supported']],systemctl:[['enable --now UNIT','Enable at boot and start now']]};
 for(const [k,rows] of Object.entries(exact))docs.get(k).rows.push(...rows);
 const usage={ 'docker pull':'docker pull [OPTIONS] IMAGE[:TAG]', 'docker save':'docker save [OPTIONS] IMAGE [IMAGE...]', 'docker run':'docker run [OPTIONS] IMAGE [COMMAND] [ARGS...]', 'docker login':'docker login [OPTIONS] [REGISTRY]', 'ctr images import':'ctr [-n NAMESPACE] images import [OPTIONS] ARCHIVE', 'ctr images ls':'ctr [-n NAMESPACE] images ls [OPTIONS]', 'scp':'scp [OPTIONS] SOURCE [SOURCE ...] DEST', 'dcgmi diag':'dcgmi diag -r LEVEL [OPTIONS]', 'kubectl create secret docker-registry':'kubectl create secret docker-registry NAME [OPTIONS]', 'runai workspace submit':'runai workspace submit NAME [OPTIONS]', 'scontrol update':'scontrol update FIELD=VALUE [FIELD=VALUE ...]', 'sacctmgr modify':'sacctmgr [-i] modify ENTITY where CONDITION set FIELD=VALUE'};for(const [k,v] of Object.entries(usage))docs.get(k).usage=v;

 // R14.70: broaden navigation, not scenario execution. All entries are read-only.
 const extra=`
kubectl create namespace | Create a namespace
NAME | Namespace name
--dry-run=none|client|server | Preview or submit
-o, --output FORMAT | Output name, yaml or json

kubectl create deployment | Create a Deployment
NAME | Deployment name
--image IMAGE | Container image (repeatable)
--replicas N | Desired replica count
--port PORT | Container port
--dry-run=client | Generate without persisting
-o, --output FORMAT | Output format
-- COMMAND [ARGS] | Container command

kubectl create cronjob | Create a CronJob
NAME | CronJob name
--image IMAGE | Container image
--schedule CRON | Cron schedule
--restart POLICY | Restart policy
--dry-run=client | Generate only
-o, --output FORMAT | Output format
-- COMMAND [ARGS] | Container command

kubectl create configmap | Create a ConfigMap
NAME | ConfigMap name
--from-literal KEY=VALUE | Add a literal value
--from-file [KEY=]PATH | Read data from file or directory
--from-env-file FILE | Read key-value pairs
--dry-run=client | Generate only
-o, --output FORMAT | Output format

kubectl create secret generic | Create a generic Secret
NAME | Secret name
--from-literal KEY=VALUE | Store literal data
--from-file [KEY=]PATH | Store file contents
--from-env-file FILE | Read key-value pairs
--type TYPE | Set Secret type
--dry-run=client | Generate only
-o, --output FORMAT | Output format

kubectl create secret tls | Create a TLS Secret
NAME | Secret name
--cert FILE | PEM certificate
--key FILE | PEM private key
--dry-run=client | Generate only
-o, --output FORMAT | Output format

kubectl create serviceaccount | Create a ServiceAccount
NAME | ServiceAccount name
--dry-run=client | Generate only
-o, --output FORMAT | Output format

kubectl create service | Create a Service using a service-type subcommand

kubectl create service clusterip | Create a ClusterIP Service
NAME | Service name
--tcp PORT:TARGETPORT | Port mapping
--clusterip IP | Assign cluster IP, or None for headless
--dry-run=client | Generate only
-o, --output FORMAT | Output format

kubectl create service nodeport | Create a NodePort Service
NAME | Service name
--tcp PORT:TARGETPORT | Port mapping
--node-port PORT | Requested node port
--dry-run=client | Generate only
-o, --output FORMAT | Output format

kubectl create service loadbalancer | Create a LoadBalancer Service
NAME | Service name
--tcp PORT:TARGETPORT | Port mapping
--dry-run=client | Generate only
-o, --output FORMAT | Output format

kubectl create service externalname | Create an ExternalName Service
NAME | Service name
--external-name DNS_NAME | External DNS destination
--dry-run=client | Generate only
-o, --output FORMAT | Output format

kubectl create role | Create a namespaced RBAC Role
NAME | Role name
--verb VERBS | Allowed verbs
--resource RESOURCES | API resources
--resource-name NAMES | Limit to resource names

kubectl create clusterrole | Create a cluster-wide RBAC role
NAME | ClusterRole name
--verb VERBS | Allowed verbs
--resource RESOURCES | API resources
--resource-name NAMES | Limit to resource names

kubectl create rolebinding | Bind subjects to a role in a namespace
NAME | Binding name
--role NAME | Namespaced role
--clusterrole NAME | ClusterRole reference
--user USER | User subject
--group GROUP | Group subject
--serviceaccount NS:NAME | ServiceAccount subject

kubectl create clusterrolebinding | Bind subjects to a ClusterRole cluster-wide
NAME | Binding name
--clusterrole NAME | ClusterRole reference
--user USER | User subject
--group GROUP | Group subject
--serviceaccount NS:NAME | ServiceAccount subject

kubectl create quota | Create a ResourceQuota
NAME | Quota name
--hard KEY=VALUE,... | Hard resource limits
--scopes LIST | Restrict matching scopes

kubectl create priorityclass | Create a PriorityClass
NAME | PriorityClass name
--value N | Integer priority
--global-default | Set default priority class
--description TEXT | Human-readable purpose
--preemption-policy POLICY | Preemption policy

kubectl create ingress | Create an Ingress
NAME | Ingress name
--class NAME | IngressClass name
--rule RULE | Host/path=service:port rule
--default-backend SERVICE:PORT | Default backend
--annotation KEY=VALUE | Set annotation

kubectl create token | Request a ServiceAccount token
NAME | ServiceAccount name
--duration DURATION | Requested lifetime
--audience AUDIENCE | Intended token audience

kubectl api-resources | List resources supported by the API server
--namespaced=true|false | Filter by resource scope
--api-group GROUP | Filter API group
--verbs LIST | Filter supported verbs
-o, --output wide|name | Select output format

kubectl api-versions | List served API versions

kubectl expose | Expose a workload as a Service
TYPE NAME | Resource to expose
--name NAME | Service name
--port PORT | Service port
--target-port PORT | Backend port
--type TYPE | Service type
--selector KEY=VALUE | Select backend Pods
--dry-run=client | Generate only
-o, --output FORMAT | Output format

kubectl scale | Change replica count
TYPE NAME | Workload to scale
--replicas N | Desired replica count
--current-replicas N | Require current replica count

kubectl autoscale | Configure horizontal autoscaling
TYPE NAME | Target workload
--min N | Minimum replicas
--max N | Maximum replicas
--cpu-percent N | Target CPU utilization (version dependent)

kubectl top | Show resource consumption from Metrics API

kubectl top node | Show node CPU and memory consumption
NAME | Optional node name
--sort-by cpu|memory | Sort output

kubectl top pod | Show Pod CPU and memory consumption
NAME | Optional Pod name
--containers | Show individual containers
-A, --all-namespaces | All namespaces
--sort-by cpu|memory | Sort output

kubectl auth | Inspect or verify authorization

kubectl auth can-i | Check authorization for an API operation
VERB RESOURCE | Operation and resource
--list | List allowed operations
--all-namespaces | Check all namespaces
--as USER | Impersonate user if authorized

kubectl auth whoami | Show current authenticated subject
-o, --output FORMAT | Output format

kubectl set | Update selected fields of resources

kubectl set image | Update container images
TYPE NAME CONTAINER=IMAGE | Workload and image mapping
--all | Select all resources of the type

kubectl set resources | Set resource requests and limits
TYPE NAME | Workload reference
--requests KEY=VALUE,... | Requested resources
--limits KEY=VALUE,... | Resource limits
-c, --containers PATTERN | Select containers

kubectl set env | Change container environment variables
TYPE NAME KEY=VALUE | Target and variables
--from RESOURCE | Import from ConfigMap or Secret
--list | List variables

kubectl rollout history | View rollout revisions
TYPE/NAME | Managed workload
--revision N | Display a specific revision

kubectl rollout undo | Roll back to a previous revision
TYPE/NAME | Managed workload
--to-revision N | Select revision

kubectl rollout pause | Pause Deployment rollout
TYPE/NAME | Deployment reference

kubectl rollout resume | Resume paused Deployment rollout
TYPE/NAME | Deployment reference

kubectl config view | Display kubeconfig
--minify | Restrict to current context
--flatten | Flatten configuration
-o, --output FORMAT | Output format

kubectl config get-clusters | List kubeconfig clusters

kubectl config get-users | List kubeconfig users

kubectl config rename-context | Rename a context
OLD_NAME NEW_NAME | Context names

kubectl config delete-context | Remove a context entry
NAME | Context name

kubectl config set-cluster | Set cluster connection information
NAME | Cluster name
--server URL | API server URL
--certificate-authority FILE | CA file

kubectl config set-credentials | Configure a kubeconfig user
NAME | User entry name
--client-certificate FILE | Client certificate
--client-key FILE | Client key
--token TOKEN | Bearer token

kubectl apply view-last-applied | View last-applied configuration
TYPE NAME | Target resource
-f, --filename FILE | Select from manifest

kubectl apply set-last-applied | Update last-applied annotation from file
-f, --filename FILE | Manifest file
--create-annotation | Create annotation when absent

kubectl annotate | Update resource annotations
TYPE NAME KEY=VALUE | Target and annotation
--overwrite | Replace existing annotation

kubectl diff | Compare live resource with desired manifest
-f, --filename FILE | Manifest file
-k, --kustomize DIR | Kustomization directory

kubectl replace | Replace a resource from a file
-f, --filename FILE | Manifest file
--force | Delete and recreate resource

kubectl version | Display client and server versions
--client | Client version only
-o, --output FORMAT | Output format

kubectl options | List global kubectl options

kubectl cp | Copy files to or from a container
SRC DEST | Local or namespace/pod:path source or destination
-c, --container NAME | Target container

kubectl debug | Create a debugging container or Pod
TYPE/NAME | Debug target
--image IMAGE | Debug container image
--target CONTAINER | Target container process namespace
-it | Interactive terminal
--copy-to NAME | Create debug copy of Pod

docker container | Manage containers

docker container ls | List containers
-a, --all | Include stopped containers
-q, --quiet | IDs only

docker container inspect | Inspect container metadata
-f, --format FORMAT | Format output
CONTAINER | Container name or ID

docker inspect | Inspect Docker objects
-f, --format FORMAT | Format output
NAME | Object name or ID

docker exec | Execute command in running container
-i, --interactive | Keep stdin open
-t, --tty | Allocate terminal
CONTAINER COMMAND [ARGS] | Target and command

docker logs | Read container logs
-f, --follow | Follow output
--tail N | Last N lines
CONTAINER | Container name or ID

docker stop | Stop running container
CONTAINER | Container name or ID

docker rm | Remove container
CONTAINER | Container name or ID
-f, --force | Force removal

docker rmi | Remove image reference
IMAGE | Image name or ID

docker version | Display Docker version details

docker logout | Remove saved registry login
REGISTRY | Registry host

ctr images pull | Pull a container image
--platform OS/ARCH | Target platform
IMAGE | Image reference

ctr images export | Export image to archive
ARCHIVE IMAGE | Archive and image reference

ctr images rm | Remove image reference
IMAGE | Image reference

ctr containers | Manage container records

ctr containers ls | List container records

ctr tasks | Manage runtime tasks

ctr tasks ls | List running tasks

ctr namespaces | Manage containerd namespaces

ctr namespaces ls | List namespaces

crictl pull | Pull image through CRI
IMAGE | Image reference

crictl inspecti | Inspect CRI image metadata
IMAGE | Image reference or ID

nvidia-ctk cdi | Manage CDI device specifications

nvidia-ctk cdi generate | Generate CDI device specification
--output PATH | Output path

nvidia-ctk cdi list | List available CDI devices

dcgmi group | Manage DCGM GPU groups
-l, --list | List groups
-c, --create NAME | Create a group
-g, --group ID | Select group
-a, --add LIST | Add entities
-r, --remove LIST | Remove entities
-d, --delete ID | Delete group
-i, --info | Display group information

nvsm show health | Inspect hardware health

nvsm dump health | Collect platform health evidence

scontrol show node | Display node records
NAME | Optional node name

scontrol show job | Display job records
ID | Optional job ID

scontrol show partition | Display partition records
NAME | Optional partition name

scontrol show reservation | Display reservation records
NAME | Optional reservation name

scontrol show config | Display controller configuration

scontrol ping | Check Slurm controller availability

scontrol reconfigure | Reload Slurm configuration

scontrol create reservation | Create a Slurm reservation
ReservationName=NAME | Reservation name
StartTime=TIME | Reservation start time
Duration=MINUTES | Duration in minutes or supported time format
NodeCnt=N | Node count
Accounts=LIST | Allowed accounts
Nodes=LIST | Explicit node list

sacctmgr show qos | Inspect QoS policy
where name=NAME | Select QoS
format=FIELDS | Output columns

sacctmgr show assoc | Inspect associations
where CONDITION | Filter associations
format=FIELDS | Output columns

sacctmgr show account | Inspect accounts
where CONDITION | Filter accounts
format=FIELDS | Output columns

sacctmgr show user | Inspect users
where CONDITION | Filter users
format=FIELDS | Output columns

sacctmgr add account | Add an accounting account
NAME | Account name
Description=TEXT | Account description
Organization=TEXT | Organization name

sacctmgr add user | Add a user association
NAME | User name
Account=NAME | Account association

sacctmgr modify qos | Modify a QoS policy
where name=NAME | Select QoS
set FIELD=VALUE | Modify selected policy
MaxTRESPerJob | Per-job resource limit
GrpTRES | Aggregate resource limit

sacctmgr modify account | Modify account policy
where CONDITION | Filter account
set FIELD=VALUE | Update policy

sacctmgr modify user | Modify user policy
where CONDITION | Filter user
set FIELD=VALUE | Update policy

lfs mkdir | Create a Lustre directory with metadata layout (version dependent alias)
-i, --mdt-index INDEX | MDT index
-c, --mdt-count COUNT | Number of MDTs
DIRECTORY | New directory path

ip addr | Inspect or manage interface addresses

ip addr show | List interface addresses
dev IFACE | Select interface

ip link | Inspect or manage network interfaces

ip link show | List interfaces and link state
dev IFACE | Select interface

ip route | Inspect or manage routes

ip route show | Display routing table

systemctl is-enabled | Check unit enablement
UNIT | Target unit

systemctl list-units | List loaded units
--type TYPE | Filter unit type
--state STATE | Filter state
--all | Include inactive units

systemctl list-unit-files | List installed unit files
--type TYPE | Filter unit type

systemctl daemon-reload | Reload systemd unit definitions

systemctl disable | Disable service startup
--now | Stop immediately as well
UNIT | Unit name

systemctl reload | Reload service configuration
UNIT | Unit name

systemctl reset-failed | Clear failed unit state
UNIT | Optional unit name
`;
 for(const block of extra.trim().split(/\n\s*\n/)){let [first,...rest]=block.split('\n');let [key,summary]=first.trim().split(' | ');if(!docs.has(key))add(key,summary,rest.join('\n'));}
 const augment=(key,rows)=>{let d=docs.get(key);for(const [a,b] of rows)if(!d.rows.some(r=>r[0]===a))d.rows.push([a,b]);};
 docs.get('kubectl create').rows=[];
 docs.get('kubectl create secret').rows=docs.get('kubectl create secret').rows.filter(([a])=>!['docker-registry','generic'].includes(a.trim()));
 docs.get('kubectl create secret').usage='kubectl create secret SUBCOMMAND NAME [OPTIONS]';
 augment('kubectl create',[['-f, --filename FILE','Read manifest file or directory'],['-k, --kustomize DIR','Kustomization directory'],['--dry-run=none|client|server','Choose persistence or preview'],['-o, --output FORMAT','Select yaml, json or name'],['--validate=strict|warn|ignore','Control schema validation']]);
 augment('kubectl create secret docker-registry',[['--from-file [KEY=]FILE','Read Docker config JSON from a file']]);
 augment('kubectl get',[['-l, --selector KEY=VALUE','Filter by label'],['--field-selector FIELD=VALUE','Filter supported fields'],['--no-headers','Omit column headers'],['-w, --watch','Watch changes'],['--sort-by JSONPATH','Sort by field'],['-o jsonpath=EXPR','Extract fields by JSONPath'],['-o custom-columns=SPEC','Print custom columns'],['--ignore-not-found','Ignore missing named resource']]);
 augment('kubectl describe',[['-l, --selector KEY=VALUE','Filter by label'],['--show-events=true|false','Include or omit events']]);
 augment('kubectl run',[['-n, --namespace NS','Target namespace'],['--env KEY=VALUE','Set container environment'],['--labels KEY=VALUE','Set Pod labels'],['--port PORT','Container port'],['--image-pull-policy POLICY','Image pull policy'],['-i, --stdin','Keep stdin open'],['-t, --tty','Allocate terminal']]);
 // R14.74: exam-relevant parameter reference. All examples are generic, not lab answers.
 const enrich=(key, rows, opts={})=>{
   if(!docs.has(key))add(key,opts.summary||key, '', opts.usage||key+' [OPTIONS]');
   let d=docs.get(key);
   if(opts.usage)d.usage=opts.usage;
   if(opts.notes)d.notes=[d.notes,opts.notes].filter(Boolean).join(' ');
   if(opts.examples)d.examples=[...new Set([...(d.examples||[]),...opts.examples])];
   augment(key,rows.trim().split('\n').filter(Boolean).map(l=>{let i=l.indexOf(' | ');if(i<0)throw Error('Invalid help entry: '+l);return [l.slice(0,i),l.slice(i+3)];}));
 };
 const deps=`Dependency=TYPE:JOBID | Replace dependency of selected job; use empty value to remove it
after:JOBID | Wait until prerequisite starts or is canceled
afterok:JOBID | Require successful prerequisite completion (exit status 0)
afterany:JOBID | Wait for prerequisite termination, regardless of result
afternotok:JOBID | Require failed prerequisite termination
singleton | Wait for earlier jobs of the same user and name to terminate
TYPE:ID1:ID2 | Require multiple jobs for one dependency type
TYPE:ID,TYPE:ID | Combine dependency conditions (AND)`;
 const depNote='afterok and afternotok require the predecessor to be active or still within MinJobAge after completion. Inspect job state and accounting before changing a dependency. Change only the fields authorized by the task.';
 enrich('scontrol',`update JobId=ID Dependency=TYPE:JOBID | Replace the dependency of an existing job
update ReservationName=NAME NodeCnt=N | Resize a reservation
show step [JOBID.STEPID] | Display job step information
hold JOBID / release JOBID | Hold or release a pending job
requeue JOBID | Return eligible batch job to the queue
show hostnames HOSTLIST | Expand a compressed host list
${deps}`,{notes:depNote,examples:['scontrol update JobId=123 Dependency=afterok:456','scontrol show job 123']});
 // Replace the previous vague Dependency row with the precise syntax below.
 docs.get('scontrol update').rows=docs.get('scontrol update').rows.filter(([a])=>a!=='Dependency=VALUE');
 enrich('scontrol update',`${deps}
Account=NAME | Change the job accounting account where permitted
Partition=NAME | Change the pending job partition where permitted
QOS=NAME | Set job QoS where permitted
TimeLimit=TIME | Change the job time limit within policy
Priority=N | Change job priority where permitted
NumNodes=N | Set requested node count where permitted
Gres=LIST | Set job GRES request where permitted
ReqNodeList=HOSTS | Set required nodes for a job
ExcNodeList=HOSTS | Set excluded nodes for a job
State=DRAIN | Block new work on selected node
State=RESUME | Return a repaired node to scheduling
State=DOWN | Mark node unavailable
StartTime=TIME | Update job or reservation start time as applicable
Duration=MINUTES | Update reservation duration
Accounts=LIST | Set reservation account access
Nodes=HOSTLIST | Select reservation nodes`,{usage:'scontrol update JobId=ID FIELD=VALUE ... | NodeName=NAME FIELD=VALUE ... | ReservationName=NAME FIELD=VALUE ...',notes:depNote,examples:['scontrol update JobId=123 Dependency=afterok:456','scontrol update NodeName=compute01 State=DRAIN Reason=maintenance','scontrol update ReservationName=example NodeCnt=3']});
 enrich('scontrol show job',`JobState / Reason | Current state and scheduling reason
Dependency | Outstanding dependency expression
Partition / Account / QOS | Scheduling and accounting scope
ReqTRES / AllocTRES | Requested and allocated trackable resources
TresPerNode | Per-node resource request
ExitCode | Exit status and signal
NodeList | Assigned hosts
TimeLimit | Maximum run time`,{usage:'scontrol show job [JOBID]',notes:'For historical jobs use sacct if the controller has purged the record.'});
 enrich('scontrol show node',`State / Reason | Node state and administrative reason
CPUAlloc / CPUEfctv / CPUTot | Allocated, effective and configured CPU counts
Gres | Configured generic resources
-d, --details | Show additional node details, including GRES usage where modeled
-o, --oneliner | Display each record on one line
CfgTRES / AllocTRES | Configured and allocated trackable resources
RealMemory / AllocMem | Configured and allocated memory
Partitions | Partition membership`,{usage:'scontrol [-o|--oneliner|-d|--details] show node [NODENAME]',notes:'N/A denotes information not modeled in this offline fixture. CfgTRES is configured capacity; AllocTRES is allocated resources, not hardware utilization.'});
 enrich('scontrol show partition',`State | Partition availability
Nodes | Member nodes
AllowAccounts / AllowQos | Access policy
DefaultTime / MaxTime | Default and maximum time limits`,{usage:'scontrol show partition [NAME]'});
 enrich('scontrol show step','JOBID.STEPID | Select a job step',{summary:'Inspect Slurm job steps'});
 enrich('scontrol show hostnames','HOSTLIST | Compressed node list to expand',{summary:'Expand a Slurm host list',examples:['scontrol show hostnames compute[01-04]']});
 for(const [key,summary] of [['hold','Hold a job'],['release','Release a held job'],['requeue','Requeue a batch job'],['suspend','Suspend a running job'],['resume','Resume a suspended job']])enrich('scontrol '+key,'JOBID | Select job',{summary,usage:'scontrol '+key+' JOBID'});
 enrich('scontrol delete','ReservationName=NAME | Select reservation to delete',{summary:'Delete a controller object where supported',usage:'scontrol delete ReservationName=NAME'});
 enrich('scontrol create reservation',`EndTime=TIME | Reservation end time
Nodes=HOSTLIST | Reserve specified nodes
PartitionName=NAME | Limit reservation to a partition
Users=LIST | Authorized users
Flags=LIST | Reservation policy flags
TRES=LIST | Reserve trackable resources where supported`,{notes:'Specify only the authorized time, resource scope and users/accounts.'});
 const submit=`-A, --account=NAME | Charge job to the selected account
-q, --qos=NAME | Request QoS
-J, --job-name=NAME | Name the job
-d, --dependency=TYPE:JOBID | Defer execution until prerequisites are satisfied
--reservation=NAME | Use an authorized reservation
-t, --time=TIME | Job time limit
--mem=SIZE | Memory per node
--mem-per-cpu=SIZE | Memory per allocated CPU
--constraint=FEATURES | Required node features
-x, --exclude=HOSTLIST | Exclude nodes
--export=LIST | Select exported environment variables
--chdir=DIR | Job working directory
--gpus-per-task=N | GPU count per task
--kill-on-invalid-dep=yes|no | Cancel or retain job with impossible dependency`;
 enrich('srun',submit+`\n--jobid=ID | Run a step within an existing allocation
--pty | Allocate a pseudo-terminal
--mpi=TYPE | Select MPI plugin
--gpu-bind=TYPE | Set task/GPU binding
--cpu-bind=TYPE | Set task/CPU binding
--container-name=NAME | Named Pyxis container if plugin installed
--container-workdir=DIR | Pyxis working directory if installed
--container-env=LIST | Preserve specified environment variables if Pyxis installed`,{notes:'Container flags require the Pyxis SPANK plugin. Dependency applies to a new allocation; existing job-step behavior varies by release.'});
 enrich('sbatch',submit+`\n-a, --array=INDEXES | Submit an array of tasks
-c, --cpus-per-task=N | CPUs per task
-o, --output=FILE | Standard output path
-e, --error=FILE | Standard error path
--parsable | Output job ID in machine-readable form
--begin=TIME | Earliest eligible time
--hold | Submit in held state
--requeue / --no-requeue | Set requeue policy
${deps.split('\n').slice(1).join('\n')}`,{examples:['sbatch --dependency=afterok:123 --wrap="hostname"'],notes:depNote});
 enrich('squeue',`--start | Estimate start time for pending jobs (may be unavailable)
-u, --user=LIST | Filter users
-A, --account=LIST | Filter accounts
-t, --states=LIST | Filter job states
-q, --qos=LIST | Filter QoS
-O, --Format=FIELDS | Select named output fields
%i / %j / %u | Job ID, job name, user
%T / %R / %E | Long state, reason or node list, remaining dependencies
--steps | Display job steps
-i, --iterate=SECONDS | Repeat query`,{examples:['squeue -o "%i %T %R %E"','squeue --start']});
 enrich('sacct',`-S, --starttime=TIME | Accounting window start
-E, --endtime=TIME | Accounting window end
-u, --user=LIST | Filter users
-A, --accounts=LIST | Filter accounting accounts
-s, --state=LIST | Filter job states
-X, --allocations | Allocation records without steps
-a, --allusers | Include all users where permitted
JobID / JobName / State | Job identifier, name and final state
ExitCode / DerivedExitCode | Batch exit status:signal and derived step exit status:signal
ReqTRES / AllocTRES | Requested and allocated resources
Elapsed / MaxRSS | Elapsed time and peak resident memory where recorded
Start / End / NodeList | Job timing and nodes`,{examples:['sacct -j 123,456 -o JobID,State,ExitCode,DerivedExitCode']});
 enrich('sinfo',`-l, --long | Detailed output
-t, --states=LIST | Filter node states
-a, --all | Include hidden partitions where permitted
-O, --Format=FIELDS | Named output fields
%N / %G / %t / %E | Node list, GRES, compact state and reason`,{examples:['sinfo -N -o "%N %G %t %E"']});
 enrich('scancel',`-s, --signal=SIGNAL | Send specified signal
-u, --user=USER | Filter user
-p, --partition=NAME | Filter partition
-t, --state=STATE | Filter job state
-n, --name=NAME | Filter job name
-i, --interactive | Ask before cancellation`);
 enrich('sacctmgr',`add user USER Account=ACCOUNT | Add user association with existing account
show assoc where user=USER | Inspect associations
show cluster | List clusters
-P, --parsable2 | Pipe-delimited output without trailing separator
-n, --noheader | Omit header`,{notes:'User, Account, Cluster and optionally Partition identify an association. Do not recreate existing entities unnecessarily.'});
 enrich('sacctmgr add user',`Cluster=NAME | Scope the association to a cluster
Partition=NAME | Optional partition-specific association
DefaultAccount=NAME | Set default account if authorized
QOS=LIST | Set allowed QoS if authorized`,{examples:['sacctmgr -i add user example Account=project']});
 enrich('sacctmgr show assoc',`User=NAME | Filter user
Account=NAME | Filter account
Cluster=NAME | Filter cluster
Partition=NAME | Filter partition
format=Cluster,Account,User,Partition,QOS | Choose columns`);
 enrich('sacctmgr show qos',`Name=NAME | Select QoS
format=Name,MaxTRESPJ,GrpTRES | Inspect per-job and aggregate limits
MaxTRESPJ | Display alias of MaxTRESPerJob`);
 enrich('sacctmgr modify qos',`MaxTRESPerJob=gres/gpu=COUNT | Set GPU limit per job
MaxTRESPU=gres/gpu=COUNT | Per-user TRES limit
MaxJobsPU=N | Maximum running jobs per user
Priority=N | QoS scheduling priority`,{notes:'GRES/TRES limits are not the physical GPU count.'});
 enrich('sacctmgr show cluster','format=FIELDS | Select columns',{summary:'Inspect accounting clusters'});
 enrich('sstat',`-j, --jobs=JOBID.STEPID | Select running job step
-a, --allsteps | Include all steps
-o, --format=FIELDS | Select statistics
-e, --helpformat | List fields`,{summary:'Show statistics for running job steps',examples:['sstat -j 123.batch -o JobID,MaxRSS,AveCPU']});
 enrich('sprio',`-j, --jobs=LIST | Filter job IDs
-l, --long | Detailed priority components
-w, --weights | Display configured weights`,{summary:'Inspect Slurm job priority factors'});
 enrich('sshare',`-A, --accounts=LIST | Filter accounts
-u, --users=LIST | Filter users
-l, --long | Include additional usage fields`,{summary:'Inspect Slurm fair-share usage'});
 enrich('slurmctld',`-V | Show version
-D | Run in foreground
-f FILE | Use explicit configuration file`,{summary:'Slurm controller daemon',notes:'Do not start a second controller on a running cluster.'});
 enrich('slurmdbd',`-V | Show version
-D | Run in foreground
-f FILE | Use explicit configuration file`,{summary:'Slurm accounting database daemon'});
 enrich('kubectl',`get TYPE -A | Query all namespaces for a namespaced resource
get TYPE -o yaml | Inspect resource manifest
explain TYPE.FIELD | Inspect resource schema
patch TYPE NAME --type=merge -p PATCH | Merge selected fields
wait --for=condition=Ready | Wait for readiness
exec POD -- COMMAND | Execute inside a container`,{notes:'ClusterPolicy is cluster-scoped. Namespace flags apply to namespaced resources.'});
 enrich('kubectl get',`--watch-only | Watch without initial list
-o wide | Include additional columns (for Pods, node and IP)
-o yaml | Display resource manifest
-o json | Display resource JSON
-o jsonpath=EXPR | Query resource fields
-A, --all-namespaces | Include all namespaces for namespaced resources`,{examples:['kubectl get pods -A -o wide','kubectl get nodes -o custom-columns=NAME:.metadata.name,GPU:.status.allocatable.nvidia\\.com/gpu']});
 enrich('kubectl wait',`--for=condition=Ready | Wait for Ready condition
--for=condition=Complete | Wait for Job Complete condition
--for=delete | Wait until object is deleted
--for=jsonpath=EXPR=VALUE | Wait for matching field value
--all | Select all resources of type
-l, --selector SELECTOR | Select matching resources`,{examples:['kubectl wait --for=condition=Ready pod/example -n default --timeout=120s']});
 enrich('kubectl patch',`--type=merge | JSON merge patch: preserve unspecified object fields; arrays are replaced
--type=json | JSON Patch operations with paths
--type=strategic | Strategic merge for supported built-in resources (not CRDs)
--dry-run=client|server | Preview without persisting
-o, --output FORMAT | Print result in yaml or json`,{notes:'Use merge or JSON patch for CRDs as appropriate. Patch only authorized fields.',examples:[`kubectl patch configmap example --type=merge -p '{"data":{"key":"value"}}'`]});
 enrich('kubectl edit',`--save-config | Save configuration annotation for later apply
--output-patch | Print patch after editing
--validate=strict|warn|ignore | Schema validation mode`,{notes:'Real kubectl opens KUBE_EDITOR or EDITOR. The offline lab may support patch instead.'});
 enrich('kubectl logs',`--all-containers=true | Include all containers
--since=DURATION | Restrict time window
--timestamps | Prefix timestamps
-l, --selector SELECTOR | Select Pods by labels
--prefix | Prefix Pod and container names`);
 enrich('kubectl apply',`--server-side | Apply using server-side field management
--field-manager NAME | Identify field manager
--dry-run=server | Server validation without persisting
--validate=strict|warn|ignore | Validate manifest`);
 enrich('kubectl run',`--command | Treat arguments after -- as container command, not args
--overrides JSON | Inline JSON overrides of generated Pod
--dry-run=server | Preview via API server
--rm | Delete Pod after attached run exits`,{examples:['kubectl run example --image=busybox --dry-run=client -o yaml --command -- sleep 3600']});
 enrich('kubectl explain',`--api-version VERSION | Select API group/version
--recursive | Expand nested schema`,{examples:['kubectl explain pod.spec.containers.resources','kubectl explain pod.spec.imagePullSecrets']});
 enrich('kubectl create secret docker-registry',`--append-hash | Append hash of Secret data to name
--dry-run=server | Validate with API server without persisting`,{notes:'Use the fictional lab token only in this offline simulator. Secret must be in the same namespace as the Pod.'});
 enrich('docker run',`--runtime NAME | Select registered runtime
--entrypoint COMMAND | Override image entrypoint
-e, --env KEY=VALUE | Set environment variable
-p, --publish HOST:CONTAINER | Publish a port
--network NAME | Select network
--ipc MODE | Set IPC namespace mode
--shm-size SIZE | Set /dev/shm size
--pull=always|missing|never | Image pull policy
--restart POLICY | Set container restart policy`,{notes:'--rm removes the exited container, not the image. GPU requests require working host runtime integration.'});
 enrich('docker image inspect',`-f, --format TEMPLATE | Format metadata with Go template`,{examples:[`docker image inspect --format '{{.Architecture}}' IMAGE`]});
 enrich('docker image rm','-f, --force | Force image removal where allowed',{summary:'Remove local image references'});
 enrich('docker image tag','SOURCE_IMAGE TARGET_IMAGE | Assign another image tag',{summary:'Tag a local image'});
 enrich('docker context','ls | List contexts',{summary:'Manage Docker endpoints'});
 enrich('docker context ls','--format TEMPLATE | Customize display',{summary:'List Docker contexts'});
 enrich('docker stats','--no-stream | Display a single sample',{summary:'Display running container resource use'});
 enrich('docker system df','-v, --verbose | Show detailed disk usage',{summary:'Inspect Docker disk usage'});
 enrich('crictl',`--runtime-endpoint ENDPOINT | CRI runtime socket
--image-endpoint ENDPOINT | CRI image socket
--timeout SECONDS | RPC timeout
--config FILE | crictl config path`,{notes:'crictl uses CRI; ctr uses native containerd namespaces.'});
 enrich('crictl exec',`-i, --stdin | Keep stdin open
-t, --tty | Allocate terminal
CONTAINER COMMAND [ARGS] | Execute in running container`,{summary:'Run a command in a CRI container'});
 enrich('crictl version','--help | Display command options',{summary:'Inspect CRI runtime version'});
 enrich('nvidia-smi',`-pm, --persistence-mode=0|1 | Set persistence mode on supported GPUs
-mig, --multi-instance-gpu=0|1 | Configure MIG mode on supported GPUs
-l, --loop=SECONDS | Repeat query
-lms, --loop-ms=MILLISECONDS | Repeat query in milliseconds
--query-gpu=FIELDS | Select GPU attributes
--query-compute-apps=FIELDS | Select active compute process attributes`,{notes:'MIG mode changes and other administrative settings require authorization and may require idle GPUs.'});
 enrich('nvidia-smi mig',`-lcip | List compute instance profiles
-ci CI_ID | Select compute instance
-dci | Destroy selected compute instances
-dgi | Destroy selected GPU instances`,{notes:'MIG support, profile names and IDs depend on hardware. Use -cci -gi 3,5 -i 1 to create default CIs in existing GIs 3 and 5 on GPU 1. Destruction requires idle instances and authorization.'});
 enrich('nvidia-smi dmon',`-i GPU | Select GPU indexes
-s GROUPS | Metric groups
-d SECONDS | Sample interval
-c COUNT | Number of samples`,{summary:'Monitor GPU metrics periodically'});
 enrich('nvidia-smi pmon',`-i GPU | Select GPU indexes
-s GROUPS | Metric groups
-d SECONDS | Sample interval
-c COUNT | Number of samples`,{summary:'Monitor GPU processes periodically'});
 enrich('nvidia-smi topo',`-p2p CAPABILITY | Display peer-to-peer capability matrix (r/w/n/a/p where supported)\n-p -i GPU1,GPU2 | Display PCIe path between devices`);
 enrich('dcgmi health',`-s m | Memory watches
-s n | NVLink watches
-s p | PCIe watches
--clear | Clear configured watches`,{notes:'Health checks retained background samples; diag performs active tests.'});
 enrich('dcgmi discovery',`-l | List GPU entities
-a | Include supported inactive entities`);
 enrich('dcgmi stats',`-s JOB_ID | Start job accounting
-x JOB_ID | Stop job accounting
-j JOB_ID | Report job accounting`,{notes:'Job identifiers are labels for DCGM accounting, not necessarily Slurm JobIDs.'});
 enrich('dcgmi fieldgroup',`-l, --list | List field groups
-c, --create NAME | Create field group
-f, --fieldIds LIST | Select metric field IDs`,{summary:'Manage DCGM field groups; options vary by version'});
 enrich('dcgmi modules',`-l, --list | List DCGM modules`,{summary:'Inspect DCGM modules'});
 enrich('nvidia-container-cli',`--version | Display version
info | List available GPUs and driver information`,{summary:'NVIDIA container library command-line interface'});
 enrich('nvidia-container-cli info','--help | Display info options',{summary:'Inspect NVIDIA container device and driver information'});
 enrich('journalctl',`-k, --dmesg | Show kernel messages
-b, --boot | Select boot
-u, --unit UNIT | Filter systemd unit
-p, --priority LEVEL | Filter severity
--since TIME / --until TIME | Time range
-f, --follow | Stream new entries
-n, --lines=N | Limit recent entries`,{examples:['journalctl -k -n 50','journalctl -u containerd --no-pager']});
 enrich('systemctl',`--failed | List failed units
--no-pager | Avoid interactive pager
is-active UNIT | Check active state
is-enabled UNIT | Check boot enablement
list-dependencies UNIT | List unit dependencies`,{notes:'Restart the relevant service only when authorized; inspect journal logs first.'});
 enrich('systemctl list-dependencies','--reverse | Show reverse dependencies',{summary:'Inspect systemd unit dependencies'});
 enrich('modinfo',`-F, --field FIELD | Show selected module metadata field
-n, --filename | Show module file location`,{examples:['modinfo -F version nvidia']});
 enrich('modprobe','-n, --dry-run | Preview module operation');
 enrich('lfs getstripe','-d, --directory | Show directory default layout rather than contents',{notes:'Default layout affects future files, not existing file layouts.'});
 enrich('lfs setstripe','-p, --pool POOL | Select OST pool');
 enrich('iostat',`-y | Omit initial report since boot when interval is given
-t | Display timestamps`,{notes:'Local block I/O statistics do not directly measure remote Lustre metadata operations.'});
 enrich('sacctmgr modify account',`GrpTRES=node=COUNT | Set aggregate allocated node limit for account
GrpTRES=gres/gpu=COUNT | Set aggregate GPU limit for account
QOS=LIST | Change allowed QoS if authorized`,{notes:'Account limits are inherited through accounting associations; preserve unrelated settings.'});
 enrich('sacctmgr show assoc',`GrpTRES | Aggregate tracked resource limit
MaxTRESPJ | Per-job tracked resource limit`);
 enrich('cmsh',`assign ROLE | Assign an existing role in a roles submode
append PROPERTY VALUE | Append to an existing list without replacing members
modified | Inspect staged changes before committing
commit | Persist staged changes
refresh | Reload selected object
interfaces / roles / genericresources | Context-dependent submodes
jobqueue / labelsets | Context-dependent submodes for WLM or Kubernetes`,{notes:'Use context help inside cmsh. Available objects, properties and modes vary with BCM version, installed modules and scenario.'});
 enrich('lfs pool_list','MOUNTPOINT | List pools for a mounted Lustre filesystem');
 // Real manuals use the top-level command; nested help is a convenient offline index.
 for(const key of ['scontrol update','scontrol show job','sacctmgr add user','sacctmgr modify qos'])docs.get(key).notes=[docs.get(key).notes,'This nested page is an offline index; on real Slurm use man '+key.split(' ')[0]+' for full parameter documentation.'].filter(Boolean).join(' ');
 // Make all documented direct descendants discoverable at every parent. Synthesize missing intermediate help pages only, not executable commands.
 for(const key of [...docs.keys()]){let parts=key.split(' ');for(let i=1;i<parts.length;i++){let parent=parts.slice(0,i).join(' ');if(!docs.has(parent))add(parent,'Command family: '+parent,'',parent+' SUBCOMMAND [OPTIONS]');}}
 const children=new Map();for(const [key,d] of docs){let i=key.lastIndexOf(' ');if(i<0)continue;let parent=key.slice(0,i),name=key.slice(i+1);if(!children.has(parent))children.set(parent,[]);children.get(parent).push([name,d.summary]);}
 for(const [key,d] of docs){if(key.startsWith('kubectl '))augment(key,[['-n, --namespace NS','Namespace scope for namespaced resources'],['--context NAME','Kubeconfig context']]);}

 const aliases={'ctr images list':'ctr images ls','ctr image ls':'ctr images ls','docker image list':'docker image ls','kubectl get nodes':'kubectl get','kubectl get pods':'kubectl get','kubectl get pod':'kubectl get','kubectl get node':'kubectl get','kubectl get ds':'kubectl get','kubectl get jobs':'kubectl get','kubectl get job':'kubectl get','kubectl get deployment':'kubectl get','kubectl get clusterpolicy':'kubectl get','kubectl describe node':'kubectl describe','kubectl describe pod':'kubectl describe','kubectl describe job':'kubectl describe','sacctmgr list':'sacctmgr show','nvidia-smi nvlink status':'nvidia-smi nvlink','vim':'vi','kubectl create ns':'kubectl create namespace','kubectl create deploy':'kubectl create deployment','kubectl create sa':'kubectl create serviceaccount','kubectl create cm':'kubectl create configmap','kubectl create svc':'kubectl create service','kubectl create cj':'kubectl create cronjob','kubectl top nodes':'kubectl top node','kubectl top pods':'kubectl top pod','docker container list':'docker container ls','ctr containers list':'ctr containers ls','ctr tasks list':'ctr tasks ls','ctr namespaces list':'ctr namespaces ls'};
 function canonical(key){if(aliases[key])return aliases[key];if(key==='sacctmgr show association'||key==='sacctmgr list association')return 'sacctmgr show assoc';if(key==='scontrol show nodes')return 'scontrol show node';if(key==='scontrol show jobs'||key==='scontrol show jobid')return 'scontrol show job';if(key==='scontrol show partitions')return 'scontrol show partition';if(key.startsWith('kubectl-')){let candidate=key.replace(/-/g,' ');if(docs.has(candidate))return candidate;}for(const [a,b] of Object.entries(aliases).sort((x,y)=>y[0].length-x[0].length))if(key.startsWith(a+' ')&&docs.has(b+key.slice(a.length)))return b+key.slice(a.length);return key;}
 function resolve(key){return docs.get(canonical(key))}
 function text(key,manual=false){let d=resolve(key);if(!d)return null;let rows=d.rows.map(([a,b])=>[a,b||gloss[a]||(/^(?:get|show|list|describe|explain|apply|create|patch|edit|logs|rollout|wait|set|update|ping|reconfigure|info|ps|pods|images|file|clone|synclog|imageupdate|device|category|softwareimage|configurationoverlay|wlm|kubernetes|mount|stat|chmod|chown)\b/.test(a)?'Command or argument for '+a.split(/\s/)[0]:'Select or supply the indicated argument')]);if(!rows.some(r=>r[0]==='--help'||r[0].includes('--help,')))rows.push(['--help','Display this command reference']);let width=Math.min(62,Math.max(12,...rows.map(r=>r[0].length)));return (manual?'NAME\n    '+key+' - ':'')+d.summary+'\n\nUsage: '+d.usage+(children.has(canonical(key))?'\n\nAvailable subcommands:\n'+children.get(canonical(key)).map(([name,summary])=>'  '+name.padEnd(24)+' '+summary).join('\n')+'\n\nUse '+canonical(key)+' SUBCOMMAND --help for details.':'')+'\n\nOptions / commands:\n'+rows.map(([a,b])=>a.length>width?'  '+a+'\n  '+' '.repeat(width+2)+b:'  '+a.padEnd(width)+'  '+b).join('\n')+(d.examples?.length?'\n\nExamples:\n'+d.examples.map(s=>'  '+s).join('\n'):'')+(d.notes?'\n\nNotes: '+d.notes:'')+'\n\n[Offline reference subset; real CLI versions and modeled execution may differ.]';}
 const safeShort=new Set(['docker','ctr','crictl','kubectl','dcgmi','runai','ngc','nvidia-smi','nvidia-ctk','cmsh','cm-kubernetes-setup','srun','sbatch','scontrol','sacctmgr','cmha','nvsm']);
 function query(c){let raw=c.trim().replace(/^sudo\s+(?=[\w.])/,'');let man=raw.match(/^man\s+(?:[1-9]\s+)?([\w.-]+(?:\s+[\w.-]+)*)$/);if(man&&!man[1].startsWith('-'))return {key:man[1],manual:true};if(raw==='scontrol help')return {key:'scontrol'};let match=raw.match(/^(.*?)\s+(--help|-h)$/);if(!match)return null;let parts=match[1].split(/\s+/);if(match[2]==='-h'&&!safeShort.has(parts[0]))return null;let root=parts[0],key=parts.filter((p,i)=>i===0||!p.startsWith('-')).join(' ');if(['kubectl','ctr','sacctmgr'].includes(root))key=match[1].replace(/(?:^|\s)(?:-n|--namespace|--context|--kubeconfig)(?:=|\s+)\S+/g,' ').replace(/(?:^|\s)(?:-i|--immediate)(?=\s|$)/g,' ').replace(/\s+/g,' ').trim();if(!/^[\w.-]+(?:\s+[\w.-]+)*$/.test(key))return null;return {key};}
 function wrap(q,m){if(m.__r1466Help)return m;const old=m.run.bind(m);m.__r1466Help=true;m.run=c=>{if(m.loginPending?.())return old(c);let raw=c.trim();if(m.prompt().startsWith('[')){if(raw==='--help')return old('help');return old(c);}if(raw==='help'||raw==='?'){let roots=[...new Set([...docs.keys()].map(k=>k.split(' ')[0]))].sort();return {out:'Offline lab command reference\n\n'+roots.map(k=>'  '+k.padEnd(23)+' '+docs.get(k)?.summary).join('\n')+'\n\nUse COMMAND --help, COMMAND SUBCOMMAND --help or man COMMAND. Execution is limited to the current scenario.',error:false};}let pipe=raw.match(/^(.*?)\s*\|\s*grep\s+(-i\s+)?["']?([\w.=-]+)["']?\s*$/);let ask=query(pipe?pipe[1]:raw);if(ask){let k=ask.key;let t=text(k,ask.manual);if(!t){let parts=k.split(' ');while(parts.length>1&&!t){parts.pop();if(['sacctmgr show','sacctmgr add','sacctmgr modify','scontrol show','kubectl get','kubectl describe'].includes(parts.join(' ')))t=text(parts.join(' '),ask.manual);}}if(t){if(pipe){let target=pipe[3],ins=!!pipe[2];t=t.split('\n').filter(l=>(ins?l.toLowerCase():l).includes(ins?target.toLowerCase():target)).join('\n');}return {out:t,error:false};} }return old(c);};return m;}
 return {wrap,text,keys:()=>[...docs.keys()]};
})();
