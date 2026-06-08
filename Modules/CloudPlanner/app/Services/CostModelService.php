<?php

namespace Modules\CloudPlanner\Services;

use Modules\CloudPlanner\Domain\Data\CostResult;
use Modules\CloudPlanner\Domain\Data\PlannerInput;
use Modules\CloudPlanner\Support\RateCard;

/**
 * The cost engine.
 *
 * A faithful, line-by-line port of the original `model(extraDbGB,
 * scenarioOverride)` function from calculator.html. Variable names track the
 * source so the two can be diffed. Given identical inputs it returns the same
 * per-category monthly costs the browser produced.
 */
class CostModelService
{
    public function __construct(private readonly RateCard $rc) {}

    private function clamp(float $v, float $lo, float $hi): float
    {
        return min($hi, max($lo, $v));
    }

    /**
     * @param  float  $extraDbGB  projected DB growth added this period
     * @param  float|null  $scenarioOverride  demand multiplier (else input scenario)
     */
    public function model(PlannerInput $in, float $extraDbGB = 0.0, ?float $scenarioOverride = null): CostResult
    {
        $rc = $this->rc;
        $scn = $scenarioOverride ?? $in->scenario;
        $pm = 1;

        // blended compute rate: committed coverage at plan rate, remainder split
        $planRate = $rc->planRate($in->str('pricing', 'ondemand')) * $rc->upfront($in->str('upfront', 'none'));
        $cov = $this->clamp($in->num('commitcov') / 100, 0, 1);
        $spot = $this->clamp($in->num('spotcov') / 100, 0, 1);
        $pricing = $cov * $planRate + (1 - $cov) * ($spot * $rc->spotRate() + (1 - $spot) * 1);
        $util = $this->clamp($in->num('util') / 100, 0.2, 0.9);

        // demand inputs scaled by scenario
        $concurrent = $in->num('concurrent') * $scn;
        $dau = $in->num('dau') * $scn;
        $registered = $in->num('registered');
        $rpm = $in->num('rpm');
        $rps = $concurrent * $rpm / 60;

        $sla = $rc->sla($in->str('sla', '99.9'));

        // compute fleet — sum across all workload components
        $prov = 0;
        $ram = 0;
        $compute = 0;
        $effRps = 0;
        $comps = [];
        foreach ($in->components as $c) {
            $stackF = $rc->stack($c->stack);
            $archF = $c->arch === 'arm' ? 0.85 : 1;
            $hit = $this->clamp($c->hit / 100, 0, 0.95);
            $asyncF = 1 + max(0, $c->async / 100);
            $share = max(0, $c->share / 100);
            $cEff = $rps * $share * (1 - $hit);
            $busy = $cEff * ($c->proc / 1000) * $stackF * $asyncF;
            $p = max(2, (int) ceil($busy / $util));
            $p = (int) ceil($p * $sla['comp']);
            $r = $p * $c->ram;
            $cost = ($p * $rc->rate('vcpu') + $r * $rc->rate('ram')) * $pm * $pricing * $archF;
            $prov += $p;
            $ram += $r;
            $compute += $cost;
            $effRps += $cEff;
            $comps[] = ['name' => $c->name, 'type' => $c->type, 'prov' => $p, 'ram' => $r, 'cost' => $cost, 'arch' => $c->arch, 'stack' => $c->stack, 'hit' => $hit, 'async' => $c->async, 'share' => $c->share, 'respKB' => $c->respsize];
        }
        if (! count($comps)) {
            $prov = 2;
            $ram = 8;
            $compute = (2 * $rc->rate('vcpu') + 8 * $rc->rate('ram')) * $pm * $pricing;
        }

        // platform overhead (serverless, k8s, registry, CI/CD)
        $srvInvoke = $in->num('srvinvoke') * $scn;
        $srvDur = $in->num('srvdur');
        $srvMem = $in->num('srvmem');
        $srvProv = $in->num('srvprov');
        $k8sClusters = $in->num('k8s');
        $registryGB = $in->num('registry');
        $cicdMin = $in->num('cicd');
        $srvGBsec = $srvInvoke * 1e6 * ($srvDur / 1000) * ($srvMem / 1024);
        $serverlessCost = ($srvInvoke * $rc->rate('lambdaPerM') + $srvGBsec * $rc->rate('lambdaGBsec') + $srvProv * 730 * $rc->rate('provConcGBhr')) * $pm;
        $k8sCost = $k8sClusters * $rc->rate('k8sControlPlane');
        $registryCost = $registryGB * $rc->rate('registryPerGB');
        $cicdCost = $cicdMin * $rc->rate('cicdPerMin');
        $platform = $serverlessCost + $k8sCost + $registryCost + $cicdCost;
        $compute += $platform;

        // data & messaging services
        $HRS2 = 730;
        $msgM = $in->num('msgmsgs') * $scn;
        $streamGB = $in->num('streamgb') * $scn;
        $kafkaBrokers = $in->num('kafka');
        $etlHrs = $in->num('etlhours');
        $whStoreGB = $in->num('whstore');
        $whScanTB = $in->num('whscan') * $scn;
        $msgCost = $msgM * $rc->rate('msgPerM');
        $streamCost = $streamGB * $rc->rate('streamPerGB');
        $kafkaCost = $kafkaBrokers * $rc->rate('kafkaBrokerHour') * $HRS2;
        $etlCost = $etlHrs * $rc->rate('etlPerHour');
        $whStoreCost = $whStoreGB * $rc->rate('whStoragePerGB');
        $whScanCost = $whScanTB * $rc->rate('whPerTBScanned');
        $data = $msgCost + $streamCost + $kafkaCost + $etlCost + $whStoreCost + $whScanCost;

        $lb = $rc->rate('lb') * $sla['lb'] * $pm;

        // databases
        $dbStorage = 0;
        $dbCompute = 0;
        $iopsCost = 0;
        $dbs = [];
        $readpct = $in->num('readpct');
        foreach ($in->databases as $db) {
            $haM = $db->ha ? 2 : 1;
            $tierM = $rc->storageTier($db->tier);
            $engM = $rc->dbMultiplier($db->engine);
            $modeM = $rc->dbMode($db->mode);
            $share = max(0, $db->share / 100);
            $dbStorage += $db->size * $rc->rate('block') * $haM * $pm * $tierM;
            $iopsCost += max(0, $db->iops - 3000) * $rc->rate('iops') * $haM * $pm;
            $v = max(2, (int) ceil($rps * $share / 150));
            if ($db->replicas && $readpct >= 60) {
                $v += (int) ceil($v * 0.6);
            }
            $cost = ($v * $rc->rate('vcpu') + $v * 4 * $rc->rate('ram')) * $modeM * $haM * $engM * $pm * $pricing;
            $dbCompute += $cost;
            $dbs[] = ['name' => $db->name, 'engine' => $db->engine, 'mode' => $db->mode, 'size' => $db->size, 'tier' => $db->tier, 'ha' => $db->ha, 'replicas' => $db->replicas, 'share' => $db->share, 'v' => $v, 'cost' => $cost + $db->size * $rc->rate('block') * $haM * $pm * $tierM];
        }
        $baseDbSize = array_sum(array_map(fn ($d) => $d->size, $in->databases));
        $dbSize = $baseDbSize + $extraDbGB;
        $dbStorage += $extraDbGB * $rc->rate('block') * 1.5 * $pm;
        $anyHA = (bool) array_filter($in->databases, fn ($d) => $d->ha);
        $database = $dbStorage + $dbCompute + $iopsCost;

        // cache
        $cacheGB = $in->num('cache');
        $cacheEngineKey = $in->str('cacheengine', 'redis');
        $engineMult = $rc->cacheEngine($cacheEngineKey);
        $cache = ($cacheGB > 0 && $engineMult > 0) ? $cacheGB * $rc->rate('cache') * $engineMult * $pm * ($anyHA ? 1.5 : 1) : 0;

        // object storage
        $objGB = $in->num('objstore') * (($scn - 1) * 0.6 + 1);
        $coldShare = $this->clamp($in->num('objcold') / 100, 0, 1);
        $objRate = $rc->rate('object') * (1 - $coldShare) + $rc->rate('objArchive') * $coldShare;
        $object = $objGB * $objRate * $pm + $in->num('objops') * $rc->rate('objOpsPerM') * $pm + $in->num('filestore') * $rc->rate('fileStoragePerGB') * $pm;

        // network — egress plus internal transfer, plus edge
        $egressGB = $in->num('egress') * $scn;
        $interAZ = $in->num('interaz') * $scn;
        $HRS = 730;
        $natGw = $in->num('natgw');
        $natGB = $in->num('natgb') * $scn;
        $ipv4 = $in->num('ipv4');
        $vpce = $in->num('vpce');
        $vpn = $in->num('vpn');
        $apiGwM = $in->num('apigw') * $scn;
        $dnsZones = $in->num('dnszones');
        $dnsQM = $in->num('dnsq') * $scn;
        $lbGB = $in->num('lbprocgb') * $scn;
        $cdnGB = $in->num('cdngb') * $scn;
        $cdnReqM = $in->num('cdnreq') * $scn;
        $natCost = $natGw * $rc->rate('natGwHour') * $HRS + $natGB * $rc->rate('natGwPerGB');
        $ipv4Cost = $ipv4 * $rc->rate('ipv4Hour') * $HRS;
        $vpceCost = $vpce * $rc->rate('vpcEndpointHour') * $HRS;
        $vpnCost = $vpn * $rc->rate('vpnHour') * $HRS;
        $apiGwCost = $apiGwM * $rc->rate('apiGwPerM');
        $dnsCost = $dnsZones * $rc->rate('dnsZone') + $dnsQM * $rc->rate('dnsPerMQuery');
        $lbProcCost = $lbGB * $rc->rate('lbProcessPerGB');
        $cdnCost = $cdnGB * $rc->rate('cdnPerGB') + $cdnReqM * $rc->rate('cdnPerMReq');
        $edge = $natCost + $ipv4Cost + $vpceCost + $vpnCost + $apiGwCost + $dnsCost + $lbProcCost + $cdnCost;
        $network = $egressGB * $rc->rate('egress') * $pm + $interAZ * $rc->rate('interAZ') * $pm + $lb + $edge;

        // observability (~1.5KB/request logs that reach the origin)
        $reqMonth = $rps * 2592000;
        $originReqMonth = $effRps * 2592000;
        $logGB = $originReqMonth * 1500 / 1e9;
        $apmHosts = $in->num('apmhosts');
        $apmCost = $apmHosts * $rc->rate('apmHost');
        $custMetrics = $in->num('custmetrics');
        $metricsCost = $custMetrics * $rc->rate('metricCustom');
        $retainDays = $in->num('logretention', 30);
        if ($retainDays <= 0) {
            $retainDays = 30;
        }
        $logStore = $logGB * ($retainDays / 30) * $rc->rate('logRetainPerGBMonth');
        $synthetics = $in->num('synthetics');
        $synthCost = $synthetics * $rc->rate('syntheticPerMonth');
        $monitor = $logGB * $rc->rate('log') + $rc->rate('monBase') + $prov * 1.5 + $apmCost + $metricsCost + $logStore + $synthCost;

        // security
        $security = 0;
        if ($in->flag('waf')) {
            $security += $rc->rate('wafBase') + ($reqMonth / 1e6) * $rc->rate('wafPerM');
        }
        if ($in->flag('ddos')) {
            $security += $rc->rate('ddos');
        }
        if ($in->flag('siem')) {
            $security += $logGB * $rc->rate('log') * 1.4 + 25;
        }
        if ($in->flag('secrets')) {
            $security += $rc->rate('secrets');
        }
        if ($in->flag('kms')) {
            $security += $rc->rate('kmsBase') + $dbSize * $rc->rate('encPerGB');
        }
        if ($in->flag('vulnscan')) {
            $security += $rc->rate('vulnscan') + $prov * 0.8;
        }
        if ($in->flag('pentest')) {
            $security += $rc->rate('pentest');
        }
        // compliance frameworks
        $compSel = $in->selectedCompliance();
        $compliance = 0;
        if (count($compSel)) {
            $compliance += $rc->rate('complianceTool');
            foreach ($compSel as $c) {
                $compliance += $rc->complianceCost($c);
            }
        }
        $security += $compliance;

        // ===== AI / ML =====
        $ai = $this->aiModel($in, $scn, $rc, $aiBreak);

        // backup / DR
        $retF = max(1, $in->num('retention') / 30);
        $freqMult = $rc->backupFreq($in->str('backupfreq', 'daily'));
        $dr = ($dbSize + $objGB * 0.25) * $rc->rate('backupPerGB') * $retF * $freqMult * $pm;
        $standbyMult = $rc->drStrategy($in->str('drstrategy', 'backup'));
        if ($standbyMult > 0) {
            $dr += ($compute + $dbCompute) * $standbyMult;
            $dr += ($dbSize * 0.3 + $objGB * 0.1) * $rc->rate('interRegion') * $pm;
        }

        // ---- itemised lines for the granular report ----
        $secLines = [];
        if ($in->flag('waf')) {
            $secLines[] = ['name' => 'WAF', 'cost' => $rc->rate('wafBase') + ($reqMonth / 1e6) * $rc->rate('wafPerM')];
        }
        if ($in->flag('ddos')) {
            $secLines[] = ['name' => 'Managed DDoS', 'cost' => $rc->rate('ddos')];
        }
        if ($in->flag('siem')) {
            $secLines[] = ['name' => 'SIEM / audit logging', 'cost' => $logGB * $rc->rate('log') * 1.4 + 25];
        }
        if ($in->flag('secrets')) {
            $secLines[] = ['name' => 'Secrets manager', 'cost' => $rc->rate('secrets')];
        }
        if ($in->flag('kms')) {
            $secLines[] = ['name' => 'KMS + encryption at rest', 'cost' => $rc->rate('kmsBase') + $dbSize * $rc->rate('encPerGB')];
        }
        if ($in->flag('vulnscan')) {
            $secLines[] = ['name' => 'Vulnerability scanning', 'cost' => $rc->rate('vulnscan') + $prov * 0.8];
        }
        if ($in->flag('pentest')) {
            $secLines[] = ['name' => 'Penetration testing', 'cost' => $rc->rate('pentest')];
        }
        if (count($compSel)) {
            $secLines[] = ['name' => 'Compliance monitoring platform', 'cost' => $rc->rate('complianceTool')];
            foreach ($compSel as $c) {
                $secLines[] = ['name' => 'Compliance · '.$rc->complianceName($c), 'cost' => $rc->complianceCost($c)];
            }
        }

        $drBackups = ($dbSize + $objGB * 0.25) * $rc->rate('backupPerGB') * $retF * $freqMult * $pm;
        $drLines = [['name' => 'Automated backups', 'cost' => $drBackups]];
        if ($standbyMult > 0) {
            $drLines[] = ['name' => 'Standby capacity', 'cost' => ($compute + $dbCompute) * $standbyMult];
            $drLines[] = ['name' => 'Cross-region replication', 'cost' => ($dbSize * 0.3 + $objGB * 0.1) * $rc->rate('interRegion') * $pm];
        }

        $aiNames = ['simple' => 'Simple estimate', 'llm' => 'LLM inference', 'embed' => 'Embeddings / indexing', 'rerank' => 'Reranking', 'vector' => 'Vector database', 'multimodal' => 'Multimodal', 'gpu' => 'Self-hosted GPU', 'train' => 'Training', 'eval' => 'Evaluation', 'moderation' => 'Moderation', 'observability' => 'Observability'];
        $aiLines = [];
        foreach ($aiNames as $k => $label) {
            $cost = $aiBreak[$k] ?? 0;
            if ($cost > 0.5) {
                $aiLines[] = ['name' => $label, 'cost' => $cost];
            }
        }

        $filter = fn ($arr) => array_values(array_filter($arr, fn ($x) => $x['cost'] > 0.5));
        $lines = [
            'compute' => array_merge(
                array_map(fn ($c) => ['name' => $c['name'] ?: 'service', 'cost' => $c['cost']], $comps),
                $filter([
                    ['name' => 'Serverless functions', 'cost' => $serverlessCost],
                    ['name' => 'Kubernetes control plane', 'cost' => $k8sCost],
                    ['name' => 'Container registry', 'cost' => $registryCost],
                    ['name' => 'CI/CD build minutes', 'cost' => $cicdCost],
                ])
            ),
            'database' => array_merge(
                array_map(fn ($db) => ['name' => $db['name'] ?: $rc->engineName($db['engine']), 'cost' => $db['cost']], $dbs),
                $iopsCost > 0.5 ? [['name' => 'Provisioned IOPS', 'cost' => $iopsCost]] : []
            ),
            'cache' => $cache > 0.5 ? [['name' => 'Cache · '.$cacheEngineKey, 'cost' => $cache]] : [],
            'object' => $filter([
                ['name' => 'Object storage', 'cost' => $objGB * $objRate * $pm + $in->num('objops') * $rc->rate('objOpsPerM') * $pm],
                ['name' => 'Shared / file storage', 'cost' => $in->num('filestore') * $rc->rate('fileStoragePerGB') * $pm],
            ]),
            'data' => $filter([
                ['name' => 'Queue / topic messages', 'cost' => $msgCost],
                ['name' => 'Streaming ingest', 'cost' => $streamCost],
                ['name' => 'Kafka / MSK brokers', 'cost' => $kafkaCost],
                ['name' => 'ETL / processing', 'cost' => $etlCost],
                ['name' => 'Warehouse storage', 'cost' => $whStoreCost],
                ['name' => 'Warehouse queries', 'cost' => $whScanCost],
            ]),
            'network' => $filter([
                ['name' => 'Egress', 'cost' => $egressGB * $rc->rate('egress') * $pm],
                ['name' => 'Inter-AZ transfer', 'cost' => $interAZ * $rc->rate('interAZ') * $pm],
                ['name' => 'Load balancer', 'cost' => $lb],
                ['name' => 'CDN delivery', 'cost' => $cdnCost],
                ['name' => 'NAT gateway', 'cost' => $natCost],
                ['name' => 'API Gateway', 'cost' => $apiGwCost],
                ['name' => 'VPC endpoints / PrivateLink', 'cost' => $vpceCost],
                ['name' => 'VPN / interconnect', 'cost' => $vpnCost],
                ['name' => 'Public IPv4', 'cost' => $ipv4Cost],
                ['name' => 'DNS', 'cost' => $dnsCost],
                ['name' => 'LB data processing', 'cost' => $lbProcCost],
            ]),
            'monitor' => $filter([
                ['name' => 'Log ingestion', 'cost' => $logGB * $rc->rate('log')],
                ['name' => 'Log retention', 'cost' => $logStore],
                ['name' => 'Monitoring base', 'cost' => $rc->rate('monBase')],
                ['name' => 'Per-host metrics', 'cost' => $prov * 1.5],
                ['name' => 'Custom metrics', 'cost' => $metricsCost],
                ['name' => 'Tracing / APM', 'cost' => $apmCost],
                ['name' => 'Synthetics', 'cost' => $synthCost],
            ]),
            'security' => $secLines,
            'ai' => $aiLines,
            'dr' => $filter($drLines),
        ];

        $prod = compact('compute', 'database', 'cache', 'object', 'data', 'network', 'monitor', 'security', 'ai', 'dr');

        // ---- region price index + multi-region topology ----
        $reg = $rc->region($in->str('region', 'use1'));
        $add = $in->num('addregions');
        $regCov = $this->clamp($in->num('regioncov', 60) / 100, 0, 1);
        $regionFactor = $reg['m'] * (1 + $add * $regCov);
        $compFee = $compliance;
        foreach (['compute', 'database', 'cache', 'object', 'data', 'network', 'monitor', 'dr'] as $k) {
            $prod[$k] = ($prod[$k] ?? 0) * $regionFactor;
        }
        $prod['security'] = ($prod['security'] - $compFee) * $regionFactor + $compFee;

        if ($regionFactor != 1) {
            foreach (['compute', 'database', 'cache', 'object', 'data', 'network', 'monitor', 'dr'] as $k) {
                foreach ($lines[$k] as &$it) {
                    $it['cost'] *= $regionFactor;
                }
                unset($it);
            }
            foreach ($lines['security'] as &$it) {
                if (! preg_match('/^Compliance/', $it['name'])) {
                    $it['cost'] *= $regionFactor;
                }
            }
            unset($it);
        }
        if ($add > 0) {
            $xreg = $add * ($dbSize * 0.15 + $objGB * 0.10) * $rc->rate('interRegion');
            $prod['network'] += $xreg;
            if ($xreg > 0.5) {
                $lines['network'][] = ['name' => 'Cross-region replication', 'cost' => $xreg];
            }
        }

        $meta = [
            'rps' => $rps, 'prov' => $prov, 'ram' => $ram, 'dbSize' => $dbSize,
            'egressGB' => $egressGB, 'objGB' => $objGB, 'logGB' => $logGB, 'dau' => $dau,
            'registered' => $registered, 'reqMonth' => $reqMonth, 'lb' => $lb, 'effRps' => $effRps,
            'components' => $comps, 'databases' => $dbs, 'compliance' => $compliance, 'compSel' => $compSel,
            'aiBreak' => $aiBreak, 'lines' => $lines, 'region' => $in->str('region', 'use1'),
            'regionFactor' => $regionFactor, 'addRegions' => $add,
        ];

        return new CostResult(prod: $prod, meta: $meta);
    }

