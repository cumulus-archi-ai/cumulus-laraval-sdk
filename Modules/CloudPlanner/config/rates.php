<?php

/*
|--------------------------------------------------------------------------
| Cumulus pricing catalog
|--------------------------------------------------------------------------
|
| A 1:1 port of the blended, illustrative unit rates and multiplier catalogs
| that originally lived inline in calculator.html. Externalising them here
| means rates can be tuned per environment/region without touching the
| cost-model code, and they can be unit-tested in isolation.
|
| All money values are USD, monthly unless the comment says otherwise.
|
*/

return [

    // ---- blended illustrative unit rates --------------------------------
    'rate' => [
        'vcpu' => 24,            // per vCPU / month (steady compute)
        'ram' => 3.4,            // per GB RAM / month
        'block' => 0.11,         // DB block storage per GB / month
        'object' => 0.022,       // object storage per GB / month
        'egress' => 0.085,       // per GB outbound
        'lb' => 20,              // per load balancer / month
        'cache' => 5.2,          // managed cache per GB / month
        'log' => 0.34,           // observability per GB ingested
        'monBase' => 18,         // monitoring base
        'apmHost' => 31,         // tracing / APM, per monitored host / month
        'metricCustom' => 0.05,  // custom metric, per metric / month
        'logRetainPerGBMonth' => 0.10, // retained log storage, per GB / month (hot)
        'syntheticPerMonth' => 5, // synthetic uptime/API check, per monitor / month
        'wafBase' => 8,          // WAF base
        'wafPerM' => 0.6,        // WAF per million requests
        'ddos' => 3000,          // managed DDoS flat (enterprise)
        'managedDbPremium' => 1.4,
        'backupPerGB' => 0.025,  // snapshot storage per GB / month
        'iops' => 0.005,         // provisioned IOPS above baseline, per IOPS / month
        'objArchive' => 0.004,   // archive/cold object storage per GB / month
        'objOpsPerM' => 0.4,     // object operations, per million requests
        'interAZ' => 0.02,       // cross-AZ / internal transfer per GB
        'interRegion' => 0.02,   // cross-region replication transfer per GB
        'natGwHour' => 0.045,    // NAT gateway, per hour
        'natGwPerGB' => 0.045,   // NAT gateway data processed, per GB
        'ipv4Hour' => 0.005,     // public IPv4 address, per hour
        'vpcEndpointHour' => 0.01, // PrivateLink / VPC endpoint, per hour
        'vpnHour' => 0.05,       // VPN / interconnect tunnel, per hour
        'apiGwPerM' => 3.0,      // API Gateway, per million requests
        'dnsZone' => 0.50,       // managed DNS hosted zone, per month
        'dnsPerMQuery' => 0.40,  // DNS, per million queries
        'lbProcessPerGB' => 0.008, // load-balancer data processing (LCU proxy), per GB
        'cdnPerGB' => 0.07,      // CDN delivery, per GB
        'cdnPerMReq' => 0.75,    // CDN, per million requests
        'lambdaPerM' => 0.20,    // serverless invocations, per million
        'lambdaGBsec' => 0.0000166667, // serverless compute, per GB-second
        'provConcGBhr' => 0.015, // provisioned concurrency, per GB-hour
        'k8sControlPlane' => 73, // managed Kubernetes control plane, per cluster / month
        'registryPerGB' => 0.10, // container registry storage, per GB / month
        'cicdPerMin' => 0.008,   // CI/CD build, per minute
        'msgPerM' => 0.45,       // queue/topic messages, per million
        'streamPerGB' => 0.08,   // streaming ingest, per GB
        'kafkaBrokerHour' => 0.21, // Kafka / MSK broker, per hour
        'etlPerHour' => 0.44,    // ETL / processing, per DPU / vCPU-hour
        'whStoragePerGB' => 0.023, // warehouse storage, per GB / month
        'whPerTBScanned' => 6.25, // warehouse on-demand query, per TB scanned
        'fileStoragePerGB' => 0.30, // shared / file storage (EFS/FSx standard), per GB / month
        'secrets' => 45,         // secrets manager (vault) base
        'kmsBase' => 60,         // key management base
        'encPerGB' => 0.01,      // envelope-encryption overhead per GB at rest
        'vulnscan' => 180,       // vulnerability scanning platform
        'pentest' => 1500,       // penetration testing, amortised monthly
        'complianceTool' => 600, // continuous-compliance monitoring platform
        'vectorPerGB' => 0.33,   // managed vector index storage per GB / mo
        'vectorPerMQuery' => 4,  // per million vector queries
        'vectorPerMWrite' => 6,  // per million vector inserts/updates
        'aiObs' => 250,          // AI observability / tracing platform base
    ],

    // ---- GPU on-demand $/hr (illustrative blended) ----------------------
    'gpu_rate' => [
        't4' => 0.53, 'l4' => 0.70, 'a10g' => 1.0, 'a100-40' => 2.5,
        'a100-80' => 3.5, 'h100' => 4.5, 'h200' => 6.0,
    ],
    'gpu_mem' => [ // GB VRAM
        't4' => 16, 'l4' => 24, 'a10g' => 24, 'a100-40' => 40,
        'a100-80' => 80, 'h100' => 80, 'h200' => 141,
    ],
    'gpu_name' => [
        't4' => 'T4', 'l4' => 'L4', 'a10g' => 'A10G', 'a100-40' => 'A100 40GB',
        'a100-80' => 'A100 80GB', 'h100' => 'H100', 'h200' => 'H200',
    ],

    // ---- LLM catalog — illustrative public list prices [$/1M in, $/1M out]
    'models' => [
        ['slug' => 'gemini-flash', 'name' => 'Gemini 2.5 Flash', 'in' => 0.15, 'out' => 0.60],
        ['slug' => 'gpt-mini', 'name' => 'GPT-4.1 mini', 'in' => 0.40, 'out' => 1.60],
        ['slug' => 'claude-haiku', 'name' => 'Claude Haiku', 'in' => 0.80, 'out' => 4.00],
        ['slug' => 'gpt', 'name' => 'GPT-4.1', 'in' => 2.00, 'out' => 8.00],
        ['slug' => 'gemini-pro', 'name' => 'Gemini 2.5 Pro', 'in' => 1.25, 'out' => 10.00],
        ['slug' => 'claude-sonnet', 'name' => 'Claude Sonnet', 'in' => 3.00, 'out' => 15.00],
        ['slug' => 'gpt-frontier', 'name' => 'GPT frontier / o-series', 'in' => 15.00, 'out' => 60.00],
        ['slug' => 'claude-opus', 'name' => 'Claude Opus', 'in' => 15.00, 'out' => 75.00],
        ['slug' => 'llama-self', 'name' => 'Llama / Mistral (self-hosted)', 'in' => 0, 'out' => 0],
        ['slug' => 'custom', 'name' => 'Custom (manual price)', 'in' => null, 'out' => null],
    ],

    // ---- commitment plan rate (fraction of on-demand) & sweeteners ------
    'plan_rate' => ['ondemand' => 1.0, 'sp1' => 0.72, 'sp3' => 0.54, 'ri1' => 0.66, 'ri3' => 0.50],
    'upfront' => ['none' => 1.0, 'partial' => 0.985, 'all' => 0.97],
    'spot_rate' => 0.35,

    // support plan: [rate on cloud spend, monthly minimum]
    'support' => [
        'none' => [0, 0], 'developer' => [0.03, 29],
        'business' => [0.10, 100], 'enterprise' => [0.06, 5500],
    ],

    // ---- datastore catalog (group, cost multiplier, engines) ------------
    'db_catalog' => [
        ['g' => 'Relational — open source', 'm' => 1.0, 'items' => ['PostgreSQL', 'MySQL', 'MariaDB', 'Percona Server', 'SQLite']],
        ['g' => 'Relational — commercial', 'm' => 2.2, 'items' => ['Oracle Database', 'Microsoft SQL Server', 'IBM Db2', 'SAP HANA']],
        ['g' => 'Cloud-managed relational', 'm' => 1.3, 'items' => ['Amazon RDS', 'Amazon Aurora', 'Google Cloud SQL', 'AlloyDB', 'Azure SQL Database']],
        ['g' => 'Distributed SQL (NewSQL)', 'm' => 1.5, 'items' => ['CockroachDB', 'YugabyteDB', 'Google Cloud Spanner', 'TiDB', 'PlanetScale', 'Vitess']],
        ['g' => 'Document', 'm' => 1.1, 'items' => ['MongoDB', 'Amazon DynamoDB', 'Azure Cosmos DB', 'Couchbase', 'Apache CouchDB', 'RavenDB', 'Firebase Firestore']],
        ['g' => 'Key-value / in-memory', 'm' => 0.9, 'items' => ['Redis', 'Valkey', 'Memcached', 'KeyDB', 'DragonflyDB', 'Aerospike', 'Riak KV', 'etcd']],
        ['g' => 'Wide-column', 'm' => 1.15, 'items' => ['Apache Cassandra', 'ScyllaDB', 'Amazon Keyspaces', 'Apache HBase', 'Google Bigtable']],
        ['g' => 'Time-series', 'm' => 1.05, 'items' => ['InfluxDB', 'TimescaleDB', 'QuestDB', 'Amazon Timestream', 'VictoriaMetrics', 'Prometheus']],
        ['g' => 'Search', 'm' => 1.3, 'items' => ['Elasticsearch', 'OpenSearch', 'Apache Solr', 'Typesense', 'Meilisearch', 'Algolia']],
        ['g' => 'Vector', 'm' => 1.25, 'items' => ['Pinecone', 'Weaviate', 'Milvus', 'Qdrant', 'Chroma', 'pgvector', 'Vespa']],
        ['g' => 'Graph', 'm' => 1.3, 'items' => ['Neo4j', 'Amazon Neptune', 'JanusGraph', 'TigerGraph', 'Dgraph', 'ArangoDB']],
        ['g' => 'Analytics / warehouse (OLAP)', 'm' => 1.7, 'items' => ['Snowflake', 'Google BigQuery', 'Amazon Redshift', 'ClickHouse', 'Apache Druid', 'Apache Pinot', 'Databricks', 'DuckDB', 'Vertica', 'Greenplum', 'Azure Synapse']],
    ],

    'db_mode' => ['managed' => 1.4, 'self' => 1.0, 'serverless' => 1.55], // operating-model premium
    'cache_engine' => ['redis' => 1.0, 'valkey' => 0.95, 'memcached' => 0.8, 'keydb' => 0.9, 'dragonfly' => 1.0, 'hazelcast' => 1.3, 'none' => 0],
    'storage_tier' => ['ssd' => 1.0, 'iops' => 2.4, 'hdd' => 0.4], // DB block-storage cost multiplier
    'dr_strategy' => ['backup' => 0, 'pilot' => 0.15, 'warm' => 0.6, 'hot' => 1.0], // standby fraction of prod compute
    'backup_freq' => ['daily' => 1.0, '6h' => 1.3, 'hourly' => 1.8, 'continuous' => 2.5],

    // ---- compliance frameworks — [name, amortised monthly cost] ---------
    'compliance' => [
        ['slug' => 'soc2', 'name' => 'SOC 2 (Type II)', 'cost' => 1000],
        ['slug' => 'iso27001', 'name' => 'ISO/IEC 27001', 'cost' => 1200],
        ['slug' => 'iso27017', 'name' => 'ISO 27017 / 27018 (cloud + privacy)', 'cost' => 500],
        ['slug' => 'pcidss', 'name' => 'PCI DSS', 'cost' => 1500],
        ['slug' => 'hipaa', 'name' => 'HIPAA', 'cost' => 1000],
        ['slug' => 'hitrust', 'name' => 'HITRUST CSF', 'cost' => 2000],
        ['slug' => 'gdpr', 'name' => 'GDPR', 'cost' => 600],
        ['slug' => 'ccpa', 'name' => 'CCPA / CPRA', 'cost' => 400],
        ['slug' => 'fedramp', 'name' => 'FedRAMP', 'cost' => 8000],
        ['slug' => 'fisma', 'name' => 'FISMA', 'cost' => 2500],
        ['slug' => 'nist', 'name' => 'NIST 800-53 / CSF', 'cost' => 1500],
        ['slug' => 'cmmc', 'name' => 'CMMC (DoD)', 'cost' => 2200],
        ['slug' => 'sox', 'name' => 'SOX (ITGC)', 'cost' => 1200],
        ['slug' => 'glba', 'name' => 'GLBA', 'cost' => 700],
        ['slug' => 'ferpa', 'name' => 'FERPA', 'cost' => 500],
        ['slug' => 'csastar', 'name' => 'CSA STAR', 'cost' => 400],
        ['slug' => 'cyberess', 'name' => 'Cyber Essentials Plus (UK)', 'cost' => 300],
        ['slug' => 'pipeda', 'name' => 'PIPEDA (Canada)', 'cost' => 400],
        ['slug' => 'lgpd', 'name' => 'LGPD (Brazil)', 'cost' => 400],
        ['slug' => 'dora', 'name' => 'DORA (EU financial)', 'cost' => 1500],
        ['slug' => 'residency', 'name' => 'Data residency / sovereignty', 'cost' => 800],
    ],

    // availability target -> [compute multiplier, lb multiplier]
    'sla' => [
        '99' => ['comp' => 1, 'lb' => 1],
        '99.9' => ['comp' => 1.5, 'lb' => 2],
        '99.99' => ['comp' => 2, 'lb' => 3],
    ],

    // application archetype defaults
    'app_default' => [
        'web' => ['proc' => 40, 'ram' => 4], 'api' => ['proc' => 25, 'ram' => 3],
        'data' => ['proc' => 120, 'ram' => 8], 'rt' => ['proc' => 60, 'ram' => 6],
        'ai' => ['proc' => 200, 'ram' => 8],
    ],
    'app_name' => ['web' => 'Web app', 'api' => 'REST API', 'data' => 'Data service', 'rt' => 'Real-time', 'ai' => 'AI inference'],
    'stack_name' => ['node' => 'Node.js', 'python' => 'Python', 'java' => 'Java/JVM', 'dotnet' => '.NET', 'go' => 'Go/Rust', 'ruby' => 'Ruby/PHP', 'other' => 'runtime'],
    'stack' => ['node' => 1.0, 'python' => 1.2, 'java' => 1.0, 'dotnet' => 0.95, 'go' => 0.8, 'ruby' => 1.25, 'other' => 1.0],

    // cost categories shown in the breakdown
    'categories' => [
        ['key' => 'compute', 'name' => 'Compute fleet', 'color' => '#b5613e'],
        ['key' => 'database', 'name' => 'Database tier', 'color' => '#5e6e7e'],
        ['key' => 'cache', 'name' => 'Cache', 'color' => '#8a5d6b'],
        ['key' => 'object', 'name' => 'Object storage', 'color' => '#7c7a45'],
        ['key' => 'data', 'name' => 'Messaging & analytics', 'color' => '#5e8a7e'],
        ['key' => 'network', 'name' => 'Network / egress', 'color' => '#c2913c'],
        ['key' => 'monitor', 'name' => 'Observability', 'color' => '#9a8a5e'],
        ['key' => 'security', 'name' => 'Security', 'color' => '#a84b3c'],
        ['key' => 'ai', 'name' => 'AI / ML', 'color' => '#6b5b8a'],
        ['key' => 'dr', 'name' => 'Backup / DR', 'color' => '#4f6b6e'],
    ],

    // multi-currency / FX (illustrative rates vs USD)
    'fx' => [
        'USD' => ['sym' => '$', 'rate' => 1], 'EUR' => ['sym' => '€', 'rate' => 0.92],
        'GBP' => ['sym' => '£', 'rate' => 0.79], 'INR' => ['sym' => '₹', 'rate' => 83],
        'JPY' => ['sym' => '¥', 'rate' => 157], 'AUD' => ['sym' => 'A$', 'rate' => 1.52],
        'CAD' => ['sym' => 'C$', 'rate' => 1.37], 'SGD' => ['sym' => 'S$', 'rate' => 1.35],
        'BRL' => ['sym' => 'R$', 'rate' => 5.4],
    ],

    // region price indices (relative to US-East = 1.00)
    'regions' => [
        'use1' => ['n' => 'US East · N. Virginia', 'm' => 1.00], 'usw2' => ['n' => 'US West · Oregon', 'm' => 1.02],
        'cac1' => ['n' => 'Canada · Central', 'm' => 1.04], 'euw1' => ['n' => 'EU West · Ireland', 'm' => 1.08],
        'uks1' => ['n' => 'UK South · London', 'm' => 1.10], 'euc1' => ['n' => 'EU Central · Frankfurt', 'm' => 1.11],
        'aps3' => ['n' => 'Asia Pacific · Mumbai', 'm' => 1.12], 'apse2' => ['n' => 'Asia Pacific · Sydney', 'm' => 1.15],
        'aps1' => ['n' => 'Asia Pacific · Singapore', 'm' => 1.16], 'apne1' => ['n' => 'Asia Pacific · Tokyo', 'm' => 1.18],
        'mec1' => ['n' => 'Middle East · UAE', 'm' => 1.20], 'sae1' => ['n' => 'South America · São Paulo', 'm' => 1.28],
    ],
    'region_eu' => ['euw1', 'euc1', 'uks1'],
];
