
/* ---------- blended illustrative unit rates (USD, monthly unless noted) ---------- */
const RATE = {
  vcpu: 24,           // per vCPU / month (steady compute)
  ram: 3.4,           // per GB RAM / month
  block: 0.11,        // DB block storage per GB / month
  object: 0.022,      // object storage per GB / month
  egress: 0.085,      // per GB outbound
  lb: 20,             // per load balancer / month
  cache: 5.2,         // managed cache per GB / month
  log: 0.34,          // observability per GB ingested
  monBase: 18,        // monitoring base
  apmHost: 31,         // tracing / APM, per monitored host · month
  metricCustom: 0.05,  // custom metric, per metric · month
  logRetainPerGBMonth: 0.10, // retained log storage, per GB · month (hot)
  syntheticPerMonth: 5, // synthetic uptime/API check, per monitor · month
  wafBase: 8,         // WAF base
  wafPerM: 0.6,       // WAF per million requests
  ddos: 3000,         // managed DDoS flat (enterprise)
  managedDbPremium: 1.4,
  backupPerGB: 0.025, // snapshot storage per GB / month
  iops: 0.005,        // provisioned IOPS above baseline, per IOPS / month
  objArchive: 0.004,  // archive/cold object storage per GB / month
  objOpsPerM: 0.4,    // object operations, per million requests
  interAZ: 0.02,      // cross-AZ / internal transfer per GB
  interRegion: 0.02,  // cross-region replication transfer per GB
  natGwHour: 0.045,    // NAT gateway, per hour
  natGwPerGB: 0.045,   // NAT gateway data processed, per GB
  ipv4Hour: 0.005,     // public IPv4 address, per hour
  vpcEndpointHour: 0.01, // PrivateLink / VPC endpoint, per hour
  vpnHour: 0.05,       // VPN / interconnect tunnel, per hour
  apiGwPerM: 3.0,      // API Gateway, per million requests
  dnsZone: 0.50,       // managed DNS hosted zone, per month
  dnsPerMQuery: 0.40,  // DNS, per million queries
  lbProcessPerGB: 0.008, // load-balancer data processing (LCU proxy), per GB
  cdnPerGB: 0.07,      // CDN delivery, per GB
  cdnPerMReq: 0.75,    // CDN, per million requests
  lambdaPerM: 0.20,    // serverless invocations, per million
  lambdaGBsec: 0.0000166667, // serverless compute, per GB-second
  provConcGBhr: 0.015, // provisioned concurrency, per GB-hour
  k8sControlPlane: 73, // managed Kubernetes control plane, per cluster · month
  registryPerGB: 0.10, // container registry storage, per GB · month
  cicdPerMin: 0.008,   // CI/CD build, per minute
  msgPerM: 0.45,       // queue/topic messages, per million
  streamPerGB: 0.08,   // streaming ingest, per GB
  kafkaBrokerHour: 0.21, // Kafka / MSK broker, per hour
  etlPerHour: 0.44,    // ETL / processing, per DPU / vCPU-hour
  whStoragePerGB: 0.023, // warehouse storage, per GB · month
  whPerTBScanned: 6.25, // warehouse on-demand query, per TB scanned
  fileStoragePerGB: 0.30, // shared / file storage (EFS/FSx standard), per GB · month
  secrets: 45,        // secrets manager (vault) base
  kmsBase: 60,        // key management base
  encPerGB: 0.01,     // envelope-encryption overhead per GB at rest
  vulnscan: 180,      // vulnerability scanning platform
  pentest: 1500,      // penetration testing, amortised monthly
  complianceTool: 600, // continuous-compliance monitoring platform
  vectorPerGB: 0.33,   // managed vector index storage per GB / mo
  vectorPerMQuery: 4,  // per million vector queries
  vectorPerMWrite: 6,  // per million vector inserts/updates
  aiObs: 250           // AI observability / tracing platform base
};
// GPU on-demand $/hr (illustrative blended)
const GPU_RATE = {t4:0.53, l4:0.70, a10g:1.0, 'a100-40':2.5, 'a100-80':3.5, h100:4.5, h200:6.0};
const GPU_MEM = {t4:16, l4:24, a10g:24, 'a100-40':40, 'a100-80':80, h100:80, h200:141};   // GB VRAM
// LLM model catalog — illustrative public list prices [$/1M input, $/1M output]
const MODELS = [
  {slug:'gemini-flash', name:'Gemini 2.5 Flash', in:0.15, out:0.60},
  {slug:'gpt-mini',     name:'GPT-4.1 mini',     in:0.40, out:1.60},
  {slug:'claude-haiku', name:'Claude Haiku',     in:0.80, out:4.00},
  {slug:'gpt',          name:'GPT-4.1',          in:2.00, out:8.00},
  {slug:'gemini-pro',   name:'Gemini 2.5 Pro',   in:1.25, out:10.00},
  {slug:'claude-sonnet',name:'Claude Sonnet',    in:3.00, out:15.00},
  {slug:'gpt-frontier', name:'GPT frontier / o-series', in:15.00, out:60.00},
  {slug:'claude-opus',  name:'Claude Opus',      in:15.00, out:75.00},
  {slug:'llama-self',   name:'Llama / Mistral (self-hosted)', in:0, out:0},
  {slug:'custom',       name:'Custom (manual price)', in:null, out:null}
];
const MODEL_PRICE = {}; MODELS.forEach(m=>MODEL_PRICE[m.slug]=[m.in,m.out]);
const MODEL_NAME = {}; MODELS.forEach(m=>MODEL_NAME[m.slug]=m.name);
const GPU_NAME = {t4:'T4', l4:'L4', a10g:'A10G', 'a100-40':'A100 40GB', 'a100-80':'A100 80GB', h100:'H100', h200:'H200'};
// commitment plan rate (fraction of on-demand) and upfront sweetener
const PLAN_RATE = {ondemand:1.0, sp1:0.72, sp3:0.54, ri1:0.66, ri3:0.50};
const UPFRONT = {none:1.0, partial:0.985, all:0.97};
let SPOT_RATE = 0.35;
// support plan: [rate on cloud spend, monthly minimum]
const SUPPORT = {none:[0,0], developer:[0.03,29], business:[0.10,100], enterprise:[0.06,5500]};const state = {scenario:1, autoConc:true, horizonMonths:12, horizonCustom:false,
  components:[{id:1, name:'Web app', type:'web', share:100, proc:40, ram:4, stack:'node', arch:'x86', hit:0, async:0, respsize:50}],
  databases:[{id:1, name:'Primary database', engine:'postgresql', mode:'managed', size:500, tier:'ssd', iops:3000, ha:true, replicas:false, share:100}],
  flags:{waf:true,ddos:false,siem:false,secrets:false,kms:false,vulnscan:false,pentest:false,rerank:false,hybrid:false,aiobs:false},
  ai:{simple:false,inference:false,rag:false,multimodal:false,selfhost:false,training:false,ops:false}, compliance:{}, envs:{prod:1}};