    /**
     * AI / ML cost block. Returns the AI subtotal and fills $aiBreak by ref
     * with the per-capability breakdown (mirrors the JS aiBreak object).
     */
    private function aiModel(PlannerInput $in, float $scn, RateCard $rc, ?array &$aiBreak): float
    {
        // model routing → blended token prices
        $shareSum = $in->num('share1') + $in->num('share2') + $in->num('share3');
        if ($shareSum <= 0) {
            $shareSum = 100;
        }
        $inP = 0;
        $outP = 0;
        foreach ([['model1', 'share1'], ['model2', 'share2'], ['model3', 'share3']] as [$mk, $sk]) {
            $sh = max(0, $in->num($sk)) / $shareSum;
            $mv = $in->str($mk);
            $pr = $mv === 'custom' ? [$in->num('cinprice'), $in->num('coutprice')] : $rc->modelPrice($mv);
            $inP += $sh * ($pr[0] ?? 0);
            $outP += $sh * ($pr[1] ?? 0);
        }

        $retrievedTok = $in->ai('rag') ? $in->num('chunksret') * $in->num('chunksize') : 0;
        $toolTok = $in->num('toolcalls') * $in->num('toolresulttok');
        $inputPerCall = $in->num('sysprompt') + $in->num('chathist') + $retrievedTok + $toolTok + $in->num('userquery');
        $callsDay = $in->num('llmreq') * $scn * max(1, $in->num('llmcalls'));
        $cacheHit = $this->clamp($in->num('promptcache') / 100, 0, 1);
        $inTokDay = $callsDay * $inputPerCall;
        $outTokDay = $callsDay * $in->num('outtok');
        $llmCost = $in->ai('inference') ? ($inTokDay * (1 - $cacheHit * 0.9) * $inP + $outTokDay * $outP) * 30 / 1e6 : 0;

        // embeddings + indexing + reindex
        $reindexDays = ['none' => 0, 'monthly' => 30, 'weekly' => 7, 'daily' => 1][$in->str('reindex', 'none')] ?? 0;
        $reindexDocsDay = $reindexDays > 0 ? ($in->num('vectors') * 1e6) / $reindexDays : 0;
        $embCallsDay = $in->num('embedreq') * $scn + $in->num('docsadd') + $in->num('docsupd') + $reindexDocsDay;
        $embCost = $in->ai('rag') ? $embCallsDay * $in->num('embedtok') * 30 / 1e6 * $in->num('embedprice') : 0;

        // reranking
        $rerankCost = ($in->ai('rag') && $in->flag('rerank')) ? ($in->num('rerankreq') * $scn * 30 / 1000) * $in->num('rerankprice') : 0;

        // vector store
        $vecGB = $in->num('vectors') * 1e6 * $in->num('vectordim') * 4 / 1e9;
        $metaGB = $in->num('vectors') * $in->num('vecmeta');
        $vecWritesM = ($in->num('vecinsert') + $in->num('vecupd')) * $scn * 30 / 1e6;
        $vecCost = $in->ai('rag') ? ($vecGB + $metaGB) * $rc->rate('vectorPerGB')
            + ($in->num('vecqueries') * $scn * 30 / 1e6) * $rc->rate('vectorPerMQuery')
            + $vecWritesM * $rc->rate('vectorPerMWrite') : 0;

        // multimodal
        $mmCost = $in->ai('multimodal') ? ($in->num('imgday') * $scn * 30 / 1000) * $in->num('imgprice')
            + ($in->num('pdfday') * $scn * 30 / 1000) * $in->num('pdfprice')
            + ($in->num('sttmin') * $scn * 30) * $in->num('sttprice')
            + ($in->num('ttschars') * $scn * 30) * $in->num('ttsprice')
            + ($in->num('videomin') * $scn * 30) * $in->num('videoprice') : 0;

        // self-hosted GPU serving
        $gpuRate = $rc->gpuRate($in->str('gputype', 'a100-40'));
        $gpuCost = $in->ai('selfhost') ? $in->num('gpucount') * $gpuRate * min(24, $in->num('gpuhours')) * 30 : 0;
        $kvGB = $in->num('kvsessions') * $in->num('kvcontext') * 2 / 1e6;
        $gpuMemAvail = $in->num('gpucount') * $rc->gpuMem($in->str('gputype', 'a100-40'));
        $gpusForTput = $in->num('gputps') > 0 ? (int) ceil(($outTokDay / 86400) / $in->num('gputps')) : 0;

        // training + storage  (training gpu default differs: 3.5)
        $trainGpu = $in->str('traingpu');
        $trainGpuRate = $rc->group('gpu_rate')[$trainGpu] ?? 3.5;
        $trainCompute = $in->num('trainhours') * $trainGpuRate;
        $trainStorage = ($in->num('trainset') + $in->num('ckptnum') * $in->num('ckptsize')) * $rc->rate('object');
        $trainCost = $in->ai('training') ? $trainCompute + $trainStorage : 0;

        // operations: eval, moderation, observability
        $evalCallsDay = $in->num('evalruns') * $in->num('evalprompts') * max(1, $in->num('evalmodels'));
        $evalCost = $evalCallsDay * 30 / 1e6 * ($inputPerCall * $inP + $in->num('outtok') * $outP);
        $modCost = ($in->num('modreq') * $scn * 30 / 1000) * $in->num('modprice');
        $obsCost = $in->flag('aiobs') ? $rc->rate('aiObs') : 0;
        $opsCost = $in->ai('ops') ? $evalCost + $modCost + $obsCost : 0;

        // simple estimate (mutually exclusive with the detailed cards)
        $simpleCost = $in->ai('simple') ? $in->num('sreq') * $scn * 30 * ($in->num('sintok') / 1e6 * $in->num('sinprice') + $in->num('souttok') / 1e6 * $in->num('soutprice')) : 0;

        $aiBreak = [
            'simple' => $simpleCost, 'llm' => $llmCost, 'embed' => $embCost, 'rerank' => $rerankCost,
            'vector' => $vecCost, 'multimodal' => $mmCost, 'gpu' => $gpuCost, 'train' => $trainCost,
            'eval' => $evalCost, 'moderation' => $modCost, 'observability' => $obsCost,
            'inP' => $inP, 'outP' => $outP, 'inputPerCall' => $inputPerCall, 'retrievedTok' => $retrievedTok,
            'kvGB' => $kvGB, 'gpuMemAvail' => $gpuMemAvail, 'gpusForTput' => $gpusForTput,
        ];

        return $simpleCost + $llmCost + $embCost + $rerankCost + $vecCost + $mmCost + $gpuCost + $trainCost + $opsCost;
    }
}