function slugify(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');}
const DB_CATALOG = [
  {g:'Relational — open source', m:1.0, items:['PostgreSQL','MySQL','MariaDB','Percona Server','SQLite']},
  {g:'Relational — commercial', m:2.2, items:['Oracle Database','Microsoft SQL Server','IBM Db2','SAP HANA']},
  {g:'Cloud-managed relational', m:1.3, items:['Amazon RDS','Amazon Aurora','Google Cloud SQL','AlloyDB','Azure SQL Database']},
  {g:'Distributed SQL (NewSQL)', m:1.5, items:['CockroachDB','YugabyteDB','Google Cloud Spanner','TiDB','PlanetScale','Vitess']},
  {g:'Document', m:1.1, items:['MongoDB','Amazon DynamoDB','Azure Cosmos DB','Couchbase','Apache CouchDB','RavenDB','Firebase Firestore']},
  {g:'Key-value / in-memory', m:0.9, items:['Redis','Valkey','Memcached','KeyDB','DragonflyDB','Aerospike','Riak KV','etcd']},
  {g:'Wide-column', m:1.15, items:['Apache Cassandra','ScyllaDB','Amazon Keyspaces','Apache HBase','Google Bigtable']},
  {g:'Time-series', m:1.05, items:['InfluxDB','TimescaleDB','QuestDB','Amazon Timestream','VictoriaMetrics','Prometheus']},
  {g:'Search', m:1.3, items:['Elasticsearch','OpenSearch','Apache Solr','Typesense','Meilisearch','Algolia']},
  {g:'Vector', m:1.25, items:['Pinecone','Weaviate','Milvus','Qdrant','Chroma','pgvector','Vespa']},
  {g:'Graph', m:1.3, items:['Neo4j','Amazon Neptune','JanusGraph','TigerGraph','Dgraph','ArangoDB']},
  {g:'Analytics / warehouse (OLAP)', m:1.7, items:['Snowflake','Google BigQuery','Amazon Redshift','ClickHouse','Apache Druid','Apache Pinot','Databricks','DuckDB','Vertica','Greenplum','Azure Synapse']}
];
const DBMULT={}; DB_CATALOG.forEach(grp=>grp.items.forEach(n=>{ DBMULT[slugify(n)]=grp.m; }));
const DB_KV=new Set(); DB_CATALOG.forEach(grp=>{ if(/key-value|in-memory/i.test(grp.g)) grp.items.forEach(n=>DB_KV.add(slugify(n))); });
const ENGINE_NAME={}; DB_CATALOG.forEach(grp=>grp.items.forEach(n=>{ ENGINE_NAME[slugify(n)]=n; }));
const DBMODE = {managed:1.4, self:1.0, serverless:1.55};            // operating-model premium
const CACHE_ENGINE = {redis:1.0, valkey:0.95, memcached:0.8, keydb:0.9, dragonfly:1.0, hazelcast:1.3, none:0};
const STORAGE_TIER = {ssd:1.0, iops:2.4, hdd:0.4};   // DB block-storage cost multiplier
const DR_STRATEGY = {backup:0, pilot:0.15, warm:0.6, hot:1.0};   // standby fraction of prod compute
const BACKUP_FREQ = {daily:1.0, '6h':1.3, hourly:1.8, continuous:2.5};
// compliance frameworks — [display name, amortised monthly cost: audit + control tooling]
const COMPLIANCE = [
  {slug:'soc2',     name:'SOC 2 (Type II)',        cost:1000},
  {slug:'iso27001', name:'ISO/IEC 27001',          cost:1200},
  {slug:'iso27017', name:'ISO 27017 / 27018 (cloud + privacy)', cost:500},
  {slug:'pcidss',   name:'PCI DSS',                cost:1500},
  {slug:'hipaa',    name:'HIPAA',                  cost:1000},
  {slug:'hitrust',  name:'HITRUST CSF',            cost:2000},
  {slug:'gdpr',     name:'GDPR',                   cost:600},
  {slug:'ccpa',     name:'CCPA / CPRA',            cost:400},
  {slug:'fedramp',  name:'FedRAMP',                cost:8000},
  {slug:'fisma',    name:'FISMA',                  cost:2500},
  {slug:'nist',     name:'NIST 800-53 / CSF',      cost:1500},
  {slug:'cmmc',     name:'CMMC (DoD)',             cost:2200},
  {slug:'sox',      name:'SOX (ITGC)',             cost:1200},
  {slug:'glba',     name:'GLBA',                   cost:700},
  {slug:'ferpa',    name:'FERPA',                  cost:500},
  {slug:'csastar',  name:'CSA STAR',               cost:400},
  {slug:'cyberess', name:'Cyber Essentials Plus (UK)', cost:300},
  {slug:'pipeda',   name:'PIPEDA (Canada)',        cost:400},
  {slug:'lgpd',     name:'LGPD (Brazil)',          cost:400},
  {slug:'dora',     name:'DORA (EU financial)',    cost:1500},
  {slug:'residency',name:'Data residency / sovereignty', cost:800}
];
const COMPLIANCE_COST = {}; COMPLIANCE.forEach(c=>COMPLIANCE_COST[c.slug]=c.cost);
const COMPLIANCE_NAME = {}; COMPLIANCE.forEach(c=>COMPLIANCE_NAME[c.slug]=c.name);
const SLA = {'99':{comp:1,lb:1},'99.9':{comp:1.5,lb:2},'99.99':{comp:2,lb:3}};
const APP_DEFAULT = {web:{proc:40,ram:4},api:{proc:25,ram:3},data:{proc:120,ram:8},rt:{proc:60,ram:6},ai:{proc:200,ram:8}};
const APPNAME = {web:'Web app',api:'REST API',data:'Data service',rt:'Real-time',ai:'AI inference'};
const STACKNAME = {node:'Node.js',python:'Python',java:'Java/JVM',dotnet:'.NET',go:'Go/Rust',ruby:'Ruby/PHP',other:'runtime'};
const STACK = {node:1.0, python:1.2, java:1.0, dotnet:0.95, go:0.8, ruby:1.25, other:1.0};   // rough compute-efficiency factor

const CATS = [
  {key:'compute', name:'Compute fleet', color:'#b5613e'},
  {key:'database', name:'Database tier', color:'#5e6e7e'},
  {key:'cache',    name:'Cache',         color:'#8a5d6b'},
  {key:'object',   name:'Object storage',color:'#7c7a45'},
  {key:'data',     name:'Messaging & analytics',color:'#5e8a7e'},
  {key:'network',  name:'Network / egress',color:'#c2913c'},
  {key:'monitor',  name:'Observability', color:'#9a8a5e'},
  {key:'security', name:'Security',       color:'#a84b3c'},
  {key:'ai',       name:'AI / ML', color:'#6b5b8a'},
  {key:'dr',       name:'Backup / DR',    color:'#4f6b6e'}
];

const $=id=>document.getElementById(id);
const num=id=>parseFloat($(id).value)||0;
// Phase 7 — multi-currency / FX (illustrative rates vs USD)
const FX = {
  USD:{sym:'$',rate:1}, EUR:{sym:'€',rate:0.92}, GBP:{sym:'£',rate:0.79},
  INR:{sym:'₹',rate:83}, JPY:{sym:'¥',rate:157}, AUD:{sym:'A$',rate:1.52},
  CAD:{sym:'C$',rate:1.37}, SGD:{sym:'S$',rate:1.35}, BRL:{sym:'R$',rate:5.4}
};
let CUR = {code:'USD', sym:'$', rate:1};
const fmt=n=>CUR.sym+Math.round(n*CUR.rate).toLocaleString('en-US');
const fmtP=n=>{ n*=CUR.rate; return n>=100? CUR.sym+n.toFixed(0) : n>=1? CUR.sym+n.toFixed(2) : CUR.sym+n.toFixed(3); };

/* ---------- core model ---------- */
// Phase 1 — region price indices (illustrative, relative to US-East = 1.00) + EU set for residency notes
const REGIONS = {
  use1:{n:'US East · N. Virginia', m:1.00}, usw2:{n:'US West · Oregon', m:1.02}, cac1:{n:'Canada · Central', m:1.04},
  euw1:{n:'EU West · Ireland', m:1.08}, uks1:{n:'UK South · London', m:1.10}, euc1:{n:'EU Central · Frankfurt', m:1.11},
  aps3:{n:'Asia Pacific · Mumbai', m:1.12}, apse2:{n:'Asia Pacific · Sydney', m:1.15}, aps1:{n:'Asia Pacific · Singapore', m:1.16},
  apne1:{n:'Asia Pacific · Tokyo', m:1.18}, mec1:{n:'Middle East · UAE', m:1.20}, sae1:{n:'South America · São Paulo', m:1.28}
};
const REGION_EU = ['euw1','euc1','uks1'];

/* ===================================================================
   Admin-configured rates from the server (window.CUMULUS_RATES).
   This overlays every admin-editable group onto the in-memory catalog
   in place, and rebuilds the derived lookup maps. It runs after all
   constants and their derived maps are defined, and before the engine
   computes — so admin prices become the page defaults, while a
   visitor's on-page edits still layer on top.
   =================================================================== */
(function applyAdminRates(){
  try {
    var R = window.CUMULUS_RATES || {};
    function deepAssign(dst, src){
      if (!src || typeof src !== 'object' || !dst) return;
      for (var k in src){
        var v = src[k];
        if (v && typeof v === 'object' && !Array.isArray(v) && dst[k] && typeof dst[k] === 'object'){
          deepAssign(dst[k], v);
        } else if (v !== null && v !== undefined){
          dst[k] = v;
        }
      }
    }

    // flat number maps and nested object maps
    deepAssign(RATE, R.rate);
    deepAssign(GPU_RATE, R.gpu_rate);
    deepAssign(GPU_MEM, R.gpu_mem);
    deepAssign(PLAN_RATE, R.plan_rate);
    deepAssign(UPFRONT, R.upfront);
    deepAssign(DBMODE, R.db_mode);
    deepAssign(CACHE_ENGINE, R.cache_engine);
    deepAssign(STORAGE_TIER, R.storage_tier);
    deepAssign(DR_STRATEGY, R.dr_strategy);
    deepAssign(BACKUP_FREQ, R.backup_freq);
    deepAssign(STACK, R.stack);
    deepAssign(SUPPORT, R.support);
    deepAssign(SLA, R.sla);
    deepAssign(APP_DEFAULT, R.app_default);
    deepAssign(FX, R.fx);
    deepAssign(REGIONS, R.regions);

    // scalar
    if (R.spot_rate !== undefined && R.spot_rate !== null) SPOT_RATE = +R.spot_rate;

    // LLM token prices — overlay by slug, then rebuild MODEL_PRICE / MODEL_NAME
    if (Array.isArray(R.models)){
      var mp = {}; R.models.forEach(function(m){ mp[m.slug] = m; });
      MODELS.forEach(function(m){
        var o = mp[m.slug];
        if (o){ if (o.in != null) m.in = o.in; if (o.out != null) m.out = o.out; }
      });
      for (var k1 in MODEL_PRICE) delete MODEL_PRICE[k1];
      for (var k2 in MODEL_NAME) delete MODEL_NAME[k2];
      MODELS.forEach(function(m){ MODEL_PRICE[m.slug] = [m.in, m.out]; MODEL_NAME[m.slug] = m.name; });
    }

    // datastore group multipliers — overlay by group name, rebuild DBMULT
    if (Array.isArray(R.db_catalog)){
      var gm = {}; R.db_catalog.forEach(function(g){ gm[g.g] = g.m; });
      DB_CATALOG.forEach(function(g){ if (gm[g.g] != null) g.m = gm[g.g]; });
      for (var k3 in DBMULT) delete DBMULT[k3];
      DB_CATALOG.forEach(function(grp){ grp.items.forEach(function(n){ DBMULT[slugify(n)] = grp.m; }); });
    }

    // compliance framework costs — overlay by slug, rebuild COMPLIANCE_COST
    if (Array.isArray(R.compliance)){
      var cc = {}; R.compliance.forEach(function(c){ cc[c.slug] = c.cost; });
      COMPLIANCE.forEach(function(c){ if (cc[c.slug] != null) c.cost = cc[c.slug]; });
      for (var k4 in COMPLIANCE_COST) delete COMPLIANCE_COST[k4];
      COMPLIANCE.forEach(function(c){ COMPLIANCE_COST[c.slug] = c.cost; });
    }
  } catch (e) { /* on any issue, fall back to the built-in defaults */ }
})();

function model(extraDbGB, scenarioOverride){
  const scn = scenarioOverride ?? state.scenario;
  const pm = 1;
  // blended compute rate: committed coverage at plan rate, remainder split between spot and on-demand
  const planRate = (PLAN_RATE[$('pricing').value] ?? 1) * (UPFRONT[$('upfront').value] || 1);
  const cov = Math.min(1, Math.max(0, num('commitcov')/100));
  const spot = Math.min(1, Math.max(0, num('spotcov')/100));
  const pricing = cov*planRate + (1-cov)*(spot*SPOT_RATE + (1-spot)*1);
  const util = Math.min(.9,Math.max(.2, num('util')/100));

  // demand inputs scaled by scenario
  const concurrent = num('concurrent')*scn;
  const dau = num('dau')*scn;
  const registered = num('registered');
  const rpm = num('rpm');
  const rps = concurrent*rpm/60;

  const sla = SLA[$('sla').value];

  // compute fleet — sum across all workload components, each with its own profile
  let prov=0, ram=0, compute=0, effRps=0; const comps=[];
  (state.components||[]).forEach(c=>{
    const stackF = STACK[c.stack] || 1;
    const archF  = c.arch==='arm' ? 0.85 : 1;
    const hit    = Math.min(.95, Math.max(0, (c.hit||0)/100));
    const asyncF = 1 + Math.max(0, (c.async||0)/100);
    const share  = Math.max(0, (c.share!=null?c.share:100)/100);
    const cEff   = rps*share*(1-hit);
    const busy   = cEff*((c.proc||0)/1000)*stackF*asyncF;
    let p = Math.max(2, Math.ceil(busy/util));
    p = Math.ceil(p*sla.comp);
    const r = p*(c.ram||4);
    const cost = (p*RATE.vcpu + r*RATE.ram)*pm*pricing*archF;
    prov+=p; ram+=r; compute+=cost; effRps+=cEff;
    comps.push({name:c.name||APPNAME[c.type]||'service', type:c.type, prov:p, ram:r, cost, arch:c.arch, stack:c.stack, hit, async:c.async||0, share:c.share, respKB:c.respsize||0});
  });
  if(!comps.length){ prov=2; ram=8; compute=(2*RATE.vcpu+8*RATE.ram)*pm*pricing; }
  // Phase 4 — platform overhead (serverless, k8s, registry, CI/CD)
  const srvInvoke = ($('srvinvoke') ? num('srvinvoke') : 0)*scn;   // millions / month
  const srvDur    = $('srvdur') ? num('srvdur') : 0;               // ms
  const srvMem    = $('srvmem') ? num('srvmem') : 0;               // MB
  const srvProv   = $('srvprov') ? num('srvprov') : 0;             // provisioned concurrency GB
  const k8sClusters = $('k8s') ? num('k8s') : 0;
  const registryGB  = $('registry') ? num('registry') : 0;
  const cicdMin     = $('cicd') ? num('cicd') : 0;
  const srvGBsec = srvInvoke*1e6*(srvDur/1000)*(srvMem/1024);
  const serverlessCost = (srvInvoke*RATE.lambdaPerM + srvGBsec*RATE.lambdaGBsec + srvProv*730*RATE.provConcGBhr)*pm;
  const k8sCost = k8sClusters*RATE.k8sControlPlane;
  const registryCost = registryGB*RATE.registryPerGB;
  const cicdCost = cicdMin*RATE.cicdPerMin;
  const platform = serverlessCost + k8sCost + registryCost + cicdCost;
  compute += platform;
  // Phase 5 — data & messaging services
  const HRS2 = 730;
  const msgM      = ($('msgmsgs') ? num('msgmsgs') : 0)*scn;     // millions / month
  const streamGB  = ($('streamgb') ? num('streamgb') : 0)*scn;   // GB / month ingested
  const kafkaBrokers = $('kafka') ? num('kafka') : 0;
  const etlHrs    = $('etlhours') ? num('etlhours') : 0;         // processing hours / month
  const whStoreGB = $('whstore') ? num('whstore') : 0;          // warehouse storage GB
  const whScanTB  = ($('whscan') ? num('whscan') : 0)*scn;       // TB scanned / month
  const msgCost = msgM*RATE.msgPerM;
  const streamCost = streamGB*RATE.streamPerGB;
  const kafkaCost = kafkaBrokers*RATE.kafkaBrokerHour*HRS2;
  const etlCost = etlHrs*RATE.etlPerHour;
  const whStoreCost = whStoreGB*RATE.whStoragePerGB;
  const whScanCost = whScanTB*RATE.whPerTBScanned;
  const data = msgCost + streamCost + kafkaCost + etlCost + whStoreCost + whScanCost;
  const ramPerV = 4;   // db memory shape (independent of app tiers)
  const lb = RATE.lb*sla.lb*pm;

  // databases — sum across all datastore components, each with its own engine/mode/size/tier/HA
  let dbStorage=0, dbCompute=0, iopsCost=0; const dbs=[];
  (state.databases||[]).forEach(db=>{
    const haM = db.ha?2:1;
    const tierM = STORAGE_TIER[db.tier] || 1;
    const engM = DBMULT[db.engine] || 1;
    const modeM = DBMODE[db.mode] || 1.4;
    const share = Math.max(0,(db.share!=null?db.share:100)/100);
    dbStorage += (db.size||0)*RATE.block*haM*pm*tierM;
    iopsCost  += Math.max(0,(db.iops||3000)-3000)*RATE.iops*haM*pm;
    let v = Math.max(2, Math.ceil(rps*share/150));
    if(db.replicas && num('readpct')>=60) v += Math.ceil(v*0.6);
    const cost = (v*RATE.vcpu + v*4*RATE.ram)*modeM*haM*engM*pm*pricing;
    dbCompute += cost;
    dbs.push({name:db.name, engine:db.engine, mode:db.mode, size:db.size||0, tier:db.tier, ha:db.ha, replicas:db.replicas, share:db.share, v, cost:cost+(db.size||0)*RATE.block*haM*pm*tierM});
  });
  const baseDbSize = (state.databases||[]).reduce((s,d)=>s+(d.size||0),0);
  const dbSize = baseDbSize + (extraDbGB||0);
  dbStorage += (extraDbGB||0)*RATE.block*1.5*pm;   // projected growth, HA-weighted
  const anyHA = (state.databases||[]).some(d=>d.ha);
  const database = dbStorage + dbCompute + iopsCost;

  // cache
  const cacheGB = num('cache');
  const engineMult = CACHE_ENGINE[$('cacheengine').value] ?? 1;
  const cache = (cacheGB>0 && engineMult>0) ? cacheGB*RATE.cache*engineMult*pm*(anyHA?1.5:1) : 0;

  // object storage — blended by archive share, plus per-operation cost
  const objGB = num('objstore')*((scn-1)*0.6+1); // grows with scenario but dampened
  const coldShare = Math.min(1, Math.max(0, num('objcold')/100));
  const objRate = RATE.object*(1-coldShare) + RATE.objArchive*coldShare;
  const object = objGB*objRate*pm + num('objops')*RATE.objOpsPerM*pm + ($('filestore')?num('filestore'):0)*RATE.fileStoragePerGB*pm;

  // network — egress plus internal cross-AZ transfer
  const egressGB = num('egress')*scn;
  const interAZ = num('interaz')*scn;
  // Phase 3 — networking & edge
  const HRS = 730;
  const natGw   = $('natgw') ? num('natgw') : 0;
  const natGB   = ($('natgb') ? num('natgb') : 0)*scn;
  const ipv4    = $('ipv4') ? num('ipv4') : 0;
  const vpce    = $('vpce') ? num('vpce') : 0;
  const vpn     = $('vpn') ? num('vpn') : 0;
  const apiGwM  = ($('apigw') ? num('apigw') : 0)*scn;
  const dnsZones= $('dnszones') ? num('dnszones') : 0;
  const dnsQM   = ($('dnsq') ? num('dnsq') : 0)*scn;
  const lbGB    = ($('lbprocgb') ? num('lbprocgb') : 0)*scn;
  const cdnGB   = ($('cdngb') ? num('cdngb') : 0)*scn;
  const cdnReqM = ($('cdnreq') ? num('cdnreq') : 0)*scn;
  const natCost = natGw*RATE.natGwHour*HRS + natGB*RATE.natGwPerGB;
  const ipv4Cost = ipv4*RATE.ipv4Hour*HRS;
  const vpceCost = vpce*RATE.vpcEndpointHour*HRS;
  const vpnCost = vpn*RATE.vpnHour*HRS;
  const apiGwCost = apiGwM*RATE.apiGwPerM;
  const dnsCost = dnsZones*RATE.dnsZone + dnsQM*RATE.dnsPerMQuery;
  const lbProcCost = lbGB*RATE.lbProcessPerGB;
  const cdnCost = cdnGB*RATE.cdnPerGB + cdnReqM*RATE.cdnPerMReq;
  const edge = natCost + ipv4Cost + vpceCost + vpnCost + apiGwCost + dnsCost + lbProcCost + cdnCost;
  const network = egressGB*RATE.egress*pm + interAZ*RATE.interAZ*pm + lb + edge;

  // observability  (~1.5KB/request logs, only requests that reach the origin)
  const reqMonth = rps*2592000;            // user-facing requests (economics, WAF at edge)
  const originReqMonth = effRps*2592000;   // requests hitting the origin (logs)
  let logGB = originReqMonth*1500/1e9;
  // Phase 2 — observability deepening
  const apmHosts = $('apmhosts') ? num('apmhosts') : 0;            // hosts running tracing / APM agents
  const apmCost = apmHosts*RATE.apmHost;
  const custMetrics = $('custmetrics') ? num('custmetrics') : 0;   // custom application metrics
  const metricsCost = custMetrics*RATE.metricCustom;
  const retainDays = $('logretention') ? (+$('logretention').value||30) : 30;  // log retention window
  const logStore = logGB*(retainDays/30)*RATE.logRetainPerGBMonth; // retained log storage
  const synthetics = $('synthetics') ? num('synthetics') : 0;      // synthetic uptime / API checks
  const synthCost = synthetics*RATE.syntheticPerMonth;
  const monitor = logGB*RATE.log + RATE.monBase + prov*1.5 + apmCost + metricsCost + logStore + synthCost;

  // security
  let security = 0;
  if(state.flags.waf) security += RATE.wafBase + (reqMonth/1e6)*RATE.wafPerM;
  if(state.flags.ddos) security += RATE.ddos;
  if(state.flags.siem) security += logGB*RATE.log*1.4 + 25;
  if(state.flags.secrets) security += RATE.secrets;
  if(state.flags.kms) security += RATE.kmsBase + dbSize*RATE.encPerGB;          // key management + encryption at rest
  if(state.flags.vulnscan) security += RATE.vulnscan + prov*0.8;                 // per-host scanning
  if(state.flags.pentest) security += RATE.pentest;                             // periodic engagement, amortised monthly
  // compliance frameworks — amortised audit + control tooling per regime
  const compSel = Object.keys(state.compliance||{}).filter(k=>state.compliance[k]);
  let compliance = 0;
  if(compSel.length){
    compliance += RATE.complianceTool;                                          // continuous-compliance platform (once)
    compSel.forEach(c=> compliance += (COMPLIANCE_COST[c]||0));
  }
  security += compliance;

  // ===== AI / ML =====
  const A = state.ai || {};
  // model routing → blended token prices
  let shareSum = num('share1')+num('share2')+num('share3'); if(shareSum<=0) shareSum=100;
  let inP=0, outP=0;
  [['model1','share1'],['model2','share2'],['model3','share3']].forEach(([mk,sk])=>{
    const sh=Math.max(0,num(sk))/shareSum;
    const mv=$(mk).value;
    const pr = mv==='custom' ? [num('cinprice'),num('coutprice')] : (MODEL_PRICE[mv]||[0,0]);
    inP += sh*(pr[0]||0); outP += sh*(pr[1]||0);
  });
  // context window → input tokens per call (retrieved context only when RAG is active)
  const retrievedTok = A.rag ? num('chunksret')*num('chunksize') : 0;
  const toolTok = num('toolcalls')*num('toolresulttok');
  const inputPerCall = num('sysprompt')+num('chathist')+retrievedTok+toolTok+num('userquery');
  const callsDay = num('llmreq')*scn*Math.max(1,num('llmcalls'));
  const cacheHit = Math.min(1, Math.max(0, num('promptcache')/100));
  const inTokDay = callsDay*inputPerCall;
  const outTokDay = callsDay*num('outtok');
  const llmCost = A.inference ? (inTokDay*(1-cacheHit*0.9)*inP + outTokDay*outP)*30/1e6 : 0;

  // embeddings + indexing + reindex
  const reindexDays = {none:0, monthly:30, weekly:7, daily:1}[$('reindex').value] || 0;
  const reindexDocsDay = reindexDays>0 ? (num('vectors')*1e6)/reindexDays : 0;
  const embCallsDay = num('embedreq')*scn + num('docsadd') + num('docsupd') + reindexDocsDay;
  const embCost = A.rag ? embCallsDay*num('embedtok')*30/1e6*num('embedprice') : 0;

  // reranking
  const rerankCost = (A.rag && state.flags.rerank) ? (num('rerankreq')*scn*30/1000)*num('rerankprice') : 0;

  // vector store (storage + metadata + query + write load)
  const vecGB = num('vectors')*1e6*num('vectordim')*4/1e9;     // float32
  const metaGB = num('vectors')*num('vecmeta');                // M vectors × KB ≈ GB
  const vecWritesM = (num('vecinsert')+num('vecupd'))*scn*30/1e6;
  const vecCost = A.rag ? (vecGB+metaGB)*RATE.vectorPerGB
                + (num('vecqueries')*scn*30/1e6)*RATE.vectorPerMQuery
                + vecWritesM*RATE.vectorPerMWrite : 0;

  // multimodal
  const mmCost = A.multimodal ? (num('imgday')*scn*30/1000)*num('imgprice')
               + (num('pdfday')*scn*30/1000)*num('pdfprice')
               + (num('sttmin')*scn*30)*num('sttprice')
               + (num('ttschars')*scn*30)*num('ttsprice')
               + (num('videomin')*scn*30)*num('videoprice') : 0;

  // self-hosted GPU serving
  const gpuCost = A.selfhost ? num('gpucount')*(GPU_RATE[$('gputype').value]||2.5)*Math.min(24,num('gpuhours'))*30 : 0;
  const kvGB = num('kvsessions')*num('kvcontext')*2/1e6;       // ~2 KB/token KV cache
  const gpuMemAvail = num('gpucount')*(GPU_MEM[$('gputype').value]||40);
  const gpusForTput = num('gputps')>0 ? Math.ceil((outTokDay/86400)/num('gputps')) : 0;

  // training + storage
  const trainCompute = num('trainhours')*(GPU_RATE[$('traingpu').value]||3.5);
  const trainStorage = (num('trainset') + num('ckptnum')*num('ckptsize'))*RATE.object;
  const trainCost = A.training ? trainCompute + trainStorage : 0;

  // operations: eval, moderation, observability
  const evalCallsDay = num('evalruns')*num('evalprompts')*Math.max(1,num('evalmodels'));
  const evalCost = evalCallsDay*30/1e6*(inputPerCall*inP + num('outtok')*outP);
  const modCost = (num('modreq')*scn*30/1000)*num('modprice');
  const obsCost = state.flags.aiobs ? RATE.aiObs : 0;
  const opsCost = A.ops ? evalCost + modCost + obsCost : 0;

  // simple estimate — quick LLM cost, input/output priced separately (mutually exclusive with the detailed cards)
  const simpleCost = A.simple ? num('sreq')*scn*30*(num('sintok')/1e6*num('sinprice') + num('souttok')/1e6*num('soutprice')) : 0;

  const ai = simpleCost + llmCost + embCost + rerankCost + vecCost + mmCost + gpuCost + trainCost + opsCost;
  const aiBreak = {simple:simpleCost, llm:llmCost, embed:embCost, rerank:rerankCost, vector:vecCost, multimodal:mmCost,
                   gpu:gpuCost, train:trainCost, eval:evalCost, moderation:modCost, observability:obsCost,
                   inP, outP, inputPerCall, retrievedTok, kvGB, gpuMemAvail, gpusForTput};

  // backup / DR
  const retF = Math.max(1, num('retention')/30);
  const freqMult = BACKUP_FREQ[$('backupfreq').value] || 1;
  let dr = (dbSize + objGB*0.25)*RATE.backupPerGB*retF*freqMult*pm;     // backups
  const standbyMult = DR_STRATEGY[$('drstrategy').value] || 0;
  if(standbyMult>0){
    dr += (compute + dbCompute)*standbyMult;                            // standby capacity in a second region
    dr += (dbSize*0.3 + objGB*0.1)*RATE.interRegion*pm;                 // cross-region replication transfer
  }

  // ---- itemised lines for the granular report ----
  const secLines=[];
  if(state.flags.waf) secLines.push({name:'WAF', cost:RATE.wafBase+(reqMonth/1e6)*RATE.wafPerM});
  if(state.flags.ddos) secLines.push({name:'Managed DDoS', cost:RATE.ddos});
  if(state.flags.siem) secLines.push({name:'SIEM / audit logging', cost:logGB*RATE.log*1.4+25});
  if(state.flags.secrets) secLines.push({name:'Secrets manager', cost:RATE.secrets});
  if(state.flags.kms) secLines.push({name:'KMS + encryption at rest', cost:RATE.kmsBase+dbSize*RATE.encPerGB});
  if(state.flags.vulnscan) secLines.push({name:'Vulnerability scanning', cost:RATE.vulnscan+prov*0.8});
  if(state.flags.pentest) secLines.push({name:'Penetration testing', cost:RATE.pentest});
  if(compSel.length){ secLines.push({name:'Compliance monitoring platform', cost:RATE.complianceTool});
    compSel.forEach(c=>secLines.push({name:'Compliance · '+(COMPLIANCE_NAME[c]||c), cost:COMPLIANCE_COST[c]||0})); }
  const drBackups=(dbSize+objGB*0.25)*RATE.backupPerGB*retF*freqMult*pm;
  const drLines=[{name:'Automated backups', cost:drBackups}];
  if(standbyMult>0){ drLines.push({name:'Standby capacity', cost:(compute+dbCompute)*standbyMult});
    drLines.push({name:'Cross-region replication', cost:(dbSize*0.3+objGB*0.1)*RATE.interRegion*pm}); }
  const aiNames={simple:'Simple estimate',llm:'LLM inference',embed:'Embeddings / indexing',rerank:'Reranking',vector:'Vector database',multimodal:'Multimodal',gpu:'Self-hosted GPU',train:'Training',eval:'Evaluation',moderation:'Moderation',observability:'Observability'};
  const aiLines=Object.keys(aiNames).map(k=>({name:aiNames[k], cost:aiBreak[k]||0})).filter(x=>x.cost>0.5);
  const lines = {
    compute: comps.map(c=>({name:c.name||'service', cost:c.cost})).concat([{name:'Serverless functions', cost:serverlessCost},{name:'Kubernetes control plane', cost:k8sCost},{name:'Container registry', cost:registryCost},{name:'CI/CD build minutes', cost:cicdCost}].filter(x=>x.cost>0.5)),
    database: [...dbs.map(db=>({name:(db.name||ENGINE_NAME[db.engine]||'datastore'), cost:db.cost})),
               ...(iopsCost>0.5?[{name:'Provisioned IOPS', cost:iopsCost}]:[])],
    cache: cache>0.5?[{name:'Cache · '+$('cacheengine').value, cost:cache}]:[],
    object: [{name:'Object storage', cost:objGB*objRate*pm + num('objops')*RATE.objOpsPerM*pm},{name:'Shared / file storage', cost:($('filestore')?num('filestore'):0)*RATE.fileStoragePerGB*pm}].filter(x=>x.cost>0.5),
    data: [{name:'Queue / topic messages', cost:msgCost},{name:'Streaming ingest', cost:streamCost},{name:'Kafka / MSK brokers', cost:kafkaCost},{name:'ETL / processing', cost:etlCost},{name:'Warehouse storage', cost:whStoreCost},{name:'Warehouse queries', cost:whScanCost}].filter(x=>x.cost>0.5),
    network: [{name:'Egress', cost:egressGB*RATE.egress*pm},{name:'Inter-AZ transfer', cost:interAZ*RATE.interAZ*pm},{name:'Load balancer', cost:lb},{name:'CDN delivery', cost:cdnCost},{name:'NAT gateway', cost:natCost},{name:'API Gateway', cost:apiGwCost},{name:'VPC endpoints / PrivateLink', cost:vpceCost},{name:'VPN / interconnect', cost:vpnCost},{name:'Public IPv4', cost:ipv4Cost},{name:'DNS', cost:dnsCost},{name:'LB data processing', cost:lbProcCost}].filter(x=>x.cost>0.5),
    monitor: [{name:'Log ingestion', cost:logGB*RATE.log},{name:'Log retention', cost:logStore},{name:'Monitoring base', cost:RATE.monBase},{name:'Per-host metrics', cost:prov*1.5},{name:'Custom metrics', cost:metricsCost},{name:'Tracing / APM', cost:apmCost},{name:'Synthetics', cost:synthCost}].filter(x=>x.cost>0.5),
    security: secLines,
    ai: aiLines,
    dr: drLines.filter(x=>x.cost>0.5)
  };

  const prod = {compute, database, cache, object, data, network, monitor, security, ai, dr};

  // Phase 1 — region price index + multi-region topology
  const _reg = REGIONS[$('region') ? $('region').value : 'use1'] || {m:1};
  const _add = $('addregions') ? (+$('addregions').value||0) : 0;
  const _cov = Math.min(1, Math.max(0, ($('regioncov') ? num('regioncov') : 60)/100));
  const _regionFactor = _reg.m * (1 + _add*_cov);        // infra scales by price index × replicated stacks
  const _compFee = compliance;                           // external audit/tooling — region-independent
  ['compute','database','cache','object','data','network','monitor','dr'].forEach(k=>{ prod[k]=(prod[k]||0)*_regionFactor; });
  prod.security = (prod.security - _compFee)*_regionFactor + _compFee;   // scale cloud-native security only
  // ai (third-party API tokens) left at provider price
  // keep the itemised breakdown consistent with the region-scaled category totals
  if(_regionFactor!==1){
    ['compute','database','cache','object','data','network','monitor','dr'].forEach(k=>{ (lines[k]||[]).forEach(it=>{ it.cost*=_regionFactor; }); });
    (lines.security||[]).forEach(it=>{ if(!/^Compliance/.test(it.name)) it.cost*=_regionFactor; });
  }
  if(_add>0){ const _xreg=_add*(dbSize*0.15 + objGB*0.10)*RATE.interRegion; prod.network += _xreg; if(_xreg>0.5) lines.network.push({name:'Cross-region replication', cost:_xreg}); }   // cross-region replication egress

  return {prod, meta:{rps, prov, ram, dbSize, egressGB, objGB, logGB, dau, registered, reqMonth, lb, effRps, components:comps, databases:dbs, compliance, compSel, aiBreak, lines, region:($('region')?$('region').value:'use1'), regionFactor:_regionFactor, addRegions:_add}};
}

function envMultiplier(){
  // non-prod environments add a fraction of compute/db/cache/monitor only
  let extra=0;
  document.querySelectorAll('#envs .env').forEach(e=>{
    if(e.dataset.env!=='prod' && e.classList.contains('on')) extra += parseFloat(e.dataset.factor);
  });
  return extra;
}

function totalsFrom(prod){
  const base = CATS.reduce((s,c)=>s+(prod[c.key]||0),0);
  // env extras apply to the "infra" subset
  const infraSubset = prod.compute+prod.database+prod.cache+prod.monitor;
  const extra = infraSubset*envMultiplier();
  return {monthly: base+extra, base, extra};
}

// commercial adjustments: discount/support/credits/tax applied to the gross monthly
function commercial(m, gross){
  const ai = m.prod.ai||0;                 // third-party API tokens — not provider-discountable
  const comp = m.meta.compliance||0;       // external audit/tooling fees
  const cloud = Math.max(0, gross - ai - comp);
  const ent = Math.min(0.6, Math.max(0, num('entdiscount')/100));
  const discount = cloud*ent;
  const cloudNet = cloud - discount;
  const [sr,smin] = SUPPORT[$('support').value] || [0,0];
  const support = sr>0 ? Math.max(smin, cloudNet*sr) : 0;
  const credits = Math.max(0, num('credits'));
  const taxr = Math.max(0, num('taxrate')/100);
  // Phase 6 — third-party SaaS / licensing and one-time (migration/setup), amortised — taxed, not provider-discountable
  const thirdParty = $('thirdparty') ? Math.max(0, num('thirdparty')) : 0;
  const oneTime = $('onetime') ? Math.max(0, num('onetime')) : 0;
  const amortMonths = $('amortize') ? Math.max(1, +$('amortize').value||12) : 12;
  const amortOneTime = oneTime/amortMonths;
  const preTax = Math.max(0, gross - discount + support - credits + thirdParty + amortOneTime);
  const tax = preTax*taxr;
  return {gross, discount, support, credits, tax, ent, thirdParty, amortOneTime, oneTime, amortMonths, net: preTax+tax};
}

/* ---------- render ---------- */
function render(){
  // Phase 7 — display currency
  { const cc=$('currency'); if(cc && FX[cc.value]) CUR={code:cc.value, ...FX[cc.value]}; }
  // --- behavioural funnel: derive concurrency from sessions × length (Little's Law) ---
  const dau=num('dau'), mau=num('mau'), sessions=num('sessions'), slen=num('sessionlen');
  const avgConc = dau*sessions*slen/1440;            // average concurrent over 24h
  const peakF = num('peakfactor')||1;
  $('avgconc').value = Math.round(avgConc);
  $('stickiness').value = mau>0 ? Math.round(dau/mau*100)+'%' : '–';
  if(state.autoConc) $('concurrent').value = Math.round(avgConc*peakF);
  // sync derived RPS
  const rps = num('concurrent')*num('rpm')/60;
  $('rps').value = Math.round(rps*state.scenario);

  const m = model();
  const t = totalsFrom(m.prod);
  const gross = t.monthly;
  const comm = commercial(m, gross);
  const monthly = comm.net;

  // derived AI display fields
  const ab = m.meta.aiBreak || {};
  if($('intok')) $('intok').value = Math.round(ab.inputPerCall||0);
  if($('retrievedtok')) $('retrievedtok').value = Math.round(ab.retrievedTok||0);
  if($('blendedrate')) $('blendedrate').value = (ab.inP||ab.outP) ? '$'+(ab.inP||0).toFixed(2)+' / $'+(ab.outP||0).toFixed(2) : '–';
  if($('kvmem')) $('kvmem').value = ab.kvGB>0 ? ab.kvGB.toFixed(1)+' GB' : '–';

  $('total').textContent = fmt(monthly);
  $('annual').textContent = fmt(monthly*12);
  $('scnlabel').textContent = state.scenario<1?'Conservative':state.scenario>1?'Aggressive':'Base';

  const dauU = m.meta.dau||1, regU=m.meta.registered||1;
  $('perdau').textContent = fmtP(monthly/dauU);
  $('perreg').textContent = fmtP(monthly/regU);
  $('perreq').textContent = fmtP(monthly/(m.meta.reqMonth/1000||1));
  renderAssumptions(m);
  renderAssumptionsDetailed(m);
  renderCommercial(comm);
  showValidation(validate(m, comm));

  // breakdown (prod categories + env extra folded into compute visually as "non-prod")
  let segs = CATS.map(c=>({...c, val:m.prod[c.key]||0})).filter(s=>s.val>0.5);
  if(t.extra>0.5) segs.push({key:'nonprod',name:'Non-prod environments',color:'#64748b',val:t.extra});
  segs.sort((a,b)=>b.val-a.val);
  const sum = segs.reduce((s,x)=>s+x.val,0)||1;

  // interactive figure (donut / bars / treemap / pareto)
  _bd.segs=segs; _bd.sum=sum; _bd.gross=gross;
  paintBreakdownFigure();

  // legend bars
  $('legend').innerHTML = segs.map(s=>`
    <div class="bar-item">
      <div class="bar-top">
        <span class="nm"><span class="sw" style="background:${s.color}"></span>${s.name}</span>
        <span class="val">${fmt(s.val)} · ${(s.val/sum*100).toFixed(0)}%</span>
      </div>
      <div class="bar-track"><div class="bar-fill" style="width:${(s.val/sum*100)}%;background:${s.color}"></div></div>
    </div>`).join('');

  renderBreakdownDetailed(m, gross);
  renderProjection();
  renderArch(m);
}

function horizonMonths(){
  if(state.horizonCustom){ const y=Math.max(1,Math.min(20,Math.round(num('hzYears'))||1)); return y*12; }
  return state.horizonMonths||12;
}
function renderProjection(){
  const growth = num('dbgrowth');
  const g = num('growth')/100;
  const months = horizonMonths();
  const pts=[]; const cum=[]; let cumulative=0;
  for(let i=0;i<months;i++){
    const demand = state.scenario*Math.pow(1+g,i);     // user base compounds monthly
    const mm = model(growth*i, demand);                // growth*i = extra DB GB this month
    const grossM = CATS.reduce((s,c)=>s+(mm.prod[c.key]||0),0) + (mm.prod.compute+mm.prod.database+mm.prod.cache+mm.prod.monitor)*envMultiplier();
    const t = commercial(mm, grossM).net;              // net payable after discounts/support/credits/tax
    pts.push(t); cumulative+=t; cum.push(cumulative);
  }
  _projPts=pts; _projCum=cum; _projMonths=months;
  const cumMode = _projMode==='cumulative';
  const series = cumMode? cum : pts;
  const last=months-1;
  const max=Math.max(...series)*1.14, min= cumMode? 0 : Math.min(...series)*0.82;
  const W=360,H=150,pad=7,bot=H-16;
  const x=i=> months>1 ? pad+i*(W-2*pad)/(months-1) : W/2;
  const y=v=>bot-((v-min)/((max-min)||1))*(bot-pad);
  const line=series.map((v,i)=>`${i?'L':'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const area=line+` L${x(last).toFixed(1)} ${bot} L${x(0).toFixed(1)} ${bot} Z`;

  // year gridlines + labels
  let ticks='';
  const yrs=Math.floor(months/12);
  for(let k=1;k<=yrs;k++){
    const idx=k*12-1; if(idx>last) break;
    const xx=x(idx);
    const isEnd = idx===last;
    ticks += `<line x1="${xx.toFixed(1)}" y1="${pad}" x2="${xx.toFixed(1)}" y2="${bot}" stroke="rgba(38,22,8,.12)" stroke-width="1" ${isEnd?'':'stroke-dasharray="2 3"'}/>`;
    ticks += `<text x="${xx.toFixed(1)}" y="${H-3}" font-size="8.5" font-family="var(--mono)" fill="var(--ink-3)" text-anchor="${isEnd?'end':'middle'}">Y${k}</text>`;
  }
  if(yrs<1){ ticks += `<text x="${x(last)}" y="${H-3}" font-size="8.5" font-family="var(--mono)" fill="var(--ink-3)" text-anchor="end">mo ${months}</text>`; }

  const suffix = cumMode? '' : '/mo';
  $('projchart').innerHTML=`
    <defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="var(--clay)" stop-opacity=".34"/>
      <stop offset="1" stop-color="var(--clay)" stop-opacity="0"/></linearGradient></defs>
    ${ticks}
    <path d="${area}" fill="url(#pg)"/>
    <path d="${line}" fill="none" stroke="var(--clay)" stroke-width="2"/>
    <circle cx="${x(0)}" cy="${y(series[0])}" r="2.5" fill="var(--clay)"/>
    <circle cx="${x(last)}" cy="${y(series[last])}" r="3.2" fill="var(--clay)"/>
    <text x="${pad}" y="12" font-size="9" font-family="var(--mono)" fill="var(--ink-3)">${fmt(series[0])}${suffix}</text>
    <text x="${W-pad}" y="12" font-size="9" font-family="var(--mono)" font-weight="600" fill="var(--ink)" text-anchor="end">${fmt(series[last])}${suffix}</text>`;

  const yLabel = (months%12===0)? (months/12)+'-yr' : months+'-mo';
  $('projStats').innerHTML=`
    <div class="ps"><div class="v">${fmt(pts[0])}</div><div class="k">START · /mo</div></div>
    <div class="ps"><div class="v">${fmt(pts[last])}</div><div class="k">END · /mo</div></div>
    <div class="ps"><div class="v">${fmt(cumulative)}</div><div class="k">${yLabel.toUpperCase()} CUMULATIVE</div></div>`;
}

function fmtStore(gb){ return gb>=1000 ? (gb/1000).toFixed(gb>=10000?0:1)+' TB' : Math.round(gb)+' GB'; }

/* ---------- input validation ---------- */
function validate(m, comm){
  const v=[]; const n=x=>x.toLocaleString();
  const reg=num('registered'), mau=num('mau'), dau=num('dau'), peak=Math.round(num('concurrent'));
  const slen=num('sessionlen'), pf=num('peakfactor'), rp=num('readpct'), rpm=num('rpm');
  const util=num('util'), sess=num('sessions'), sticky=mau?dau/mau:0;
  const maxProc=Math.max(0,...state.components.map(c=>c.proc||0));
  const shareSum=state.components.reduce((s,c)=>s+(c.share||0),0);

  // --- hard conflicts (logically impossible) ---
  [['registered',reg],['mau',mau],['dau',dau],['concurrent',peak],['rpm',rpm],['egress',num('egress')]]
    .forEach(([id,val])=>{ if(val<0) v.push(['err',[id],`Value can't be negative.`]); });
  if(mau>reg)  v.push(['err',['mau','registered'],`Monthly active users (${n(mau)}) exceed registered users (${n(reg)}) — a user must be registered to be active.`]);
  if(dau>mau)  v.push(['err',['dau','mau'],`Daily active (${n(dau)}) exceeds monthly active (${n(mau)}) — DAU is a subset of MAU.`]);
  else if(dau>reg) v.push(['err',['dau','registered'],`Daily active users exceed registered users — impossible.`]);
  if(peak>dau) v.push(['err',['concurrent','dau'],`Peak concurrent (${n(peak)}) exceeds daily active users (${n(dau)}) — you can't have more users online at once than use the app all day.`]);
  if(pf<1 && pf>0) v.push(['err',['peakfactor'],`Peak-to-average factor below 1 means peak load is lower than the average — not possible.`]);
  if(rp<0||rp>100) v.push(['err',['readpct'],`Read mix must be between 0 and 100%.`]);
  if(slen>1440) v.push(['err',['sessionlen'],`Session length above 1440 min (24h) isn't possible.`]);
  if(util>100||util<=0) v.push(['err',['util'],`Target utilisation must be between 1 and 100%.`]);

  // --- sanity checks (possible, but worth a second look) ---
  if(peak<=dau && dau>0 && peak/dau>0.5) v.push(['warn',['concurrent','dau'],`Peak concurrent is ${(peak/dau*100).toFixed(0)}% of DAU — very concentrated; most apps see well under 20%.`]);
  if(rpm/60>3) v.push(['warn',['rpm'],`${(rpm/60).toFixed(1)} requests/sec per user is heavy for a typical app (usually under 1). Check the per-user activity.`]);
  if(sticky>0.8) v.push(['warn',['dau','mau'],`Stickiness (DAU/MAU) is ${(sticky*100).toFixed(0)}% — extremely high engagement; double-check DAU vs MAU.`]);
  if(maxProc>1000) v.push(['warn',[],`A component uses ${n(maxProc)} ms CPU per request — very heavy; confirm it isn't a long batch/async job that should be sized separately.`]);
  if(util>85&&util<=100) v.push(['warn',['util'],`Utilisation ${util}% leaves little headroom — a traffic spike could saturate the fleet.`]);
  else if(util<30&&util>0) v.push(['warn',['util'],`Utilisation ${util}% is low — you may be over-provisioning compute.`]);
  if(sess>30) v.push(['warn',['sessions'],`${sess} sessions/user/day is unusually high.`]);
  if(reg>0 && mau===0) v.push(['warn',['mau'],`MAU is 0 — set it to get a realistic funnel and stickiness.`]);
  const kvDb = (state.databases||[]).find(d=>DB_KV.has(d.engine));
  if(kvDb && $('cacheengine').value!=='none' && num('cache')>0)
    v.push(['warn',['cacheengine'],`"${kvDb.name||ENGINE_NAME[kvDb.engine]}" is an in-memory datastore — a separate ${$('cacheengine').options[$('cacheengine').selectedIndex].text} cache in front of it is often redundant. Consider setting the cache engine to None.`]);
  // reliability consistency
  const rpo=$('rpo').value, rto=$('rto').value, freq=$('backupfreq').value, drs=$('drstrategy').value;
  if((rpo==='minutes'||rpo==='zero') && (freq==='daily'||freq==='6h'))
    v.push(['warn',['rpo','backupfreq'],`An RPO of "${$('rpo').options[$('rpo').selectedIndex].text}" can't be met with ${freq==='daily'?'daily':'6-hourly'} backups — you'd need continuous replication / point-in-time recovery.`]);
  if((rto==='minutes'||rto==='zero') && (drs==='backup'||drs==='pilot'))
    v.push(['warn',['rto','drstrategy'],`An RTO of "${$('rto').options[$('rto').selectedIndex].text}" is hard to hit with ${drs==='backup'?'backup & restore':'pilot light'} — a warm or hot standby is usually required.`]);

  // compliance control gaps
  const comp=state.compliance||{};
  const anyComp=Object.keys(comp).some(k=>comp[k]);
  const encReq=['hipaa','pcidss','hitrust','fedramp','fisma','gdpr','cmmc','dora'].filter(k=>comp[k]);
  if(encReq.length && !state.flags.kms)
    v.push(['warn',['kms'],`${encReq.map(k=>COMPLIANCE_NAME[k]).join(', ')} require encryption at rest with managed keys — enable KMS + encryption at rest.`]);
  if(comp.gdpr && $('region') && REGION_EU.indexOf($('region').value)<0)
    v.push(['warn',['region'],`GDPR is selected but the primary region is outside the EU/UK — confirm a lawful basis for transfer or move the region to keep personal data resident.`]);
  if(comp.pcidss && !state.flags.waf)
    v.push(['warn',['waf'],`PCI DSS effectively requires a web application firewall (req. 6.4.2) — enable WAF.`]);
  if(anyComp && !state.flags.siem)
    v.push(['warn',['siem'],`Most compliance frameworks require centralised audit logging — enable SIEM / audit logging.`]);
  if((comp.fedramp||comp.fisma||comp.cmmc) && !comp.nist)
    v.push(['warn',['fedramp','fisma','cmmc'],`FedRAMP, FISMA and CMMC are built on NIST 800-53 controls — you'll implement NIST 800-53 alongside them.`]);

  // AI/ML sanity
  const ab = m.meta.aiBreak || {};
  const A = state.ai || {};
  if(A.inference && num('llmreq')>0){
    const shareSum=num('share1')+num('share2')+num('share3');
    if(Math.abs(shareSum-100)>0.5)
      v.push(['warn',['share1','share2','share3'],`Model routing traffic shares sum to ${shareSum}% (should be 100%) — prices are normalised, but check the split.`]);
  }
  if(A.selfhost && num('gpucount')>0 && ab.gpusForTput>num('gpucount'))
    v.push(['warn',['gpucount','gputps'],`At ${num('gputps').toLocaleString()} tok/s/GPU you'd need ~${ab.gpusForTput} GPUs to serve the output token rate, but only ${num('gpucount')} are configured.`]);
  if(A.selfhost && num('gpucount')>0 && ab.kvGB>0 && ab.kvGB > ab.gpuMemAvail*0.7)
    v.push(['warn',['kvsessions','kvcontext','gpucount'],`KV cache needs ~${ab.kvGB.toFixed(0)} GB but the fleet has ~${ab.gpuMemAvail.toFixed(0)} GB VRAM — model weights won't fit alongside it. Add GPUs, shrink context, or cut concurrency.`]);
  if(A.inference && A.rag && num('chunksret')*num('chunksize')>20000)
    v.push(['warn',['chunksret','chunksize'],`Retrieved context is ${(num('chunksret')*num('chunksize')).toLocaleString()} tokens/call — large RAG context dominates input cost; consider reranking down to fewer chunks.`]);

  // commercial sanity
  const budget=num('budget');
  if(comm && budget>0 && comm.net>budget)
    v.push(['warn',['budget'],`Projected net spend ${fmt(comm.net)}/mo exceeds your ${fmt(budget)} budget by ${fmt(comm.net-budget)}.`]);
  if(num('commitcov')>0 && $('pricing').value==='ondemand')
    v.push(['warn',['commitcov','pricing'],`Commitment coverage has no effect while the purchasing plan is on-demand — pick a Savings Plan or Reserved term to realise the discount.`]);
  if(num('spotcov')>60)
    v.push(['warn',['spotcov'],`Running ${num('spotcov')}% of compute on spot is aggressive — spot capacity can be reclaimed, so only fault-tolerant, interruptible workloads should rely on it.`]);

  // FinOps & governance advisories
  if(util>0 && util<40)
    v.push(['warn',['util'],`FinOps — target CPU utilisation is only ${Math.round(util)}%, so you're provisioning roughly ${(100/util).toFixed(1)}× the compute you actually use. Right-sizing instances or raising utilisation directly cuts the compute bill.`]);
  if(num('commitcov')<25 && $('pricing').value!=='ondemand')
    v.push(['warn',['commitcov'],`FinOps — only ${num('commitcov')}% of steady compute is committed, so most of the baseline pays on-demand rates. Committing the portion you run 24/7 typically saves 28–50% on that compute.`]);
  if(num('spotcov')===0 && (state.components||[]).some(c=>(c.async||0)>0 || c.type==='data' || c.type==='rt') )
    v.push(['warn',['spotcov'],`FinOps — you have background/async or batch-style work but 0% spot coverage. Fault-tolerant jobs (workers, ETL, training) can run on spot at roughly 65% off; even 20–40% spot on the remainder trims cost.`]);
  if(comm && comm.net>5000)
    v.push(['warn',[],`FinOps — at ${fmt(comm.net)}/mo, turn on cost-allocation tags and anomaly detection so spend can be attributed per service and cost regressions are caught early. Basic governance pays for itself.`]);

  return v;
}
function showValidation(v){
  document.querySelectorAll('input.invalid,input.flag,select.invalid,select.flag').forEach(e=>e.classList.remove('invalid','flag'));
  const errs=v.filter(x=>x[0]==='err'), warns=v.filter(x=>x[0]==='warn');
  errs.forEach(x=>x[1].forEach(id=>{const el=$(id); if(el)el.classList.add('invalid');}));
  warns.forEach(x=>x[1].forEach(id=>{const el=$(id); if(el&&!el.classList.contains('invalid'))el.classList.add('flag');}));
  let h='';
  if(errs.length) h+=`<div class="valid-panel err"><div class="vh">${errs.length} input conflict${errs.length>1?'s':''}</div>${errs.map(x=>`<div class="vitem">${x[2]}</div>`).join('')}</div>`;
  if(warns.length) h+=`<div class="valid-panel warnp"><div class="vh">${warns.length} thing${warns.length>1?'s':''} to sanity-check</div>${warns.map(x=>`<div class="vitem">${x[2]}</div>`).join('')}</div>`;
  $('validation').innerHTML=h;
}

function renderAssumptions(m){
  const scn=state.scenario;
  const dir = scn>1?'up':scn<1?'down':null;   // vs Base case
  const reg=num('registered');
  const dau=Math.round(num('dau')*scn);
  const peak=Math.round(num('concurrent')*scn);
  const dbg=num('dbgrowth');
  const dbSize=m.meta.dbSize, objGB=m.meta.objGB, egGB=m.meta.egressGB;
  const envs=[...document.querySelectorAll('#envs .env.on')].map(e=>e.querySelector('.nm').textContent.replace(' / Test','/Test'));
  // [label, value, scalesWithScenario?]
  const rows=[
    ['Registered users', reg.toLocaleString(), false],
    ['Daily active users', dau.toLocaleString(), true],
    ['Peak concurrent users', peak.toLocaleString(), true],
    ['Requests per second', Math.round(m.meta.rps).toLocaleString()+' <small>RPS</small>', true],
    ['Data growth', dbg.toLocaleString()+' <small>GB / month</small>', false],
    ['Storage', fmtStore(dbSize+objGB)+' <small>'+fmtStore(dbSize)+' db + '+fmtStore(objGB)+' object</small>', true],
    ['Monthly egress', fmtStore(egGB), true],
    ['Availability', $('sla').value+'%', false],
    ['Region', (REGIONS[m.meta.region]||{n:'—'}).n + (m.meta.addRegions>0?' +'+m.meta.addRegions:'') + ' <small>'+( (REGIONS[m.meta.region]||{m:1}).m.toFixed(2))+'× index</small>', false],
    ['Observability', (function(){const a=num('apmhosts'),c=num('custmetrics'),s=num('synthetics'),r=$('logretention')?$('logretention').value:'30';const x=[];if(a)x.push(a+' APM host'+(a>1?'s':''));if(c)x.push(c.toLocaleString()+' custom metrics');if(s)x.push(s+' synthetic'+(s>1?'s':''));x.push(r+'d log retention');return x.join(', ');})(), false],
    ['Environments', envs.join(', ')||'—', false]
  ];
  $('atable').innerHTML = rows.map(r=>{
    const arrow = (dir && r[2]) ? `<span class="trend ${dir}">${dir==='up'?'▲':'▼'}</span><span class="th" data-dir="${dir}"></span>` : '';
    return `<div class="arow"><span class="k">${r[0]}</span><span class="v">${r[1]}${arrow}</span></div>`;
  }).join('');
  // attach the why-explainer icon to each arrowed row
  $('atable').querySelectorAll('.th').forEach(s=>{ s.appendChild(makeIcon(s.dataset.dir==='up'?'scn-up':'scn-down')); });
  $('assum-scn').textContent = (scn<1?'CONSERVATIVE':scn>1?'AGGRESSIVE':'BASE')+' CASE';
}

function renderCommercial(c){
  const row=(label,val,opts={})=>{
    const cls=opts.neg?'cm-neg':opts.pos?'cm-pos':'';
    const sign=opts.neg?'−':opts.pos?'+':'';
    return `<div class="cm-row ${opts.total?'cm-total':''}"><span>${label}</span><span class="${cls}">${sign}${fmt(Math.abs(val))}</span></div>`;
  };
  let h = row('Cloud & usage subtotal', c.gross);
  if(c.discount>0.5) h += row(`Enterprise discount (${Math.round(c.ent*100)}%)`, c.discount, {neg:true});
  if(c.support>0.5)  h += row(`Support plan (${$('support').options[$('support').selectedIndex].text})`, c.support, {pos:true});
  if(c.credits>0.5)  h += row('Monthly credits', c.credits, {neg:true});
  if(c.thirdParty>0.5) h += row('Third-party SaaS & licensing', c.thirdParty, {pos:true});
  if(c.amortOneTime>0.5) h += row(`One-time setup / migration (÷${c.amortMonths} mo)`, c.amortOneTime, {pos:true});
  if(c.tax>0.5)      h += row(`Tax / VAT (${num('taxrate')}%)`, c.tax, {pos:true});
  h += row('Net payable / month', c.net, {total:true});
  const budget=num('budget');
  if(budget>0){
    const diff=c.net-budget, over=diff>0;
    h += `<div class="cm-row cm-budget ${over?'cm-neg':'cm-pos'}"><span>vs budget ${fmt(budget)}</span><span>${over?'over by ':'under by '}${fmt(Math.abs(diff))}</span></div>`;
  }
  $('commTable').innerHTML = h;
  const wf=$('cmWaterfall'); if(wf) wf.innerHTML=_cmWaterfall(c);
}

function _cmWaterfall(c){
  const steps=[{label:'Cloud subtotal', val:c.gross, kind:'total'}];
  if(c.discount>0.5) steps.push({label:'Enterprise discount', delta:-c.discount, kind:'down'});
  if(c.support>0.5) steps.push({label:'Support plan', delta:c.support, kind:'up'});
  if(c.credits>0.5) steps.push({label:'Credits', delta:-c.credits, kind:'down'});
  if(c.thirdParty>0.5) steps.push({label:'SaaS & licensing', delta:c.thirdParty, kind:'up'});
  if(c.amortOneTime>0.5) steps.push({label:'One-time (amortised)', delta:c.amortOneTime, kind:'up'});
  if(c.tax>0.5) steps.push({label:'Tax / VAT', delta:c.tax, kind:'up'});
  steps.push({label:'Net payable', val:c.net, kind:'total'});
  let run=c.gross;
  const bars=steps.map(s=>{
    if(s.kind==='total') return {...s, lo:0, hi:s.val, level:s.val, amount:s.val};
    const before=run, after=run+s.delta; run=after;
    return {...s, lo:Math.min(before,after), hi:Math.max(before,after), level:after, amount:Math.abs(s.delta)};
  });
  _cmSteps=bars;
  const maxV=Math.max(...bars.map(b=>b.hi),1);
  const W=360,H=158,padX=8,top=18,bot=H-26,plotH=bot-top,n=bars.length,bw=Math.min(36,(W-2*padX)/n*0.62);
  const col={total:'#2a241d',up:'#b5613e',down:'#4f8a5b'};
  const xc=i=>padX+(W-2*padX)*(i+0.5)/n, yv=v=>bot-v/maxV*plotH;
  let bars_svg='', conn='';
  bars.forEach((b,i)=>{
    const x=xc(i)-bw/2, y=yv(b.hi), hh=Math.max(2,yv(b.lo)-yv(b.hi));
    bars_svg+=`<rect class="cm-wbar" data-wi="${i}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${hh.toFixed(1)}" rx="2" fill="${col[b.kind]}"/>`;
    const lbl=b.kind==='total'?fmt(b.val):(b.delta<0?'−':'+')+fmt(b.amount);
    bars_svg+=`<text x="${xc(i).toFixed(1)}" y="${(y-4).toFixed(1)}" text-anchor="middle" font-size="8" font-weight="700" fill="${col[b.kind]}" pointer-events="none">${lbl}</text>`;
    bars_svg+=`<text x="${xc(i).toFixed(1)}" y="${(bot+10).toFixed(1)}" text-anchor="middle" font-size="7" fill="#7e4818" pointer-events="none">${b.label.length>11?b.label.slice(0,10)+'…':b.label}</text>`;
    if(i<bars.length-1){ const yL=yv(b.level).toFixed(1); conn+=`<line x1="${(xc(i)+bw/2).toFixed(1)}" y1="${yL}" x2="${(xc(i+1)-bw/2).toFixed(1)}" y2="${yL}" stroke="#c9bda8" stroke-width="1" stroke-dasharray="2 2"/>`; }
  });
  return `<svg viewBox="0 0 ${W} ${H}">${conn}${bars_svg}</svg><div class="bd-tip" id="cmTip"></div>`;
}

/* ===== interactive cost-breakdown figure ===== */
const _bd={segs:[],sum:1,gross:0,type:'donut'};
let _cmSteps=[];
let _projMode='monthly', _projPts=[], _projCum=[], _projMonths=12;
function _bdArc(cx,cy,r,a0,a1){
  const px=a=>[cx+r*Math.cos(a),cy+r*Math.sin(a)];
  const [x0,y0]=px(a0),[x1,y1]=px(a1), large=(a1-a0)>Math.PI?1:0;
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}
function _bdDonut(segs,sum,gross){
  const cx=300,cy=150,r=98,sw=46; let a=-Math.PI/2, arcs='', labels='';
  segs.forEach((s,i)=>{
    const frac=s.val/sum, a1=a+frac*2*Math.PI;
    arcs+=`<path class="bd-arc" data-i="${i}" d="${_bdArc(cx,cy,r,a,a1)}" fill="none" stroke="${s.color}" stroke-width="${sw}"/>`;
    if(frac>0.05){ const mid=(a+a1)/2; labels+=`<text x="${(cx+r*Math.cos(mid)).toFixed(1)}" y="${(cy+r*Math.sin(mid)+3.5).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" pointer-events="none">${Math.round(frac*100)}%</text>`; }
    a=a1;
  });
  const tot = gross*CUR.rate>=10000? CUR.sym+(gross*CUR.rate/1000).toFixed(0)+'k' : fmt(gross);
  return `<svg viewBox="0 0 600 300"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e7dfd1" stroke-width="${sw}"/>${arcs}${labels}<text x="${cx}" y="${cy-2}" text-anchor="middle" font-size="27" font-weight="800" fill="#241710">${tot}</text><text x="${cx}" y="${cy+18}" text-anchor="middle" font-size="11" fill="#7e4818">per month</text></svg>`;
}
function _bdBars(segs,sum){
  const W=600, rowH=Math.min(40,Math.max(26,280/segs.length)), H=segs.length*rowH+10;
  const barX=132, valW=104, barMax=W-barX-valW, mx=segs[0].val||1; let rows='';
  segs.forEach((s,i)=>{
    const y=8+i*rowH, bh=Math.min(20,rowH-9), w=Math.max(2,s.val/mx*barMax);
    rows+=`<text x="0" y="${(y+bh/2+4).toFixed(1)}" font-size="11.5" fill="#241710">${s.name.length>20?s.name.slice(0,19)+'…':s.name}</text>`;
    rows+=`<rect class="bd-bar" data-i="${i}" x="${barX}" y="${y}" width="${w.toFixed(1)}" height="${bh}" rx="3" fill="${s.color}"/>`;
    rows+=`<text x="${(barX+w+7).toFixed(1)}" y="${(y+bh/2+4).toFixed(1)}" font-size="11" font-weight="700" fill="#5c3410">${fmt(s.val)} · ${(s.val/sum*100).toFixed(0)}%</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}">${rows}</svg>`;
}
function _squarify(items,x,y,w,h){
  const total=items.reduce((s,d)=>s+d.val,0)||1, area=w*h;
  items.forEach(d=>d._a=d.val/total*area);
  const res=[]; let cx=x,cy=y,cw=w,ch=h,i=0;
  const wr=(ar,side)=>{ const s=ar.reduce((a,b)=>a+b,0)||1, mx=Math.max(...ar), mn=Math.min(...ar); return Math.max(side*side*mx/(s*s), s*s/(side*side*mn)); };
  while(i<items.length){
    const side=Math.min(cw,ch)||1, vertical=cw>=ch; let row=[], k=i;
    while(k<items.length){ const test=row.concat(items[k]._a); if(row.length && wr(test,side)>wr(row,side)) break; row=test; k++; }
    const rowSum=row.reduce((a,b)=>a+b,0)||1, thick=rowSum/side; let pos=vertical?cy:cx;
    for(let m=i;m<k;m++){ const len=items[m]._a/thick;
      if(vertical){ res.push({...items[m],x:cx,y:pos,w:thick,h:len}); pos+=len; }
      else{ res.push({...items[m],x:pos,y:cy,w:len,h:thick}); pos+=len; } }
    if(vertical){ cx+=thick; cw-=thick; } else { cy+=thick; ch-=thick; }
    i=k;
  }
  return res;
}
function _bdTreemap(segs,sum){
  const W=600,H=300, items=segs.map((s,idx)=>({...s,_oi:idx})), cells=_squarify(items,0,0,W,H); let out='';
  cells.forEach(c=>{
    out+=`<rect class="bd-cell" data-i="${c._oi}" x="${c.x.toFixed(1)}" y="${c.y.toFixed(1)}" width="${Math.max(0,c.w).toFixed(1)}" height="${Math.max(0,c.h).toFixed(1)}" fill="${c.color}" stroke="#f7f2e9" stroke-width="2"/>`;
    if(c.w>64&&c.h>30) out+=`<text x="${(c.x+7).toFixed(1)}" y="${(c.y+19).toFixed(1)}" font-size="11" font-weight="800" fill="#fff" pointer-events="none">${c.name.length>16?c.name.slice(0,15)+'…':c.name}</text><text x="${(c.x+7).toFixed(1)}" y="${(c.y+34).toFixed(1)}" font-size="10" fill="rgba(255,255,255,.85)" pointer-events="none">${(c.val/sum*100).toFixed(0)}%</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}">${out}</svg>`;
}
function _bdPareto(segs,sum){
  const W=600,H=300, x0=46,x1=556,y0=22,y1=244, pw=x1-x0, ph=y1-y0, n=segs.length, mx=segs[0].val||1, bw=pw/n*0.6;
  let bars='', dots='', cum=0; const pts=[];
  let axis=`<line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="#d8cdbd"/><line x1="${x1}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="#d8cdbd"/><line x1="${x0}" y1="${y1}" x2="${x1}" y2="${y1}" stroke="#d8cdbd"/>`;
  [0,50,100].forEach(p=>{ const yy=y1-p/100*ph; axis+=`<text x="${x1+5}" y="${(yy+3).toFixed(1)}" font-size="9" fill="#7e4818">${p}%</text>`; });
  axis+=`<text x="${x0-5}" y="${y0+4}" text-anchor="end" font-size="9" fill="#7e4818">${fmt(mx)}</text>`;
  segs.forEach((s,i)=>{
    const cxc=x0+pw*(i+0.5)/n, bh=s.val/mx*ph, by=y1-bh;
    bars+=`<rect class="bd-bar" data-i="${i}" x="${(cxc-bw/2).toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${s.color}"/>`;
    bars+=`<text x="${cxc.toFixed(1)}" y="${y1+13}" text-anchor="middle" font-size="8.5" fill="#7e4818">${(s.key||s.name).slice(0,4)}</text>`;
    cum+=s.val; pts.push([cxc, y1-(cum/sum)*ph]);
  });
  const line=`<polyline points="${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}" fill="none" stroke="#7e4818" stroke-width="2"/>`;
  pts.forEach(p=>{ dots+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="#7e4818"/>`; });
  return `<svg viewBox="0 0 ${W} ${H}">${axis}${bars}${line}${dots}</svg>`;
}
function _bdCaption(segs,sum){
  if(!segs.length) return '';
  const top=segs[0], top3=segs.slice(0,3).reduce((a,s)=>a+s.val,0);
  return `<div class="bd-cap">Largest line: <b>${top.name}</b> at <b>${(top.val/sum*100).toFixed(0)}%</b> · top 3 categories make up <b>${(top3/sum*100).toFixed(0)}%</b> of cloud &amp; usage spend · <b>${segs.length}</b> categories priced. Hover any segment for detail.</div>`;
}
function paintBreakdownFigure(){
  const fig=document.getElementById('bdFigure'); if(!fig) return;
  const {segs,sum,gross,type}=_bd;
  if(!segs.length){ fig.innerHTML='<div class="bd-empty">No costs yet — fill in the workload to see the breakdown.</div>'; return; }
  const svg = type==='bars'?_bdBars(segs,sum) : type==='treemap'?_bdTreemap(segs,sum) : type==='pareto'?_bdPareto(segs,sum) : _bdDonut(segs,sum,gross);
  fig.innerHTML='<div class="bd-fig-inner">'+svg+'</div><div class="bd-tip" id="bdTip"></div>'+_bdCaption(segs,sum);
}

function renderBreakdownDetailed(m, gross){
  const el=$('costItemized'); if(!el) return;
  const L=m.meta.lines||{};
  const env=envMultiplier();
  const label={compute:'Compute',database:'Databases',cache:'Cache',object:'Object storage',data:'Messaging & analytics',network:'Network',monitor:'Observability',security:'Security & compliance',ai:'AI / ML',dr:'Backup & DR'};
  const order=['compute','database','cache','object','data','network','monitor','security','ai','dr'];
  let html='';
  order.forEach(k=>{
    const total=m.prod[k]||0; if(total<=0.5) return;
    const cat=CATS.find(c=>c.key===k);
    const color=cat?cat.color:'#8a7d6a';
    html+=`<div class="rep-grp"><div class="rep-grp-h"><span><span class="sw" style="background:${color}"></span>${label[k]}</span><span><span class="gv">${fmt(total)}</span> <span class="gp">${(total/gross*100).toFixed(0)}%</span></span></div>`;
    (L[k]||[]).forEach(it=>{ html+=`<div class="rep-row"><div class="rl"><span>${it.name}</span></div><span class="rv">${fmt(it.cost)}</span></div>`; });
    html+='</div>';
  });
  if(env>0.001){
    const extra=(m.prod.compute+m.prod.database+m.prod.cache+m.prod.monitor)*env;
    html+=`<div class="rep-grp"><div class="rep-grp-h"><span><span class="sw" style="background:#64748b"></span>Non-prod environments</span><span><span class="gv">${fmt(extra)}</span> <span class="gp">${(extra/gross*100).toFixed(0)}%</span></span></div></div>`;
  }
  html+=`<div class="rep-total"><span>Cloud &amp; usage subtotal</span><span class="rv">${fmt(gross)}</span></div>`;
  el.innerHTML=html;
}

function renderAssumptionsDetailed(m){
  const el=$('assumDetailed'); if(!el) return;
  const scn=state.scenario, A=state.ai||{};
  const grp=(title,rows)=>{ rows=rows.filter(Boolean); if(!rows.length) return '';
    return `<div class="rep-grp"><div class="rep-grp-h"><span>${title}</span></div>`+
      rows.map(([k,v])=>`<div class="rep-row muted"><div class="rl"><span>${k}</span></div><span class="rv">${v}</span></div>`).join('')+`</div>`; };
  const n=x=>Math.round(x).toLocaleString();
  let html='';
  // traffic
  html+=grp('Users &amp; traffic',[
    ['Registered users', n(num('registered'))],
    ['MAU / DAU', n(num('mau'))+' / '+n(num('dau')*scn)],
    ['Stickiness (DAU/MAU)', num('mau')?Math.round(num('dau')/num('mau')*100)+'%':'–'],
    ['Sessions/user/day · length', num('sessions')+' · '+num('sessionlen')+' min'],
    ['Requests/user/min · peak factor', num('rpm')+' · '+num('peakfactor')+'×'],
    ['Peak concurrent users', n(num('concurrent')*scn)],
    ['Requests / second', n(m.meta.rps)],
    ['User growth', num('growth')+'%/mo']
  ]);
  // components
  html+=grp('Application components ('+(m.meta.components||[]).length+')',
    (m.meta.components||[]).map(c=>[c.name||'service', `${c.prov} vCPU · ${Math.round(c.ram)} GB · ${STACKNAME[c.stack]||'runtime'} · ${c.arch==='arm'?'ARM':'x86'}`]));
  // platform overhead (only if used)
  html+=grp('Platform overhead',[
    (num('srvinvoke')>0?['Serverless', n(num('srvinvoke'))+'M inv · '+num('srvdur')+'ms · '+num('srvmem')+'MB']:null),
    (num('k8s')>0?['Kubernetes clusters', n(num('k8s'))]:null),
    (num('cicd')>0?['CI/CD build', n(num('cicd'))+' min/mo']:null),
    (num('registry')>0?['Container registry', fmtStore(num('registry'))]:null)
  ]);
  // region & topology
  html+=grp('Region &amp; topology',[
    ['Primary region', (REGIONS[m.meta.region]||{n:'—'}).n+' · '+((REGIONS[m.meta.region]||{m:1}).m.toFixed(2))+'× index'],
    (m.meta.addRegions>0?['Additional active regions', m.meta.addRegions+' · '+num('regioncov')+'% coverage each']:null)
  ]);
  // data
  html+=grp('Data, storage &amp; I/O',[
    ['Total stored (DB + object)', fmtStore(m.meta.dbSize+m.meta.objGB)],
    ['DB growth / month', n(num('dbgrowth'))+' GB'],
    ['Read / write mix', num('readpct')+'% read'],
    ['Object storage · cold share', fmtStore(num('objstore'))+' · '+num('objcold')+'%'],
    (num('filestore')>0?['Shared / file storage', fmtStore(num('filestore'))]:null),
    ['Monthly egress', fmtStore(m.meta.egressGB)]
  ]);
  // databases
  html+=grp('Databases ('+(m.meta.databases||[]).length+')',
    (m.meta.databases||[]).map(db=>[ (db.name||ENGINE_NAME[db.engine]||'db'),
      `${ENGINE_NAME[db.engine]||db.engine} · ${db.mode} · ${Math.round(db.size).toLocaleString()} GB · ${db.tier}${db.ha?' · HA':''}${db.replicas?' · replicas':''}`]));
  // networking & edge (only if used)
  html+=grp('Networking &amp; edge',[
    (num('cdngb')>0?['CDN delivery', n(num('cdngb'))+' GB · '+n(num('cdnreq'))+'M req']:null),
    (num('natgw')>0?['NAT gateways · data', n(num('natgw'))+' · '+n(num('natgb'))+' GB']:null),
    (num('apigw')>0?['API Gateway', n(num('apigw'))+'M req']:null),
    (num('vpn')>0?['VPN / interconnect', n(num('vpn'))]:null),
    (num('ipv4')>0?['Public IPv4', n(num('ipv4'))]:null),
    (num('dnszones')>0?['DNS zones · queries', n(num('dnszones'))+' · '+n(num('dnsq'))+'M']:null)
  ]);
  // data & messaging (only if used)
  html+=grp('Messaging &amp; analytics',[
    (num('msgmsgs')>0?['Queue / topic messages', n(num('msgmsgs'))+'M / mo']:null),
    (num('streamgb')>0?['Streaming ingest', n(num('streamgb'))+' GB']:null),
    (num('kafka')>0?['Kafka / MSK brokers', n(num('kafka'))]:null),
    (num('etlhours')>0?['ETL / processing', n(num('etlhours'))+' hrs']:null),
    (num('whstore')>0?['Warehouse storage · scanned', fmtStore(num('whstore'))+' · '+n(num('whscan'))+' TB']:null)
  ]);
  // reliability
  const drName={backup:'Backup & restore',pilot:'Pilot light',warm:'Warm standby',hot:'Hot / active-active'};
  html+=grp('Reliability &amp; DR',[
    ['Availability target', $('sla').value+'%'],
    ['DR strategy', drName[$('drstrategy').value]||$('drstrategy').value],
    ['Backup frequency · retention', $('backupfreq').value+' · '+num('retention')+' days'],
    ['RPO / RTO targets', $('rpo').options[$('rpo').selectedIndex].text+' / '+$('rto').options[$('rto').selectedIndex].text]
  ]);
  // observability
  html+=grp('Observability',[
    ['Log retention', ($('logretention')?$('logretention').value:'30')+' days'],
    (num('apmhosts')>0?['APM / tracing hosts', n(num('apmhosts'))]:null),
    (num('custmetrics')>0?['Custom metrics', n(num('custmetrics'))]:null),
    (num('synthetics')>0?['Synthetic monitors', n(num('synthetics'))]:null)
  ]);
  // security & compliance
  const sec=[]; ['waf','ddos','siem','secrets','kms','vulnscan','pentest'].forEach(f=>{ if(state.flags[f]) sec.push(f.toUpperCase()); });
  const comp=(m.meta.compSel||[]).map(c=>COMPLIANCE_NAME[c]||c);
  html+=grp('Security &amp; compliance',[
    ['Controls', sec.length?sec.join(', '):'none'],
    comp.length?['Compliance frameworks', comp.join(', ')]:null
  ]);
  // AI
  const aiOn=Object.keys(A).filter(k=>A[k]);
  if(aiOn.length){
    const aiName={simple:'Simple estimate',inference:'Inference',rag:'Retrieval & RAG',multimodal:'Multimodal',selfhost:'Self-hosted',training:'Training',ops:'Operations'};
    html+=grp('AI / ML capabilities',[['Enabled', aiOn.map(k=>aiName[k]).join(', ')]]);
  }
  // environments
  const envs=[...document.querySelectorAll('#envs .env.on')].map(e=>e.querySelector('.nm').textContent);
  html+=grp('Environments', [['Provisioned', envs.join(', ')]]);
  // commercial
  const planName={ondemand:'On-demand',sp1:'Savings Plan 1yr',sp3:'Savings Plan 3yr',ri1:'Reserved 1yr',ri3:'Reserved 3yr'};
  html+=grp('Commercial',[
    ['Purchasing plan', planName[$('pricing').value]||$('pricing').value],
    ['Commitment · spot coverage', num('commitcov')+'% · '+num('spotcov')+'%'],
    ['Enterprise discount', num('entdiscount')+'%'],
    ['Support plan', $('support').options[$('support').selectedIndex].text],
    (num('credits')>0?['Monthly credits', fmt(num('credits'))]:null),
    (num('thirdparty')>0?['Third-party SaaS / licensing', fmt(num('thirdparty'))+' / mo']:null),
    (num('onetime')>0?['One-time setup / migration', fmt(num('onetime'))+' ÷ '+($('amortize')?$('amortize').value:'12')+' mo']:null),
    (num('taxrate')>0?['Tax / VAT', num('taxrate')+'%']:null),
    (num('budget')>0?['Monthly budget', fmt(num('budget'))]:null),
    ['Display currency', (typeof CUR!=='undefined'&&CUR.code)?CUR.code:'USD']
  ]);
  el.innerHTML=html;
}

function renderArch(m){
  const sla=$('sla').value;
  const items=[];
  const comps=m.meta.components||[];
  comps.forEach(c=>{
    let t=`<b>${c.name}</b> <span style="opacity:.7">${STACKNAME[c.stack]||'runtime'} · ${c.arch==='arm'?'ARM':'x86'}</span> — ${c.prov} vCPU, ${Math.round(c.ram)} GB`;
    const extra=[];
    if(c.share!=null && c.share!==100) extra.push(`${c.share}% of traffic`);
    if(c.hit>0) extra.push(`${Math.round(c.hit*100)}% edge-cached`);
    if(c.async>0) extra.push(`+${c.async}% async`);
    if(extra.length) t+=` · ${extra.join(', ')}`;
    items.push(['SVC', t+'.']);
  });
  items.push(['SUM',`<b>${m.meta.prov} vCPU total</b> across ${comps.length} component${comps.length!==1?'s':''}, behind a shared load balancer, autoscaling on RPS/CPU. Each service runs ≥2 instances for redundancy.`]);
  const platBits=[];
  if($('srvinvoke')&&num('srvinvoke')>0) platBits.push(`serverless functions (${num('srvinvoke').toLocaleString()}M inv/mo @ ${num('srvmem')} MB / ${num('srvdur')} ms)`);
  if($('k8s')&&num('k8s')>0) platBits.push(`${num('k8s')} Kubernetes control plane${num('k8s')>1?'s':''}`);
  if($('cicd')&&num('cicd')>0) platBits.push(`CI/CD (${num('cicd').toLocaleString()} build min/mo)`);
  if($('registry')&&num('registry')>0) platBits.push(`container registry (${fmtStore(num('registry'))})`);
  if(platBits.length) items.push(['PLT',`Platform layer: <b>${platBits.join(', ')}</b> — runs alongside the core compute fleet.`]);
  items.push(['NET', sla==='99'?'<b>Single-AZ</b> deployment — acceptable for 99% targets; no infra redundancy.':sla==='99.9'?'<b>Multi-AZ</b> across 2 zones — covers a single zone failure for 99.9%.':'<b>N+1 multi-AZ</b> across 3 zones with redundant load balancers for 99.99%.']);
  const _arReg=REGIONS[$('region')?$('region').value:'use1']||{n:'—',m:1};
  let regTxt=`<b>${_arReg.n}</b> as the primary region (${_arReg.m.toFixed(2)}× price index)`;
  if(m.meta.addRegions>0) regTxt+=`, with <b>${m.meta.addRegions} additional active region${m.meta.addRegions>1?'s':''}</b> at ${num('regioncov')}% coverage — cross-region replication and regional failover`;
  items.push(['RGN', regTxt+'.']);
  const modeName={managed:'Managed',self:'Self-managed',serverless:'Serverless'};
  const tierName={ssd:'general SSD',iops:'high-IOPS SSD',hdd:'throughput HDD'};
  (m.meta.databases||[]).forEach(db=>{
    const eng=ENGINE_NAME[db.engine]||db.engine;
    let t=`<b>${modeName[db.mode]||'Managed'} ${eng}</b> — ${Math.round(db.size).toLocaleString()} GB on ${tierName[db.tier]||'SSD'}`;
    const ex=[];
    if(db.ha) ex.push('HA failover'); else ex.push('single instance');
    if(db.replicas && num('readpct')>=60) ex.push('read replicas');
    if(db.share!=null && db.share!==100) ex.push(`${db.share}% of DB load`);
    if(ex.length) t+=` · ${ex.join(', ')}`;
    items.push(['DB', t+'.']);
  });
  if(num('dbconns')>=500) items.push(['POOL',`<b>Connection pooler</b> (PgBouncer / RDS Proxy) recommended for ~${num('dbconns').toLocaleString()} peak connections.`]);
  const ce=$('cacheengine').value;
  if(num('cache')>0 && ce!=='none') items.push(['MEM',`<b>${num('cache')} GB ${({redis:'Redis',valkey:'Valkey',memcached:'Memcached',keydb:'KeyDB',dragonfly:'DragonflyDB',hazelcast:'Hazelcast'})[ce]||'cache'}</b> in front of the database to absorb read load.`]);
  const eg=m.meta.egressGB;
  const maxResp=Math.max(0,...comps.map(c=>c.respKB||0));
  const hasWeb=comps.some(c=>c.type==='web'||c.type==='rt');
  const hasAsync=comps.some(c=>c.async>0);
  if(hasAsync) items.push(['JOB',`<b>Background / async tier</b> — size queue workers (e.g. SQS / RabbitMQ / Cloud Tasks) separately from the request path.`]);
  const msgBits=[];
  if($('msgmsgs')&&num('msgmsgs')>0) msgBits.push(`${num('msgmsgs').toLocaleString()}M messages/mo`);
  if($('streamgb')&&num('streamgb')>0) msgBits.push(`${num('streamgb').toLocaleString()} GB streaming ingest`);
  if($('kafka')&&num('kafka')>0) msgBits.push(`${num('kafka')} Kafka / MSK broker${num('kafka')>1?'s':''}`);
  if($('etlhours')&&num('etlhours')>0) msgBits.push(`${num('etlhours').toLocaleString()} ETL hours/mo`);
  if(($('whstore')&&num('whstore')>0)||($('whscan')&&num('whscan')>0)) msgBits.push(`warehouse (${fmtStore(num('whstore'))} stored, ${num('whscan').toLocaleString()} TB scanned/mo)`);
  if(msgBits.length) items.push(['MSG',`Messaging &amp; analytics: <b>${msgBits.join(', ')}</b> — size brokers, streams and pipelines apart from the request path.`]);
  if(eg>3000 || hasWeb || maxResp>=200) items.push(['CDN',`<b>CDN + edge caching</b> recommended — ${Math.round(eg).toLocaleString()} GB/mo egress${maxResp?` at ~${maxResp} KB/response`:''}; offloads origin and cuts latency for distributed users.`]);
  const netBits=[];
  if($('natgw')&&num('natgw')>0) netBits.push(`${num('natgw')} NAT gateway${num('natgw')>1?'s':''} (~${num('natgb').toLocaleString()} GB/mo)`);
  if($('apigw')&&num('apigw')>0) netBits.push(`API Gateway (${num('apigw').toLocaleString()}M req/mo)`);
  if($('vpce')&&num('vpce')>0) netBits.push(`${num('vpce')} VPC endpoint${num('vpce')>1?'s':''} / PrivateLink`);
  if($('vpn')&&num('vpn')>0) netBits.push(`${num('vpn')} VPN / interconnect`);
  if($('dnszones')&&num('dnszones')>0) netBits.push(`${num('dnszones')} managed DNS zone${num('dnszones')>1?'s':''}`);
  if(netBits.length) items.push(['CON',`Connectivity: <b>${netBits.join(', ')}</b>.`]);
  const cold=num('objcold');
  let objTxt=`<b>Object storage</b> (~${Math.round(m.meta.objGB).toLocaleString()} GB)${cold>0?` with <b>${cold}% on a cold/archive tier</b> via lifecycle rules`:' with lifecycle tiering'}`;
  if($('filestore')&&num('filestore')>0) objTxt+=`, plus <b>${fmtStore(num('filestore'))} shared file storage</b> (EFS / FSx)`;
  items.push(['OBJ', objTxt+'.']);
  if(num('interaz')>0) items.push(['XFER',`<b>Cross-AZ transfer</b> (~${num('interaz').toLocaleString()} GB/mo) — keep chatty services co-located and cache across zones to contain it.`]);
  const obsBits=[`${$('logretention')?$('logretention').value:'30'}-day log retention`];
  if($('apmhosts')&&num('apmhosts')>0) obsBits.push(`APM / tracing on ${num('apmhosts')} host${num('apmhosts')>1?'s':''}`);
  if($('custmetrics')&&num('custmetrics')>0) obsBits.push(`${num('custmetrics').toLocaleString()} custom metrics`);
  if($('synthetics')&&num('synthetics')>0) obsBits.push(`${num('synthetics')} synthetic monitor${num('synthetics')>1?'s':''}`);
  items.push(['OBS',`Observability: <b>${obsBits.join(', ')}</b>, with dashboards and alerting.`]);
  let sec=[];
  if(state.flags.waf)sec.push('WAF'); if(state.flags.ddos)sec.push('managed DDoS');
  if(state.flags.siem)sec.push('SIEM/audit logging'); if(state.flags.secrets)sec.push('secrets manager');
  if(state.flags.kms)sec.push('KMS + at-rest encryption'); if(state.flags.vulnscan)sec.push('vulnerability scanning');
  if(state.flags.pentest)sec.push('penetration testing');
  if(sec.length) items.push(['SEC',`Security controls: <b>${sec.join(', ')}</b>, with encryption in transit.`]);
  const compSel=(m.meta.compSel||[]);
  if(compSel.length){
    const names=compSel.map(c=>COMPLIANCE_NAME[c]||c);
    items.push(['CMP',`Compliance scope: <b>${names.join(', ')}</b> — continuous-compliance monitoring plus amortised audit and control tooling (~$${Math.round(m.meta.compliance).toLocaleString()}/mo).`]);
  }
  const drName={backup:'Backup &amp; restore',pilot:'Pilot light',warm:'Warm standby',hot:'Hot / active-active'}[$('drstrategy').value]||'Backup & restore';
  const freqName={daily:'daily','6h':'6-hourly',hourly:'hourly',continuous:'continuous (PITR)'}[$('backupfreq').value]||'daily';
  const rtoName={day:'hours–day',hour:'<1 hour',minutes:'minutes',zero:'near-instant'}[$('rto').value]||'';
  const rpoName={'24h':'24 h','1h':'~1 h',minutes:'minutes',zero:'near-zero'}[$('rpo').value]||'';
  let drTxt=`<b>${drName}</b> DR — ${freqName} backups, <b>${num('retention')}-day retention</b>, targeting RTO ${rtoName} / RPO ${rpoName}.`;
  if($('drstrategy').value!=='backup') drTxt+=' Standby capacity and cross-region replication run in a second region.';
  else drTxt+=' Single-region — restores from backup on failure.';
  items.push(['DR',drTxt]);
  const envs=[...document.querySelectorAll('#envs .env.on')].map(e=>e.querySelector('.nm').textContent);
  items.push(['ENV',`Environments provisioned: <b>${envs.join(', ')}</b>.`]);
  const ab=m.meta.aiBreak||{};
  const aiParts=[];
  if(ab.simple>0) aiParts.push(`simple LLM estimate (${num('sreq').toLocaleString()} req/day, ${num('sintok').toLocaleString()}→${num('souttok').toLocaleString()} tok @ $${num('sinprice')}/$${num('soutprice')} per 1M)`);
  if(ab.llm>0){
    const route=[['model1','share1'],['model2','share2'],['model3','share3']].filter(([mk,sk])=>num(sk)>0).map(([mk,sk])=>`${num(sk)}% ${MODEL_NAME[$(mk).value]||$(mk).value}`);
    aiParts.push(`LLM inference (${num('llmreq').toLocaleString()} req/day × ${num('llmcalls')} call${num('llmcalls')>1?'s':''}, ${Math.round(ab.inputPerCall)}→${num('outtok')} tok${num('promptcache')>0?`, ${num('promptcache')}% cached`:''}${route.length>1?`; routed ${route.join(' / ')}`:''})`);
  }
  if(ab.embed>0) aiParts.push(`embeddings/indexing (${num('embedreq').toLocaleString()} queries/day${$('reindex').value!=='none'?`, ${$('reindex').value} reindex`:''})`);
  if(ab.rerank>0) aiParts.push(`reranking (${num('rerankreq').toLocaleString()} searches/day)`);
  if(ab.vector>0) aiParts.push(`vector store (${num('vectors')}M × ${num('vectordim')}-dim${state.flags.hybrid?', hybrid search':''})`);
  if(ab.multimodal>0) aiParts.push('multimodal (vision/speech/video)');
  if(ab.gpu>0) aiParts.push(`${num('gpucount')}× ${GPU_NAME[$('gputype').value]} self-hosted${ab.gpusForTput>num('gpucount')?` (throughput suggests ~${ab.gpusForTput})`:''}`);
  if(ab.train>0) aiParts.push(`training (${num('trainhours').toLocaleString()} GPU-h/mo on ${GPU_NAME[$('traingpu').value]})`);
  if((ab.eval+ab.moderation+ab.observability)>0) aiParts.push('ops (eval / moderation / observability)');
  if(aiParts.length) items.push(['AI',`AI/ML stack: <b>${aiParts.join(', ')}</b>. Watch token spend — with agent iterations and large retrieved context it often outweighs core infrastructure.`]);

  $('archlist').innerHTML = items.map(([ic,tx])=>`<div class="arch-item"><div class="ic">${ic}</div><div class="tx">${tx}</div></div>`).join('');
}

/* ---------- wiring ---------- */
document.querySelectorAll('input,select').forEach(el=>el.addEventListener('input',()=>{
  if(el.id==='rps'||el.id==='avgconc'||el.id==='stickiness') return;
  if(el.id==='concurrent' && state.autoConc){ state.autoConc=false; setConcMode(); }
  render();
}));

// workload components — dynamic list
function compCard(c){
  const optList=(sel,list)=>list.map(([v,l])=>`<option value="${v}" ${v===sel?'selected':''}>${l}</option>`).join('');
  const types=[['web','Web application'],['api','REST / API'],['data','Data / analytics'],['rt','Real-time / streaming'],['ai','AI / ML inference']];
  const stacks=[['node','Node.js / JS'],['python','Python'],['java','Java / JVM'],['dotnet','.NET'],['go','Go / Rust'],['ruby','Ruby / PHP'],['other','Other']];
  const archs=[['x86','x86'],['arm','ARM (~15% cheaper)']];
  const id=c.id;
  return `<div class="comp" data-cid="${id}">
    <div class="comp-head">
      <input class="comp-name" type="text" value="${(c.name||'').replace(/"/g,'&quot;')}" data-cid="${id}" data-field="name" placeholder="Service name">
      <select data-cid="${id}" data-field="type">${optList(c.type,types)}</select>
      <button class="comp-del" data-cid="${id}" title="Remove component">×</button>
    </div>
    <div class="row three">
      <div class="field"><label>Traffic share <span class="ch" data-help="share"></span></label><div class="with-unit"><input type="number" data-cid="${id}" data-field="share" value="${c.share}"><span class="unit">%</span></div></div>
      <div class="field"><label>CPU time / req <span class="ch" data-help="proc"></span></label><div class="with-unit"><input type="number" data-cid="${id}" data-field="proc" value="${c.proc}"><span class="unit">ms</span></div></div>
      <div class="field"><label>RAM / vCPU <span class="ch" data-help="rampervcpu"></span></label><div class="with-unit"><input type="number" data-cid="${id}" data-field="ram" value="${c.ram}"><span class="unit">GB</span></div></div>
    </div>
    <div class="row three">
      <div class="field"><label>Runtime <span class="ch" data-help="stack"></span></label><select data-cid="${id}" data-field="stack">${optList(c.stack,stacks)}</select></div>
      <div class="field"><label>CPU arch <span class="ch" data-help="cpuarch"></span></label><select data-cid="${id}" data-field="arch">${optList(c.arch,archs)}</select></div>
      <div class="field"><label>Cache / CDN hit <span class="ch" data-help="cachehit"></span></label><div class="with-unit"><input type="number" data-cid="${id}" data-field="hit" value="${c.hit}"><span class="unit">%</span></div></div>
    </div>
    <div class="row">
      <div class="field"><label>Async load <span class="ch" data-help="asyncload"></span></label><div class="with-unit"><input type="number" data-cid="${id}" data-field="async" value="${c.async}"><span class="unit">% req</span></div></div>
      <div class="field"><label>Response size <span class="ch" data-help="respsize"></span></label><div class="with-unit"><input type="number" data-cid="${id}" data-field="respsize" value="${c.respsize}"><span class="unit">KB</span></div></div>
    </div>
  </div>`;
}
function renderComponents(){
  const wrap=$('components');
  wrap.innerHTML = state.components.map(compCard).join('');
  wrap.querySelectorAll('.ch').forEach(s=>s.appendChild(makeIcon(s.dataset.help)));
  const only = state.components.length<=1;
  wrap.querySelectorAll('.comp-del').forEach(b=>{ b.disabled=only; b.addEventListener('click',()=>{
    if(state.components.length<=1) return;
    state.components=state.components.filter(c=>String(c.id)!==b.dataset.cid);
    renderComponents(); render();
  });});
}
function setComp(cid,field,val){ const c=state.components.find(x=>String(x.id)===String(cid)); if(c) c[field]=val; return c; }
$('components').addEventListener('input',e=>{
  const t=e.target; if(t.tagName==='SELECT'||!t.dataset||!t.dataset.field) return;
  const f=t.dataset.field;
  setComp(t.dataset.cid, f, f==='name'? t.value : (parseFloat(t.value)||0));
  render();   // recompute cost without rebuilding the inputs (keeps focus)
});
$('components').addEventListener('change',e=>{
  const t=e.target; if(t.tagName!=='SELECT'||!t.dataset.field) return;
  const f=t.dataset.field, cid=t.dataset.cid;
  if(f==='type'){ const d=APP_DEFAULT[t.value]; const c=setComp(cid,'type',t.value); if(c&&d){ c.proc=d.proc; c.ram=d.ram; if(!c.name||APPNAME[Object.keys(APPNAME).find(k=>APPNAME[k]===c.name)]) c.name=APPNAME[t.value]; } renderComponents(); }
  else setComp(cid,f,t.value);
  render();
});
$('addComp').addEventListener('click',()=>{
  const d=APP_DEFAULT.api;
  state.components.push({id:Date.now(), name:APPNAME.api, type:'api', share:80, proc:d.proc, ram:d.ram, stack:'node', arch:'x86', hit:0, async:0, respsize:20});
  renderComponents(); render();
});
renderComponents();

// databases — dynamic list (mirrors workload components)
function dbEngineOptions(sel){
  return DB_CATALOG.map(grp=>`<optgroup label="${grp.g}">`+grp.items.map(n=>{const s=slugify(n);return `<option value="${s}" ${s===sel?'selected':''}>${n}</option>`;}).join('')+`</optgroup>`).join('');
}
function dbCard(db){
  const optList=(sel,list)=>list.map(([v,l])=>`<option value="${v}" ${v===sel?'selected':''}>${l}</option>`).join('');
  const modes=[['managed','Managed service'],['self','Self-managed'],['serverless','Serverless']];
  const tiers=[['ssd','General SSD'],['iops','High-IOPS SSD'],['hdd','Throughput HDD']];
  const id=db.id;
  return `<div class="comp" data-did="${id}">
    <div class="comp-head">
      <input class="comp-name" type="text" value="${(db.name||'').replace(/"/g,'&quot;')}" data-did="${id}" data-field="name" placeholder="Datastore name">
      <select data-did="${id}" data-field="engine">${dbEngineOptions(db.engine)}</select>
      <button class="comp-del" data-did="${id}" title="Remove database">×</button>
    </div>
    <div class="row three">
      <div class="field"><label>Deployment <span class="ch" data-help="dbmode"></span></label><select data-did="${id}" data-field="mode">${optList(db.mode,modes)}</select></div>
      <div class="field"><label>Size <span class="ch" data-help="dbsize"></span></label><div class="with-unit"><input type="number" data-did="${id}" data-field="size" value="${db.size}"><span class="unit">GB</span></div></div>
      <div class="field"><label>Storage tier <span class="ch" data-help="storagetier"></span></label><select data-did="${id}" data-field="tier">${optList(db.tier,tiers)}</select></div>
    </div>
    <div class="row three">
      <div class="field"><label>Peak IOPS <span class="ch" data-help="dbiops"></span></label><div class="with-unit"><input type="number" data-did="${id}" data-field="iops" value="${db.iops}" step="500"></div></div>
      <div class="field"><label>Load share <span class="ch" data-help="dbshare"></span></label><div class="with-unit"><input type="number" data-did="${id}" data-field="share" value="${db.share}"><span class="unit">%</span></div></div>
      <div class="field"></div>
    </div>
    <div class="toggles">
      <div class="chip ${db.ha?'on':''}" data-did="${id}" data-dbflag="ha"><span class="dot"></span>High-availability <span class="tag">+ failover</span> <span class="ch" data-help="ha"></span></div>
      <div class="chip ${db.replicas?'on':''}" data-did="${id}" data-dbflag="replicas"><span class="dot"></span>Read replicas <span class="ch" data-help="replicas"></span></div>
    </div>
  </div>`;
}
function renderDatabases(){
  const wrap=$('databases');
  wrap.innerHTML = state.databases.map(dbCard).join('');
  wrap.querySelectorAll('.ch').forEach(s=>s.appendChild(makeIcon(s.dataset.help)));
  const only = state.databases.length<=1;
  wrap.querySelectorAll('.comp-del').forEach(b=>{ b.disabled=only; b.addEventListener('click',()=>{
    if(state.databases.length<=1) return;
    state.databases=state.databases.filter(x=>String(x.id)!==b.dataset.did);
    renderDatabases(); render();
  });});
  wrap.querySelectorAll('.chip[data-dbflag]').forEach(c=>c.addEventListener('click',e=>{
    if(e.target.closest('.help')) return;
    const db=state.databases.find(x=>String(x.id)===c.dataset.did); if(!db) return;
    db[c.dataset.dbflag]=!db[c.dataset.dbflag]; c.classList.toggle('on',db[c.dataset.dbflag]); render();
  }));
}
function setDb(did,field,val){ const db=state.databases.find(x=>String(x.id)===String(did)); if(db) db[field]=val; return db; }
$('databases').addEventListener('input',e=>{
  const t=e.target; if(t.tagName==='SELECT'||!t.dataset||!t.dataset.field) return;
  const f=t.dataset.field; setDb(t.dataset.did, f, f==='name'? t.value : (parseFloat(t.value)||0)); render();
});
$('databases').addEventListener('change',e=>{
  const t=e.target; if(t.tagName!=='SELECT'||!t.dataset.field) return;
  setDb(t.dataset.did, t.dataset.field, t.value); render();
});
$('addDb').addEventListener('click',()=>{
  state.databases.push({id:Date.now(), name:'Datastore', engine:'redis', mode:'managed', size:50, tier:'ssd', iops:3000, ha:false, replicas:false, share:50});
  renderDatabases(); render();
});
renderDatabases();

// compliance frameworks — multi-select chips
function renderCompliance(){
  const wrap=$('compliance'); if(!wrap) return;
  wrap.innerHTML = COMPLIANCE.map(c=>`<div class="chip ${state.compliance[c.slug]?'on':''}" data-comp="${c.slug}"><span class="dot"></span>${c.name}</div>`).join('');
}
$('compliance').addEventListener('click',e=>{
  const c=e.target.closest('.chip'); if(!c) return;
  const k=c.dataset.comp; state.compliance[k]=!state.compliance[k];
  c.classList.toggle('on', state.compliance[k]); render();
});
renderCompliance();

// populate LLM model-routing selectors
(function populateModels(){
  const opts = MODELS.map(m=>`<option value="${m.slug}">${m.name}</option>`).join('');
  ['model1','model2','model3'].forEach(id=>{ const s=$(id); if(s) s.innerHTML=opts; });
  if($('model1')) $('model1').value='gpt';
  if($('model2')) $('model2').value='gpt-mini';
  if($('model3')) $('model3').value='claude-sonnet';
})();

$('scenario').addEventListener('click',e=>{ if(!e.target.dataset.s)return;
  state.scenario=parseFloat(e.target.dataset.s);
  $('scenario').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===e.target)); render();
});
document.querySelectorAll('.chip').forEach(c=>c.addEventListener('click',e=>{
  if(c.dataset.dbflag||c.dataset.comp) return;      // handled by their own listeners
  if(e.target.closest('.help')) return;
  c.classList.toggle('on'); state.flags[c.dataset.flag]=c.classList.contains('on'); render();
}));
document.querySelectorAll('#envs .env').forEach(e=>e.addEventListener('click',()=>{
  if(e.dataset.env==='prod')return; e.classList.toggle('on'); render();
}));

// peak-concurrent: auto-derive from behaviour, or let the user type a value directly
function setConcMode(){
  const c=$('concurrent'), t=$('concmode');
  c.readOnly=false;                       // always typeable
  if(state.autoConc){ c.style.opacity=.85; c.style.borderStyle='dashed'; t.textContent='auto'; t.classList.add('auto'); t.title='Derived from behaviour — click to type your own value'; }
  else { c.style.opacity=1; c.style.borderStyle='solid'; t.textContent='manual'; t.classList.remove('auto'); t.title='Manual entry — click to auto-derive from behaviour'; }
}
$('concmode').addEventListener('click',e=>{ e.stopPropagation(); state.autoConc=!state.autoConc; setConcMode(); render(); });
setConcMode();

// projection horizon selector
$('horizon').addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b)return;
  $('horizon').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
  if(b.dataset.m==='custom'){ state.horizonCustom=true; $('hzCustom').style.display='flex'; }
  else { state.horizonCustom=false; state.horizonMonths=parseInt(b.dataset.m,10); $('hzCustom').style.display='none'; }
  renderProjection();
});


/* ---------- LaTeX report export ---------- */
function texEsc(s){ return String(s)
  .replace(/\\/g,'\\textbackslash{}')
  .replace(/&/g,'\\&').replace(/%/g,'\\%').replace(/\$/g,'\\$')
  .replace(/#/g,'\\#').replace(/_/g,'\\_').replace(/\{/g,'\\{').replace(/\}/g,'\\}')
  .replace(/~/g,'\\textasciitilde{}').replace(/\^/g,'\\textasciicircum{}'); }
function texMoney(n){ return '\\$'+Math.round(n).toLocaleString('en-US'); }
function texNum(n){ return Math.round(n).toLocaleString('en-US'); }

function buildLatex(){
  const m=model(), t=totalsFrom(m.prod), gross=t.monthly, comm=commercial(m,gross), net=comm.net;
  const L=m.meta.lines||{}, scn=state.scenario, A=state.ai||{};
  const scnName = scn<1?'Conservative':scn>1?'Aggressive':'Base';
  const dau=m.meta.dau||1, reg=m.meta.registered||1;
  const perDau = net/dau, perReq = net/(m.meta.reqMonth/1000||1);
  const today = new Date().toISOString().slice(0,10);

  // ---- projection (net) at selected horizons ----
  const g=num('growth')/100, grw=num('dbgrowth');
  const projNet = mo => { const mm=model(grw*mo, scn*Math.pow(1+g,mo));
    const gr=CATS.reduce((s,c)=>s+(mm.prod[c.key]||0),0)+(mm.prod.compute+mm.prod.database+mm.prod.cache+mm.prod.monitor)*envMultiplier();
    return commercial(mm,gr).net; };

  const catLabel={compute:'Compute',database:'Databases',cache:'Cache',object:'Object storage',data:'Data \\& messaging',network:'Network',monitor:'Observability',security:'Security \\& compliance',ai:'AI / ML',dr:'Backup \\& DR'};
  const order=['compute','database','cache','object','data','network','monitor','security','ai','dr'];

  // ---- cost breakdown rows ----
  let costRows='';
  order.forEach(k=>{ const total=m.prod[k]||0; if(total<=0.5) return;
    costRows += `\\addlinespace[2pt]\\multicolumn{2}{@{}l}{\\textbf{${catLabel[k]}}} & \\\\\n`;
    (L[k]||[]).forEach(it=>{ costRows += `\\quad ${texEsc(it.name)} & ${texMoney(it.cost)} & \\\\\n`; });
    costRows += `\\quad\\textit{${catLabel[k]} subtotal} & ${texMoney(total)} & ${(total/gross*100).toFixed(1)}\\% \\\\\n`;
  });
  const env=envMultiplier();
  if(env>0.001){ const extra=(m.prod.compute+m.prod.database+m.prod.cache+m.prod.monitor)*env;
    costRows += `\\addlinespace[2pt]\\textbf{Non-prod environments} & ${texMoney(extra)} & ${(extra/gross*100).toFixed(1)}\\% \\\\\n`; }

  // ---- commercial reconciliation ----
  let commRows = `Cloud \\& usage subtotal & ${texMoney(comm.gross)} \\\\\n`;
  if(comm.discount>0.5) commRows += `Enterprise discount (${Math.round(comm.ent*100)}\\%) & $-$${texMoney(comm.discount).slice(2)} \\\\\n`;
  if(comm.support>0.5) commRows += `Support plan & $+$${texMoney(comm.support).slice(2)} \\\\\n`;
  if(comm.credits>0.5) commRows += `Monthly credits & $-$${texMoney(comm.credits).slice(2)} \\\\\n`;
  if(comm.thirdParty>0.5) commRows += `Third-party SaaS \\& licensing & $+$${texMoney(comm.thirdParty).slice(2)} \\\\\n`;
  if(comm.amortOneTime>0.5) commRows += `One-time setup / migration ($\\div$${comm.amortMonths} mo) & $+$${texMoney(comm.amortOneTime).slice(2)} \\\\\n`;
  if(comm.tax>0.5) commRows += `Tax / VAT (${num('taxrate')}\\%) & $+$${texMoney(comm.tax).slice(2)} \\\\\n`;

  // ---- assumptions: traffic ----
  const trafficRows = [
    ['Registered users', texNum(num('registered'))],
    ['Monthly / daily active users', texNum(num('mau'))+' / '+texNum(num('dau')*scn)],
    ['Stickiness (DAU/MAU)', num('mau')?Math.round(num('dau')/num('mau')*100)+'\\%':'--'],
    ['Sessions per user per day', texNum(num('sessions'))],
    ['Avg.\\ session length (min)', texNum(num('sessionlen'))],
    ['Requests per user per minute', texNum(num('rpm'))],
    ['Peak concurrent users', texNum(num('concurrent')*scn)],
    ['Sustained requests / second', texNum(m.meta.rps)],
    ['Monthly user growth', num('growth')+'\\%']
  ].map(r=>`${r[0]} & ${r[1]} \\\\`).join('\n');

  // components
  const compRows = (m.meta.components||[]).map(c=>
    `${texEsc(c.name||'service')} & ${c.prov} vCPU, ${Math.round(c.ram)} GB & ${texEsc((STACKNAME[c.stack]||'runtime'))}, ${c.arch==='arm'?'ARM':'x86'} \\\\`).join('\n');

  // data
  const dataRows = [
    ['Total stored (DB + object)', texEsc(fmtStore(m.meta.dbSize+m.meta.objGB))],
    ['Database growth / month', texNum(num('dbgrowth'))+' GB'],
    ['Read / write mix', num('readpct')+'\\% read'],
    ['Object storage', texEsc(fmtStore(num('objstore')))+' ('+num('objcold')+'\\% cold)'],
    ['Monthly egress', texEsc(fmtStore(m.meta.egressGB))]
  ].map(r=>`${r[0]} & ${r[1]} \\\\`).join('\n');

  // databases
  const dbRows = (m.meta.databases||[]).map(db=>
    `${texEsc(db.name||ENGINE_NAME[db.engine]||'db')} & ${texEsc(ENGINE_NAME[db.engine]||db.engine)} & ${texEsc(db.mode)} & ${texNum(db.size)} GB & ${db.ha?'HA':'single'}${db.replicas?', replicas':''} \\\\`).join('\n');

  // reliability
  const drName={backup:'Backup \\& restore',pilot:'Pilot light',warm:'Warm standby',hot:'Hot / active-active'};
  const relRows = [
    ['Availability target', $('sla').value+'\\%'],
    ['DR strategy', drName[$('drstrategy').value]||$('drstrategy').value],
    ['Backup frequency', texEsc($('backupfreq').value)],
    ['Backup retention', num('retention')+' days'],
    ['RPO target', texEsc($('rpo').options[$('rpo').selectedIndex].text)],
    ['RTO target', texEsc($('rto').options[$('rto').selectedIndex].text)]
  ].map(r=>`${r[0]} & ${r[1]} \\\\`).join('\n');

  // security + compliance
  const sec=[]; ['waf','ddos','siem','secrets','kms','vulnscan','pentest'].forEach(f=>{ if(state.flags[f]) sec.push(f.toUpperCase()); });
  const comp=(m.meta.compSel||[]).map(c=>texEsc(COMPLIANCE_NAME[c]||c));
  const secRows = [
    ['Security controls', sec.length?sec.join(', '):'none'],
    ['Compliance frameworks', comp.length?comp.join(', '):'none']
  ].map(r=>`${r[0]} & ${r[1]} \\\\`).join('\n');

  // AI
  const aiName={simple:'Simple estimate',inference:'Inference',rag:'Retrieval \\& RAG',multimodal:'Multimodal',selfhost:'Self-hosted serving',training:'Training',ops:'Operations'};
  const aiOn=Object.keys(A).filter(k=>A[k]);
  let aiSection='';
  if(aiOn.length){
    aiSection = `\\section{AI / ML workload}\nEnabled capabilities: ${aiOn.map(k=>aiName[k]).join(', ')}.\n`;
    const ab=m.meta.aiBreak||{};
    const aiCost=[['simple','Simple estimate'],['llm','LLM inference'],['embed','Embeddings / indexing'],['rerank','Reranking'],['vector','Vector database'],['multimodal','Multimodal'],['gpu','Self-hosted GPU'],['train','Training'],['eval','Evaluation'],['moderation','Moderation'],['observability','Observability']]
      .filter(([k])=>ab[k]>0.5).map(([k,n])=>`${n} & ${texMoney(ab[k])} \\\\`).join('\n');
    if(aiCost){ aiSection += `\\begin{center}\\small\\begin{tabular}{@{}l r@{}}\\toprule\nAI component & Monthly (USD) \\\\\\midrule\n${aiCost}\n\\midrule\n\\textbf{AI / ML total} & ${texMoney(m.prod.ai)} \\\\\n\\bottomrule\\end{tabular}\\end{center}\n`; }
  }

  // commercial terms
  const planName={ondemand:'On-demand',sp1:'Savings Plan 1yr',sp3:'Savings Plan 3yr',ri1:'Reserved 1yr',ri3:'Reserved 3yr'};
  const envs=[...document.querySelectorAll('#envs .env.on')].map(e=>texEsc(e.querySelector('.nm').textContent)).join(', ');

  const tex = `\\documentclass[11pt]{article}
\\usepackage[a4paper,margin=2.3cm]{geometry}
\\usepackage{booktabs}
\\usepackage{tabularx}
\\usepackage{array}
\\usepackage{longtable}
\\usepackage{xcolor}
\\usepackage{titlesec}
\\usepackage{fancyhdr}
\\usepackage[hidelinks]{hyperref}
\\definecolor{accent}{HTML}{8A5A2B}
\\definecolor{rule}{HTML}{B79B79}
\\titleformat{\\section}{\\large\\bfseries\\color{accent}}{\\thesection}{0.6em}{}
\\titleformat{\\subsection}{\\normalsize\\bfseries}{\\thesubsection}{0.6em}{}
\\pagestyle{fancy}\\fancyhf{}
\\renewcommand{\\headrulewidth}{0.4pt}
\\lhead{\\small\\color{accent}Cloud Cost \\& Architecture Estimate}
\\rhead{\\small ${today}}
\\cfoot{\\small\\thepage}
\\newcommand{\\rmoney}[1]{\\hfill #1}
\\setlength{\\parindent}{0pt}\\setlength{\\parskip}{6pt}
\\begin{document}

\\begin{center}
{\\LARGE\\bfseries\\color{accent} Cloud Cost \\& Architecture Estimate}\\\\[4pt]
{\\large ${scnName} scenario --- blended illustrative public-cloud rates}\\\\[6pt]
{\\small Generated ${today} \\quad$\\bullet$\\quad Net payable: \\textbf{${texMoney(net)}/mo} ($\\approx$ ${texMoney(net*12)}/yr)}
\\end{center}
\\vspace{4pt}\\hrule height 1pt
\\vspace{10pt}

\\begin{abstract}
\\noindent This report estimates the monthly run-rate of the described cloud workload under the \\textbf{${scnName}} demand scenario. The architecture serves a sustained \\textbf{${texNum(m.meta.rps)} requests/second} for \\textbf{${texNum(num('dau')*scn)}} daily active users across ${ (m.meta.components||[]).length } application component(s) and ${ (m.meta.databases||[]).length } datastore(s). The cloud \\& usage subtotal is \\textbf{${texMoney(gross)}/mo}; after commercial adjustments the net payable is \\textbf{${texMoney(net)}/mo}, equivalent to \\textbf{${'\\$'+perDau.toFixed(3)}} per active user per month and \\textbf{${'\\$'+perReq.toFixed(3)}} per 1{,}000 requests. Figures are intended for relative architecture and budgeting decisions, not a billing quote.
\\end{abstract}

\\section{Executive summary}
\\begin{tabularx}{\\linewidth}{@{}Xr@{}}
\\toprule
Metric & Value \\\\\\midrule
Net payable (monthly) & \\textbf{${texMoney(net)}} \\\\
Net payable (annual) & ${texMoney(net*12)} \\\\
Cloud \\& usage subtotal & ${texMoney(gross)} \\\\
Cost per active user / month & ${'\\$'+perDau.toFixed(3)} \\\\
Cost per 1{,}000 requests & ${'\\$'+perReq.toFixed(3)} \\\\
Provisioned compute fleet & ${m.meta.prov} vCPU \\\\
Region \\& topology & ${texEsc((REGIONS[m.meta.region]||{n:'—'}).n)} (${(REGIONS[m.meta.region]||{m:1}).m.toFixed(2)}$\\\\times$${m.meta.addRegions>0?', +'+m.meta.addRegions+' active':''}) \\\\
Sustained request rate & ${texNum(m.meta.rps)} req/s \\\\
\\bottomrule
\\end{tabularx}

\\section{Workload assumptions}
\\subsection{Users \\& traffic}
\\begin{tabularx}{\\linewidth}{@{}Xr@{}}\\toprule Parameter & Value \\\\\\midrule
${trafficRows}
\\bottomrule\\end{tabularx}

\\subsection{Application components}
\\begin{tabularx}{\\linewidth}{@{}Xll@{}}\\toprule Component & Sizing & Runtime \\\\\\midrule
${compRows||'-- & -- & -- \\\\'}
\\bottomrule\\end{tabularx}

\\subsection{Data, storage \\& I/O}
\\begin{tabularx}{\\linewidth}{@{}Xr@{}}\\toprule Parameter & Value \\\\\\midrule
${dataRows}
\\bottomrule\\end{tabularx}

\\subsection{Databases}
\\begin{tabularx}{\\linewidth}{@{}Xllll@{}}\\toprule Name & Engine & Mode & Size & Topology \\\\\\midrule
${dbRows||'-- & -- & -- & -- & -- \\\\'}
\\bottomrule\\end{tabularx}

\\section{Reliability \\& disaster recovery}
\\begin{tabularx}{\\linewidth}{@{}Xr@{}}\\toprule Parameter & Value \\\\\\midrule
${relRows}
\\bottomrule\\end{tabularx}

\\section{Security \\& compliance}
\\begin{tabularx}{\\linewidth}{@{}XX@{}}\\toprule Parameter & Value \\\\\\midrule
${secRows}
\\bottomrule\\end{tabularx}

${aiSection}
\\section{Monthly cost breakdown}
\\begin{longtable}{@{}l r r@{}}
\\toprule
Component & Monthly (USD) & Share \\\\\\midrule\\endhead
${costRows}\\midrule
\\textbf{Cloud \\& usage subtotal} & \\textbf{${texMoney(gross)}} & \\textbf{100\\%} \\\\
\\bottomrule
\\end{longtable}

\\section{Commercial model \\& net payable}
Purchasing plan: \\textbf{${planName[$('pricing').value]||$('pricing').value}} with ${num('commitcov')}\\% commitment coverage and ${num('spotcov')}\\% spot. Support: ${texEsc($('support').options[$('support').selectedIndex].text)}. Region: ${texEsc((REGIONS[m.meta.region]||{n:'—'}).n)}${m.meta.addRegions>0?' (+'+m.meta.addRegions+' active region'+(m.meta.addRegions>1?'s':'')+')':''}. Environments: ${envs}.
\\begin{center}\\begin{tabular}{@{}l r@{}}\\toprule
Line & Monthly (USD) \\\\\\midrule
${commRows}\\midrule
\\textbf{Net payable} & \\textbf{${texMoney(net)}} \\\\
\\bottomrule\\end{tabular}\\end{center}

\\section{Multi-horizon projection}
Net monthly run-rate as the user base compounds at ${num('growth')}\\%/mo and storage grows by ${texNum(num('dbgrowth'))} GB/mo.
\\begin{center}\\begin{tabular}{@{}l r@{}}\\toprule
Horizon & Net monthly (USD) \\\\\\midrule
Month 0 (today) & ${texMoney(projNet(0))} \\\\
Month 12 & ${texMoney(projNet(12))} \\\\
Month 36 & ${texMoney(projNet(36))} \\\\
Month 60 & ${texMoney(projNet(60))} \\\\
\\bottomrule\\end{tabular}\\end{center}

\\section{Methodology}
Costs use blended, illustrative public-cloud unit rates applied to the workload parameters above. Compute is sized from request rate, per-component CPU time and target utilisation; databases from size, tier, IOPS and high-availability; AI from token, embedding, vector, GPU and operations volumes. Commercial adjustments apply commitment and spot discounts to steady compute, then an enterprise discount, support fee, credits and tax to derive net payable. Validate headline assumptions (especially request rate and egress) against measured data and confirm live pricing with your provider's calculator before commercial use.

\\end{document}
`;
  return tex;
}

function downloadLatex(){
  let tex;
  try{ tex=buildLatex(); }
  catch(e){ alert('Could not build the report: '+e.message); return; }
  const blob=new Blob([tex],{type:'application/x-tex'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url; a.download='cloud-cost-report.tex';
  document.body.appendChild(a); a.click();
  setTimeout(()=>{ URL.revokeObjectURL(url); a.remove(); },100);
  const b=document.getElementById('latexBtn'); if(b){ const o=b.textContent; b.textContent='Downloaded \u2713'; setTimeout(()=>b.textContent=o,1500); }
}
const _lb=document.getElementById('latexBtn'); if(_lb) _lb.addEventListener('click',downloadLatex);


/* ---------- HTML analytical report export ---------- */
function buildHtmlReport(){
  const m=model(), t=totalsFrom(m.prod), gross=t.monthly, comm=commercial(m,gross), net=comm.net;
  const L=m.meta.lines||{}, scn=state.scenario, A=state.ai||{};
  const scnName = scn<1?'Conservative':scn>1?'Aggressive':'Base';
  const dau=m.meta.dau||1, reg=m.meta.registered||1;
  const perDau=net/dau, perReq=net/(m.meta.reqMonth/1000||1);
  const date=new Date().toISOString().slice(0,10);
  const money=n=>'$'+Math.round(n).toLocaleString('en-US');
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const pct=(a,b)=>b?(a/b*100):0;

  // categories
  const catList=CATS.map(c=>({name:c.name,color:c.color,val:m.prod[c.key]||0,key:c.key})).filter(c=>c.val>0.5).sort((a,b)=>b.val-a.val);
  const env=envMultiplier();
  if(env>0.001) catList.push({name:'Non-prod environments',color:'#64748b',val:(m.prod.compute+m.prod.database+m.prod.cache+m.prod.monitor)*env,key:'nonprod'});

  // all itemised lines (flat) for ranking
  const catLabel={compute:'Compute',database:'Databases',cache:'Cache',object:'Object storage',data:'Messaging & analytics',network:'Network',monitor:'Observability',security:'Security & compliance',ai:'AI / ML',dr:'Backup & DR'};
  let flat=[];
  ['compute','database','cache','object','data','network','monitor','security','ai','dr'].forEach(k=>{
    (L[k]||[]).forEach(it=>flat.push({name:catLabel[k]+': '+it.name, cost:it.cost, cat:k}));
  });
  flat.sort((a,b)=>b.cost-a.cost);
  const topItems=flat.slice(0,15);

  // scenarios (exact via scenarioOverride)
  const scens=[['Conservative',0.6],['Base',1],['Aggressive',1.9]].map(([nm,s])=>{
    const mm=model(0,s), gg=totalsFrom(mm.prod).monthly, cc=commercial(mm,gg);
    return {name:nm, gross:gg, net:cc.net, perDau:cc.net/(mm.meta.dau||1)};
  });

  // purchasing-plan comparison (temporarily flip the select)
  const sel=$('pricing'), cur=sel.value;
  const plans=[['On-demand','ondemand'],['Savings 1yr','sp1'],['Savings 3yr','sp3'],['Reserved 1yr','ri1'],['Reserved 3yr','ri3']].map(([nm,pl])=>{
    sel.value=pl; const mm=model(), gg=totalsFrom(mm.prod).monthly; return {name:nm, net:commercial(mm,gg).net};
  });
  sel.value=cur;

  // projection 60 months
  const g=num('growth')/100, grw=num('dbgrowth'); const months=60;
  const projM=[], projNet=[], projCum=[], projUser=[]; let cum=0;
  for(let i=0;i<months;i++){ const mm=model(grw*i, scn*Math.pow(1+g,i));
    const gg=CATS.reduce((s,c)=>s+(mm.prod[c.key]||0),0)+(mm.prod.compute+mm.prod.database+mm.prod.cache+mm.prod.monitor)*envMultiplier();
    const nn=commercial(mm,gg).net; cum+=nn; projM.push(i); projNet.push(Math.round(nn)); projCum.push(Math.round(cum)); projUser.push(+(nn/(mm.meta.dau||1)).toFixed(3)); }

  // sensitivity vs demand multiplier
  const sensX=[], sensY=[];
  for(let s=0.5;s<=2.01;s+=0.1){ const mm=model(0,s), gg=totalsFrom(mm.prod).monthly; sensX.push(s.toFixed(1)+'×'); sensY.push(Math.round(commercial(mm,gg).net)); }

  // AI sub-costs
  const ab=m.meta.aiBreak||{};
  const aiMap={simple:'Simple est.',llm:'LLM inference',embed:'Embeddings',rerank:'Reranking',vector:'Vector DB',multimodal:'Multimodal',gpu:'Self-hosted GPU',train:'Training',eval:'Evaluation',moderation:'Moderation',observability:'Observability'};
  const aiLabels=[],aiVals=[]; Object.keys(aiMap).forEach(k=>{ if(ab[k]>0.5){aiLabels.push(aiMap[k]); aiVals.push(Math.round(ab[k]));} });

  // funnel
  const funnel=[['Registered',reg],['MAU',num('mau')],['DAU',Math.round(num('dau')*scn)],['Peak concurrent',Math.round(num('concurrent')*scn)]];

  // components & databases
  const comps=(m.meta.components||[]).map(c=>({name:c.name||'service',cost:Math.round(c.cost)}));
  const dbs=(m.meta.databases||[]).map(db=>({name:db.name||ENGINE_NAME[db.engine]||'db',cost:Math.round(db.cost)}));

  // commercial waterfall (floating bars)
  const steps=[]; let run=0;
  const addTotal=(label,v)=>{ steps.push({label, lo:0, hi:v, kind:'total'}); run=v; };
  const addDelta=(label,v)=>{ const a=run,b=run+v; steps.push({label, lo:Math.min(a,b), hi:Math.max(a,b), kind:v<0?'down':'up'}); run=b; };
  addTotal('Gross',comm.gross);
  if(comm.discount>0.5) addDelta('− Discount',-comm.discount);
  if(comm.support>0.5) addDelta('+ Support',comm.support);
  if(comm.credits>0.5) addDelta('− Credits',-comm.credits);
  if(comm.thirdParty>0.5) addDelta('+ SaaS/licensing',comm.thirdParty);
  if(comm.amortOneTime>0.5) addDelta('+ One-time',comm.amortOneTime);
  if(comm.tax>0.5) addDelta('+ Tax',comm.tax);
  steps.push({label:'Net', lo:0, hi:comm.net, kind:'total'});

  const D={ net,gross,perDau,perReq, annual:net*12, scnName, date, fleet:m.meta.prov, rps:Math.round(m.meta.rps), dau:Math.round(dau),
    region:{ code:m.meta.region, name:(REGIONS[m.meta.region]||{n:''}).n, index:(REGIONS[m.meta.region]||{m:1}).m, activeRegions:m.meta.addRegions||0, factor:+(m.meta.regionFactor||1).toFixed(3) },
    cats:catList.map(c=>({name:c.name,color:c.color,val:Math.round(c.val),pct:+pct(c.val,gross).toFixed(1)})),
    items:topItems.map(i=>({name:i.name,cost:Math.round(i.cost)})),
    scens, plans, projM, projNet, projCum, projUser, sensX, sensY, aiLabels, aiVals,
    funnel:funnel.map(f=>({name:f[0],val:f[1]})), comps, dbs,
    wf:{labels:steps.map(s=>s.label), bars:steps.map(s=>[Math.round(s.lo),Math.round(s.hi)]), kinds:steps.map(s=>s.kind)} };

  // ---------- analysis text ----------
  const top=D.cats[0]||{name:'—',val:0,pct:0};
  const aiShare = pct(m.prod.ai,gross);
  const scnRange = `${money(scens[0].net)}–${money(scens[2].net)}`;
  const fiveYr = projCum[59]||0;
  const discPct = comm.gross? pct(comm.gross-comm.net+comm.tax, comm.gross):0;

  // ---------- tables ----------
  const catRows=D.cats.map(c=>`<tr><td><span class="sw" style="background:${c.color}"></span>${esc(c.name)}</td><td class="r">${money(c.val)}</td><td class="r">${c.pct.toFixed(1)}%</td></tr>`).join('');
  const itemRows=flat.filter(x=>x.cost>0.5).map(x=>`<tr><td>${esc(x.name)}</td><td class="r">${money(x.cost)}</td><td class="r">${pct(x.cost,gross).toFixed(2)}%</td></tr>`).join('');
  const scenRows=D.scens.map(s=>`<tr><td>${s.name}${s.name===scnName?' <b>(selected)</b>':''}</td><td class="r">${money(s.gross)}</td><td class="r">${money(s.net)}</td><td class="r">$${s.perDau.toFixed(3)}</td><td class="r">${money(s.net*12)}</td></tr>`).join('');
  const planRows=D.plans.map(p=>`<tr><td>${p.name}</td><td class="r">${money(p.net)}</td><td class="r">${(p.net/D.plans[0].net*100).toFixed(0)}%</td></tr>`).join('');
  const drName={backup:'Backup & restore',pilot:'Pilot light',warm:'Warm standby',hot:'Hot / active-active'};
  const planName={ondemand:'On-demand',sp1:'Savings Plan 1yr',sp3:'Savings Plan 3yr',ri1:'Reserved 1yr',ri3:'Reserved 3yr'};
  const sec=[]; ['waf','ddos','siem','secrets','kms','vulnscan','pentest'].forEach(f=>{ if(state.flags[f]) sec.push(f.toUpperCase()); });
  const comp=(m.meta.compSel||[]).map(c=>COMPLIANCE_NAME[c]||c);
  const aiOn=Object.keys(A).filter(k=>A[k]);
  const aiName={simple:'Simple estimate',inference:'Inference',rag:'Retrieval & RAG',multimodal:'Multimodal',selfhost:'Self-hosted',training:'Training',ops:'Operations'};
  const envNames=[...document.querySelectorAll('#envs .env.on')].map(e=>e.querySelector('.nm').textContent);
  const assumRows=[
    ['Registered users', reg.toLocaleString()],
    ['MAU / DAU', num('mau').toLocaleString()+' / '+Math.round(num('dau')*scn).toLocaleString()],
    ['Stickiness (DAU/MAU)', num('mau')?Math.round(num('dau')/num('mau')*100)+'%':'–'],
    ['Sustained requests/sec', D.rps.toLocaleString()],
    ['Provisioned fleet', m.meta.prov+' vCPU'],
    ['Region / topology', (REGIONS[m.meta.region]||{n:'—'}).n+' ('+(REGIONS[m.meta.region]||{m:1}).m.toFixed(2)+'×'+(m.meta.addRegions>0?', +'+m.meta.addRegions+' active':'')+')'],
    ['Total stored', fmtStore(m.meta.dbSize+m.meta.objGB)],
    ['Monthly egress', fmtStore(m.meta.egressGB)],
    ['Availability target', $('sla').value+'%'],
    ['DR strategy', drName[$('drstrategy').value]||$('drstrategy').value],
    ['RPO / RTO', $('rpo').options[$('rpo').selectedIndex].text+' / '+$('rto').options[$('rto').selectedIndex].text],
    ['Security controls', sec.length?sec.join(', '):'none'],
    ['Compliance frameworks', comp.length?comp.join(', '):'none'],
    ['AI capabilities', aiOn.length?aiOn.map(k=>aiName[k]).join(', '):'none'],
    ['Environments', envNames.join(', ')],
    ['Purchasing plan', planName[$('pricing').value]||$('pricing').value],
    ['Commitment / spot', num('commitcov')+'% / '+num('spotcov')+'%'],
    ['Support plan', $('support').options[$('support').selectedIndex].text]
  ].map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('');
  const compRows=D.comps.map(c=>`<tr><td>${esc(c.name)}</td><td class="r">${money(c.cost)}</td></tr>`).join('');
  const dbRows=D.dbs.map(c=>`<tr><td>${esc(c.name)}</td><td class="r">${money(c.cost)}</td></tr>`).join('');

  const fig=(n,title,canvasId,note)=>`<figure><div class="chartbox"><canvas id="${canvasId}"></canvas></div><figcaption><b>Figure ${n}.</b> ${title}${note?` <span class="fn">${note}</span>`:''}</figcaption></figure>`;

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cloud Cost & Architecture — Analytical Report</title>
<script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js"><\/script>
<style>
:root{--ink:#1c1a17;--muted:#6b6358;--line:#e2dccf;--accent:#8a5a2b;--bg:#fbf9f4;--card:#fff}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.6 Georgia,'Times New Roman',serif;}
.wrap{max-width:960px;margin:0 auto;padding:48px 40px 80px;background:var(--card)}
h1{font-size:30px;margin:0 0 4px;letter-spacing:-.3px}
.sub{color:var(--muted);font-style:italic;margin-bottom:18px}
h2{font-size:21px;color:var(--accent);border-bottom:2px solid var(--line);padding-bottom:6px;margin:38px 0 14px;font-family:Georgia,serif}
h3{font-size:16px;margin:22px 0 8px}
p{margin:10px 0}
.lead{font-size:15.5px}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:18px 0}
.kpi{background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:14px}
.kpi .v{font-size:22px;font-weight:700;font-family:Helvetica,Arial,sans-serif}
.kpi .k{font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;font-family:Helvetica,Arial,sans-serif}
.abstract{background:var(--bg);border-left:4px solid var(--accent);padding:14px 18px;border-radius:0 8px 8px 0;font-size:14px}
table{width:100%;border-collapse:collapse;margin:12px 0;font-family:Helvetica,Arial,sans-serif;font-size:13px}
th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line)}
th{background:var(--bg);font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}
td.r,th.r{text-align:right;font-variant-numeric:tabular-nums}
.sw{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:7px;vertical-align:middle}
figure{margin:20px 0}
.chartbox{position:relative;height:300px;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:14px}
.chartbox.tall{height:360px}
figcaption{font-size:12.5px;color:var(--muted);margin-top:8px;font-family:Helvetica,Arial,sans-serif}
figcaption .fn{font-style:italic}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.note{font-size:12px;color:var(--muted);border-top:1px solid var(--line);margin-top:40px;padding-top:14px}
@media print{.wrap{max-width:none;padding:0}.chartbox{break-inside:avoid}figure{break-inside:avoid}h2{break-after:avoid}}
@media(max-width:760px){.kpis{grid-template-columns:repeat(2,1fr)}.grid2{grid-template-columns:1fr}.wrap{padding:24px 18px}}
</style></head><body><div class="wrap">

<h1>Cloud Cost &amp; Architecture — Analytical Report</h1>
<div class="sub">${scnName} scenario · blended illustrative public-cloud rates · generated ${date}</div>

<div class="abstract"><b>Abstract.</b> This report analyses the projected cloud expenditure of the configured workload, which sustains <b>${D.rps.toLocaleString()} requests/second</b> for <b>${D.dau.toLocaleString()} daily active users</b> on a <b>${D.fleet}-vCPU</b> fleet. Under the ${scnName} demand case the cloud &amp; usage subtotal is <b>${money(gross)}/month</b>, resolving to a net payable of <b>${money(net)}/month</b> (${money(net*12)}/year) after commercial adjustments. The dominant cost driver is <b>${esc(top.name)}</b> at ${top.pct.toFixed(1)}% of spend; AI/ML accounts for ${aiShare.toFixed(1)}%. Across demand scenarios the net run-rate spans ${scnRange}/month, and the five-year cumulative outlay is approximately <b>${money(fiveYr)}</b>. Figures are illustrative and intended for relative architecture and budgeting analysis, not procurement quotes.</div>

<h2>1. Executive summary</h2>
<div class="kpis">
<div class="kpi"><div class="v">${money(net)}</div><div class="k">Net / month</div></div>
<div class="kpi"><div class="v">${money(net*12)}</div><div class="k">Net / year</div></div>
<div class="kpi"><div class="v">$${perDau.toFixed(3)}</div><div class="k">Per active user</div></div>
<div class="kpi"><div class="v">$${perReq.toFixed(3)}</div><div class="k">Per 1k requests</div></div>
</div>
<p class="lead">The estimate decomposes into ${D.cats.length} active cost categories spanning compute, data, networking, security &amp; compliance, AI/ML and disaster recovery. The analysis below presents the cost composition, an itemised ledger, scenario and commercial sensitivity, multi-year growth, and the underlying capacity assumptions.</p>

<h2>2. Cost composition</h2>
<div class="grid2">
${fig(1,'Monthly cost share by category.','c1')}
${fig(2,'Categories ranked by monthly cost.','c2')}
</div>
<table><thead><tr><th>Category</th><th class="r">Monthly</th><th class="r">Share</th></tr></thead><tbody>${catRows}<tr><td><b>Cloud &amp; usage subtotal</b></td><td class="r"><b>${money(gross)}</b></td><td class="r"><b>100%</b></td></tr></tbody></table>
<p>${top.pct>50?`A single category — ${esc(top.name)} — dominates the bill at ${top.pct.toFixed(1)}%, so optimisation effort is best concentrated there before micro-optimising smaller lines.`:`Spend is distributed across categories, with ${esc(top.name)} the largest at ${top.pct.toFixed(1)}%. No single line dominates, so cost control requires a portfolio approach.`}</p>

<h2>3. Itemised ledger</h2>
${fig(3,'Top fifteen individual cost line items.','c3')}
<table><thead><tr><th>Line item</th><th class="r">Monthly</th><th class="r">Share</th></tr></thead><tbody>${itemRows}</tbody></table>

<h2>4. Scenario analysis</h2>
<div class="grid2">
${fig(4,'Gross vs. net monthly cost across demand scenarios.','c4')}
${fig(5,'Net cost sensitivity to a demand multiplier (0.5×–2.0×).','c14')}
</div>
<table><thead><tr><th>Scenario</th><th class="r">Gross/mo</th><th class="r">Net/mo</th><th class="r">Per user</th><th class="r">Net/yr</th></tr></thead><tbody>${scenRows}</tbody></table>
<p>The Aggressive case is roughly ${(scens[2].net/scens[1].net).toFixed(1)}× the Base case and ${(scens[2].net/Math.max(1,scens[0].net)).toFixed(1)}× the Conservative case, quantifying the budget exposure to faster-than-planned adoption. Per-user economics ${scens[2].perDau<scens[0].perDau?'improve':'worsen'} with scale, reflecting the balance of fixed versus usage-driven cost.</p>

<h2>5. Growth &amp; multi-year projection</h2>
<div class="grid2">
${fig(6,'Projected net monthly run-rate over 60 months.','c5',`user base compounding ${num('growth')}%/mo.`)}
${fig(7,'Cumulative net spend over 60 months.','c6')}
</div>
${fig(8,'Unit cost per active user over the projection horizon.','c7')}
<p>By month 60 the monthly run-rate reaches ${money(projNet[59])}, a ${(projNet[59]/Math.max(1,projNet[0])).toFixed(1)}× increase on today, while the cumulative five-year outlay totals ${money(fiveYr)}. ${projUser[59]<projUser[0]?'Unit cost per user declines over time as fixed overheads amortise across a larger base.':'Unit cost per user rises over time as usage-driven lines outpace the user base.'}</p>

${aiLabels.length?`<h2>6. AI / ML deep dive</h2>
${fig(9,'AI/ML cost decomposition by sub-component.','c8')}
<p>AI/ML represents ${aiShare.toFixed(1)}% of the bill. ${aiLabels.length>1?`Within it, ${aiLabels[aiVals.indexOf(Math.max(...aiVals))]} is the largest contributor.`:''} Token-driven inference cost scales directly with request volume, agent iterations and retrieved context, so caching, routing to smaller models, and tighter retrieval are the highest-leverage controls.</p>`:''}

<h2>${aiLabels.length?'7':'6'}. Commercial analysis</h2>
<div class="grid2">
${fig(10,'Commercial bridge from gross to net payable.','c10')}
${fig(11,'Net cost under alternative purchasing plans.','c9',`current: ${planName[cur]||cur}.`)}
</div>
<table><thead><tr><th>Purchasing plan</th><th class="r">Net/mo</th><th class="r">vs on-demand</th></tr></thead><tbody>${planRows}</tbody></table>
<p>Moving from on-demand to the deepest commitment changes net spend to ${(D.plans[4].net/D.plans[0].net*100).toFixed(0)}% of the on-demand baseline for the committed-eligible portion of compute. Commitments suit the stable baseline; burst and fault-tolerant capacity are better left on-demand or spot.</p>

<h2>${aiLabels.length?'8':'7'}. Capacity &amp; traffic</h2>
<div class="grid2">
${fig(12,'User funnel from registered base to peak concurrency.','c11')}
${fig(13,'Compute cost by application component.','c12')}
</div>
${fig(14,'Database cost by datastore.','c13')}
<table><thead><tr><th>Application component</th><th class="r">Monthly</th></tr></thead><tbody>${compRows}</tbody></table>
<table><thead><tr><th>Datastore</th><th class="r">Monthly</th></tr></thead><tbody>${dbRows}</tbody></table>

<h2>${aiLabels.length?'9':'8'}. Assumptions register</h2>
<table><thead><tr><th>Parameter</th><th>Value</th></tr></thead><tbody>${assumRows}</tbody></table>

<h2>${aiLabels.length?'10':'9'}. Methodology &amp; limitations</h2>
<p>Costs apply blended, illustrative public-cloud unit rates to the workload parameters above. Compute is sized from request rate, per-component CPU time and target utilisation; databases from size, storage tier, provisioned IOPS and high-availability; networking from egress and inter-zone transfer; AI from token, embedding, vector, GPU and operations volumes. Commercial adjustments apply commitment and spot discounts to steady compute, then an enterprise discount, support fee, credits and tax to derive net payable. The model is deterministic and does not capture reserved-instance utilisation risk, data-transfer pricing tiers, or per-region rate variation. Validate headline assumptions — particularly request rate, egress and AI token volumes — against measured telemetry, and confirm live pricing with the provider's calculator before commercial commitment.</p>

<div class="note">Generated by the Cloud Cost &amp; Architecture Calculator on ${date}. All figures USD/month unless noted. Illustrative — not a billing quote.</div>
</div>

<script>
const DATA=${JSON.stringify(D)};
const FONT="Helvetica,Arial,sans-serif";
const C={ink:'#1c1a17',mut:'#6b6358',line:'#e2dccf',acc:'#8a5a2b'};
const PAL=${JSON.stringify(catList.map(c=>c.color))};
const PAL2=['#b5613e','#5e6e7e','#7d6b8a','#6f7a52','#c08a3e','#8a5a2b','#4f7a6b','#9a5a5a','#566b8a','#8a7d52','#6b8a64'];
Chart.defaults.font.family=FONT; Chart.defaults.color=C.mut; Chart.defaults.font.size=11;
const money=v=>'$'+Math.round(v).toLocaleString('en-US');
function mk(id,cfg){ const el=document.getElementById(id); if(el) new Chart(el,cfg); }
const noLeg={legend:{display:false}};
// 1 category doughnut
mk('c1',{type:'doughnut',data:{labels:DATA.cats.map(c=>c.name),datasets:[{data:DATA.cats.map(c=>c.val),backgroundColor:DATA.cats.map(c=>c.color),borderWidth:1,borderColor:'#fff'}]},options:{plugins:{legend:{position:'right',labels:{boxWidth:12}},tooltip:{callbacks:{label:c=>c.label+': '+money(c.parsed)}}}}});
// 2 category bar (horizontal)
mk('c2',{type:'bar',data:{labels:DATA.cats.map(c=>c.name),datasets:[{data:DATA.cats.map(c=>c.val),backgroundColor:DATA.cats.map(c=>c.color)}]},options:{indexAxis:'y',plugins:noLeg,scales:{x:{ticks:{callback:v=>'$'+(v/1000).toFixed(0)+'k'}}}}});
// 3 top items
mk('c3',{type:'bar',data:{labels:DATA.items.map(i=>i.name),datasets:[{data:DATA.items.map(i=>i.cost),backgroundColor:C.acc}]},options:{indexAxis:'y',plugins:noLeg,scales:{x:{ticks:{callback:v=>'$'+(v/1000).toFixed(0)+'k'}},y:{ticks:{font:{size:9}}}}}});
// 4 scenario grouped
mk('c4',{type:'bar',data:{labels:DATA.scens.map(s=>s.name),datasets:[{label:'Gross',data:DATA.scens.map(s=>Math.round(s.gross)),backgroundColor:'#c9b79c'},{label:'Net',data:DATA.scens.map(s=>Math.round(s.net)),backgroundColor:C.acc}]},options:{scales:{y:{ticks:{callback:v=>'$'+(v/1000).toFixed(0)+'k'}}}}});
// 5 projection net line
mk('c5',{type:'line',data:{labels:DATA.projM,datasets:[{data:DATA.projNet,borderColor:C.acc,backgroundColor:'rgba(138,90,43,.08)',fill:true,tension:.25,pointRadius:0,borderWidth:2}]},options:{plugins:noLeg,scales:{x:{title:{display:true,text:'month'}},y:{ticks:{callback:v=>'$'+(v/1000).toFixed(0)+'k'}}}}});
// 6 cumulative area
mk('c6',{type:'line',data:{labels:DATA.projM,datasets:[{data:DATA.projCum,borderColor:'#5e6e7e',backgroundColor:'rgba(94,110,126,.12)',fill:true,tension:.25,pointRadius:0,borderWidth:2}]},options:{plugins:noLeg,scales:{x:{title:{display:true,text:'month'}},y:{ticks:{callback:v=>'$'+(v/1000).toFixed(0)+'k'}}}}});
// 7 per-user line
mk('c7',{type:'line',data:{labels:DATA.projM,datasets:[{data:DATA.projUser,borderColor:'#6f7a52',tension:.25,pointRadius:0,borderWidth:2}]},options:{plugins:noLeg,scales:{x:{title:{display:true,text:'month'}},y:{ticks:{callback:v=>'$'+v.toFixed(2)}}}}});
// 8 AI doughnut
if(DATA.aiLabels.length) mk('c8',{type:'doughnut',data:{labels:DATA.aiLabels,datasets:[{data:DATA.aiVals,backgroundColor:PAL2,borderWidth:1,borderColor:'#fff'}]},options:{plugins:{legend:{position:'right',labels:{boxWidth:12}},tooltip:{callbacks:{label:c=>c.label+': '+money(c.parsed)}}}}});
// 9 plan comparison
mk('c9',{type:'bar',data:{labels:DATA.plans.map(p=>p.name),datasets:[{data:DATA.plans.map(p=>Math.round(p.net)),backgroundColor:DATA.plans.map((p,i)=>i===0?'#9a5a5a':'#5e6e7e')}]},options:{plugins:noLeg,scales:{y:{ticks:{callback:v=>'$'+(v/1000).toFixed(0)+'k'}}}}});
// 10 waterfall (floating bars)
mk('c10',{type:'bar',data:{labels:DATA.wf.labels,datasets:[{data:DATA.wf.bars,backgroundColor:DATA.wf.kinds.map(k=>k==='total'?C.acc:k==='down'?'#5b8a5b':'#b5613e'),borderWidth:0}]},options:{plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>money(Math.abs(c.raw[1]-c.raw[0]))}}},scales:{y:{ticks:{callback:v=>'$'+(v/1000).toFixed(0)+'k'}}}}});
// 11 funnel (horizontal bar)
mk('c11',{type:'bar',data:{labels:DATA.funnel.map(f=>f.name),datasets:[{data:DATA.funnel.map(f=>f.val),backgroundColor:['#566b8a','#5e6e7e','#6f7a52','#b5613e']}]},options:{indexAxis:'y',plugins:noLeg,scales:{x:{type:'logarithmic',ticks:{callback:v=>v>=1000?(v/1000)+'k':v}}}}});
// 12 compute per component
mk('c12',{type:'bar',data:{labels:DATA.comps.map(c=>c.name),datasets:[{data:DATA.comps.map(c=>c.cost),backgroundColor:'#5e6e7e'}]},options:{plugins:noLeg,scales:{y:{ticks:{callback:v=>'$'+v}}}}});
// 13 db per datastore
mk('c13',{type:'bar',data:{labels:DATA.dbs.map(c=>c.name),datasets:[{data:DATA.dbs.map(c=>c.cost),backgroundColor:'#7d6b8a'}]},options:{plugins:noLeg,scales:{y:{ticks:{callback:v=>'$'+v}}}}});
// 14 sensitivity
mk('c14',{type:'line',data:{labels:DATA.sensX,datasets:[{data:DATA.sensY,borderColor:C.acc,tension:.2,pointRadius:2,borderWidth:2}]},options:{plugins:noLeg,scales:{x:{title:{display:true,text:'demand multiplier'}},y:{ticks:{callback:v=>'$'+(v/1000).toFixed(0)+'k'}}}}});
<\/script>
</body></html>`;
  return html;
}

function downloadHtmlReport(){
  let html;
  try{ html=buildHtmlReport(); }
  catch(e){ alert('Could not build the HTML report: '+e.message); return; }
  const blob=new Blob([html],{type:'text/html'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url; a.download='cloud-cost-report.html';
  document.body.appendChild(a); a.click();
  setTimeout(()=>{ URL.revokeObjectURL(url); a.remove(); },100);
  const b=document.getElementById('htmlBtn'); if(b){ const o=b.textContent; b.textContent='Downloaded \u2713'; setTimeout(()=>b.textContent=o,1500); }
}
const _hb=document.getElementById('htmlBtn'); if(_hb) _hb.addEventListener('click',downloadHtmlReport);

/* ---------- Executive one-pager (Google / Material / Looker-style) ---------- */
function buildExecOnePager(){
  const m=model(), t=totalsFrom(m.prod), gross=t.monthly, comm=commercial(m,gross), net=comm.net;
  const scn=state.scenario;
  const scnName = scn<1?'Conservative':scn>1?'Aggressive':'Base';
  const dau=m.meta.dau||1;
  const reqK=(m.meta.reqMonth/1000)||1;
  const perDau=net/dau, perReq=net/reqK;
  const date=new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});
  const money=n=>'$'+Math.round(n).toLocaleString('en-US');
  const money1=n=> n>=1 ? '$'+Math.round(n).toLocaleString('en-US') : '$'+(+n).toFixed(2);
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

  // categories (current scenario)
  const env=envMultiplier();
  let cats=CATS.map(c=>({name:c.name,color:c.color,val:m.prod[c.key]||0})).filter(c=>c.val>0.5);
  if(env>0.001) cats.push({name:'Non-prod environments',color:'#9aa0a6',val:(m.prod.compute+m.prod.database+m.prod.cache+m.prod.monitor)*env});
  cats.sort((a,b)=>b.val-a.val);
  const catSum=cats.reduce((s,c)=>s+c.val,0)||1;

  // AI share of cloud subtotal
  const aiVal=m.prod.ai||0;
  const aiSharePct = gross? aiVal/gross*100 : 0;

  // scenario nets
  const scens=[['Conservative',0.6],['Base',1],['Aggressive',1.9]].map(([nm,s])=>{
    const mm=model(0,s), gg=totalsFrom(mm.prod).monthly; return {name:nm, net:commercial(mm,gg).net};
  });
  const consNet=scens[0].net, aggNet=scens[2].net;

  // top cost drivers (flat itemised lines)
  const L=m.meta.lines||{};
  const catLabel={compute:'Compute',database:'Databases',cache:'Cache',object:'Object storage',data:'Messaging & analytics',network:'Network',monitor:'Observability',security:'Security & compliance',ai:'AI / ML',dr:'Backup & DR'};
  const catColor={}; CATS.forEach(c=>catColor[c.key]=c.color);
  let flat=[];
  ['compute','database','cache','object','data','network','monitor','security','ai','dr'].forEach(k=>{ (L[k]||[]).forEach(it=>flat.push({name:catLabel[k]+' · '+it.name, cost:it.cost, color:catColor[k]})); });
  flat.sort((a,b)=>b.cost-a.cost);
  const topDrivers=flat.slice(0,5);

  // 5-year cumulative
  const g=num('growth')/100, grw=num('dbgrowth'); const months=60;
  let cum=0; const cumArr=[];
  for(let i=0;i<months;i++){ const mm=model(grw*i, scn*Math.pow(1+g,i));
    const gg=CATS.reduce((s,c)=>s+(mm.prod[c.key]||0),0)+(mm.prod.compute+mm.prod.database+mm.prod.cache+mm.prod.monitor)*envMultiplier();
    cum+=commercial(mm,gg).net; cumArr.push(cum); }
  const fiveYr=cum;

  // purchasing-plan opportunity
  const sel=$('pricing'), cur=sel.value;
  const planNet={};
  ['ondemand','sp1','sp3','ri1','ri3'].forEach(pl=>{ sel.value=pl; const mm=model(), gg=totalsFrom(mm.prod).monthly; planNet[pl]=commercial(mm,gg).net; });
  sel.value=cur;
  const planName={ondemand:'On-demand',sp1:'Savings Plan (1-yr)',sp3:'Savings Plan (3-yr)',ri1:'Reserved (1-yr)',ri3:'Reserved (3-yr)'};
  const best=Object.entries(planNet).sort((a,b)=>a[1]-b[1])[0];
  const planSaving = (planNet[cur]!=null) ? planNet[cur]-best[1] : 0;

  // ---- donut ----
  const CX=92,CY=92,Rr=66,SW=26; let a=-Math.PI/2; let donut='';
  cats.forEach(c=>{ const frac=c.val/catSum; let a1=a+frac*2*Math.PI; if(frac>0.9999)a1=a+2*Math.PI-0.001;
    const p=(an,r)=>[CX+r*Math.cos(an),CY+r*Math.sin(an)];
    const [x0,y0]=p(a,Rr),[x1,y1]=p(a1,Rr); const large=(a1-a)>Math.PI?1:0;
    donut+=`<path d="M${x0.toFixed(2)} ${y0.toFixed(2)} A${Rr} ${Rr} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}" fill="none" stroke="${c.color}" stroke-width="${SW}" stroke-linecap="butt"/>`; a=a1; });

  const legend=cats.map(c=>`<div class="lg"><span class="dot" style="background:${c.color}"></span><span class="ln">${esc(c.name)}</span><span class="lv">${money(c.val)}</span><span class="lp">${(c.val/catSum*100).toFixed(0)}%</span></div>`).join('');

  // ---- scenario strip ----
  const scenHtml=scens.map(s=>`<div class="scn ${s.name===scnName?'on':''}"><div class="sl">${s.name}</div><div class="sv">${money(s.net)}</div><div class="su">/mo</div></div>`).join('');

  // ---- top drivers ----
  const dmax=topDrivers.length?topDrivers[0].cost:1;
  const drivers=topDrivers.map(d=>`<div class="drv"><div class="drvtop"><span class="drvn">${esc(d.name)}</span><span class="drvv">${money(d.cost)}</span></div><div class="drvbar"><span style="width:${Math.max(3,d.cost/dmax*100).toFixed(0)}%;background:${d.color||'#1a73e8'}"></span></div><div class="drvp">${(d.cost/net*100).toFixed(1)}% of net</div></div>`).join('');

  // ---- sparkline (5-yr cumulative) ----
  const W=620,H=120,pad=8; const maxC=Math.max.apply(null,cumArr)||1;
  const xs=i=> pad + i/(months-1)*(W-2*pad);
  const ys=v=> H-pad - v/maxC*(H-2*pad);
  let line='M'+xs(0).toFixed(1)+' '+ys(cumArr[0]).toFixed(1);
  for(let i=1;i<months;i++) line+=' L'+xs(i).toFixed(1)+' '+ys(cumArr[i]).toFixed(1);
  const area=line+` L${xs(months-1).toFixed(1)} ${H-pad} L${xs(0).toFixed(1)} ${H-pad} Z`;

  // ---- recommendation ----
  const recs=[];
  recs.push(`<b>${esc(cats[0].name)}</b> is the dominant line at <b>${(cats[0].val/catSum*100).toFixed(0)}%</b> of the cloud subtotal — focus optimization here first.`);
  if(planSaving>1 && best[0]!==cur) recs.push(`Moving from <b>${planName[cur]||cur}</b> to <b>${planName[best[0]]}</b> could lower the run-rate by about <b>${money(planSaving)}/mo</b> (${(planSaving/(planNet[cur]||1)*100).toFixed(0)}%).`);
  if(aiSharePct>=15) recs.push(`AI / ML is <b>${aiSharePct.toFixed(0)}%</b> of spend and the most volatile line — track token and GPU usage closely.`);
  recs.push(`Budget for the <b>${scnName}</b> case (<b>${money(net)}/mo</b>) but keep headroom to <b>${money(aggNet)}/mo</b> for an Aggressive surge.`);

  const kpis=[
    {l:'Net monthly cost', v:money(net), s:`${scnName} case · range ${money(consNet)}–${money(aggNet)}`},
    {l:'Annual run-rate', v:money(net*12), s:`${money(fiveYr)} over 5 years`},
    {l:'Per active user / mo', v:money1(perDau), s:`${dau.toLocaleString()} DAU · ${money1(perReq)} / 1k req`},
    {l:'AI / ML share', v:aiSharePct.toFixed(0)+'%', s:'of cloud subtotal'}
  ].map(k=>`<div class="kpi"><div class="kl">${k.l}</div><div class="kv">${k.v}</div><div class="ks">${esc(k.s)}</div></div>`).join('');

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cloud Cost — Executive Summary</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&family=Roboto+Mono:wght@500&display=swap" rel="stylesheet">
<style>
:root{--blue:#1a73e8;--ink:#202124;--sec:#5f6368;--line:#dadce0;--bg:#f1f3f4;--surface:#fff;--ok:#188038;--elev:0 1px 2px rgba(60,64,67,.3),0 1px 3px 1px rgba(60,64,67,.15)}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:'Roboto',-apple-system,'Segoe UI',system-ui,sans-serif;-webkit-font-smoothing:antialiased;line-height:1.45}
.wrap{max-width:980px;margin:0 auto;padding:24px}
.appbar{background:linear-gradient(135deg,#1a73e8,#1763c9);color:#fff;border-radius:14px;padding:22px 26px;box-shadow:var(--elev);display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap}
.appbar h1{margin:0;font-size:22px;font-weight:700;letter-spacing:.2px}
.appbar .by{margin-top:4px;font-size:12.5px;opacity:.9}
.appbar .meta{text-align:right;font-size:12px;opacity:.92}
.chip{display:inline-block;background:rgba(255,255,255,.2);border:1px solid rgba(255,255,255,.5);border-radius:20px;padding:3px 12px;font-size:11px;font-weight:500;letter-spacing:.4px;margin-top:6px}
.grid4{display:flex;flex-wrap:wrap;gap:14px;margin-top:16px}
.kpi{flex:1 1 0;min-width:170px;background:var(--surface);border-radius:12px;box-shadow:var(--elev);padding:16px 16px 14px}
.kl{font-size:11px;font-weight:500;color:var(--sec);text-transform:uppercase;letter-spacing:.6px}
.kv{font-size:27px;font-weight:700;margin:6px 0 2px;font-family:'Roboto Mono',ui-monospace,monospace;letter-spacing:-.5px}
.ks{font-size:11.5px;color:var(--sec)}
.row{display:flex;flex-wrap:wrap;gap:14px;margin-top:14px}
.row>.card{flex:1 1 340px;min-width:0}
.card{background:var(--surface);border-radius:12px;box-shadow:var(--elev);padding:18px 20px}
.card h2{margin:0 0 14px;font-size:13px;font-weight:500;color:var(--sec);text-transform:uppercase;letter-spacing:.7px}
.donutwrap{display:flex;gap:18px;align-items:center}
.donutwrap svg{flex:none}
.legend{flex:1;min-width:0}
.lg{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid #f1f3f4;font-size:12.5px}
.lg:last-child{border-bottom:0}
.dot{width:11px;height:11px;border-radius:3px}
.ln{flex:1;color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lv{font-family:'Roboto Mono',monospace;font-weight:500;flex:none}
.lp{color:var(--sec);width:38px;text-align:right;font-size:11.5px;flex:none}
.scnstrip{display:flex;gap:10px;margin-bottom:6px}
.scn{flex:1;border:1px solid var(--line);border-radius:10px;padding:12px 10px;text-align:center}
.scn.on{border-color:var(--blue);background:#e8f0fe}
.sl{font-size:11px;color:var(--sec);text-transform:uppercase;letter-spacing:.5px}
.sv{font-size:18px;font-weight:700;font-family:'Roboto Mono',monospace;margin-top:3px}
.scn.on .sv{color:var(--blue)}
.su{font-size:10px;color:var(--sec)}
.drv{margin:11px 0}
.drvtop{display:flex;justify-content:space-between;font-size:12.5px;gap:8px}
.drvn{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ink)}
.drvv{font-family:'Roboto Mono',monospace;font-weight:500;flex:none}
.drvbar{height:6px;background:#eceff1;border-radius:6px;margin:5px 0 2px;overflow:hidden}
.drvbar span{display:block;height:100%;border-radius:6px}
.drvp{font-size:10.5px;color:var(--sec)}
.outlook{margin-top:14px}
.outlook .big{font-size:30px;font-weight:700;font-family:'Roboto Mono',monospace;letter-spacing:-.5px}
.outlook .sub{font-size:12px;color:var(--sec);margin-bottom:8px}
.spark{width:100%;height:120px;display:block}
.rec{margin-top:14px;border-left:4px solid var(--blue);background:#e8f0fe}
.rec h2{color:#174ea6}
.rec ul{margin:0;padding-left:18px}
.rec li{font-size:13px;margin:7px 0}
.rec li b{color:#174ea6}
.foot{margin-top:18px;color:var(--sec);font-size:11px;text-align:center;line-height:1.7}
.foot b{color:var(--ink)}
.foot a{color:var(--blue);text-decoration:none}
@media(max-width:760px){.kpi{flex:1 1 44%}.row{flex-direction:column}}
@media print{body{background:#fff}.wrap{max-width:none;padding:0}.appbar{box-shadow:none}.card,.kpi{box-shadow:none;border:1px solid var(--line)}.row,.grid4{break-inside:avoid}}
</style></head>
<body><div class="wrap">
  <div class="appbar">
    <div><h1>Cloud Cost — Executive Summary</h1><div class="by">Cumulus · workload-driven cloud cost &amp; architecture planner</div><span class="chip">${scnName.toUpperCase()} SCENARIO · ILLUSTRATIVE RATES (USD)</span></div>
    <div class="meta">Prepared ${date}<br>Jahidul Arafat</div>
  </div>

  <div class="grid4">${kpis}</div>

  <div class="row">
    <div class="card"><h2>Cost composition · ${money(catSum)}/mo subtotal</h2>
      <div class="donutwrap">
        <svg width="184" height="184" viewBox="0 0 184 184" role="img" aria-label="Cost breakdown donut">
          <circle cx="92" cy="92" r="66" fill="none" stroke="#eceff1" stroke-width="26"/>
          ${donut}
          <text x="92" y="86" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="19" font-weight="700" fill="#202124">${money(catSum)}</text>
          <text x="92" y="104" text-anchor="middle" font-family="Roboto" font-size="10" fill="#5f6368">cloud / mo</text>
        </svg>
        <div class="legend">${legend}</div>
      </div>
    </div>
    <div class="card"><h2>Demand sensitivity</h2>
      <div class="scnstrip">${scenHtml}</div>
      <h2 style="margin-top:16px">Top cost drivers</h2>
      ${drivers}
    </div>
  </div>

  <div class="card outlook"><h2>Five-year outlook · cumulative net spend</h2>
    <div class="big">${money(fiveYr)}</div>
    <div class="sub">Compounding at ${(g*100).toFixed(0)}% monthly demand growth · month 60 run-rate ${money(cumArr[59]-cumArr[58])}/mo</div>
    <svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Cumulative spend">
      <path d="${area}" fill="#1a73e8" fill-opacity="0.12"/>
      <path d="${line}" fill="none" stroke="#1a73e8" stroke-width="2.5"/>
    </svg>
  </div>

  <div class="card rec"><h2>Recommendation</h2>
    <ul>${recs.map(r=>'<li>'+r+'</li>').join('')}</ul>
  </div>

  <div class="foot">
    <b>How to read this.</b> Figures use blended, illustrative public-cloud unit rates for relative architecture and budgeting decisions — not a billing quote. Validate headline assumptions (RPS, egress) against measured data and confirm live pricing with your provider before committing.<br>
    Prepared with <b>Cumulus</b> by <b>Jahidul Arafat</b> · PhD Candidate, Auburn University, USA · © ${new Date().getFullYear()} · all rights reserved.
  </div>
</div></body></html>`;
}
function downloadExecOnePager(){
  let html; try{ html=buildExecOnePager(); }catch(e){ alert('Could not build the one-pager: '+e.message); return; }
  const blob=new Blob([html],{type:'text/html'}); const url=URL.createObjectURL(blob);
  const w=window.open(url,'_blank');
  if(!w){ const a=document.createElement('a'); a.href=url; a.download='cloud-cost-executive-onepager.html'; document.body.appendChild(a); a.click(); setTimeout(()=>a.remove(),100); }
  setTimeout(()=>URL.revokeObjectURL(url),60000);
  const b=document.getElementById('execBtn'); if(b){ const o=b.textContent; b.textContent=w?'Opened \u2713':'Downloaded \u2713'; setTimeout(()=>b.textContent=o,1600); }
}
const _eb=document.getElementById('execBtn'); if(_eb) _eb.addEventListener('click',downloadExecOnePager);

/* ---------- multi-tab workbook export (.xlsx, dependency-free) ----------
   One sheet per numbered card (fields · values · units) + Cost breakdown + Summary.
   A .csv file cannot hold multiple tabs, so we emit a real Excel workbook that
   opens in Excel, Numbers and Google Sheets and can be exported to CSV per tab. */
(function(){
  // --- tiny store-only ZIP writer (no compression, no deps) ---
  const CRCT=(function(){ const t=new Uint32Array(256); for(let n=0;n<256;n++){ let c=n; for(let k=0;k<8;k++) c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1); t[n]=c>>>0; } return t; })();
  function crc32(u8){ let c=0xFFFFFFFF; for(let i=0;i<u8.length;i++) c=CRCT[(c^u8[i])&0xFF]^(c>>>8); return (c^0xFFFFFFFF)>>>0; }
  function zipStore(files){
    const enc=new TextEncoder();
    const u16=n=>[n&255,(n>>8)&255], u32=n=>[n&255,(n>>8)&255,(n>>16)&255,(n>>24)&255];
    const parts=[], central=[]; let offset=0;
    files.forEach(f=>{
      const name=enc.encode(f.name), data=f.data, crc=crc32(data);
      const local=[].concat(u32(0x04034b50),u16(20),u16(0),u16(0),u16(0),u16(0),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0));
      parts.push(new Uint8Array(local), name, data);
      const cen=[].concat(u32(0x02014b50),u16(20),u16(20),u16(0),u16(0),u16(0),u16(0),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(offset));
      central.push(new Uint8Array(cen), name);
      offset += local.length + name.length + data.length;
    });
    const cenSize=central.reduce((s,a)=>s+a.length,0);
    const end=new Uint8Array([].concat(u32(0x06054b50),u16(0),u16(0),u16(files.length),u16(files.length),u32(cenSize),u32(offset),u16(0)));
    const all=parts.concat(central,[end]);
    const total=all.reduce((s,a)=>s+a.length,0), out=new Uint8Array(total); let p=0;
    all.forEach(a=>{ out.set(a,p); p+=a.length; });
    return out;
  }
  // --- xml helpers ---
  const xesc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  function colLetter(n){ let s=''; n++; while(n>0){ const r=(n-1)%26; s=String.fromCharCode(65+r)+s; n=Math.floor((n-1)/26); } return s; }
  const ST={data:0,bold:1,title:2,subhead:3,colhead:4,total:5};
  function sheetXml(sheet){
    const cols=sheet.cols||[], rows=sheet.rows||[], ncols=Math.max(cols.length,1);
    const colsXml = cols.length ? '<cols>'+cols.map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join('')+'</cols>' : '';
    let body=''; const merges=[];
    rows.forEach((row,ri)=>{
      const cells=row.c||[]; let cx='';
      cells.forEach((cell,ci)=>{
        let v=cell, sKey='data';
        if(cell && typeof cell==='object'){ v=cell.v; sKey=cell.s||'data'; }
        const ref=colLetter(ci)+(ri+1), sIdx=(ST[sKey]!=null?ST[sKey]:0);
        if(v===null||v===undefined||v===''){ if(sIdx) cx+='<c r="'+ref+'" s="'+sIdx+'"/>'; return; }
        if(typeof v==='number' && isFinite(v)) cx+='<c r="'+ref+'" s="'+sIdx+'"><v>'+v+'</v></c>';
        else cx+='<c r="'+ref+'" s="'+sIdx+'" t="inlineStr"><is><t xml:space="preserve">'+xesc(v)+'</t></is></c>';
      });
      const ht=row.h?(' ht="'+row.h+'" customHeight="1"'):'';
      body+='<row r="'+(ri+1)+'"'+ht+'>'+cx+'</row>';
      if(row.merge) merges.push('A'+(ri+1)+':'+colLetter(ncols-1)+(ri+1));
    });
    const mergeXml = merges.length? '<mergeCells count="'+merges.length+'">'+merges.map(m=>'<mergeCell ref="'+m+'"/>').join('')+'</mergeCells>' : '';
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+colsXml+'<sheetData>'+body+'</sheetData>'+mergeXml+'</worksheet>';
  }
  function safeName(name, used){
    let n=String(name).replace(/[:\\\/?*\[\]]/g,' ').replace(/\s+/g,' ').trim().slice(0,31)||'Sheet';
    let base=n,i=2; while(used.has(n.toLowerCase())){ const suf=' '+i; n=base.slice(0,31-suf.length)+suf; i++; } used.add(n.toLowerCase()); return n;
  }
  // --- gather card sheets from the live DOM ---
  function collectSheets(){
    const sheets=[];
    const seen=new Set(), COLS3=[36,30,12];
    function fieldInfo(el){
      const field=el.closest('.field'); let label='';
      const lab=field&&field.querySelector('label');
      if(lab){ const lc=lab.cloneNode(true); lc.querySelectorAll('.help,.story-help,i,button').forEach(x=>x.remove()); label=lc.textContent; }
      label=(label||el.getAttribute('aria-label')||el.placeholder||el.id||'').replace(/\s+/g,' ').trim();
      let val = el.tagName==='SELECT' ? ((el.options[el.selectedIndex]&&el.options[el.selectedIndex].text)||el.value) : el.value;
      val=(val==null?'':String(val)).trim();
      const wu=el.closest('.with-unit'); const unit=(wu&&wu.querySelector('.unit')&&wu.querySelector('.unit').textContent.trim())||'';
      const cv=(val!=='' && /^-?\d*\.?\d+$/.test(val))?parseFloat(val):val;
      return {label, val:cv, unit};
    }
    function aiTitle(host){ const h=host.querySelector('h2,h3,h4'); let s=''; if(h){ const c=h.cloneNode(true); c.querySelectorAll('.help,.story-help,i,button').forEach(x=>x.remove()); s=c.textContent; } s=(s||host.getAttribute('data-ai')||'AI').replace(/\s+/g,' ').replace(/\bAdd\b/gi,'').replace(/\?/g,'').replace(/^\s*[A-Za-z]\s+/,'').trim(); return s||'AI capability'; }
    const colhdr=()=>({c:[{v:'Field',s:'colhead'},{v:'Value',s:'colhead'},{v:'Unit',s:'colhead'}]});
    function rateCardSheet(){
      const el=document.getElementById('rateTable'); if(!el) return null;
      const cats=el.querySelectorAll('.rcat'); if(!cats.length) return null;
      const rows=[{c:[{v:'Flat unit rates — full card (USD)',s:'title'}],h:24,merge:true}];
      cats.forEach(cat=>{
        const hEl=cat.querySelector('.rcat-h'); let cl='';
        if(hEl){ const c=hEl.cloneNode(true); c.querySelectorAll('.sw,i,button').forEach(x=>x.remove()); cl=c.textContent.replace(/\s+/g,' ').trim(); }
        rows.push({c:[{v:cl||'Rates',s:'subhead'}],h:19,merge:true});
        rows.push({c:[{v:'Rate',s:'colhead'},{v:'Unit',s:'colhead'},{v:'Price (USD)',s:'colhead'}]});
        cat.querySelectorAll('.rate-row').forEach(rr=>{
          const rn=rr.querySelector('.rn'); let name='';
          if(rn){ const c=rn.cloneNode(true); c.querySelectorAll('.help,i,button').forEach(x=>x.remove()); name=c.textContent.replace(/\s+/g,' ').trim(); }
          const unit=(rr.querySelector('.ru')&&rr.querySelector('.ru').textContent.trim())||'';
          const inp=rr.querySelector('input'); let val=inp?inp.value:((rr.querySelector('.rv')&&rr.querySelector('.rv').textContent)||'');
          val=(val==null?'':String(val)).trim();
          const cv=(val!=='' && /^-?\d*\.?\d+$/.test(val))?parseFloat(val):val;
          rows.push({c:[{v:name,s:'data'},{v:unit,s:'data'},{v:cv,s:'data'}]});
        });
        rows.push({c:[]});
      });
      return {name:'Unit price set', cols:[42,24,14], rows};
    }
    document.querySelectorAll('.inputs h2').forEach(h2=>{
      const n=h2.querySelector('.n'); if(!n) return;
      const num=(n.textContent||'').trim();
      if(!/^\d+$/.test(num)) return;                         // numbered cards only (skips A–G AI sub-cards)
      const container=h2.closest('.card, .aigroup'); if(!container || seen.has(container)) return; seen.add(container);
      const tc=h2.cloneNode(true); tc.querySelectorAll('.help,.story-help,i,button').forEach(x=>x.remove());
      const title=tc.textContent.replace(/^\s*\d+\s*/,'').replace(/\s+/g,' ').trim();
      // group fields into blocks (.aicard / .comp) and loose fields
      const blockMap=new Map(), blocksArr=[], loose=[];
      container.querySelectorAll('input, select, textarea').forEach(el=>{
        const ty=(el.type||'').toLowerCase();
        if(ty==='button'||ty==='hidden'||ty==='submit'||ty==='checkbox'||ty==='radio') return;
        if(el.closest('.aicard.ai-off')) return;             // skip AI capabilities that are turned off
        const aic=el.closest('.aicard'), comp=el.closest('.comp'), host=aic||comp, fi=fieldInfo(el);
        if(host){ let b=blockMap.get(host); if(!b){ b={host, ai:!!aic, fields:[]}; blockMap.set(host,b); blocksArr.push(b); } b.fields.push(fi); }
        else loose.push(fi);
      });
      const blocks=blocksArr.map(b=>{
        let bt;
        if(b.ai) bt=aiTitle(b.host);
        else { const nameEl=b.host.querySelector('input[type="text"], input:not([type])'), selEl=b.host.querySelector('select');
          const nm=nameEl?String(nameEl.value).trim():''; const tp=selEl?((selEl.options[selEl.selectedIndex]&&selEl.options[selEl.selectedIndex].text)||'').trim():'';
          bt=[nm,tp].filter(Boolean).join(' · ')||'Item'; }
        return {title:bt, fields:b.fields.filter(f=>f.label!=='')};
      });
      const generalLabel = num==='02'?'Platform overhead' : num==='04'?'Caching & settings' : 'Other settings';
      const rows=[{c:[{v:num+' · '+title, s:'title'}], h:24, merge:true}];
      const pushData=fs=> fs.forEach(f=> rows.push({c:[{v:f.label,s:'data'},{v:f.val,s:'data'},{v:f.unit,s:'data'}]}));
      if(blocks.length===0){
        rows.push(colhdr());
        if(loose.length) pushData(loose); else rows.push({c:[{v:'(no values configured for this card)',s:'data'}]});
      } else {
        blocks.forEach(b=>{ rows.push({c:[{v:b.title,s:'subhead'}],h:19,merge:true}); rows.push(colhdr()); pushData(b.fields); rows.push({c:[]}); });
        if(loose.length){ rows.push({c:[{v:generalLabel,s:'subhead'}],h:19,merge:true}); rows.push(colhdr()); pushData(loose); }
      }
      sheets.push({name:(num?num+' ':'')+title, cols:COLS3, rows});
    });
    const rc=rateCardSheet(); if(rc) sheets.push(rc);
    // cost breakdown + summary
    const m=model(), t=totalsFrom(m.prod), gross=t.monthly, comm=commercial(m,gross), net=comm.net;
    const L=m.meta.lines||{}, scn=state.scenario, scnName=scn<1?'Conservative':scn>1?'Aggressive':'Base';
    const R=n=>Math.round((+n||0)*100)/100;
    const catLabel={compute:'Compute',database:'Databases',cache:'Cache',object:'Object storage',data:'Messaging & analytics',network:'Network',monitor:'Observability',security:'Security & compliance',ai:'AI / ML',dr:'Backup & DR'};
    const br=[{c:[{v:'Cost breakdown — monthly (USD)',s:'title'}],h:24,merge:true},
              {c:[{v:'Itemised cost lines',s:'subhead'}],h:19,merge:true},
              {c:[{v:'Category',s:'colhead'},{v:'Line item',s:'colhead'},{v:'Monthly (USD)',s:'colhead'}]}];
    ['compute','database','cache','object','data','network','monitor','security','ai','dr'].forEach(k=>{ (L[k]||[]).forEach(it=> br.push({c:[{v:catLabel[k],s:'data'},{v:it.name,s:'data'},{v:R(it.cost),s:'data'}]})); });
    br.push({c:[]});
    br.push({c:[{v:'Category subtotals',s:'subhead'}],h:19,merge:true});
    br.push({c:[{v:'Category',s:'colhead'},{v:'',s:'colhead'},{v:'Monthly (USD)',s:'colhead'}]});
    CATS.forEach(c=>{ const v=R(m.prod[c.key]||0); if(v>0) br.push({c:[{v:c.name,s:'data'},{v:'',s:'data'},{v:v,s:'data'}]}); });
    const env=envMultiplier(); if(env>0.001) br.push({c:[{v:'Non-prod environments',s:'data'},{v:'',s:'data'},{v:R((m.prod.compute+m.prod.database+m.prod.cache+m.prod.monitor)*env),s:'data'}]});
    br.push({c:[{v:'Gross monthly',s:'total'},{v:'',s:'total'},{v:R(gross),s:'total'}]});
    sheets.push({name:'Cost breakdown', cols:[26,42,16], rows:br});
    const dau=m.meta.dau||1, reqK=(m.meta.reqMonth/1000)||1;
    const s=[{c:[{v:'Summary',s:'title'}],h:24,merge:true},
             {c:[{v:'Metric',s:'colhead'},{v:'Value',s:'colhead'}]}];
    const add=(k,v,st)=>s.push({c:[{v:k,s:st||'data'},{v:v,s:st||'data'}]});
    add('Scenario',scnName); add('Region', m.meta.region||''); add('Figures in','USD (illustrative blended rates)');
    add('Gross monthly (USD)', R(gross));
    add('Volume / tier discount (USD)', R(comm.discount));
    add('Enterprise discount (USD)', R(comm.ent));
    add('Support plan (USD)', R(comm.support));
    add('Credits (USD)', R(comm.credits));
    add('Third-party SaaS (USD)', R(comm.thirdParty));
    add('One-time amortized (USD)', R(comm.amortOneTime));
    add('Tax (USD)', R(comm.tax));
    add('Net monthly (USD)', R(net), 'total');
    add('Annual run-rate (USD)', R(net*12));
    add('Per active user / mo (USD)', R(net/dau));
    add('Per 1k requests (USD)', R(net/reqK));
    add('AI / ML share of subtotal (%)', R(gross? (m.prod.ai||0)/gross*100 : 0));
    add('Daily active users', dau);
    add('Generated', new Date().toISOString().slice(0,10));
    sheets.push({name:'Summary', cols:[36,32], rows:s});
    return sheets;
  }
  // --- assemble the .xlsx package ---
  function buildWorkbookBytes(){
    const sheets=collectSheets(), used=new Set();
    sheets.forEach(sh=> sh.name=safeName(sh.name, used));
    const enc=new TextEncoder(), files=[];
    const add=(name,str)=> files.push({name, data:enc.encode(str)});
    add('[Content_Types].xml',
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'+
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'+
      '<Default Extension="xml" ContentType="application/xml"/>'+
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+
      sheets.map((s,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+
      '</Types>');
    add('_rels/.rels',
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
    add('xl/workbook.xml',
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+
      sheets.map((s,i)=>'<sheet name="'+xesc(s.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+
      '</sheets></workbook>');
    add('xl/_rels/workbook.xml.rels',
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
      sheets.map((s,i)=>'<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+
      '<Relationship Id="rIdS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
    add('xl/styles.xml',
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+
      '<fonts count="5">'+
        '<font><sz val="11"/><name val="Calibri"/></font>'+
        '<font><b/><sz val="11"/><name val="Calibri"/></font>'+
        '<font><b/><sz val="16"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>'+
        '<font><b/><sz val="12"/><color rgb="FF5C3410"/><name val="Calibri"/></font>'+
        '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>'+
      '</fonts>'+
      '<fills count="5">'+
        '<fill><patternFill patternType="none"/></fill>'+
        '<fill><patternFill patternType="gray125"/></fill>'+
        '<fill><patternFill patternType="solid"><fgColor rgb="FF5C3410"/></patternFill></fill>'+
        '<fill><patternFill patternType="solid"><fgColor rgb="FFEFE7DA"/></patternFill></fill>'+
        '<fill><patternFill patternType="solid"><fgColor rgb="FF7E4818"/></patternFill></fill>'+
      '</fills>'+
      '<borders count="2">'+
        '<border><left/><right/><top/><bottom/><diagonal/></border>'+
        '<border><left/><right/><top style="thin"><color rgb="FFB0A084"/></top><bottom/><diagonal/></border>'+
      '</borders>'+
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'+
      '<cellXfs count="6">'+
        '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center"/></xf>'+
        '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>'+
        '<xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center"/></xf>'+
        '<xf numFmtId="0" fontId="3" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center"/></xf>'+
        '<xf numFmtId="0" fontId="4" fillId="4" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center"/></xf>'+
        '<xf numFmtId="0" fontId="1" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>'+
      '</cellXfs>'+
      '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>');
    sheets.forEach((s,i)=> add('xl/worksheets/sheet'+(i+1)+'.xml', sheetXml(s)));
    return zipStore(files);
  }
  window.buildWorkbookBytes=buildWorkbookBytes; // for testing / reuse
  function downloadWorkbook(){
    let bytes; try{ bytes=buildWorkbookBytes(); }catch(e){ alert('Could not build the workbook: '+e.message); return; }
    const blob=new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
    const url=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=url; a.download='cumulus-workbook.xlsx'; document.body.appendChild(a); a.click();
    setTimeout(()=>{ URL.revokeObjectURL(url); a.remove(); },120);
    const b=document.getElementById('xlsxBtn'); if(b){ const o=b.textContent; b.textContent='Downloaded \u2713'; setTimeout(()=>b.textContent=o,1600); }
  }
  const xb=document.getElementById('xlsxBtn'); if(xb) xb.addEventListener('click', downloadWorkbook);
})();

$('copybtn').addEventListener('click',()=>{
  const m=model(), t=totalsFrom(m.prod), c=commercial(m, t.monthly);
  const envs=[...document.querySelectorAll('#envs .env.on')].map(e=>e.querySelector('.nm').textContent);
  const lines=[
    `CLOUD COST ESTIMATE — ${state.scenario<1?'Conservative':state.scenario>1?'Aggressive':'Base'} case (blended illustrative rates)`,
    '',
    'KEY ASSUMPTIONS',
    `  Registered users:      ${num('registered').toLocaleString()}`,
    `  Daily active users:    ${Math.round(num('dau')*state.scenario).toLocaleString()}`,
    `  Peak concurrent users: ${Math.round(num('concurrent')*state.scenario).toLocaleString()}`,
    `  Requests per second:   ${Math.round(m.meta.rps).toLocaleString()}`,
    `  Data growth:           ${num('dbgrowth').toLocaleString()} GB/month`,
    `  Storage:               ${fmtStore(m.meta.dbSize+m.meta.objGB)}`,
    `  Monthly egress:        ${fmtStore(m.meta.egressGB)}`,
    `  Availability:          ${$('sla').value}%`,
    `  Environments:          ${envs.join(', ')}`,
    '',
    'MONTHLY COST BREAKDOWN',
    ...CATS.filter(c=>m.prod[c.key]>0.5).map(c=>`  ${c.name}: ${fmt(m.prod[c.key])}`),
    `  Cloud & usage subtotal: ${fmt(c.gross)}`,
    '',
    'COMMERCIAL',
    ...(c.discount>0.5?[`  Enterprise discount (${Math.round(c.ent*100)}%): -${fmt(c.discount)}`]:[]),
    ...(c.support>0.5?[`  Support (${$('support').options[$('support').selectedIndex].text}): +${fmt(c.support)}`]:[]),
    ...(c.credits>0.5?[`  Credits: -${fmt(c.credits)}`]:[]),
    ...(c.tax>0.5?[`  Tax/VAT (${num('taxrate')}%): +${fmt(c.tax)}`]:[]),
    '',
    `NET PAYABLE: ${fmt(c.net)}/mo  (${fmt(c.net*12)}/yr)`,
    `Per active user: ${fmtP(c.net/(m.meta.dau||1))}/mo  |  Per 1k requests: ${fmtP(c.net/(m.meta.reqMonth/1000||1))}`,
    `Fleet: ${m.meta.prov} vCPU`
  ];
  navigator.clipboard.writeText(lines.join('\n')).then(()=>{
    const b=$('copybtn'); const o=b.textContent; b.textContent='Copied ✓'; setTimeout(()=>b.textContent=o,1400);
  });
});

render();

// intro prelude toggle
(function(){ const b=document.getElementById('introToggle'), body=document.getElementById('introBody');
  if(b&&body) b.addEventListener('click',()=>{ const hidden=body.classList.toggle('collapsed'); b.textContent=hidden?'Show':'Hide'; });
})();

// brand-side links toggle the (hidden-by-default) intro / costs panels
(function(){
  function bind(navId, secId, onShow){
    const nav=document.getElementById(navId), sec=document.getElementById(secId);
    if(!nav||!sec) return;
    const toggle=()=>{
      const hidden = sec.style.display==='none';
      if(hidden){ sec.style.display=''; nav.classList.add('on'); if(onShow) onShow();
        sec.scrollIntoView({behavior:'smooth', block:'start'}); }
      else { sec.style.display='none'; nav.classList.remove('on'); }
    };
    nav.addEventListener('click', toggle);
    nav.addEventListener('keydown', e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); toggle(); } });
  }
  bind('navIntro','intro');
  bind('navMethod','method', ()=>{ // reveal the methodology body too, so one click shows the content
    const body=document.getElementById('methodBody'), t=document.getElementById('methodToggle');
    if(body) body.classList.remove('collapsed');
    if(t) t.textContent='Hide';
  });
})();

// logo opens the hidden triple-debt (software-health) card
(function(){
  const logo=document.getElementById('logoMark'), card=document.getElementById('debt'), close=document.getElementById('debtClose');
  if(logo&&card) logo.addEventListener('click',()=>{ const open=card.classList.toggle('open'); if(open) card.scrollIntoView({behavior:'smooth',block:'start'}); });
  if(close&&card) close.addEventListener('click',()=>card.classList.remove('open'));
})();

// capability -> debt-impact interactive heatmap with dependency clustering
(function(){
  const grid=document.getElementById('hmGrid'); if(!grid) return;
  const tip=document.getElementById('hmTip');
  const DEBTS=[{name:'Technical',col:'#b5613e'},{name:'Cognitive',col:'#5e6e7e'},{name:'Intent',col:'#8a5a2b'}];
  const CAPS=[
    ['Workload-driven sizing',[1,.5,0]],
    ['Built-in validation & sanity checks',[1,.5,0]],
    ['Priced trade-offs & scenarios',[1,.5,.5]],
    ['Multi-year projection',[1,.5,0]],
    ['Transparent methodology panel',[0,1,.5]],
    ['Per-rate tracemaps',[0,1,.5]],
    ['Live recompute',[.5,1,0]],
    ['Per-user / per-1k economics',[0,1,.5]],
    ['Assumptions register',[0,.5,1]],
    ['LaTeX / HTML reports',[0,.5,1]],
    ['Editable rate card',[.5,1,.5]],
    ['Machine-readable report data',[0,0,1]]
  ].map((r,idx)=>({idx,n:r[0],v:r[1],tot:r[1][0]+r[1][1]+r[1][2],pri:r[1].indexOf(Math.max(...r[1]))}));
  const LV={'1':['Primary','●','a core contribution'],'0.5':['Supporting','◐','reinforces this'],'0':['Minimal','·','little direct effect']};
  const rgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;};
  const cellStyle=(col,v)=> v>=1?`background:${rgba(col,.92)};color:#fff`: v>=.5?`background:${rgba(col,.40)};color:#43230a`:`background:${rgba(col,.10)};color:#b8a994`;
  let mode='cluster', sortCol=null;

  function groups(){
    let rows=CAPS.slice();
    if(mode==='order') return [{rows}];
    if(mode==='total') return [{rows:rows.sort((a,b)=>b.tot-a.tot||a.idx-b.idx)}];
    if(mode==='sortcol' && sortCol!=null) return [{rows:rows.sort((a,b)=>b.v[sortCol]-a.v[sortCol]||b.tot-a.tot||a.idx-b.idx)}];
    return DEBTS.map((d,k)=>({label:d.name+'-led',rows:rows.filter(r=>r.pri===k).sort((a,b)=>b.v[k]-a.v[k]||b.tot-a.tot)}));
  }
  function render(){
    let h=`<div class="hm-hd cap">Capability</div>`;
    DEBTS.forEach((d,j)=>{ const arr=(mode==='sortcol'&&sortCol===j)?' <span class="arr">▼</span>':''; h+=`<div class="hm-hd" data-col="${j}" style="color:${d.col}">${d.name}${arr}</div>`; });
    groups().forEach(g=>{
      if(g.label) h+=`<div class="hm-clh">${g.label}</div>`;
      g.rows.forEach(r=>{
        h+=`<div class="hm-cap" data-r="${r.idx}">${r.n}</div>`;
        r.v.forEach((v,j)=>{ h+=`<div class="hm-cell" data-r="${r.idx}" data-c="${j}" data-v="${v}" style="${cellStyle(DEBTS[j].col,v)}">${LV[String(v)][1]}</div>`; });
      });
    });
    grid.innerHTML=h;
  }
  const setActive=m=>document.querySelectorAll('.hm-modes button').forEach(x=>x.classList.toggle('on', x.dataset.mode===m));
  render();

  document.querySelectorAll('.hm-modes button').forEach(b=>b.addEventListener('click',()=>{ mode=b.dataset.mode; sortCol=null; setActive(mode); render(); }));
  grid.addEventListener('click',e=>{ const hd=e.target.closest('.hm-hd[data-col]'); if(!hd) return; const j=+hd.dataset.col;
    if(mode==='sortcol'&&sortCol===j){ mode='cluster'; sortCol=null; setActive('cluster'); } else { mode='sortcol'; sortCol=j; setActive(null); }
    render(); });
  function hideTip(){ tip.classList.remove('show'); }
  function hot(r){ grid.querySelectorAll('.hot').forEach(el=>el.classList.remove('hot')); if(r==null) return; grid.querySelectorAll('[data-r="'+r+'"]').forEach(el=>el.classList.add('hot')); }
  grid.addEventListener('mousemove',e=>{ const cell=e.target.closest('.hm-cell'); if(!cell){ hideTip(); hot(null); return; }
    const r=+cell.dataset.r, c=+cell.dataset.c, lv=LV[cell.dataset.v], cap=CAPS.find(x=>x.idx===r);
    tip.innerHTML=`<span class="tt">${DEBTS[c].name} debt</span><b>${cap.n}</b><br>${lv[0]} — ${lv[2]}`;
    tip.classList.add('show');
    const pad=14, tw=tip.offsetWidth, th=tip.offsetHeight; let x=e.clientX+14, y=e.clientY+14;
    if(x+tw>innerWidth-pad) x=e.clientX-tw-14; if(y+th>innerHeight-pad) y=e.clientY-th-14;
    tip.style.left=x+'px'; tip.style.top=y+'px'; hot(r);
  });
  grid.addEventListener('mouseleave',()=>{ hideTip(); hot(null); });
})();

// card user-story tracemap toggles (data-target -> story panel id)
(function(){
  document.querySelectorAll('.story-help[data-target]').forEach(btn=>{
    const panel=document.getElementById(btn.dataset.target); if(!panel) return;
    btn.addEventListener('click',e=>{ e.stopPropagation(); const wasHidden=panel.hidden; panel.hidden=!wasHidden; btn.classList.toggle('lit',wasHidden); });
  });
  document.querySelectorAll('.story-x[data-target]').forEach(x=>{
    const panel=document.getElementById(x.dataset.target); if(!panel) return;
    x.addEventListener('click',()=>{ panel.hidden=true; const btn=document.querySelector('.story-help[data-target="'+x.dataset.target+'"]'); if(btn) btn.classList.remove('lit'); });
  });
})();

// methodology panel: editable rate card + multipliers + catalogs + toggle
(function(){
  const RATE_DEFAULTS = {...RATE};
  const RATE_HELP = {
    vcpu:['Compute — per vCPU · month','One always-on virtual CPU — the core of compute cost.',[['Application Profile','vCPUs per component = request share × CPU-ms/req'],['Commercial Model','target utilisation sets how many vCPUs are needed'],['Reliability &amp; Disaster Recovery','prices standby compute (pilot / warm / hot)'],['Environments','non-prod envs add a fraction of compute']]],
    ram:['Memory — per GB RAM · month','One GB of RAM for a month.',[['Application Profile','memory = GB-per-vCPU × provisioned vCPUs'],['Environments','non-prod envs add a fraction of memory']]],
    lambdaPerM:['Serverless — per million invocations','Per-call serverless fee.',[['Application Profile · Platform overhead','invocations × this rate']]],
    lambdaGBsec:['Serverless — per GB-second','Compute time billed as memory × duration.',[['Application Profile · Platform overhead','invocations × duration × memory → GB-seconds × this rate']]],
    provConcGBhr:['Provisioned concurrency — per GB-hour','Always-warm serverless capacity.',[['Application Profile · Platform overhead','provisioned GB × 730 h × this rate']]],
    k8sControlPlane:['Kubernetes control plane — per cluster · month','Managed control-plane fee.',[['Application Profile · Platform overhead','clusters × this rate (workers sized as compute)']]],
    registryPerGB:['Container registry — per GB · month','Image / artifact storage.',[['Application Profile · Platform overhead','registry GB × this rate']]],
    cicdPerMin:['CI/CD — per build minute','Continuous-integration runner time.',[['Application Profile · Platform overhead','build minutes × this rate']]],
    block:['Block / DB storage — per GB · month','Persistent database disk.',[['Databases &amp; Caching','datastore size × this rate × storage-tier multiplier'],['Storage &amp; I/O','monthly growth increases stored size over time']]],
    object:['Object storage (hot) — per GB · month','Standard (hot) object / blob storage.',[['Storage &amp; I/O','hot share of object storage × this rate']]],
    msgPerM:['Queue / topic messages — per million','Managed queue / pub-sub messages.',[['Messaging &amp; Analytics','messages × this rate'],['Application Profile','async-load share generates the messages']]],
    streamPerGB:['Streaming ingest — per GB','Managed streaming pipeline ingest.',[['Messaging &amp; Analytics','streaming GB × this rate']]],
    kafkaBrokerHour:['Kafka / MSK broker — per hour','Self-managed streaming cluster, per broker.',[['Messaging &amp; Analytics','brokers × this rate × 730 h']]],
    etlPerHour:['ETL / processing — per hour','Batch / stream processing unit-hour.',[['Messaging &amp; Analytics','processing hours × this rate']]],
    whStoragePerGB:['Warehouse storage — per GB · month','Analytics warehouse storage.',[['Messaging &amp; Analytics','warehouse GB × this rate']]],
    whPerTBScanned:['Warehouse queries — per TB scanned','On-demand analytical query.',[['Messaging &amp; Analytics','TB scanned × this rate']]],
    objArchive:['Object storage (cold) — per GB · month','Archive / cold-tier object storage.',[['Storage &amp; I/O','the cold-share % of object storage × this rate']]],
    objOpsPerM:['Object operations — per million ops','GET / PUT / LIST request charges.',[['Storage &amp; I/O','monthly object operations (millions) × this rate']]],
    fileStoragePerGB:['Shared / file storage — per GB · month','Network file system (EFS / FSx) — far pricier than object storage.',[['Storage &amp; I/O','shared / file storage GB × this rate']]],
    egress:['Network egress — per GB outbound','Data leaving the cloud to the internet.',[['Storage &amp; I/O','monthly egress volume × this rate'],['Application Profile','response size feeds egress volume'],['Users &amp; Traffic','request volume feeds egress volume']]],
    interAZ:['Inter-zone transfer — per GB','Traffic between availability zones.',[['Storage &amp; I/O','inter-AZ transfer volume × this rate'],['Databases &amp; Caching','HA topologies add cross-AZ traffic']]],
    interRegion:['Cross-region replication — per GB','Data copied to a second region.',[['Reliability &amp; Disaster Recovery','warm / hot DR replicates DB + objects across regions']]],
    lb:['Load balancer — each · month','One load balancer.',[['Users &amp; Traffic','request rate determines the load-balancer count'],['Reliability &amp; Disaster Recovery','a higher SLA can multiply the count']]],
    natGwHour:['NAT gateway — per hour','Per NAT gateway, billed hourly (×730/mo).',[['Networking &amp; Edge','NAT gateways × this rate × 730 h']]],
    natGwPerGB:['NAT data — per GB','Data processed through NAT.',[['Networking &amp; Edge','NAT data × this rate']]],
    ipv4Hour:['Public IPv4 — per hour','Per public IPv4 address, billed hourly.',[['Networking &amp; Edge','public IPs × this rate × 730 h']]],
    vpcEndpointHour:['VPC endpoint — per hour','Per PrivateLink / VPC endpoint, hourly.',[['Networking &amp; Edge','endpoints × this rate × 730 h']]],
    vpnHour:['VPN / interconnect — per hour','Per tunnel, billed hourly.',[['Networking &amp; Edge','tunnels × this rate × 730 h']]],
    apiGwPerM:['API Gateway — per million req','Managed API gateway requests.',[['Networking &amp; Edge','API Gateway requests × this rate']]],
    dnsZone:['DNS hosted zone — per month','Per managed DNS zone.',[['Networking &amp; Edge','hosted zones × this rate']]],
    dnsPerMQuery:['DNS queries — per million','DNS lookups answered.',[['Networking &amp; Edge','DNS queries × this rate']]],
    lbProcessPerGB:['LB data processing — per GB','Load-balancer capacity units / data processed.',[['Networking &amp; Edge','LB-processed GB × this rate']]],
    cdnPerGB:['CDN delivery — per GB','Bytes delivered from the CDN edge.',[['Networking &amp; Edge','CDN traffic × this rate'],['Application Profile','cache-hit % offloads origin to the CDN']]],
    cdnPerMReq:['CDN requests — per million','Requests served by the CDN.',[['Networking &amp; Edge','CDN requests × this rate']]],
    cache:['Managed cache — per GB · month','In-memory cache (e.g. Redis).',[['Databases &amp; Caching','cache size × this rate × cache-engine multiplier']]],
    iops:['Provisioned IOPS — per IOPS · month','Guaranteed disk I/O above baseline.',[['Databases &amp; Caching','provisioned IOPS per datastore × this rate']]],
    backupPerGB:['Backup / snapshot — per GB · month','Snapshot / backup storage.',[['Reliability &amp; Disaster Recovery','(DB size + 25% of objects) × retention × backup frequency']]],
    log:['Observability logs — per GB ingested','Log / metric ingestion.',[['Security &amp; Compliance','SIEM audit logging = log volume ×1.4 + $25'],['Observability','baseline log ingestion scales with traffic &amp; data']]],
    monBase:['Monitoring base — per env · month','Flat monitoring-platform fee per environment.',[['Observability','one base fee for production'],['Environments','each non-prod env adds a proportional fee']]],
    apmHost:['Tracing / APM — per host · month','Distributed-tracing / APM agent fee per monitored host.',[['Observability','APM hosts × this rate']]],
    metricCustom:['Custom metric — per series · month','Per custom metric series ingested.',[['Observability','custom metrics × this rate']]],
    logRetainPerGBMonth:['Log retention — per GB · month','Hot storage for retained logs, on top of ingestion.',[['Observability','ingested log GB × (retention ÷ 30 days) × this rate']]],
    syntheticPerMonth:['Synthetic check — per monitor · month','External uptime / API probe.',[['Observability','synthetic monitors × this rate']]],
    wafBase:['WAF base — per month','Flat Web-Application-Firewall fee.',[['Security &amp; Compliance','added when WAF is enabled']]],
    wafPerM:['WAF requests — per million req','Per-request WAF charge.',[['Security &amp; Compliance','WAF on → charge × request volume'],['Users &amp; Traffic','supplies the request volume']]],
    ddos:['Managed DDoS — per month','Flat managed-DDoS fee.',[['Security &amp; Compliance','added when DDoS protection is enabled']]],
    secrets:['Secrets manager — per month','Flat secrets / vault fee.',[['Security &amp; Compliance','added when Secrets manager is enabled']]],
    kmsBase:['Key management (KMS) — per month','Base fee for managed encryption keys.',[['Security &amp; Compliance','added when KMS is enabled — plus per-GB encryption on DB size']]],
    encPerGB:['Encryption at rest — per GB · month','Envelope-encryption overhead per GB.',[['Security &amp; Compliance','with KMS on, applied to database size']]],
    vulnscan:['Vulnerability scanning — per month','Vulnerability-scanning platform.',[['Security &amp; Compliance','base fee + $0.80 per provisioned vCPU']]],
    pentest:['Penetration testing — per month','Penetration testing, amortised monthly.',[['Security &amp; Compliance','added when pen-testing is enabled']]],
    complianceTool:['Compliance monitoring — per month','Continuous-compliance platform.',[['Security &amp; Compliance','added when any framework is selected']]],
    vectorPerGB:['Vector index storage — per GB · month','Managed vector-database storage.',[['AI / ML · Retrieval &amp; RAG','index size = vectors × dimensions × this rate']]],
    vectorPerMQuery:['Vector queries — per million','Vector-search query charge.',[['AI / ML · Retrieval &amp; RAG','monthly vector queries (millions) × this rate']]],
    vectorPerMWrite:['Vector writes — per million','Vector insert / update charge.',[['AI / ML · Retrieval &amp; RAG','doc adds / updates / re-index (millions) × this rate']]],
    aiObs:['AI observability — per month','AI tracing / eval platform.',[['AI / ML · Operations','added when AI observability is enabled']]]
  };
  const el=document.getElementById('rateTable');
  const rateGroups=[
    ['compute','Compute',[['vcpu','Compute','per vCPU · month'],['ram','Memory','per GB RAM · month'],['lambdaPerM','Serverless invocations','per million'],['lambdaGBsec','Serverless compute','per GB-second'],['provConcGBhr','Provisioned concurrency','per GB-hour'],['k8sControlPlane','Kubernetes control plane','per cluster · month'],['registryPerGB','Container registry','per GB · month'],['cicdPerMin','CI/CD build','per minute']]],
    ['database','Databases & storage',[['block','Block / DB storage','per GB · month'],['iops','Provisioned IOPS','per IOPS · month']]],
    ['cache','Cache',[['cache','Managed cache','per GB · month']]],
    ['object','Object storage',[['object','Object storage (hot)','per GB · month'],['objArchive','Object storage (cold)','per GB · month'],['objOpsPerM','Object operations','per million ops'],['fileStoragePerGB','Shared / file storage','per GB · month']]],
    ['network','Network',[['egress','Network egress','per GB outbound'],['interAZ','Inter-zone transfer','per GB'],['lb','Load balancer','each · month'],['cdnPerGB','CDN delivery','per GB'],['cdnPerMReq','CDN requests','per million'],['natGwHour','NAT gateway','per hour'],['natGwPerGB','NAT data','per GB'],['apiGwPerM','API Gateway','per million'],['vpcEndpointHour','VPC endpoint','per hour'],['vpnHour','VPN / interconnect','per hour'],['ipv4Hour','Public IPv4','per hour'],['dnsZone','DNS zone','per month'],['dnsPerMQuery','DNS queries','per million'],['lbProcessPerGB','LB data processing','per GB']]],
    ['data','Messaging & analytics',[['msgPerM','Queue / topic messages','per million'],['streamPerGB','Streaming ingest','per GB'],['kafkaBrokerHour','Kafka / MSK broker','per hour'],['etlPerHour','ETL / processing','per hour'],['whStoragePerGB','Warehouse storage','per GB · month'],['whPerTBScanned','Warehouse queries','per TB scanned']]],
    ['monitor','Observability',[['log','Observability logs','per GB ingested'],['logRetainPerGBMonth','Log retention','per GB · month'],['monBase','Monitoring base','per env · month'],['apmHost','Tracing / APM','per host · month'],['metricCustom','Custom metric','per series · month'],['syntheticPerMonth','Synthetic check','per monitor · month']]],
    ['security','Security & compliance',[['wafBase','WAF base','per month'],['wafPerM','WAF requests','per million req'],['ddos','Managed DDoS','per month'],['secrets','Secrets manager','per month'],['kmsBase','Key management (KMS)','per month'],['encPerGB','Encryption at rest','per GB · month'],['vulnscan','Vulnerability scanning','per month'],['pentest','Penetration testing','per month (amortised)'],['complianceTool','Compliance monitoring','per month']]],
    ['ai','AI / ML',[['vectorPerGB','Vector index storage','per GB · month'],['vectorPerMQuery','Vector queries','per million'],['vectorPerMWrite','Vector writes','per million'],['aiObs','AI observability','per month']]],
    ['dr','Backup & DR',[['backupPerGB','Backup / snapshot','per GB · month'],['interRegion','Cross-region replication','per GB']]]
  ];
  const allKeys=rateGroups.flatMap(g=>g[2].map(r=>r[0]));
  const stepFor=v=> v>=10?1 : v>=1?0.1 : v>=0.1?0.01 : 0.001;
  const customBadge=document.getElementById('rateCustom');
  function checkCustom(){ if(customBadge) customBadge.hidden = !allKeys.some(k=>RATE[k]!==RATE_DEFAULTS[k]); }
  function rowHtml(r){ const k=r[0], v=RATE[k], ch=v!==RATE_DEFAULTS[k]?' changed':'';
    return `<div class="rate-row"><span class="rl"><span class="rn">${r[1]} <i class="help rate-help" data-rk="${k}" role="button" aria-label="How this rate is used">?</i></span><span class="ru">${r[2]}</span></span><span class="rv-edit">$<input type="number" class="rate-in${ch}" data-key="${k}" value="${v}" min="0" step="${stepFor(RATE_DEFAULTS[k])}"></span></div>`;
  }
  const rf=document.getElementById('rateFilter');
  const rateSel=new Set();   // empty = show all clusters
  function paint(){
    if(!el) return;
    const shown = rateSel.size ? rateGroups.filter((g,i)=>rateSel.has(i)) : rateGroups;
    el.innerHTML=shown.map(g=>{
      const color=(CATS.find(c=>c.key===g[0])||{}).color||'#8a7d6a';
      const note = g[0]==='ai' ? `<div class="rcat-note">These are the fixed AI infrastructure rates. Per-token, embedding, media and per-model prices are set per workload in the <b>AI / ML</b> card and listed under <b>AI / ML default unit prices</b> below — they update live.</div>` : '';
      return `<div class="rcat"><div class="rcat-h"><span class="sw" style="background:${color}"></span>${g[1]}</div><div class="rcat-grid">${g[2].map(rowHtml).join('')}</div>${note}</div>`;
    }).join('');
    if(rf){
      const chip=(label,active,extra='')=>`<button type="button" class="mfilt${active?' on':''}"${extra}>${label}</button>`;
      let h=chip('All groups', rateSel.size===0, ' data-all="1"');
      h+=rateGroups.map((g,i)=>{
        const color=(CATS.find(c=>c.key===g[0])||{}).color||'#8a7d6a';
        return chip(`<span class="sw" style="background:${color}"></span>${g[1]}`, rateSel.has(i), ` data-i="${i}"`);
      }).join('');
      rf.innerHTML=h;
    }
  }
  if(rf){
    rf.addEventListener('click',e=>{
      const b=e.target.closest('.mfilt'); if(!b) return;
      if(b.dataset.all!=null){ rateSel.clear(); }
      else { const i=+b.dataset.i; if(rateSel.has(i)) rateSel.delete(i); else rateSel.add(i); }
      paint();
    });
  }
  paint(); checkCustom();
  if(el){
    el.addEventListener('input', e=>{
      const inp=e.target.closest('.rate-in'); if(!inp) return;
      const k=inp.dataset.key, v=parseFloat(inp.value);
      if(isFinite(v) && v>=0){ RATE[k]=v; inp.classList.toggle('changed', v!==RATE_DEFAULTS[k]); checkCustom(); render(); }
    });
    el.addEventListener('click', e=>{
      const ic=e.target.closest('.rate-help'); if(!ic) return;
      e.stopPropagation();
      const k=ic.dataset.rk, h=RATE_HELP[k]; if(!h) return;
      const body=`<span class="tlead">${h[1]}</span><ul class="trace">`+h[2].map(t=>`<li><b>${t[0]}</b> — ${t[1]}</li>`).join('')+`</ul>`;
      HELP['rate_'+k]=[h[0], body]; showHelp(ic,'rate_'+k);
    });
  }
  const resetBtn=document.getElementById('rateReset');
  if(resetBtn) resetBtn.addEventListener('click',()=>{ Object.assign(RATE, RATE_DEFAULTS); paint(); checkCustom(); render(); });

  const mt=document.getElementById('multTable');
  if(mt){
    const x=n=>n+'×';
    const pr=PLAN_RATE, up=UPFRONT, sp=SLA, dm=DBMODE, st=STORAGE_TIER, dr=DR_STRATEGY, bf=BACKUP_FREQ, su=SUPPORT;
    const envStr=[...document.querySelectorAll('#envs .env')].filter(e=>e.dataset.env!=='prod').map(e=>e.querySelector('.nm').textContent+' '+x((+e.dataset.factor).toFixed(2))).join(' · ');
    const groups=[
      ['compute','Demand & compute sizing',[
        ['Demand scenario','Conservative '+x('0.6')+' · Base '+x('1.0')+' · Aggressive '+x('1.9')],
        ['Runtime efficiency (per app-component)','Node '+x(STACK.node.toFixed(2))+' · Python '+x(STACK.python.toFixed(2))+' · Java '+x(STACK.java.toFixed(2))+' · .NET '+x(STACK.dotnet.toFixed(2))+' · Go '+x(STACK.go.toFixed(2))+' · Ruby '+x(STACK.ruby.toFixed(2))],
        ['ARM / Graviton compute','0.85× of x86']
      ]],
      ['#5e6e7e','Region & topology',[
        ['Primary region (price index)','US-East 1.00× · Canada 1.04× · EU 1.08–1.11× · UK 1.10× · APAC 1.12–1.18× · UAE 1.20× · São Paulo 1.28×'],
        ['Multi-region','each extra active region adds coverage% of prod infra at the region index; cross-region sync at $'+RATE.interRegion.toFixed(2)+'/GB']
      ]],
      ['database','Databases & caching',[
        ['Operating model','Managed '+x(dm.managed.toFixed(2))+' · Self-managed '+x(dm.self.toFixed(2))+' · Serverless '+x(dm.serverless.toFixed(2))],
        ['Storage tier','SSD '+x(st.ssd.toFixed(1))+' · Provisioned-IOPS '+x(st.iops.toFixed(1))+' · HDD/cold '+x(st.hdd.toFixed(1))],
        ['Cache engine','Redis '+x(CACHE_ENGINE.redis.toFixed(2))+' · Valkey '+x(CACHE_ENGINE.valkey.toFixed(2))+' · Memcached '+x(CACHE_ENGINE.memcached.toFixed(2))+' · KeyDB '+x(CACHE_ENGINE.keydb.toFixed(2))+' · Dragonfly '+x(CACHE_ENGINE.dragonfly.toFixed(2))+' · Hazelcast '+x(CACHE_ENGINE.hazelcast.toFixed(2))]
      ]],
      ['dr','Reliability & disaster recovery',[
        ['Availability target (compute / load-balancer)','99% '+sp['99'].comp+'/'+sp['99'].lb+'× · 99.9% '+sp['99.9'].comp+'/'+sp['99.9'].lb+'× · 99.99% '+sp['99.99'].comp+'/'+sp['99.99'].lb+'×'],
        ['High availability / replicas','HA ≈ doubles database compute; each read replica adds a further fraction'],
        ['DR standby (fraction of prod compute)','Backup '+dr.backup+' · Pilot '+x(dr.pilot.toFixed(2))+' · Warm '+x(dr.warm.toFixed(2))+' · Hot '+x(dr.hot.toFixed(2))],
        ['Backup frequency','Daily '+x(bf.daily.toFixed(1))+' · 6-hourly '+x(bf['6h'].toFixed(1))+' · Hourly '+x(bf.hourly.toFixed(1))+' · Continuous '+x(bf.continuous.toFixed(1))]
      ]],
      ['#8a7d6a','Environments',[
        ['Non-prod environments (fraction of prod compute + DB + cache + monitoring)', envStr]
      ]],
      ['#8a5a2b','Commercial model',[
        ['Purchasing plan (steady compute)','On-demand '+x(pr.ondemand.toFixed(2))+' · Savings 1yr '+x(pr.sp1.toFixed(2))+' · Savings 3yr '+x(pr.sp3.toFixed(2))+' · Reserved 1yr '+x(pr.ri1.toFixed(2))+' · Reserved 3yr '+x(pr.ri3.toFixed(2))],
        ['Spot capacity',x(SPOT_RATE.toFixed(2))+' of on-demand'],
        ['Upfront commitment','none '+x(up.none.toFixed(2))+' · partial '+x(up.partial.toFixed(3))+' · all '+x(up.all.toFixed(2))],
        ['Support plan (% of cloud spend, monthly min)','Developer '+(su.developer[0]*100)+'% ($'+su.developer[1]+') · Business '+(su.business[0]*100)+'% ($'+su.business[1]+') · Enterprise '+(su.enterprise[0]*100)+'% ($'+su.enterprise[1].toLocaleString()+')']
      ]],
      ['security','Embedded formula coefficients',[
        ['Security &amp; backup internals','SIEM audit logging = log volume ×1.4 + $25 base · Vulnerability scanning = base + $0.80 per provisioned vCPU · KMS = base + per-GB encryption on database size · Backups scale by retention × frequency and cover 25% of object storage']
      ]]
    ];
    const mcard=g=>{
      const color=(CATS.find(c=>c.key===g[0])||{}).color || g[0];
      const rowsHtml=g[2].map(r=>`<div class="mult-row"><span class="mn">${r[0]}</span><span class="mv">${r[1]}</span></div>`).join('');
      return `<div class="mcat"><div class="rcat-h"><span class="sw" style="background:${color}"></span>${g[1]}</div>${rowsHtml}</div>`;
    };
    const mf=document.getElementById('multFilter');
    const sel=new Set();                       // empty = show all
    function paintMult(){
      const shown = sel.size ? groups.filter((g,i)=>sel.has(i)) : groups;
      mt.innerHTML = shown.map(mcard).join('');
      if(mf){
        const chip=(label,active,extra='')=>`<button type="button" class="mfilt${active?' on':''}"${extra}>${label}</button>`;
        let h = chip('All groups', sel.size===0, ' data-all="1"');
        h += groups.map((g,i)=>{
          const color=(CATS.find(c=>c.key===g[0])||{}).color || g[0];
          return chip(`<span class="sw" style="background:${color}"></span>${g[1]}`, sel.has(i), ` data-i="${i}"`);
        }).join('');
        mf.innerHTML=h;
      }
    }
    if(mf){
      mf.addEventListener('click',e=>{
        const b=e.target.closest('.mfilt'); if(!b) return;
        if(b.dataset.all!=null){ sel.clear(); }
        else { const i=+b.dataset.i; if(sel.has(i)) sel.delete(i); else sel.add(i); }
        paintMult();
      });
    }
    paintMult();
  }

  const cl=document.getElementById('catalogList');
  if(cl){
    const gpuVals=Object.values(GPU_RATE), gpuN=Object.keys(GPU_RATE).length;
    const gMin=Math.min(...gpuVals), gMax=Math.max(...gpuVals);
    const modelN=(typeof MODELS!=='undefined')?MODELS.length:0;
    const engineN=(typeof DBMULT!=='undefined')?Object.keys(DBMULT).length:0;
    const compN=(typeof COMPLIANCE_COST!=='undefined')?Object.keys(COMPLIANCE_COST).length:0;
    const regionN=(typeof REGIONS!=='undefined')?Object.keys(REGIONS).length:0;
    const items=[
      `<b>GPU on-demand</b> — ${gpuN} accelerator types, $${gMin.toFixed(2)}/hr (T4) to $${gMax.toFixed(2)}/hr (H200).`,
      `<b>LLM token pricing</b> — ${modelN} models, each with its own input &amp; output price per million tokens (editable).`,
      `<b>Database engines</b> — ${engineN} engines, each with a relative cost multiplier on the base rates.`,
      `<b>Compliance frameworks</b> — ${compN} frameworks, each an amortised monthly programme cost.`,
      `<b>Regions</b> — ${regionN} regions, each with a relative price index applied to region-sensitive infrastructure (US-East = 1.00).`,
      `<b>AI media &amp; embeddings</b> — per-call / per-minute / per-character prices for embeddings, rerank, speech, TTS, image, PDF and video (editable defaults).`
    ];
    cl.innerHTML=items.map(t=>`<li>${t}</li>`).join('');
  }

  // AI / ML default unit prices — grouped by category, with a single/multiple filter
  const apl=document.getElementById('aiPriceTable');
  const af=document.getElementById('aiFilter');
  const AI_PRICE_IDS=['sinprice','soutprice','cinprice','coutprice','embedprice','rerankprice','imgprice','pdfprice','sttprice','ttsprice','videoprice','modprice'];
  const AICOL=(CATS.find(c=>c.key==='ai')||{}).color||'#6b5b8a';
  const aiSel=new Set();   // empty = show all groups
  function aiGroupsData(){
    const g=id=>{ const e=document.getElementById(id); return e?e.value:'—'; };
    const modelRows=MODELS.filter(m=>m.in!=null).map(m=>[m.name, '$'+m.in.toFixed(2)+' in · $'+m.out.toFixed(2)+' out · per 1M tokens']);
    return [
      ['LLM token models', modelRows],
      ['Token rates — estimate & custom', [
        ['Simple-estimate tokens','$'+g('sinprice')+' in · $'+g('soutprice')+' out · per 1M tokens'],
        ['Custom-model tokens','$'+g('cinprice')+' in · $'+g('coutprice')+' out · per 1M tokens']
      ]],
      ['Embeddings & retrieval', [
        ['Embeddings','$'+g('embedprice')+' · per 1M tokens'],
        ['Reranking','$'+g('rerankprice')+' · per 1k searches']
      ]],
      ['Documents & vision', [
        ['Image processing','$'+g('imgprice')+' · per 1k images'],
        ['PDF / document parsing','$'+g('pdfprice')+' · per 1k pages']
      ]],
      ['Speech', [
        ['Speech-to-text','$'+g('sttprice')+' · per audio minute'],
        ['Text-to-speech','$'+g('ttsprice')+' · per 1M characters']
      ]],
      ['Video & moderation', [
        ['Video processing','$'+g('videoprice')+' · per minute'],
        ['Content moderation','$'+g('modprice')+' · per 1k requests']
      ]]
    ];
  }
  function renderAiPrices(){
    if(!apl) return;
    const groups=aiGroupsData();
    const shown = aiSel.size ? groups.filter((g,i)=>aiSel.has(i)) : groups;
    const card=g=>`<div class="mcat"><div class="rcat-h"><span class="sw" style="background:${AICOL}"></span>${g[0]}</div>${g[1].map(r=>`<div class="mult-row"><span class="mn">${r[0]}</span><span class="mv">${r[1]}</span></div>`).join('')}</div>`;
    apl.innerHTML=shown.map(card).join('');
    if(af){
      const chip=(label,active,extra='')=>`<button type="button" class="mfilt${active?' on':''}"${extra}>${label}</button>`;
      let h=chip('All groups', aiSel.size===0, ' data-all="1"');
      h+=groups.map((g,i)=>chip(`<span class="sw" style="background:${AICOL}"></span>${g[0]}`, aiSel.has(i), ` data-i="${i}"`)).join('');
      af.innerHTML=h;
    }
  }
  if(af){
    af.addEventListener('click',e=>{
      const b=e.target.closest('.mfilt'); if(!b) return;
      if(b.dataset.all!=null){ aiSel.clear(); }
      else { const i=+b.dataset.i; if(aiSel.has(i)) aiSel.delete(i); else aiSel.add(i); }
      renderAiPrices();
    });
  }
  renderAiPrices();
  document.addEventListener('input', e=>{ if(e.target && AI_PRICE_IDS.includes(e.target.id)) renderAiPrices(); });

  const b=document.getElementById('methodToggle'), body=document.getElementById('methodBody');
  if(b&&body) b.addEventListener('click',()=>{ const hidden=body.classList.toggle('collapsed'); b.textContent=hidden?'Show':'Hide'; });
})();

// report detail-block toggles (both views shown by default)
[['assumToggle','assumDetailed','detail'],['costToggle','costItemized','itemised']].forEach(([btnId,blockId,word])=>{
  const btn=document.getElementById(btnId), block=document.getElementById(blockId);
  if(!btn||!block) return;
  btn.addEventListener('click',()=>{
    const hidden=block.classList.toggle('collapsed');
    btn.textContent = (hidden?'Show ':'Hide ')+word;
  });
});

/* ---------- cost-breakdown figure: type switcher + hover tooltip ---------- */
(function(){
  const fig=document.getElementById('bdFigure'), types=document.getElementById('bdTypes');
  if(types) types.addEventListener('click',e=>{ const b=e.target.closest('.bd-type'); if(!b) return; _bd.type=b.dataset.t; [...types.children].forEach(x=>x.classList.toggle('on',x===b)); paintBreakdownFigure(); });
  if(fig){
    fig.addEventListener('mousemove',e=>{ const t=e.target.closest('[data-i]'), tip=document.getElementById('bdTip'); if(!tip) return; if(!t){ tip.classList.remove('on'); return; } const s=_bd.segs[+t.dataset.i]; if(!s){ tip.classList.remove('on'); return; } const r=fig.getBoundingClientRect(); tip.style.left=(e.clientX-r.left)+'px'; tip.style.top=(e.clientY-r.top)+'px'; tip.innerHTML=`<b>${s.name}</b> · ${fmt(s.val)} · ${(s.val/_bd.sum*100).toFixed(1)}%`; tip.classList.add('on'); });
    fig.addEventListener('mouseleave',()=>{ const tip=document.getElementById('bdTip'); if(tip) tip.classList.remove('on'); });
  }
  // commercial waterfall tooltip
  const cwf=document.getElementById('cmWaterfall');
  if(cwf){
    cwf.addEventListener('mousemove',e=>{ const t=e.target.closest('[data-wi]'), tip=document.getElementById('cmTip'); if(!tip) return; if(!t){ tip.classList.remove('on'); return; } const s=_cmSteps[+t.dataset.wi]; if(!s){ tip.classList.remove('on'); return; } const r=cwf.getBoundingClientRect(); tip.style.left=(e.clientX-r.left)+'px'; tip.style.top=(e.clientY-r.top)+'px'; const amt=s.kind==='total'?fmt(s.val):(s.delta<0?'−':'+')+fmt(s.amount); tip.innerHTML=`<b>${s.label}</b> · ${amt}`; tip.classList.add('on'); });
    cwf.addEventListener('mouseleave',()=>{ const tip=document.getElementById('cmTip'); if(tip) tip.classList.remove('on'); });
  }
  // cost-projection: monthly/cumulative toggle + hover readout
  const pmode=document.getElementById('projMode');
  if(pmode) pmode.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; _projMode=b.dataset.pm; [...pmode.children].forEach(x=>x.classList.toggle('on',x===b)); renderProjection(); });
  const pw=document.getElementById('projWrap');
  if(pw){
    pw.addEventListener('mousemove',e=>{ const tip=document.getElementById('projTip'), mk=document.getElementById('projMarker'); if(!tip||!_projMonths) return; const r=pw.getBoundingClientRect(); const frac=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)); const idx=Math.round(frac*(_projMonths-1)); const series=_projMode==='cumulative'?_projCum:_projPts; const v=series[idx]; if(v==null){ tip.classList.remove('on'); return; } const ml=(idx+1)%12===0?'Year '+((idx+1)/12):'Month '+(idx+1); tip.style.left=(e.clientX-r.left)+'px'; tip.style.top='0px'; tip.innerHTML=`<b>${ml}</b> · ${fmt(v)}${_projMode==='cumulative'?' total':' /mo'}`; tip.classList.add('on'); if(mk){ mk.style.left=(e.clientX-r.left)+'px'; mk.style.opacity='1'; } });
    pw.addEventListener('mouseleave',()=>{ const tip=document.getElementById('projTip'), mk=document.getElementById('projMarker'); if(tip) tip.classList.remove('on'); if(mk) mk.style.opacity='0'; });
  }
})();

/* ---------- field explanations ---------- */
const HELP = {
  'scn-up':['Higher in this scenario','This figure rose because of the selected case. <b>Aggressive</b> multiplies the demand-driving inputs — peak concurrency, daily active users, egress and object-storage growth — by about 1.9× to model a growth surge, so everything that scales with load goes up. Switch to <b>Base</b> for your central estimate.'],
  'scn-down':['Lower in this scenario','This figure fell because of the selected case. <b>Conservative</b> multiplies the demand-driving inputs — peak concurrency, daily active users, egress and object-storage growth — by about 0.6× to model slower-than-planned adoption, so everything that scales with load goes down. Switch to <b>Base</b> for your central estimate.'],
  scenario:['Scenario / sensitivity cases','Every estimate rests on uncertain demand assumptions, so a single number is false precision. Three cases bracket the range and answer "what if we\u2019re wrong?" before anyone asks. They scale the load-driving inputs — concurrency, DAU, egress, object growth and AI volume — up or down, then everything recomputes.<br><br><b>Conservative (~0.6×)</b> — slower adoption than planned; the cost floor.<br><b>Base (1×)</b> — your central best estimate; the number you plan around.<br><b>Aggressive (~1.9×)</b> — a growth surge; the load your architecture must still survive.<br><br>Presenting a range — and seeing which assumptions move the total most — is far more credible than one figure.'],
  registered:['Registered users','Total accounts ever created in the system. Drives storage and per-seat licensing, and is your baseline for growth — but most registered users are <b>not</b> active at any given moment, so this does not size your servers.'],
  mau:['Monthly active users','Unique users active at least once in a month. The denominator for business/SaaS planning and, with DAU, the stickiness ratio. Sits between registered and daily-active in the funnel.'],
  dau:['Daily active users','Unique users who actually use the app on a typical day. The best single proxy for real demand. A 100k user base with 10k DAU behaves very differently from one with 60k DAU.'],
  sessions:['Sessions per user per day','How many separate visits an active user makes in a day. Combined with session length and DAU, this produces the total daily "user-minutes" that drive concurrency.'],
  sessionlen:['Average session length','Typical minutes a user stays per session. Longer sessions mean more users are online simultaneously for the same DAU — directly raising concurrency and fleet size.'],
  concurrent:['Peak concurrent users','The maximum users active in the same moment — <b>the number that sizes your fleet</b>. In <b>auto</b> mode it is derived as average concurrency (DAU × sessions × length ÷ 1440 min) × the peak factor. Click <b>auto/manual</b> in the label to type it directly instead.'],
  rpm:['Requests per user per minute','How many page loads or API calls one active user generates each minute. Chatty dashboards and real-time apps are high; simple content sites are low.'],
  growth:['User growth rate','Monthly growth of the active user base, compounded. Feeds the 12-month projection so you can see where the run-rate heads, not just today\u2019s cost. 5%/month ≈ 80% over a year.'],
  peakfactor:['Peak-to-average factor','How much busier your peak hour is than the daily average — captures diurnal spikes. A value of 3 means peak concurrency is 3× the round-the-clock average. Typical web apps sit around 2–5×.'],
  stickiness:['Stickiness (DAU/MAU)','The share of monthly users who show up daily. A health/engagement signal: ~10–20% is typical, 50%+ is very sticky. Shown for context; it does not change the cost directly.'],
  avgconc:['Average concurrent (derived)','Round-the-clock average users online, from DAU × sessions × session length ÷ 1440 minutes (Little\u2019s Law). Multiply by the peak factor to get the peak concurrency that sizes the fleet.'],
  rps:['Requests per second (derived)','Peak concurrent users × requests-per-minute ÷ 60, then scaled by the active scenario. This is the load figure your compute fleet, load balancers and autoscaling respond to.'],
  apptype:['Workload type','The category of application. Sets sensible starting defaults for CPU time per request and memory — override them below if you have measured numbers.'],
  share:['Traffic share','The share of total requests this component handles. Tiers can overlap — one page view may hit both the web tier and the API, so each can be near 100%. A worker or AI service triggered occasionally might be 10–30%. Sets how much of total RPS this component is sized for.'],
  stack:['Runtime / stack','Your language/runtime. Applied as a rough compute-efficiency factor — compiled runtimes (Go/Rust ~0.8×) do more per core; interpreted ones (Python/Ruby ~1.2×) need a bit more. A heuristic, not a benchmark; trust your own CPU-time figure over this.'],
  cpuarch:['CPU architecture','x86 (Intel/AMD) vs ARM (Graviton-class). ARM instances typically cost ~15% less for equivalent throughput on most web/API workloads, applied here as a 0.85× factor on compute. Confirm your runtime and dependencies have ARM builds.'],
  cachehit:['Cache / CDN hit ratio','Share of requests served from a CDN or edge cache instead of your origin. Only the remaining requests hit the app, so this directly shrinks the compute fleet and origin log volume. Static-heavy sites can exceed 80%; pure dynamic APIs are near 0%.'],
  asyncload:['Background / async load','Extra compute for work off the request path — queue workers, cron jobs, ETL, webhooks — expressed as a percentage of your request-serving compute. Adds to the fleet so these jobs aren\u2019t forgotten in the estimate.'],
  respsize:['Average response size','Typical payload returned per request, in KB. Used to gauge bandwidth and whether a CDN is worth it; large responses (200 KB+) make edge caching especially valuable. Total egress is set separately in Storage &amp; I/O.'],
  region:['Primary region','Where AUBRIA.ai actually runs. Cloud prices vary by region, so the same architecture can cost noticeably more in some places. Each region here carries an illustrative <b>price index</b> relative to US-East (1.00×) that multiplies all region-sensitive infrastructure — compute, databases, cache, object storage, network, monitoring, DR and cloud-native security. Third-party AI API tokens and external audit/compliance fees bill the same everywhere, so they are left unscaled. Region also drives <b>data residency</b>: pick an EU/UK region if personal data must stay resident.'],
  addregions:['Active regions','How many <b>additional</b> regions serve traffic at once, beyond the primary. Each extra active region replicates a fraction of the production stack (set by <b>Coverage</b>) and adds cross-region replication egress to keep data in sync. Use it for latency (serving users near them) or residency — it is distinct from the standby capacity in <b>Reliability &amp; DR</b>, which covers a region <em>failing</em>.'],
  regioncov:['Coverage per extra region','How much of the production stack each additional active region carries, as a percentage. 100% is a full active-active replica; a lower figure models a lighter read-only or edge presence. Applied to compute, databases, cache and the rest at that region\u2019s price index.'],
  obs_deep:['Observability','Production observability beyond basic logs and per-host metrics. <b>Tracing / APM</b> follows one request across services; <b>custom metrics</b> track app- and business-level signals; <b>synthetic checks</b> probe uptime and key API flows from outside; and <b>log retention</b> decides how long ingested logs are kept (and paid for). These all extend the Observability cost category.'],
  apmhosts:['Tracing / APM hosts','Number of hosts or service instances running a distributed-tracing / APM agent. APM stitches one request together across services to pinpoint latency and errors. Priced per monitored host · month — leave at 0 if you rely only on logs and metrics.'],
  custmetrics:['Custom metrics','Application- and business-level metrics you emit beyond the platform defaults (queue depth, signups, model latency …). Cloud monitoring bills per custom metric series · month, so a chatty app with thousands of series can run up a surprising line.'],
  synthetics:['Synthetic checks','External \u201crobot\u201d monitors that hit your uptime and key API flows on a schedule from outside your network, catching outages before users do. Priced per monitor · month here; more frequent checks or more locations cost more.'],
  logretention:['Log retention','How long ingested logs stay queryable (and billable) in hot storage. Longer retention helps debugging and audits but adds per-GB-month storage on top of ingestion. Compliance frameworks often mandate a minimum window.'],
  net_conn:['Connectivity','The private-network plumbing that connects AUBRIA.ai to the internet, to managed services and to other networks: <b>NAT gateways</b> (egress for private subnets), <b>public IPv4</b> addresses (now billed hourly), <b>VPC endpoints / PrivateLink</b> (private access to managed services) and <b>VPN / interconnect</b> tunnels. Plus the data your <b>load balancer</b> processes.'],
  net_edge:['Edge &amp; delivery','The request-facing edge: a <b>CDN</b> that serves cached responses close to users (cutting origin load — the same offload Application Profile\u2019s cache-hit % credits to compute), an <b>API Gateway</b> that fronts your APIs per request, and managed <b>DNS</b> that answers every name lookup.'],
  natgw:['NAT gateways','A managed gateway that lets hosts in private subnets reach the internet (for updates, third-party APIs) without being publicly reachable. Billed per gateway-hour <em>and</em> per GB processed — one of the most common \u201cwhere did this come from?\u201d charges. You usually run one per availability zone.'],
  natgb:['NAT data processed','Total traffic per month flowing through your NAT gateways. Charged per GB on top of the hourly fee, so chatty outbound traffic from private subnets can make NAT surprisingly expensive.'],
  ipv4:['Public IPv4 addresses','Internet-routable IPv4 addresses attached to load balancers, NAT gateways and public hosts. These are now billed per address-hour whether or not they are in use, so idle public IPs quietly cost money.'],
  vpce:['VPC endpoints / PrivateLink','Private connections to managed services (object storage, queues, partner APIs) that keep traffic off the public internet. Billed per endpoint-hour (and often per GB). Improves security and can reduce NAT/egress, but each endpoint is its own meter.'],
  vpn:['VPN / interconnect tunnels','Encrypted tunnels or dedicated interconnects linking your cloud network to an office, data center or another cloud. Billed per tunnel-hour. Dedicated interconnects cost more but give predictable bandwidth.'],
  lbprocgb:['LB data processing','Load balancers charge not just for existing but for the data they process (capacity units / LCUs). Set the GB per month flowing through your balancers; high-throughput apps accrue real cost here beyond the flat per-LB fee.'],
  cdngb:['CDN traffic','Bytes delivered to users from the CDN edge per month. Often cheaper per GB than origin egress, and it offloads your servers — the same effect Application Profile\u2019s cache-hit % already credits to compute. For a user-facing product this is frequently a top network line.'],
  cdnreq:['CDN requests','HTTP(S) requests served by the CDN per month, in millions. Billed on top of delivered bytes; request-heavy APIs and many small assets push this up independently of total GB.'],
  apigw:['API Gateway requests','Requests per month (millions) handled by a managed API Gateway that fronts your APIs with auth, throttling and routing. Billed per million calls — convenient, but at high volume it can cost more than running your own proxy.'],
  dnszones:['DNS hosted zones','Managed DNS zones (one per domain, roughly). A small flat monthly fee per zone, plus per-query charges set separately.'],
  dnsq:['DNS queries','DNS lookups per month (millions) answered for your domains. Usually inexpensive, but globally popular names with short TTLs can generate a lot of queries.'],
  platform:['Platform overhead','The plumbing that runs your code but isn\u2019t a sized server: <b>serverless functions</b> (billed per invocation and per GB-second, with optional always-warm provisioned concurrency), the <b>Kubernetes control plane</b> (a flat fee per managed cluster), a <b>container registry</b> for your images, and <b>CI/CD build minutes</b>. Easy to forget, and on small bills they can rival the app fleet.'],
  srvinvoke:['Serverless invocations','How many times your functions run per month, in millions. Each invocation has a tiny per-call fee; combined with duration and memory it sets the GB-seconds you pay for. Spiky, event-driven work suits serverless; steady high volume often costs less on always-on compute.'],
  srvdur:['Average duration','Typical wall-clock time one function call runs, in milliseconds. Duration × memory × invocations gives the GB-seconds billed, so slow functions cost proportionally more.'],
  srvmem:['Function memory','Memory allocated per function, in MB. On most platforms memory also scales CPU, so more memory can finish faster — but you pay for memory × time. 512 MB is a common default.'],
  srvprov:['Provisioned concurrency','Function capacity kept always-warm to avoid cold-start latency, in GB. Billed per GB-hour around the clock whether or not it is used, so it trades steady cost for predictable latency.'],
  k8s:['Kubernetes clusters','Number of managed Kubernetes clusters (EKS / GKE / AKS). Each charges a flat control-plane fee per month on top of the worker nodes (which are sized as ordinary compute components above). Don\u2019t forget non-prod clusters.'],
  registry:['Container registry','Storage for your container images and artifacts, in GB. A small per-GB-month fee; large images and many retained tags add up, and pulls across regions can also incur egress.'],
  cicd:['CI/CD build minutes','Continuous-integration build/test minutes consumed per month. Billed per minute (and more for larger runners). Heavy pipelines and big test suites make this a real, recurring line.'],
  data_msg:['Messaging &amp; streaming','How events move through AUBRIA.ai. <b>Queues / topics</b> (SQS/SNS-style) carry discrete messages between services, priced per million. <b>Streaming</b> (Kinesis/PubSub-style) carries high-volume telemetry, priced per GB ingested. Or run your own <b>Kafka / MSK</b> cluster, priced per broker-hour. This is where Application Profile\u2019s async-load actually flows.'],
  data_wh:['Pipelines &amp; analytics','Turning raw events into answers. <b>ETL / processing</b> jobs (Spark/Glue/Dataflow) clean and reshape data, billed per processing hour. The analytics <b>warehouse</b> (BigQuery/Snowflake/Redshift) charges separately for <b>storage</b> (per GB) and for <b>queries</b> by data scanned (per TB) — so a too-frequent dashboard can cost more than the storage itself.'],
  msgmsgs:['Queue / topic messages','Messages per month (millions) passed through managed queues and pub/sub topics between your services. Priced per million. This is the paid expression of the async / background load you set per component in the Application Profile.'],
  streamgb:['Streaming ingest','Data per month (GB) flowing through a managed streaming pipeline for telemetry, clickstreams or change feeds. Priced per GB ingested here; provider models vary (per-shard or per-GB) but GB is the simplest planning proxy.'],
  kafka:['Kafka / MSK brokers','Number of brokers if you run your own managed Kafka cluster instead of a fully serverless queue. Billed per broker-hour (storage and transfer extra). Powerful for high-throughput event streaming, but a standing cost even when idle.'],
  etlhours:['ETL / processing','Data-processing hours per month for batch or streaming ETL (Spark / Glue / Dataflow): cleaning, joining and reshaping raw data. Billed per processing unit-hour — heavy transforms and frequent runs add up.'],
  whstore:['Warehouse storage','Data held in the analytics warehouse (BigQuery / Snowflake / Redshift), in GB. A modest per-GB-month fee, billed separately from query/compute cost.'],
  whscan:['Warehouse queries','Analytical query volume, expressed as TB scanned per month (on-demand pricing). Every dashboard refresh and ad-hoc query scans data; partitioning and caching reduce it. This is frequently the dominant warehouse cost, not storage.'],
  filestore:['Shared / file storage','Network file systems shared across instances (EFS / FSx / Filestore), in GB. Convenient for shared state and lift-and-shift apps, but <b>much</b> pricier per GB than object storage — often ~10×. Use object storage where you can; reserve file storage for workloads that truly need a POSIX file system.'],
  thirdparty_grp:['Third-party &amp; integration','Costs that sit beside your cloud bill but aren\u2019t cloud infrastructure: <b>third-party SaaS &amp; licensing</b> (auth, email/SMS, payments, monitoring vendors, commercial OS/DB licenses) and the <b>one-time</b> setup or migration spend you amortise over time. These are added to the net payable but excluded from the cloud provider\u2019s enterprise discount.'],
  thirdparty:['Third-party SaaS / licensing','A flat monthly figure for external vendors and licenses that ride alongside the cloud: identity (Auth0/Cognito), email/SMS (SendGrid/Twilio), payments, third-party monitoring, and commercial OS or database licenses. Added to the bill and taxed, but <b>not</b> discounted by the cloud enterprise agreement, since it\u2019s billed by other vendors.'],
  onetime:['One-time setup / migration','Up-front, non-recurring spend — data migration, professional services, initial setup, training. Enter the total once; it\u2019s spread across the months you choose so the monthly run-rate reflects it without pretending it recurs forever.'],
  amortize:['Amortise one-time over','How many months to spread the one-time cost across. \u201cSingle month\u201d shows the full hit now; 12\u201336 months reflects how finance typically depreciates a migration. Purely a presentation choice — the total one-time figure is unchanged.'],
  proc:['CPU time per request','Average milliseconds of processing one request consumes on a CPU core. The single biggest lever on compute cost. If you have an APM tool (Datadog, New Relic), use its measured value.'],
  rampervcpu:['RAM per vCPU','How much memory is paired with each CPU core. Data-heavy and AI workloads need more GB per core; simple APIs need less.'],
  dbsize:['Size','Stored data in this database, in GB. Drives its storage cost and backup size. Each datastore has its own size.'],
  dbshare:['Load share','The share of total request load this datastore handles. A primary DB might be 100%; a search index or analytics store hit occasionally might be 10–40%. Sizes this database\u2019s compute.'],
  dbgrowth:['Growth per month','How fast the database grows. It compounds, so a steady monthly figure becomes a much larger number over a year — that is what the 12-month projection shows.'],
  objstore:['Object storage','Blob/file storage for images, video, documents and backups (e.g. S3-style). Usually cheap per GB but adds up at scale.'],
  storagetier:['DB storage tier','The performance class of the database disk. General SSD suits most workloads; High-IOPS SSD costs roughly 2.4× but sustains heavy random I/O; Throughput HDD is cheap (~0.4×) for cold, sequential data. Match it to your read/write intensity.'],
  dbiops:['Peak database IOPS','Sustained read+write operations per second the database must serve. A baseline (~3,000) is included; provisioned IOPS above that are billed separately. Write-heavy or hot OLTP workloads push this up.'],
  objcold:['Cold / archive share','Portion of object storage moved to an infrequent-access or archive tier (much cheaper per GB, with retrieval latency/fees). Old media, logs and backups are good candidates — set via lifecycle rules.'],
  objops:['Object operations','Millions of object requests per month (GET/PUT/LIST). Object stores charge per request as well as per GB — high-traffic media or many small objects make this material.'],
  interaz:['Inter-AZ / internal transfer','Data moving between availability zones or services inside the cloud each month. Often overlooked: multi-AZ databases, replication and chatty microservices all generate cross-zone traffic that is billed per GB.'],
  readpct:['Read / write mix','The share of database operations that are reads vs writes. A high read percentage means read replicas and caching give you a lot of leverage; write-heavy workloads do not benefit as much.'],
  egress:['Monthly egress','Data leaving the cloud out to your users and the internet each month. Inbound traffic is usually free; <b>egress is often the sneakiest large line on a cloud bill</b>, which is why a CDN matters.'],
  dbtype:['Database','Pick your engine from the catalog — 75+ across relational, document, key-value, wide-column, time-series, search, vector, graph and analytics. Its family sets the cost weight (commercial relational and OLAP warehouses are the priciest; key-value the cheapest). Sizing still scales with your request rate.'],
  dbmode:['Deployment mode','How you run the database. <b>Managed</b> service adds a markup but offloads ops; <b>self-managed</b> on your own compute is cheaper in infra but you operate it; <b>serverless</b> scales to demand with a convenience premium. Applied as a multiplier on the data-tier compute.'],
  cacheengine:['Cache engine','In-memory cache technology. Memcached is leanest; Redis/Valkey/KeyDB/Dragonfly are feature-rich key-value stores; Hazelcast is a pricier enterprise grid. Choose <b>None</b> to remove the cache tier entirely (size is then ignored).'],
  dbconns:['Peak DB connections','The maximum simultaneous connections to the database. High counts (500+) need a connection pooler (PgBouncer, RDS Proxy, Pgpool) in front to avoid exhausting the engine — an architecture decision more than a direct cost.'],
  cache:['Cache size','In-memory cache (e.g. Redis) that sits in front of the database to absorb repeated reads, cutting database load and latency. Set to 0 to disable.'],
  sla:['Availability target (SLA)','Your uptime promise. Each additional "nine" requires more redundant capacity, load balancers and monitoring — going from 99% to 99.99% changes both your architecture and your cost significantly.'],
  retention:['Backup retention','How many days backups are kept before deletion. Longer retention means more snapshot storage and more cost, but better recovery options and compliance posture.'],
  drstrategy:['DR strategy','How you recover from a full region failure, cheapest to priciest: <b>Backup &amp; restore</b> (rebuild from backups), <b>Pilot light</b> (minimal always-on core), <b>Warm standby</b> (scaled-down running copy), <b>Hot / active-active</b> (full duplicate serving live). Each step up adds standby capacity and cross-region replication.'],
  backupfreq:['Backup frequency','How often backups are taken — daily, 6-hourly, hourly, or continuous (point-in-time recovery). More frequent backups cut potential data loss (RPO) but add snapshot-storage cost.'],
  rpo:['RPO — recovery point objective','The maximum data loss you can tolerate, measured in time. A near-zero RPO requires continuous replication or PITR; a 24-hour RPO is fine with daily backups. Pick the cadence that matches.'],
  rto:['RTO — recovery time objective','How quickly you must be back up after a failure. Low RTO (minutes) needs a warm or hot standby ready to take over; a relaxed RTO (hours) can rebuild from backups more cheaply.'],
  llmreq:['LLM requests per day','Large-language-model API calls per day. Set to 0 if you have no LLM component. Token cost frequently exceeds traditional infrastructure cost.'],
  llmreq:['User requests / day','End-user requests to the AI system per day. Each request may trigger several LLM calls (see agent iterations). Set to 0 to exclude LLM inference.'],
  llmcalls:['LLM calls / request','How many model calls one user request makes. Agentic systems loop (reason → tool → reason), so a single request can mean 3–10 calls — multiplying token cost.'],
  toolcalls:['Tool calls / request','Number of tool/function calls per request. Each returns a result that is fed back into the model context on subsequent calls.'],
  sysprompt:['System prompt','Tokens in the fixed system prompt/instructions sent on every call. Often a large, cacheable prefix.'],
  chathist:['Conversation history','Tokens of prior turns carried into each call. Long multi-turn chats inflate input cost.'],
  userquery:['User query','Tokens in the user\u2019s actual question/input per call.'],
  toolresulttok:['Tokens / tool result','Average tokens returned by each tool call and inserted into context.'],
  outtok:['Output tokens / call','Average completion length the model returns per call. Output tokens are usually billed several times higher than input.'],
  promptcache:['Prompt cache hit %','Share of input tokens served from a reused/cached prefix (system prompt, retrieved docs). Cached input bills at ~10% of normal, so high reuse cuts cost sharply.'],
  intok:['Input tokens / call','Derived: system prompt + history + retrieved context + tool results + user query. This is why agentic, RAG-heavy calls have such large inputs.'],
  retrievedtok:['Retrieved context','Derived from RAG settings: chunks retrieved × chunk size. The dominant input-token driver in most RAG systems.'],
  model1:['Model routing','Send a share of traffic to each model. Routing most traffic to a cheap small model and escalating only hard queries to a frontier model commonly cuts cost 50–80%. "Custom" uses the manual price fields.'],
  model2:['Model routing','Second model in the routing mix. Set its traffic share below.'],
  model3:['Model routing','Third model in the routing mix. Set its traffic share below.'],
  share1:['Traffic share A','Percentage of requests routed to Model A. The three shares should total 100%.'],
  share2:['Traffic share B','Percentage of requests routed to Model B.'],
  share3:['Traffic share C','Percentage of requests routed to Model C.'],
  cinprice:['Custom input price / 1M','Input price used by any routing tier set to "Custom".'],
  coutprice:['Custom output price / 1M','Output price used by any routing tier set to "Custom".'],
  blendedrate:['Blended rate','Derived: the traffic-weighted input / output price across your routed models.'],
  embedreq:['Query embeddings / day','Embedding calls for incoming queries (one or more per user query in RAG).'],
  embedtok:['Tokens / embedding','Average tokens per embedding call — usually your chunk size. Embedding models are far cheaper per token than generation.'],
  embedprice:['Embedding price / 1M','Price per million tokens for the embedding model.'],
  docsadd:['Documents added / day','New documents embedded and indexed each day.'],
  docsupd:['Documents updated / day','Existing documents re-embedded each day due to changes.'],
  reindex:['Reindex frequency','How often the whole corpus is re-embedded (e.g. after a model or chunking change). Re-embedding millions of vectors is a large, periodic embedding cost.'],
  chunksret:['Chunks retrieved / query','How many chunks the retriever returns into the prompt. More chunks = better recall but much larger input token cost.'],
  chunksize:['Chunk size','Tokens per retrieved chunk. Chunks × size = retrieved context tokens added to every call.'],
  rerankprice:['Rerank price / 1k','Cost per thousand rerank searches. Rerankers score many candidate chunks and can become a major line item.'],
  rerankreq:['Rerank searches / day','Number of rerank operations per day, usually about one per retrieval query.'],
  rerank:['Reranking','A second-stage model that re-scores the top candidates from vector search to improve relevance before they hit the LLM. Adds cost but lets you retrieve fewer, better chunks.'],
  hybrid:['Hybrid search','Combines vector similarity with keyword/BM25 search. Improves recall; mainly an architecture note here.'],
  vectors:['Stored vectors','Total vectors in the index, in millions. Storage ≈ count × dimensions × 4 bytes (float32) plus metadata.'],
  vectordim:['Vector dimensions','Embedding dimensionality (768, 1024, 1536, 3072…). Higher = richer but more storage and slower search.'],
  vecqueries:['Vector queries / day','Similarity searches per day.'],
  vecinsert:['Vector inserts / day','New vectors written to the index per day.'],
  vecupd:['Vector updates / day','Existing vectors updated/re-written per day. Writes are billed separately from reads on many vector DBs.'],
  vecmeta:['Metadata / vector','Average metadata stored per vector (KB) — filters, source IDs, text. Adds to index storage.'],
  imgday:['Images / day','Images sent to a vision model per day.'],
  imgprice:['Image price / 1k','Cost per thousand images processed.'],
  pdfday:['PDF pages / day','Document pages parsed/processed per day.'],
  pdfprice:['PDF price / 1k pages','Cost per thousand document pages.'],
  sttmin:['STT audio min / day','Minutes of audio transcribed (speech-to-text) per day.'],
  sttprice:['STT price / min','Speech-to-text cost per audio minute.'],
  ttschars:['TTS chars / day','Characters synthesised to speech per day, in millions.'],
  ttsprice:['TTS price / 1M chars','Text-to-speech cost per million characters.'],
  videomin:['Video min / day','Minutes of video analysed per day.'],
  videoprice:['Video price / min','Video processing cost per minute.'],
  gputype:['GPU type','Accelerator for self-hosting models instead of paying per token. Bigger GPUs fit larger models / more KV cache and cost more per hour.'],
  gpucount:['GPU count','GPUs kept running for self-hosted inference. 0 = token APIs only. Cost is count × hourly rate × hours/day × 30.'],
  gpuhours:['Hours / day','Hours per day the inference GPUs run. Always-on is 24; scale-to-zero is lower.'],
  gputps:['Tokens / sec / GPU','Sustained generation throughput per GPU for your model. Used to estimate how many GPUs the output token rate needs.'],
  reqlatency:['Target latency','The response-time target. Tighter latency needs more headroom (lower batching), so more GPUs.'],
  kvcontext:['Avg context (KV cache)','Average tokens held in context per active session. KV cache memory scales with this × concurrent sessions and often dominates GPU memory.'],
  kvsessions:['Concurrent sessions','Simultaneous in-flight sessions. Each holds a KV cache proportional to its context length.'],
  kvmem:['KV cache memory','Derived: approximate GPU memory the KV cache needs (~2 KB/token × context × sessions). Compared against your fleet\u2019s VRAM.'],
  traingpu:['Training GPU type','Accelerator for fine-tuning/training runs — usually the largest available.'],
  trainhours:['GPU-hours / month','Total GPU-hours of fine-tuning/training per month (GPUs × hours × runs). 0 = none.'],
  trainset:['Dataset size','Training/fine-tuning dataset stored, in GB.'],
  ckptnum:['Checkpoints stored','Number of model checkpoints retained. Large models produce big checkpoints that add up.'],
  ckptsize:['Checkpoint size','Size of each stored checkpoint, in GB.'],
  evalruns:['Eval runs / day','Automated evaluation runs per day (CI gates, regression suites).'],
  evalprompts:['Test prompts / run','Prompts executed per eval run.'],
  evalmodels:['Model comparisons','How many models each eval runs against — multiplies eval token cost.'],
  modreq:['Moderation requests / day','Safety/moderation checks per day (input and/or output screening).'],
  modprice:['Moderation price / 1k','Cost per thousand moderation requests.'],
  aiobs:['AI observability','An LLM tracing/evaluation platform (prompt logging, eval dashboards). Flat monthly tooling cost.'],
  ai_inference:['Inference','The core LLM calls your product makes. Models the per-request token cost including agent iterations (multiple LLM/tool calls per request), the full context window (system prompt + history + retrieved docs + tool results + query), prompt caching, and multi-model routing. Usually the dominant AI cost.'],
  ai_simple:['Simple estimate','A back-of-the-envelope LLM cost: requests/day × (input tokens × input price + output tokens × output price). Output is split out because it usually costs several times more than input. Use it for a quick ballpark; it is mutually exclusive with the detailed cards (B–G) so costs never double-count.'],
  sreq:['LLM requests / day','Total model calls per day for the quick estimate.'],
  sintok:['Input tokens / req','Average prompt size sent to the model per call. Roughly 750 words ≈ 1,000 tokens.'],
  souttok:['Output tokens / req','Average completion length returned per call. Output tokens are usually billed several times higher than input.'],
  sinprice:['Input price / 1M','Price per million input tokens for your model.'],
  soutprice:['Output price / 1M','Price per million output tokens — typically 3–5× the input price.'],
  ai_rag:['Retrieval &amp; RAG','The retrieval-augmented-generation pipeline: embedding queries and documents, periodic reindexing, retrieving and reranking chunks, and the vector database (storage, queries and write load). The retrieved chunks also flow into the Inference context, driving up input tokens.'],
  ai_multimodal:['Multimodal','Non-text inputs and outputs — vision (images), document parsing (PDF pages), speech-to-text, text-to-speech, and video — each priced on its own per-unit rate, separate from text tokens.'],
  ai_selfhost:['Self-hosted serving','Running models on your own GPUs instead of paying per token. Costs GPU-hours, and the throughput and KV-cache settings size how many GPUs you actually need for your request rate and context length.'],
  ai_training:['Training','Fine-tuning or training runs: the GPU-hours of compute plus storage for training datasets and model checkpoints.'],
  ai_ops:['Operations','The production AI operations layer often forgotten in estimates — automated evaluation runs, safety/content moderation on inputs and outputs, and an observability/tracing platform.'],
  pricing:['Purchasing plan','How you buy committed compute. Savings Plans and Reserved Instances discount steady, predictable usage in exchange for a 1- or 3-year commitment; longer terms discount more. On-demand has no commitment or discount.'],
  upfront:['Upfront payment','How much of a commitment you pay in advance. Paying partial or all upfront earns a slightly deeper discount than no-upfront monthly billing.'],
  commitcov:['Commitment coverage','The share of your steady compute covered by the committed plan. Cover your stable baseline and leave headroom on-demand — over-committing wastes money if usage drops.'],
  spotcov:['Spot coverage','The share of the remaining (uncommitted) compute run on spot/preemptible capacity, at a deep discount. Spot can be reclaimed with little notice, so use it only for fault-tolerant, interruptible work.'],
  util:['Target CPU utilisation','How hard you run each instance before adding more. Higher = cheaper but less headroom for spikes; lower = more buffer but more idle cost. 60–70% is a common balance.'],
  entdiscount:['Enterprise / private discount','A negotiated percentage off list price — e.g. an AWS EDP, Azure MACC or GCP committed-spend agreement. Applied to discountable cloud spend (not third-party AI tokens or external audit fees).'],
  support:['Support plan','Provider support tier, billed as a percentage of cloud spend with a monthly minimum: Developer (~3%), Business (~10%), Enterprise (tiered, high minimum). A real and often-forgotten line item.'],
  credits:['Monthly credits','Promotional or committed-use credits applied each month (startup credits, marketplace credits), subtracted from the bill.'],
  taxrate:['Sales tax / VAT','Tax applied to the payable amount, if your billing entity is taxed. Set to 0 to ignore.'],
  budget:['Monthly budget','Your target monthly spend. The tool compares net payable against it and flags overruns. Set to 0 to disable.'],
  // flags
  ha:['Database high-availability','A standby replica with automatic failover so a database failure does not take you down. Roughly doubles the data-tier cost but removes a single point of failure — usually required for 99.9%+.'],
  replicas:['Read replicas','Extra read-only copies of the database to spread read-heavy traffic. Most valuable when your read percentage is high.'],
  dr:['Cross-region warm standby','A second region kept ready to take over if an entire region fails. The single largest disaster-recovery cost lever, but it gives you a low recovery time (RTO).'],
  waf:['Web application firewall','Filters malicious traffic (SQL injection, bot attacks) before it reaches your app. Low base cost plus a small per-request charge.'],
  ddos:['Managed DDoS protection','The provider\u2019s premium denial-of-service shield, billed as a flat enterprise fee. It can dominate a small bill, so enable only if you genuinely need it.'],
  siem:['SIEM / audit logging','Security event collection and audit trails for compliance frameworks (SOC 2, ISO 27001, HIPAA). Cost scales with log volume.'],
  secrets:['Secrets manager','A managed vault for API keys, DB credentials and certificates, with rotation and access control. Small monthly base cost.'],
  kms:['KMS + encryption at rest','Managed key service with customer-managed keys plus envelope encryption across your storage. Required by most regulated frameworks. Adds a key base cost plus a tiny per-GB overhead.'],
  vulnscan:['Vulnerability scanning','Continuous scanning of hosts, containers and images for known CVEs. Base platform cost plus a small per-host charge.'],
  pentest:['Penetration testing','Periodic third-party offensive testing (often annual or biannual), shown amortised per month. Required or expected by SOC 2, PCI DSS, FedRAMP and others.'],
  compliance:['Compliance frameworks','The regulatory and attestation regimes you must meet. Each adds amortised external-audit and control-tooling cost; selecting any one also adds a continuous-compliance monitoring platform. Many imply specific controls — e.g. PCI DSS expects a WAF, and HIPAA/FedRAMP require encryption at rest.'],
  // environments
  prod:['Production','The live environment serving real users. Always sized at 100%; every other environment is costed as a fraction of it.'],
  staging:['Staging','A pre-production mirror for final testing before release. Sized here at ~50% of production.'],
  qa:['QA / Test','Environment for quality-assurance and integration testing. Sized at ~25% of production.'],
  dev:['Development','Environment for active development work. Sized at ~15% of production. Non-prod environments are the most commonly forgotten cloud cost.']
};

const pop = document.createElement('div'); pop.className='help-pop'; document.body.appendChild(pop);

/* per-field impact on cost / architecture, shown as a tag in every popover */
const IMPACT = {
  scenario:['both','Scales the whole estimate — cost & sizing'],
  registered:['info','Planning baseline · little direct cost'],
  mau:['info','Informational · funnel & stickiness'],
  dau:['both','Cost via concurrency · per-user economics'],
  sessions:['cost','Drives concurrency → compute cost'],
  sessionlen:['cost','Drives concurrency → compute cost'],
  concurrent:['both','Sizes the fleet — cost & architecture'],
  rpm:['cost','Drives RPS → compute cost'],
  growth:['cost','Cost over time (projection)'],
  peakfactor:['cost','Scales peak load → compute cost'],
  stickiness:['info','Derived · engagement signal only'],
  avgconc:['info','Derived from behaviour'],
  rps:['cost','Derived · primary compute driver'],
  apptype:['both','Sets compute shape — cost & profile'],
  share:['both','Sizes this tier — cost & topology'],
  proc:['cost','Primary compute-cost lever'],
  rampervcpu:['cost','Memory cost per instance'],
  stack:['both','Compute sizing · noted in the plan'],
  cpuarch:['both','~15% compute · instance family'],
  cachehit:['both','Smaller fleet · adds a CDN tier'],
  asyncload:['both','Worker compute · queue tier'],
  respsize:['info','Architecture signal · no direct cost'],
  dbsize:['cost','Database-storage cost'],
  dbgrowth:['cost','Storage cost over time'],
  objstore:['cost','Object-storage cost'],
  storagetier:['cost','Storage-tier cost multiplier'],
  dbiops:['cost','Provisioned-IOPS cost'],
  objcold:['both','Lower $/GB · lifecycle tiering'],
  objops:['cost','Per-operation request cost'],
  interaz:['cost','Internal cross-zone transfer cost'],
  readpct:['both','Read-replica / caching strategy'],
  egress:['cost','Network egress cost'],
  dbshare:['both','Sizes this datastore — cost & topology'],
  dbtype:['both','DB cost multiplier & engine choice'],
  dbmode:['both','Operating-model cost & ops'],
  cacheengine:['both','Cache cost & technology choice'],
  dbconns:['info','Connection-pooling architecture'],
  cache:['both','Cache cost & adds a cache tier'],
  sla:['both','Redundancy → cost & architecture'],
  drstrategy:['both','Standby cost & DR topology'],
  backupfreq:['cost','Snapshot-storage cost'],
  rpo:['both','Backup cadence & replication'],
  rto:['both','Standby tier & recovery design'],
  retention:['cost','Backup-storage cost'],
  llmreq:['cost','LLM token cost'],
  llmreq:['cost','LLM request volume'],
  sreq:['cost','Quick LLM volume'],
  sintok:['cost','Quick input tokens'],
  souttok:['cost','Quick output tokens'],
  sinprice:['cost','Quick input rate'],
  soutprice:['cost','Quick output rate'],
  llmcalls:['cost','Multiplies token cost'],
  toolcalls:['cost','Adds tool-result tokens'],
  sysprompt:['cost','Input tokens / call'],
  chathist:['cost','Input tokens / call'],
  userquery:['cost','Input tokens / call'],
  toolresulttok:['cost','Input tokens / call'],
  outtok:['cost','Output token cost'],
  promptcache:['cost','Discounts cached input'],
  intok:['info','Derived input size'],
  retrievedtok:['info','Derived from RAG'],
  model1:['cost','Token price & routing'],
  model2:['cost','Token price & routing'],
  model3:['cost','Token price & routing'],
  share1:['cost','Routing mix'],
  share2:['cost','Routing mix'],
  share3:['cost','Routing mix'],
  cinprice:['cost','Custom token rate'],
  coutprice:['cost','Custom token rate'],
  blendedrate:['info','Weighted token price'],
  embedreq:['cost','Embedding cost'],
  embedtok:['cost','Embedding cost'],
  embedprice:['cost','Embedding rate'],
  docsadd:['cost','Indexing embedding cost'],
  docsupd:['cost','Re-embedding cost'],
  reindex:['cost','Periodic re-embed cost'],
  chunksret:['both','Retrieved context & cost'],
  chunksize:['both','Retrieved context & cost'],
  rerankprice:['cost','Rerank rate'],
  rerankreq:['cost','Rerank volume'],
  rerank:['both','Rerank cost & retrieval design'],
  hybrid:['info','Retrieval architecture'],
  vectors:['both','Vector-store size & cost'],
  vectordim:['both','Vector storage & search'],
  vecqueries:['cost','Vector query cost'],
  vecinsert:['cost','Vector write cost'],
  vecupd:['cost','Vector write cost'],
  vecmeta:['cost','Index storage'],
  imgday:['cost','Vision cost'],
  imgprice:['cost','Vision rate'],
  pdfday:['cost','Document cost'],
  pdfprice:['cost','Document rate'],
  sttmin:['cost','Speech-to-text cost'],
  sttprice:['cost','STT rate'],
  ttschars:['cost','Text-to-speech cost'],
  ttsprice:['cost','TTS rate'],
  videomin:['cost','Video cost'],
  videoprice:['cost','Video rate'],
  gputype:['both','GPU rate & capacity'],
  gpucount:['both','Self-hosting cost & topology'],
  gpuhours:['cost','GPU runtime cost'],
  gputps:['both','GPU sizing'],
  reqlatency:['both','Latency vs GPU headroom'],
  kvcontext:['both','KV cache memory'],
  kvsessions:['both','KV cache memory'],
  kvmem:['info','Derived GPU memory need'],
  traingpu:['cost','Training GPU rate'],
  trainhours:['cost','Training compute cost'],
  trainset:['cost','Training storage'],
  ckptnum:['cost','Checkpoint storage'],
  ckptsize:['cost','Checkpoint storage'],
  evalruns:['cost','Eval token cost'],
  evalprompts:['cost','Eval token cost'],
  evalmodels:['cost','Eval token cost'],
  modreq:['cost','Moderation cost'],
  modprice:['cost','Moderation rate'],
  aiobs:['cost','Observability tooling'],
  pricing:['cost','Commitment discount on compute'],
  upfront:['cost','Deeper discount if prepaid'],
  commitcov:['cost','Share of compute discounted'],
  spotcov:['both','Spot discount & interruption risk'],
  util:['cost','Headroom vs compute cost'],
  entdiscount:['cost','% off cloud spend'],
  support:['cost','Support fee on cloud spend'],
  credits:['cost','Reduces the bill'],
  taxrate:['cost','Tax on payable amount'],
  budget:['info','Compared against net spend'],
  ha:['both','~2× data tier & failover design'],
  replicas:['both','Read-scaling cost & architecture'],
  waf:['both','Security cost & edge layer'],
  ddos:['both','Flat security cost & protection'],
  siem:['both','Logging cost & compliance'],
  secrets:['cost','Secrets-management cost'],
  kms:['both','Encryption cost & key management'],
  vulnscan:['cost','Scanning cost per host'],
  pentest:['cost','Amortised testing cost'],
  compliance:['both','Audit/tooling cost & required controls'],
  prod:['cost','Always-on production cost'],
  staging:['cost','Adds ~50% of prod cost'],
  qa:['cost','Adds ~25% of prod cost'],
  dev:['cost','Adds ~15% of prod cost']
};
let activeIcon=null;
function showHelp(icon,key){
  const h=HELP[key]; if(!h)return;
  if(activeIcon===icon){hideHelp();return;}
  hideHelp();
  const im=IMPACT[key];
  const impHtml = im ? `<br><span class="imp ${im[0]}">${im[0]==='both'?'COST &amp; ARCHITECTURE':im[0]==='cost'?'COST':'INFO'} · ${im[1]}</span>` : '';
  pop.innerHTML=`<span class="ht">${h[0]}</span>${h[1]}${impHtml}`;
  pop.classList.add('show');
  icon.classList.add('lit'); activeIcon=icon;
  const r=icon.getBoundingClientRect();
  const pw=pop.offsetWidth, ph=pop.offsetHeight, m=12;
  let left=Math.min(Math.max(m, r.left-14), window.innerWidth-pw-m);
  let top=r.bottom+9, up=false;
  if(top+ph>window.innerHeight-m){ top=r.top-ph-9; up=true; }
  pop.classList.toggle('up',up);
  pop.style.left=left+'px'; pop.style.top=top+'px';
  pop.style.setProperty('--ax',(r.left-left+1)+'px');
}
function hideHelp(){ pop.classList.remove('show'); if(activeIcon)activeIcon.classList.remove('lit'); activeIcon=null; }
function makeIcon(key){ const i=document.createElement('i'); i.className='help'; i.textContent='?';
  i.setAttribute('role','button'); i.setAttribute('aria-label','What is this?');
  i.addEventListener('click',e=>{e.stopPropagation();showHelp(i,key);}); return i; }

// inject into labelled fields
document.querySelectorAll('.field').forEach(f=>{
  const ctrl=f.querySelector('input,select'); const label=f.querySelector('label');
  if(!ctrl||!label||!HELP[ctrl.id])return;
  const hint=label.querySelector('.hint');
  const lt=document.createElement('span'); lt.className='lt';
  [...label.childNodes].forEach(n=>{ if(n!==hint) lt.appendChild(n); });
  label.insertBefore(lt, hint||null);
  lt.appendChild(makeIcon(ctrl.id));
});
// inject into toggle chips
document.querySelectorAll('.chip').forEach(c=>{ if(HELP[c.dataset.flag]) c.appendChild(makeIcon(c.dataset.flag)); });
// inject into sub-label help anchors
document.querySelectorAll('.sub-label .ch').forEach(s=>s.appendChild(makeIcon(s.dataset.help)));
// inject into AI child-card headers
document.querySelectorAll('.aicard h2 .ch').forEach(s=>s.appendChild(makeIcon(s.dataset.help)));
// inject into environment cards
document.querySelectorAll('#envs .env').forEach(e=>{ if(HELP[e.dataset.env]) e.appendChild(makeIcon(e.dataset.env)); });
// wire the (static) scenario help icon in the header — responds to BOTH hover and click
(function(){ const ic=document.getElementById('scnHelp'); if(ic && !ic._wired){ ic._wired=1;
  const open=()=>{ if(activeIcon!==ic) showHelp(ic,'scenario'); };
  const maybeClose=()=>setTimeout(()=>{ try{ if(!ic.matches(':hover') && !pop.matches(':hover')) hideHelp(); }catch(_){ hideHelp(); } },220);
  ic.addEventListener('click',e=>{ e.stopPropagation(); open(); });   // click ensures open (hover may have opened it already)
  ic.addEventListener('mouseenter',open);
  ic.addEventListener('mouseleave',maybeClose);
  pop.addEventListener('mouseleave',maybeClose);
  ic.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); showHelp(ic,'scenario'); } });
} })();

document.addEventListener('click',hideHelp);
window.addEventListener('resize',hideHelp);
pop.addEventListener('click',e=>e.stopPropagation());

/* ---------- collapsible category cards ---------- */
(function setupCollapsibles(){
  const inputs=document.querySelector('.inputs');
  const cards=[...inputs.querySelectorAll('.card')];
  const bar=document.createElement('div'); bar.className='ibar';
  bar.innerHTML='<button id="expandAll">Expand all</button><button id="collapseAll">Collapse all</button>';
  inputs.insertBefore(bar, inputs.firstChild);
  cards.forEach(card=>{
    const h2=card.querySelector('h2'); if(!h2)return;
    h2.appendChild(Object.assign(document.createElement('i'),{className:'chev'}));
    const body=document.createElement('div'); body.className='card-body';
    const inner=document.createElement('div'); inner.className='card-inner';
    let n=h2.nextSibling;
    while(n){ const next=n.nextSibling; inner.appendChild(n); n=next; }
    body.appendChild(inner); card.appendChild(body);
    h2.addEventListener('click',()=>{ card.classList.toggle('collapsed'); hideHelp(); });
  });
  document.getElementById('expandAll').addEventListener('click',()=>cards.forEach(c=>c.classList.remove('collapsed')));
  document.getElementById('collapseAll').addEventListener('click',()=>cards.forEach(c=>c.classList.add('collapsed')));
})();

/* ---------- AI category enable/disable ---------- */
function updateAiCount(){
  const el=document.getElementById('aiCount'); if(!el) return;
  const n=Object.values(state.ai||{}).filter(Boolean).length;
  el.textContent = n>0 ? `${n} of 6 added` : 'none added — tap a child to add';
}
(function setupAICards(){
  const DETAILED=['inference','rag','multimodal','selfhost','training','ops'];
  const AI_LABELS=[['simple','A · Simple estimate'],['inference','B · Inference'],['rag','C · Retrieval & RAG'],['multimodal','D · Multimodal'],['selfhost','E · Self-hosted'],['training','F · Training'],['ops','G · Operations']];
  const AI_COLORS={simple:'#4f8a5b',inference:'#4f6b9a',rag:'#7a5b9a',multimodal:'#b07a3c',selfhost:'#3f8a82',training:'#a85b78',ops:'#8a8a4f'};
  const AICOL2=(CATS.find(c=>c.key==='ai')||{}).color||'#6b5b8a';
  const buttons={};
  const aiChips=document.getElementById('aiChips');
  function syncChips(){
    if(aiChips) aiChips.innerHTML=AI_LABELS.map(([k,label])=>`<button type="button" class="mfilt${state.ai[k]?' on':''}" data-ai="${k}"><span class="sw" style="background:${AI_COLORS[k]||AICOL2}"></span>${label}</button>`).join('');
    const note=document.getElementById('aiCostNote');
    if(note){
      const active=AI_LABELS.filter(([k])=>state.ai[k]).map(([k,label])=>label.split(' · ')[1]);
      if(active.length){
        note.classList.add('on');
        note.innerHTML='✓ <b>'+active.join(', ')+'</b> '+(active.length>1?'are':'is')+' now included in the AI / ML cost line — the total updates automatically.';
      }else{
        note.classList.remove('on');
        note.innerHTML='No AI / ML capability selected yet — the AI / ML cost line stays at zero until you pick one above.';
      }
    }
  }
  function toggleAi(key){
    const turningOn = !state.ai[key];
    state.ai[key]=turningOn;
    // mutual exclusivity: Simple vs the detailed breakdown
    if(turningOn && key==='simple') DETAILED.forEach(k=>state.ai[k]=false);
    if(turningOn && key!=='simple') state.ai.simple=false;
    Object.values(buttons).forEach(b=>b._sync());
    syncChips(); hideHelp(); render();
  }
  document.querySelectorAll('.ai-add').forEach(btn=>{
    const key=btn.dataset.ai;
    const card=btn.closest('.card');
    btn._card=card;
    buttons[key]=btn;
    btn._sync=()=>{
      const on=!!state.ai[key];
      card.classList.toggle('ai-off',!on);
      card.classList.toggle('collapsed',!on);
      btn.textContent = on?'Added ✓':'Add';
      btn.classList.toggle('on',on);
    };
    btn._sync();
    btn.addEventListener('click',e=>{ e.stopPropagation(); toggleAi(key); });
  });
  if(aiChips){
    syncChips();
    aiChips.addEventListener('click',e=>{ const b=e.target.closest('.mfilt'); if(!b) return; e.stopPropagation(); toggleAi(b.dataset.ai); });
  }
  const aiPicker=document.getElementById('aiPicker');
  if(aiPicker) aiPicker.addEventListener('click',e=>e.stopPropagation());
  const head=document.getElementById('aigroupHead'), group=document.getElementById('aigroup');
  if(head && group){
    head.querySelector('h2').appendChild(Object.assign(document.createElement('i'),{className:'chev'}));
    head.addEventListener('click',()=>{ group.classList.toggle('collapsed'); hideHelp(); });
  }
})();

/* ---------- onboarding story player ---------- */
(function(){
  const stage=document.getElementById('spStage'), fill=document.getElementById('spFill'),
        dotsEl=document.getElementById('spDots'), prev=document.getElementById('spPrev'),
        next=document.getElementById('spNext'), auto=document.getElementById('spAuto');
  if(!stage) return;
  const STORY=[
    {tag:'Prologue', title:'Before the first line of code',
     body:`Meet <b>Jahidul</b> and his team — a growth lead, two backend engineers, an ML engineer, a data engineer and an SRE — about to build <b>AUBRIA.ai</b>. The tempting first move is to open a console and pick instance types. He doesn't. The costliest mistakes are made <i>before</i> any code, in the gap between what the team <i>thinks</i> they're building (<em>cognition</em>), the reasons they can write down (<em>intent</em>), and what the system will eventually <i>do</i>. Cumulus is where he makes those three agree on paper first.`,
     svg:`<svg viewBox="0 0 300 180"><g fill="none" stroke="#d8cdbd" stroke-width="2"><line x1="150" y1="46" x2="74" y2="138"/><line x1="150" y1="46" x2="226" y2="138"/><line x1="74" y1="138" x2="226" y2="138"/></g><circle class="sp-pulse" cx="150" cy="90" r="20" fill="#b5613e"/><g font-family="sans-serif" font-size="9.5" font-weight="800" text-anchor="middle"><circle cx="150" cy="46" r="21" fill="#7e4818"/><text x="150" y="49" fill="#fff">intent</text><circle cx="74" cy="138" r="21" fill="#5e6e7e"/><text x="74" y="141" fill="#fff">team</text><circle cx="226" cy="138" r="21" fill="#6b5b8a"/><text x="226" y="141" fill="#fff">code</text></g></svg>`},
    {tag:'Chapter 1 · intent first', title:'He asks “what is this for?”',
     body:`Before touching a field, Jahidul writes one honest sentence: who AUBRIA.ai serves and what it must do for them. An architect's real first job isn't choosing a database — it's making the <em>intent</em> explicit, so every number that follows has a reason someone can defend. Cumulus gives that intent a home: each card is a question about the <b>product</b>, not the plumbing.`,
     svg:`<svg viewBox="0 0 300 180"><g class="sp-pulse"><polygon points="150,28 164,80 216,90 164,100 150,152 136,100 84,90 136,80" fill="#b5613e"/></g><text x="150" y="95" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="800" fill="#fff">why</text></svg>`},
    {tag:'Chapter 2 · Users & Traffic', title:'Three hunches become one number',
     body:`With the growth lead he estimates who actually shows up — daily actives, session length, the peak hour. This is the moment three people's private mental models become <em>one</em> agreed figure — cognitive debt paid before it forms. Cumulus derives concurrency and load from it, so “we'll have scale” stops being a feeling and becomes a quantity the whole team signed off on.`,
     svg:`<svg viewBox="0 0 300 180"><g stroke="#7e4818" stroke-width="2.5" fill="none"><path d="M26,48 C104,48 116,90 172,90"/><path d="M26,90 H172"/><path d="M26,132 C104,132 116,90 172,90"/></g><g font-family="sans-serif" font-size="9" fill="#8a7d6a" text-anchor="end"><text x="20" y="51">guess</text><text x="20" y="93">guess</text><text x="20" y="135">guess</text></g><rect class="sp-pulse" x="176" y="66" width="100" height="48" rx="24" fill="#5e6e7e"/><text x="226" y="95" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="800" fill="#fff">1 number</text></svg>`},
    {tag:'Chapter 3 · Application Profile', title:'Name the parts, then size them',
     body:`The backend lead lists the real services — web tier, API, workers, the AI service — and each becomes a <em>workload component</em>. Jahidul refuses to hard-code “three large instances”; he describes how hard each request works the processor and watches Cumulus size the fleet from that. Capacity now <b>follows</b> the intent instead of anchoring on a guess.`,
     svg:`<svg viewBox="0 0 300 180"><g class="sp-bob"><rect x="34" y="70" width="48" height="48" rx="9" fill="#b5613e"/></g><rect x="96" y="52" width="48" height="84" rx="9" fill="#b5613e" opacity=".85"/><rect x="158" y="82" width="48" height="36" rx="9" fill="#b5613e" opacity=".68"/><rect x="220" y="44" width="48" height="100" rx="9" fill="#b5613e" opacity=".92"/><g font-family="sans-serif" font-size="8.5" fill="#fff" text-anchor="middle" font-weight="800"><text x="58" y="98">web</text><text x="120" y="98">api</text><text x="182" y="103">wkr</text><text x="244" y="98">AI</text></g></svg>`},
    {tag:'Chapter 4 · Storage & Data Flow', title:'Follow the data, and the conversations',
     body:`Where does data live and grow, which databases and caches serve it, how do requests travel the network and edge, and what flows through queues, streams and the warehouse? Thinking in terms of <em>data gravity and flow</em> here — <i>before</i> committing to any specific technology — is what stops the eventual implementation from quietly fighting the design.`,
     svg:`<svg viewBox="0 0 300 180"><path class="sp-flow" d="M44,90 H118 M118,90 C150,90 150,52 200,52 M118,90 C150,90 150,128 200,128 M200,52 H258 M200,128 H258" fill="none" stroke="#5e8a7e" stroke-width="3.5"/><circle cx="44" cy="90" r="15" fill="#5e6e7e"/><circle cx="200" cy="52" r="15" fill="#7c7a45"/><circle cx="200" cy="128" r="15" fill="#c2913c"/><circle cx="258" cy="52" r="12" fill="#5e8a7e"/><circle cx="258" cy="128" r="12" fill="#5e8a7e"/></svg>`},
    {tag:'Chapter 5 · Reliability & Security', title:'Promises, priced honestly',
     body:`Availability targets, disaster-recovery posture, the compliance frameworks they must attest to: these are <em>intent</em> decisions — “this is what we guarantee.” Cumulus prices the redundancy, standby and controls each promise actually requires, so the team never mistakes a wish for a plan, or discovers the cost of “four nines” only after committing to it.`,
     svg:`<svg viewBox="0 0 300 180"><g class="sp-pulse"><circle cx="150" cy="92" r="62" fill="none" stroke="#a84b3c" stroke-width="2" stroke-dasharray="4 6" opacity=".5"/></g><path d="M150,34 L196,52 V94 C196,122 176,140 150,150 C124,140 104,122 104,94 V52 Z" fill="#a84b3c"/><path d="M136,92 l10,10 l20,-24" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`},
    {tag:'Chapter 6 · AI / ML', title:'Price the intelligence deliberately',
     body:`AI is usually the largest and most volatile line, so Jahidul picks only the capabilities AUBRIA.ai truly uses — inference, retrieval, multimodal, self-hosting, training, operations. Each is added to the AI / ML cost the instant it's selected, and the team sees it as a <b>share of the whole</b> rather than a month-end surprise.`,
     svg:`<svg viewBox="0 0 300 180"><g transform="translate(150,90)"><circle r="54" fill="none" stroke="#e5ddd0" stroke-width="26"/><circle class="sp-pulse" r="54" fill="none" stroke="#6b5b8a" stroke-width="26" stroke-dasharray="128 211" transform="rotate(-90)"/><text y="5" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="800" fill="#6b5b8a">AI</text></g></svg>`},
    {tag:'Chapter 7 · Environments & Commercial', title:'The bill finance actually sees',
     body:`Non-prod environments, the purchasing strategy (reserved / savings / spot), enterprise discounts and support, third-party SaaS, a one-time migration, even the display currency. This is the difference between the production sticker price and <em>the number finance will actually approve</em>.`,
     svg:`<svg viewBox="0 0 300 180"><rect x="26" y="60" width="92" height="60" rx="11" fill="#e5ddd0"/><text x="72" y="96" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="800" fill="#7e4818">sticker</text><path class="sp-flow" d="M126,90 H168" stroke="#7e4818" stroke-width="3.5" fill="none"/><polygon points="168,81 184,90 168,99" fill="#7e4818"/><rect class="sp-pulse" x="190" y="54" width="92" height="72" rx="12" fill="#2a241d"/><text x="236" y="86" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="800" fill="#fff">net</text><text x="236" y="104" text-anchor="middle" font-family="sans-serif" font-size="8.5" fill="#cdbfa8">finance sees</text></svg>`},
    {tag:'Epilogue', title:'Keep intent, team and code in sync',
     body:`Every keystroke re-prices instantly; <em>validation</em> flags when the design contradicts itself; <em>Conservative / Base / Aggressive</em> stress-tests the demand they agreed on; the methodology panel and exported report record the <b>why</b> behind every figure. What Jahidul walks away with, before a single server is provisioned:<ul class="sp-list"><li>a right-sized architecture and a defensible monthly cost</li><li>per-user economics he can take to finance</li><li>a five-year view of how the bill compounds</li><li>a shared, written rationale keeping understanding, intent and code aligned</li></ul>`,
     svg:`<svg viewBox="0 0 300 180"><g class="sp-spin"><circle cx="150" cy="90" r="44" fill="none" stroke="#b5613e" stroke-width="3.5" stroke-dasharray="42 20"/></g><g font-family="sans-serif" font-size="9" font-weight="800" text-anchor="middle"><circle cx="150" cy="44" r="18" fill="#7e4818"/><text x="150" y="47" fill="#fff">intent</text><circle cx="106" cy="122" r="18" fill="#5e6e7e"/><text x="106" y="125" fill="#fff">team</text><circle cx="194" cy="122" r="18" fill="#6b5b8a"/><text x="194" y="125" fill="#fff">code</text></g></svg>`}
  ];
  const STEPS=[
    [ // 0 · Prologue
      `Write AUBRIA.ai's purpose in <b>one sentence</b> — before any technical choice.`,
      `Name the three things that must stay aligned: <em>intent</em> (the written why), <em>cognition</em> (the team's shared picture) and the eventual <em>code</em>.`,
      `Agree to decide <b>on paper first</b> — changes are cheap here, expensive after launch.`,
      `Treat every card ahead as a question about the <b>product</b>, recorded so the reasoning survives.`
    ],
    [ // 1 · What is this for
      `Name the <b>primary user</b> and the single job the product does for them.`,
      `Write the <b>success measure</b> — what “working” actually means — in one line.`,
      `List explicit <b>non-goals</b>: what it deliberately won't do yet.`,
      `Capture these as <em>intent</em>, so every later number traces back to a reason.`
    ],
    [ // 2 · Users & Traffic
      `Each teammate writes their own guess for reach — <b>surface the disagreement</b> first.`,
      `Enter <b>registered, MAU and DAU</b>; reconcile them to figures everyone accepts.`,
      `Add <b>sessions per user / day</b> and <b>average session length</b>.`,
      `Set the <b>peak-to-average factor</b> for the busy hour.`,
      `Cumulus applies Little's Law → the <em>average and peak concurrency</em> the team signed off on.`
    ],
    [ // 3 · Application Profile
      `List every real service — web, API, workers, the AI service — as a <b>component</b>.`,
      `For each, choose the <b>runtime / stack</b> and how heavy a single request is.`,
      `Set <b>target CPU utilisation</b> (headroom) instead of guessing an instance count.`,
      `Cumulus derives <b>vCPU and RAM</b> and the fleet size per component.`,
      `Add <b>platform overhead</b> — serverless, Kubernetes, CI/CD — only if it's used.`
    ],
    [ // 4 · Storage & Data Flow
      `Estimate <b>data growth per month</b> and the read / write mix (Storage &amp; I/O).`,
      `Size <b>databases</b>, the storage tier / IOPS and <b>cache</b> (Databases &amp; Caching).`,
      `Map <b>networking &amp; edge</b> — egress, CDN, NAT, API gateway (Networking &amp; Edge).`,
      `Capture <b>queues, streams, ETL and the warehouse</b> (Messaging &amp; Analytics).`,
      `Sanity-check <em>data gravity</em>: keep heavy data close to the compute that uses it.`
    ],
    [ // 5 · Reliability & Security
      `Pick the <b>availability target</b> (99 / 99.9 / 99.99) and watch its cost appear.`,
      `Set <b>DR posture</b> (backup → pilot → warm → hot) and backup frequency.`,
      `Choose the <b>compliance frameworks</b> you must attest to (Security &amp; Compliance).`,
      `Add edge &amp; security controls — WAF, managed DDoS, secrets, encryption.`,
      `Confirm each promise is <em>funded</em>, not merely hoped for.`
    ],
    [ // 6 · AI / ML
      `Decide whether AI is <b>core</b> or peripheral to the product.`,
      `Select only the capabilities used — inference, RAG, multimodal, self-host, training, ops.`,
      `Enter <b>token volumes</b>, context size, embeddings and any GPU-hours.`,
      `Drop in your <b>real provider token prices</b> — the defaults are editable.`,
      `Read AI as a <em>share of the total</em> — it updates live as you select.`
    ],
    [ // 7 · Environments & Commercial
      `Add <b>non-prod environments</b> (dev / staging) as a fraction of prod.`,
      `Choose <b>purchasing</b> — on-demand vs reserved / savings, plus spot coverage.`,
      `Apply <b>enterprise discount, support plan, credits and tax</b>.`,
      `Add <b>third-party SaaS</b> and amortise the <b>one-time migration</b>.`,
      `Pick the <b>display currency</b> and read the <em>net the finance team will see</em>.`
    ],
    [] // 8 · Epilogue (keeps its takeaways list)
  ];
  let i=0, timer=null;
  function draw(){
    const s=STORY[i];
    const st=STEPS[i]||[];
    const stepsHtml = st.length ? '<ol class="sp-steps">'+st.map((t,n)=>`<li><span class="sn">${n+1}</span><span>${t}</span></li>`).join('')+'</ol>' : '';
    stage.innerHTML=`<div class="sp-scene"><div class="sp-art">${s.svg}</div><div class="sp-text"><div class="sp-tag"><span class="sp-ch">${i+1}</span>${s.tag}</div><h3 class="sp-title">${s.title}</h3><div class="sp-body">${s.body}${stepsHtml}</div></div></div>`;
    requestAnimationFrame(()=>{ const sc=stage.querySelector('.sp-scene'); if(sc) sc.classList.add('in'); });
    if(fill) fill.style.width=((i+1)/STORY.length*100)+'%';
    if(dotsEl) dotsEl.innerHTML=STORY.map((_,n)=>`<button class="sp-dot${n===i?' on':''}" data-n="${n}" aria-label="Scene ${n+1}"></button>`).join('');
    if(prev) prev.disabled=i===0;
    if(next) next.textContent = i===STORY.length-1 ? 'Restart ↺' : 'Next ›';
  }
  function go(n){ i=(n+STORY.length)%STORY.length; draw(); }
  function stopAuto(){ if(timer){ clearInterval(timer); timer=null; } if(auto){ auto.classList.remove('playing'); auto.textContent='▶'; } }
  function startAuto(){ if(auto){ auto.classList.add('playing'); auto.textContent='⏸'; } timer=setInterval(()=>{ if(i===STORY.length-1){ stopAuto(); } else go(i+1); }, 5200); }
  if(prev) prev.addEventListener('click',()=>{ stopAuto(); go(i-1); });
  if(next) next.addEventListener('click',()=>{ stopAuto(); go(i===STORY.length-1?0:i+1); });
  if(dotsEl) dotsEl.addEventListener('click',e=>{ const d=e.target.closest('.sp-dot'); if(!d) return; stopAuto(); go(+d.dataset.n); });
  if(auto) auto.addEventListener('click',()=> timer? stopAuto() : startAuto());
  draw();
})();

// ===== access gate: blur + lock the page, slide a login in from the corner,
//        triggered by 60s dwell OR scrolling to card 03 (Storage & I/O) =====
(function(){
  function gateInit(){
    const gate=document.getElementById('gate'), card=document.getElementById('gateCard'),
          user=document.getElementById('gateUser'), pass=document.getElementById('gatePass'),
          err=document.getElementById('gateErr'), btn=document.getElementById('gateBtn');
    if(!gate||!btn) return;
    const CRED={u:'cumulus', p:'cumulus'};
    let authed=false, opened=false, timer=null, io=null;
    function open(){
      if(authed||opened) return; opened=true;
      document.body.classList.add('gated');
      gate.classList.add('show'); gate.setAttribute('aria-hidden','false');
      setTimeout(()=>{ try{ user.focus(); }catch(e){} }, 430);
    }
    function unlock(){
      authed=true; opened=false;
      gate.classList.remove('show'); gate.setAttribute('aria-hidden','true');
      document.body.classList.remove('gated');
      if(timer){ clearTimeout(timer); timer=null; }
      if(io){ io.disconnect(); io=null; }
    }
    function attempt(){
      if(user.value.trim().toLowerCase()===CRED.u && pass.value===CRED.p){ err.textContent=''; unlock(); }
      else { err.textContent='Incorrect username or password.'; card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); pass.value=''; pass.focus(); }
    }
    btn.addEventListener('click', attempt);
    [user,pass].forEach(el=> el.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); attempt(); } }));
    // trigger 1 — dwell time over 60s
    timer=setTimeout(open, 60000);
    // trigger 2 — scroll reaches card 03
    const c3=document.getElementById('card03');
    if(c3 && 'IntersectionObserver' in window){
      io=new IntersectionObserver(es=>{ es.forEach(e=>{ if(e.isIntersecting) open(); }); }, {threshold:0.15});
      io.observe(c3);
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', gateInit); else gateInit();
})();
