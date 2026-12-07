import type {
  Recommendation,
  RecommendationDecision,
  RecommendationListResult,
  RecommendationQueryParams,
  RecommendationStatus,
  HistoryEntry,
} from './types'
import { TYPE_LABEL } from './queryParams'

function daysAgoIso(n: number, hour = 10, minute = 0): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}

const BASE: Recommendation[] = [
  {
    id: 'rec_001',
    resourceId: 'res_001',
    resourceName: 'api-server-01',
    resourceType: 'EC2 m5.4xlarge',
    provider: 'AWS',
    accountName: 'AWS Production',
    region: 'us-east-1',
    environment: 'production',
    type: 'compute.rightsizing',
    typeLabel: TYPE_LABEL['compute.rightsizing'],
    title: 'Rightsize api-server-01 from m5.4xlarge to m5.2xlarge',
    summary:
      'Average CPU over the last 30 days is 12% with sufficient metric coverage. Downsize to m5.2xlarge to preserve headroom while reducing fixed compute cost.',
    status: 'pending',
    risk: 'MEDIUM',
    riskReasons: ['Production resource', 'Peak CPU observed above 40%'],
    confidence: 0.92,
    currentMonthlyCost: 580,
    estimatedMonthlyCost: 290,
    estimatedMonthlySavings: 290,
    currency: 'USD',
    calculationBasis: [
      '30-day average CPU utilization',
      'Current region us-east-1',
      'On-demand list price for m5.2xlarge',
      'No active Savings Plan coverage',
    ],
    evidence: [
      { label: 'Avg CPU (30d)', value: '12%', source: 'CloudWatch' },
      { label: 'Peak CPU (30d)', value: '46%', source: 'CloudWatch' },
      { label: 'Avg memory (30d)', value: '31%', source: 'CloudWatch Agent' },
      { label: 'Metric coverage', value: '98%', source: 'FinOps engine' },
      { label: 'Observed period', value: '30 days', source: 'FinOps engine' },
    ],
    currentState: [
      { key: 'Instance type', value: 'm5.4xlarge' },
      { key: 'vCPU', value: '16' },
      { key: 'Memory', value: '64 GiB' },
      { key: 'Monthly cost', value: '$580' },
    ],
    proposedState: [
      { key: 'Instance type', value: 'm5.2xlarge' },
      { key: 'vCPU', value: '8' },
      { key: 'Memory', value: '32 GiB' },
      { key: 'Monthly cost', value: '$290' },
    ],
    impact: {
      availability: 'Requires a stop/start. Expected downtime under 5 minutes during the maintenance window.',
      security: 'No security group or IAM changes required.',
      operational: 'AMI and attached EBS volumes are compatible with the target family.',
    },
    implementationPlan: [
      'Confirm maintenance window with the platform team',
      'Create an AMI snapshot of api-server-01',
      'Stop the instance',
      'Change instance type to m5.2xlarge',
      'Start the instance and verify health checks',
      'Monitor CPU for 24 hours; roll back if sustained CPU exceeds 70%',
    ],
    createdAt: daysAgoIso(1, 10, 14),
    updatedAt: daysAgoIso(1, 10, 14),
    history: [{ at: daysAgoIso(1, 10, 14), actor: 'finops-engine', action: 'Recommendation created' }],
  },
  {
    id: 'rec_002',
    resourceId: 'res_011',
    resourceName: 'orphan-volume-500gb',
    resourceType: 'EBS gp3 500GB',
    provider: 'AWS',
    accountName: 'AWS Production',
    region: 'us-east-1',
    environment: 'production',
    type: 'storage.unattached',
    typeLabel: TYPE_LABEL['storage.unattached'],
    title: 'Delete unattached EBS volume orphan-volume-500gb',
    summary:
      'Volume has been in available state for 240 days with no attachments, snapshots referencing it, or I/O activity. Safe to delete after snapshot retention check.',
    status: 'pending',
    risk: 'LOW',
    riskReasons: ['Not attached to any instance', 'No I/O in 30 days', 'No production tags'],
    confidence: 0.99,
    currentMonthlyCost: 60,
    estimatedMonthlyCost: 0,
    estimatedMonthlySavings: 60,
    currency: 'USD',
    calculationBasis: ['gp3 list price $0.08/GB-month', '500 GB provisioned', 'No snapshot dependency'],
    evidence: [
      { label: 'State', value: 'available', source: 'EC2 DescribeVolumes' },
      { label: 'Attachment', value: 'none', source: 'EC2 DescribeVolumes' },
      { label: 'Last I/O', value: '> 30 days', source: 'CloudWatch VolumeReadOps' },
      { label: 'Snapshots referencing volume', value: '0', source: 'EC2 DescribeSnapshots' },
    ],
    currentState: [
      { key: 'Size', value: '500 GB' },
      { key: 'Type', value: 'gp3' },
      { key: 'Attached to', value: '—' },
      { key: 'Monthly cost', value: '$60' },
    ],
    proposedState: [
      { key: 'Size', value: '—' },
      { key: 'Type', value: '—' },
      { key: 'Attached to', value: '—' },
      { key: 'Monthly cost', value: '$0' },
    ],
    impact: {
      availability: 'None. Volume is not attached to any instance.',
      security: 'None.',
      operational: 'A snapshot can be retained for 30 days before deletion if the team wants a reversible window.',
    },
    implementationPlan: [
      'Notify the account owner of the orphan volume',
      'Create a snapshot tagged as a temporary safety net',
      'Wait 7 days for objection',
      'Delete the volume',
      'Delete the snapshot after 30 days if unused',
    ],
    createdAt: daysAgoIso(1, 9, 2),
    updatedAt: daysAgoIso(1, 9, 2),
    history: [{ at: daysAgoIso(1, 9, 2), actor: 'finops-engine', action: 'Recommendation created' }],
  },
  {
    id: 'rec_003',
    resourceId: 'res_014',
    resourceName: 'unused-eip-1',
    resourceType: 'Elastic IP',
    provider: 'AWS',
    accountName: 'AWS Production',
    region: 'us-east-1',
    environment: 'production',
    type: 'network.unused_eip',
    typeLabel: TYPE_LABEL['network.unused_eip'],
    title: 'Release unused Elastic IP unused-eip-1',
    summary:
      'Elastic IP has not been associated with any instance or network interface for 120 days. Idle Elastic IPs incur a per-hour charge.',
    risk: 'LOW',
    riskReasons: ['Not associated', 'No tags', 'Older than 30-day policy threshold'],
    confidence: 0.98,
    currentMonthlyCost: 3.6,
    estimatedMonthlyCost: 0,
    estimatedMonthlySavings: 3.6,
    currency: 'USD',
    calculationBasis: ['Idle EIP hourly rate', '30-day billing window'],
    evidence: [
      { label: 'Association', value: 'none', source: 'EC2 DescribeAddresses' },
      { label: 'Last association', value: '> 120 days', source: 'CloudTrail' },
    ],
    currentState: [
      { key: 'Associated', value: 'no' },
      { key: 'Monthly cost', value: '$3.60' },
    ],
    proposedState: [
      { key: 'Associated', value: '—' },
      { key: 'Monthly cost', value: '$0' },
    ],
    impact: {
      availability: 'None.',
      security: 'None.',
      operational: 'Check DNS records for stale references before release.',
    },
    implementationPlan: ['Search DNS records for references', 'Confirm no owner tags', 'Release the Elastic IP'],
    createdAt: daysAgoIso(2, 17, 45),
    updatedAt: daysAgoIso(1, 12, 10),
    history: [
      { at: daysAgoIso(2, 17, 45), actor: 'finops-engine', action: 'Recommendation created' },
      { at: daysAgoIso(1, 12, 10), actor: 'jane.doe@acme.io', action: 'Approved' },
    ],
    status: 'approved',
  },
  {
    id: 'rec_004',
    resourceId: 'res_017',
    resourceName: 'vm-app-01',
    resourceType: 'Standard_D8s_v5',
    provider: 'Azure',
    accountName: 'Azure Production',
    region: 'centralindia',
    environment: 'production',
    type: 'compute.rightsizing',
    typeLabel: TYPE_LABEL['compute.rightsizing'],
    title: 'Downsize vm-app-01 from Standard_D8s_v5 to Standard_D4s_v5',
    summary:
      'Production VM with sustained low CPU and memory utilization. Requires approval and a defined maintenance window before resizing.',
    status: 'pending',
    risk: 'HIGH',
    riskReasons: ['Production resource', 'Availability set member', 'Attached managed disks'],
    confidence: 0.74,
    currentMonthlyCost: 420,
    estimatedMonthlyCost: 210,
    estimatedMonthlySavings: 210,
    currency: 'USD',
    calculationBasis: [
      '30-day average CPU and memory utilization',
      'Azure Retail Prices for centralindia',
      'Reserved instance coverage not applied',
    ],
    evidence: [
      { label: 'Avg CPU (30d)', value: '18%', source: 'Azure Monitor' },
      { label: 'Peak CPU (30d)', value: '62%', source: 'Azure Monitor' },
      { label: 'Avg memory (30d)', value: '34%', source: 'Azure Monitor' },
      { label: 'Metric coverage', value: '93%', source: 'FinOps engine' },
    ],
    currentState: [
      { key: 'SKU', value: 'Standard_D8s_v5' },
      { key: 'vCPU', value: '8' },
      { key: 'Memory', value: '32 GiB' },
      { key: 'Monthly cost', value: '$420' },
    ],
    proposedState: [
      { key: 'SKU', value: 'Standard_D4s_v5' },
      { key: 'vCPU', value: '4' },
      { key: 'Memory', value: '16 GiB' },
      { key: 'Monthly cost', value: '$210' },
    ],
    impact: {
      availability: 'Requires a deallocate/start. Downtime of 3–5 minutes during the maintenance window.',
      security: 'No network or identity changes.',
      operational: 'Verify ephemeral disk usage before resizing. Data on the temp disk will be lost on deallocate.',
    },
    implementationPlan: [
      'Confirm maintenance window with the application owner',
      'Snapshot OS and data disks',
      'Deallocate the VM',
      'Resize to Standard_D4s_v5',
      'Start the VM and verify health endpoints',
      'Monitor CPU for 48 hours; roll back if sustained CPU exceeds 70%',
    ],
    createdAt: daysAgoIso(2, 14, 20),
    updatedAt: daysAgoIso(2, 14, 20),
    history: [{ at: daysAgoIso(2, 14, 20), actor: 'finops-engine', action: 'Recommendation created' }],
  },
  {
    id: 'rec_005',
    resourceId: 'res_008',
    resourceName: 'acme-logs-prod',
    resourceType: 'S3 bucket',
    provider: 'AWS',
    accountName: 'AWS Production',
    region: 'us-east-1',
    environment: 'production',
    type: 'storage.tiering',
    typeLabel: TYPE_LABEL['storage.tiering'],
    title: 'Enable S3 Intelligent-Tiering on acme-logs-prod',
    summary:
      'Logs bucket holds 48 TB of objects. Access patterns show a large cold tier. Intelligent-Tiering will move cold objects without lifecycle rules.',
    status: 'pending',
    risk: 'LOW',
    riskReasons: ['Storage class transition', 'Reversible', 'No data loss'],
    confidence: 0.88,
    currentMonthlyCost: 840,
    estimatedMonthlyCost: 420,
    estimatedMonthlySavings: 420,
    currency: 'USD',
    calculationBasis: ['Current S3 Standard usage', 'Estimated 55% cold tier', 'Intelligent-Tiering monitoring fee'],
    evidence: [
      { label: 'Storage size', value: '48,000 GB', source: 'S3 Inventory' },
      { label: 'Objects not accessed in 90 days', value: '63%', source: 'S3 Storage Lens' },
      { label: 'Lifecycle policy', value: 'none', source: 'S3 Bucket config' },
    ],
    currentState: [
      { key: 'Storage class', value: 'S3 Standard' },
      { key: 'Lifecycle policy', value: 'none' },
      { key: 'Monthly cost', value: '$840' },
    ],
    proposedState: [
      { key: 'Storage class', value: 'Intelligent-Tiering' },
      { key: 'Lifecycle policy', value: 'retained' },
      { key: 'Monthly cost', value: '$420' },
    ],
    impact: {
      availability: 'None. Objects remain readable at any time.',
      security: 'No encryption or ACL changes.',
      operational: 'Small per-object monitoring fee applies. Retrieval from lower tiers has a per-GB charge.',
    },
    implementationPlan: [
      'Enable Intelligent-Tiering on the bucket via the S3 console or CLI',
      'Verify monitoring fee appears in next bill',
      'Review cold-tier volume after 30 days',
    ],
    createdAt: daysAgoIso(3, 11, 11),
    updatedAt: daysAgoIso(3, 11, 11),
    history: [{ at: daysAgoIso(3, 11, 11), actor: 'finops-engine', action: 'Recommendation created' }],
  },
  {
    id: 'rec_006',
    resourceId: 'res_003',
    resourceName: 'staging-worker-01',
    resourceType: 'EC2 t3.medium',
    provider: 'AWS',
    accountName: 'AWS Staging',
    region: 'us-west-2',
    environment: 'staging',
    type: 'compute.idle',
    typeLabel: TYPE_LABEL['compute.idle'],
    title: 'Stop idle staging-worker-01 outside business hours',
    summary:
      'Staging worker shows consistent low utilization during non-business hours. Scheduling a stop/start window reduces running hours without manual effort.',
    status: 'pending',
    risk: 'MEDIUM',
    riskReasons: ['Non-production resource', 'Batch scheduling dependency'],
    confidence: 0.9,
    currentMonthlyCost: 30,
    estimatedMonthlyCost: 12,
    estimatedMonthlySavings: 18,
    currency: 'USD',
    calculationBasis: ['Current 24/7 running hours', 'Proposed 12h×5d schedule', 'On-demand pricing'],
    evidence: [
      { label: 'Avg CPU off-hours', value: '4%', source: 'CloudWatch' },
      { label: 'Avg CPU business hours', value: '28%', source: 'CloudWatch' },
      { label: 'Batch dependency', value: 'yes – nightly at 02:00', source: 'Resource tags' },
    ],
    currentState: [
      { key: 'Running hours', value: '24 × 7' },
      { key: 'Monthly cost', value: '$30' },
    ],
    proposedState: [
      { key: 'Running hours', value: '12 × 5 + nightly batch' },
      { key: 'Monthly cost', value: '$12' },
    ],
    impact: {
      availability: 'Unavailable outside business hours. Nightly batch window is preserved.',
      security: 'None.',
      operational: 'Requires coordination with the batch job owner.',
    },
    implementationPlan: [
      'Confirm nightly batch window with the data team',
      'Create Instance Scheduler tag: schedule=business-hours-plus-batch',
      'Enable scheduling',
      'Verify batch completes successfully for one week',
    ],
    createdAt: daysAgoIso(4, 9, 30),
    updatedAt: daysAgoIso(4, 9, 30),
    history: [{ at: daysAgoIso(4, 9, 30), actor: 'finops-engine', action: 'Recommendation created' }],
  },
  {
    id: 'rec_007',
    resourceId: 'res_006',
    resourceName: 'orders-replica-01',
    resourceType: 'RDS db.r5.xlarge',
    provider: 'AWS',
    accountName: 'AWS Production',
    region: 'us-east-1',
    environment: 'production',
    type: 'database.rightsizing',
    typeLabel: TYPE_LABEL['database.rightsizing'],
    title: 'Rightsize orders-replica-01 from db.r5.xlarge to db.r5.large',
    summary:
      'Read replica carries low CPU and I/O load. Downsize is reversible but requires a maintenance window and a promotion/demotion check.',
    status: 'pending',
    risk: 'HIGH',
    riskReasons: ['Production database', 'Replication role', 'Requires maintenance window'],
    confidence: 0.7,
    currentMonthlyCost: 310,
    estimatedMonthlyCost: 155,
    estimatedMonthlySavings: 155,
    currency: 'USD',
    calculationBasis: ['30-day average CPU and IOPS', 'RDS on-demand pricing us-east-1'],
    evidence: [
      { label: 'Avg CPU (30d)', value: '22%', source: 'CloudWatch' },
      { label: 'Avg connections', value: '120', source: 'CloudWatch' },
      { label: 'Avg read IOPS', value: '480', source: 'CloudWatch' },
      { label: 'Replication lag', value: '< 1s', source: 'RDS events' },
    ],
    currentState: [
      { key: 'Instance class', value: 'db.r5.xlarge' },
      { key: 'vCPU', value: '4' },
      { key: 'Memory', value: '32 GiB' },
      { key: 'Monthly cost', value: '$310' },
    ],
    proposedState: [
      { key: 'Instance class', value: 'db.r5.large' },
      { key: 'vCPU', value: '2' },
      { key: 'Memory', value: '16 GiB' },
      { key: 'Monthly cost', value: '$155' },
    ],
    impact: {
      availability: 'A brief failover to the primary may be needed if the replica is promoted for resizing.',
      security: 'None.',
      operational: 'Confirm parameter groups and storage type are compatible with the smaller class.',
    },
    implementationPlan: [
      'Coordinate with the orders team on a maintenance window',
      'Take a manual snapshot',
      'Modify the instance class',
      'Verify replication lag returns to baseline',
      'Monitor for 7 days before considering final',
    ],
    createdAt: daysAgoIso(5, 15, 0),
    updatedAt: daysAgoIso(5, 15, 0),
    history: [{ at: daysAgoIso(5, 15, 0), actor: 'finops-engine', action: 'Recommendation created' }],
  },
  {
    id: 'rec_008',
    resourceId: 'res_020',
    resourceName: 'sql-prod-01',
    resourceType: 'Azure SQL S3',
    provider: 'Azure',
    accountName: 'Azure Production',
    region: 'centralindia',
    environment: 'production',
    type: 'database.rightsizing',
    typeLabel: TYPE_LABEL['database.rightsizing'],
    title: 'Consider Azure SQL S2 for sql-prod-01',
    summary:
      'Azure SQL S3 tier is underutilized. Policy requires approval from data governance before any production tier change.',
    status: 'pending',
    risk: 'BLOCKED',
    riskReasons: ['Production database', 'Policy: database changes require approval', 'Owner approval pending'],
    confidence: 0.66,
    currentMonthlyCost: 850,
    estimatedMonthlyCost: 670,
    estimatedMonthlySavings: 180,
    currency: 'USD',
    calculationBasis: ['30-day DTU consumption', 'Azure SQL tier pricing centralindia'],
    evidence: [
      { label: 'Avg DTU (30d)', value: '47%', source: 'Azure Monitor' },
      { label: 'Peak DTU (30d)', value: '78%', source: 'Azure Monitor' },
      { label: 'Avg connections', value: '280', source: 'Azure Monitor' },
    ],
    currentState: [
      { key: 'Tier', value: 'S3' },
      { key: 'Max DTU', value: '100' },
      { key: 'Monthly cost', value: '$850' },
    ],
    proposedState: [
      { key: 'Tier', value: 'S2' },
      { key: 'Max DTU', value: '50' },
      { key: 'Monthly cost', value: '$670' },
    ],
    impact: {
      availability: 'Tier change is online but may throttle during transition.',
      security: 'None.',
      operational: 'Blocked by policy until data governance approval is recorded.',
    },
    implementationPlan: [
      'Request data governance review',
      'Confirm the change window',
      'Apply tier change during low traffic',
      'Monitor DTU consumption for 14 days',
    ],
    createdAt: daysAgoIso(6, 14, 45),
    updatedAt: daysAgoIso(6, 14, 45),
    history: [{ at: daysAgoIso(6, 14, 45), actor: 'finops-engine', action: 'Recommendation created' }],
  },
  {
    id: 'rec_009',
    resourceId: 'res_019',
    resourceName: 'vm-dev-01',
    resourceType: 'Standard_D2s_v5',
    provider: 'Azure',
    accountName: 'Azure Production',
    region: 'centralindia',
    environment: 'development',
    type: 'compute.idle',
    typeLabel: TYPE_LABEL['compute.idle'],
    title: 'Apply dev-hours schedule to vm-dev-01',
    summary: 'Development VM shows minimal off-hours utilization. Scheduling a stop reduces running hours without impacting developers.',
    status: 'deferred',
    risk: 'LOW',
    riskReasons: ['Non-production', 'Reversible schedule'],
    confidence: 0.94,
    currentMonthlyCost: 105,
    estimatedMonthlyCost: 30,
    estimatedMonthlySavings: 75,
    currency: 'USD',
    calculationBasis: ['Current running hours', 'Proposed 10h × 5d schedule', 'Azure Dev/Test pricing not applied'],
    evidence: [
      { label: 'Avg CPU off-hours', value: '3%', source: 'Azure Monitor' },
      { label: 'Avg CPU business hours', value: '24%', source: 'Azure Monitor' },
    ],
    currentState: [
      { key: 'Running hours', value: '24 × 7' },
      { key: 'Monthly cost', value: '$105' },
    ],
    proposedState: [
      { key: 'Running hours', value: '10 × 5' },
      { key: 'Monthly cost', value: '$30' },
    ],
    impact: {
      availability: 'Unavailable outside dev hours.',
      security: 'None.',
      operational: 'Deferred to allow a coordinated rollout with the internal-portal team.',
    },
    implementationPlan: ['Confirm with dev team', 'Apply auto-shutdown schedule', 'Verify no failed overnight jobs'],
    createdAt: daysAgoIso(7, 10, 0),
    updatedAt: daysAgoIso(3, 16, 20),
    history: [
      { at: daysAgoIso(7, 10, 0), actor: 'finops-engine', action: 'Recommendation created' },
      { at: daysAgoIso(3, 16, 20), actor: 'mike@acme.io', action: 'Deferred', reason: 'Align rollout with next sprint' },
    ],
  },
  {
    id: 'rec_010',
    resourceId: 'res_013',
    resourceName: 'staging-scratch-200gb',
    resourceType: 'EBS gp2 200GB',
    provider: 'AWS',
    accountName: 'AWS Staging',
    region: 'us-west-2',
    environment: 'staging',
    type: 'storage.unattached',
    typeLabel: TYPE_LABEL['storage.unattached'],
    title: 'Delete unattached EBS staging-scratch-200gb',
    summary: 'Staging volume unattached for 400 days with no I/O. Safe to remove.',
    status: 'pending',
    risk: 'LOW',
    riskReasons: ['Unattached', 'No I/O in 30 days', 'Staging environment'],
    confidence: 0.99,
    currentMonthlyCost: 20,
    estimatedMonthlyCost: 0,
    estimatedMonthlySavings: 20,
    currency: 'USD',
    calculationBasis: ['gp2 list price $0.10/GB-month', '200 GB provisioned'],
    evidence: [
      { label: 'State', value: 'available', source: 'EC2 DescribeVolumes' },
      { label: 'Last I/O', value: '> 30 days', source: 'CloudWatch' },
    ],
    currentState: [
      { key: 'Size', value: '200 GB' },
      { key: 'Type', value: 'gp2' },
      { key: 'Monthly cost', value: '$20' },
    ],
    proposedState: [
      { key: 'Size', value: '—' },
      { key: 'Type', value: '—' },
      { key: 'Monthly cost', value: '$0' },
    ],
    impact: {
      availability: 'None.',
      security: 'None.',
      operational: 'Confirm no scripts reference the volume ID.',
    },
    implementationPlan: ['Confirm no references in code or IaC', 'Delete the volume'],
    createdAt: daysAgoIso(8, 11, 30),
    updatedAt: daysAgoIso(8, 11, 30),
    history: [{ at: daysAgoIso(8, 11, 30), actor: 'finops-engine', action: 'Recommendation created' }],
  },
  {
    id: 'rec_011',
    resourceId: 'res_016',
    resourceName: 'prod-cluster',
    resourceType: 'EKS cluster',
    provider: 'AWS',
    accountName: 'AWS Production',
    region: 'us-east-1',
    environment: 'production',
    type: 'compute.rightsizing',
    typeLabel: TYPE_LABEL['compute.rightsizing'],
    title: 'Reduce EKS node group size for prod-cluster',
    summary: 'Cluster-wide CPU and memory utilization remain below target. Reduction requires a rolling update.',
    status: 'approved',
    risk: 'MEDIUM',
    riskReasons: ['Production cluster', 'Requires rolling node replacement'],
    confidence: 0.8,
    currentMonthlyCost: 3200,
    estimatedMonthlyCost: 2310,
    estimatedMonthlySavings: 890,
    currency: 'USD',
    calculationBasis: ['Cluster node pool utilization (30d)', 'On-demand node pricing', 'No Spot nodes currently in the pool'],
    evidence: [
      { label: 'Avg cluster CPU', value: '62%', source: 'Container Insights' },
      { label: 'Avg cluster memory', value: '71%', source: 'Container Insights' },
      { label: 'Peak cluster CPU', value: '78%', source: 'Container Insights' },
      { label: 'Pods pending (30d)', value: '0', source: 'Kubernetes API' },
    ],
    currentState: [
      { key: 'Node count', value: '12' },
      { key: 'Instance type', value: 'm5.2xlarge' },
      { key: 'Monthly cost', value: '$3,200' },
    ],
    proposedState: [
      { key: 'Node count', value: '9' },
      { key: 'Instance type', value: 'm5.2xlarge' },
      { key: 'Monthly cost', value: '$2,310' },
    ],
    impact: {
      availability: 'Rolling update. Pods will be rescheduled. Requires PodDisruptionBudgets to be respected.',
      security: 'None.',
      operational: 'Cluster autoscaler min size must be adjusted alongside.',
    },
    implementationPlan: [
      'Confirm cluster autoscaler bounds',
      'Drain one node and verify rescheduling',
      'Reduce node group desired size by 1 per hour',
      'Monitor cluster CPU and memory for 48 hours',
    ],
    createdAt: daysAgoIso(9, 10, 0),
    updatedAt: daysAgoIso(6, 9, 0),
    history: [
      { at: daysAgoIso(9, 10, 0), actor: 'finops-engine', action: 'Recommendation created' },
      { at: daysAgoIso(6, 9, 0), actor: 'sre-lead@acme.io', action: 'Approved' },
    ],
  },
  {
    id: 'rec_012',
    resourceId: 'res_004',
    resourceName: 'legacy-batch-01',
    resourceType: 'EC2 m5.xlarge',
    provider: 'AWS',
    accountName: 'AWS Production',
    region: 'us-east-1',
    environment: 'production',
    type: 'storage.unattached',
    typeLabel: TYPE_LABEL['storage.unattached'],
    title: 'Investigate legacy-batch-01 stopped instance still incurring storage cost',
    summary:
      'Instance is stopped but EBS storage and Elastic IP charges still apply. Either terminate the instance or document why it must remain.',
    status: 'pending',
    risk: 'LOW',
    riskReasons: ['Stopped instance', 'No active workload'],
    confidence: 0.72,
    currentMonthlyCost: 12,
    estimatedMonthlyCost: 0,
    estimatedMonthlySavings: 12,
    currency: 'USD',
    calculationBasis: ['Attached EBS storage', 'Associated idle resources'],
    evidence: [
      { label: 'State', value: 'stopped for 820 days', source: 'EC2 DescribeInstances' },
      { label: 'Last activity', value: '> 2 years', source: 'CloudTrail' },
    ],
    currentState: [
      { key: 'State', value: 'stopped' },
      { key: 'Attached volumes', value: '1 × 100 GB gp3' },
      { key: 'Monthly cost', value: '$12' },
    ],
    proposedState: [
      { key: 'State', value: 'terminated' },
      { key: 'Attached volumes', value: '0' },
      { key: 'Monthly cost', value: '$0' },
    ],
    impact: {
      availability: 'Instance already stopped.',
      security: 'None.',
      operational: 'Confirm with the legacy-batch team before terminating.',
    },
    implementationPlan: ['Ask the legacy-batch team for confirmation', 'Snapshot the volume', 'Terminate the instance'],
    createdAt: daysAgoIso(10, 15, 30),
    updatedAt: daysAgoIso(10, 15, 30),
    history: [{ at: daysAgoIso(10, 15, 30), actor: 'finops-engine', action: 'Recommendation created' }],
  },
]

const state = new Map<string, { status: RecommendationStatus; history: HistoryEntry[] }>()
for (const r of BASE) {
  state.set(r.id, { status: r.status, history: [...r.history] })
}

function hydrate(r: Recommendation): Recommendation {
  const s = state.get(r.id)
  if (!s) return r
  const lastUpdate = s.history[s.history.length - 1]?.at ?? r.updatedAt
  return { ...r, status: s.status, history: s.history, updatedAt: lastUpdate }
}

export function getMockRecommendation(id: string): Recommendation | undefined {
  const r = BASE.find((x) => x.id === id)
  return r ? hydrate(r) : undefined
}

export function applyMockDecision(id: string, decision: RecommendationDecision): Recommendation {
  const r = BASE.find((x) => x.id === id)
  if (!r) throw new Error('Recommendation not found')
  const current = state.get(id)
  if (!current) throw new Error('Recommendation state missing')

  const now = new Date().toISOString()
  const actor = 'demo.user@acme.io'
  const status: RecommendationStatus =
    decision.action === 'approve' ? 'approved' : decision.action === 'reject' ? 'rejected' : 'deferred'
  const actionLabel = decision.action === 'approve' ? 'Approved' : decision.action === 'reject' ? 'Rejected' : 'Deferred'
  const entry: HistoryEntry = { at: now, actor, action: actionLabel, reason: decision.reason }

  const next = { status, history: [...current.history, entry] }
  state.set(id, next)
  return { ...r, status: next.status, history: next.history, updatedAt: now }
}

function riskRank(r: Recommendation['risk']): number {
  return { LOW: 0, MEDIUM: 1, HIGH: 2, BLOCKED: 3 }[r]
}

export function mockRecommendationList(q: RecommendationQueryParams): RecommendationListResult {
  const all = BASE.map(hydrate)
  let rows = [...all]

  if (q.search.trim()) {
    const term = q.search.trim().toLowerCase()
    rows = rows.filter(
      (r) =>
        r.title.toLowerCase().includes(term) ||
        r.resourceName.toLowerCase().includes(term) ||
        r.accountName.toLowerCase().includes(term) ||
        r.typeLabel.toLowerCase().includes(term),
    )
  }
  if (q.provider !== 'all') rows = rows.filter((r) => r.provider === q.provider)
  if (q.type !== 'all') rows = rows.filter((r) => r.type === q.type)
  if (q.risk !== 'all') rows = rows.filter((r) => r.risk === q.risk)
  if (q.status !== 'all') rows = rows.filter((r) => r.status === q.status)

  const dir = q.sortDir === 'asc' ? 1 : -1
  rows.sort((a, b) => {
    switch (q.sortKey) {
      case 'createdAt':
        return a.createdAt.localeCompare(b.createdAt) * dir
      case 'estimatedMonthlySavings':
        return (a.estimatedMonthlySavings - b.estimatedMonthlySavings) * dir
      case 'risk':
        return (riskRank(a.risk) - riskRank(b.risk)) * dir
      case 'confidence':
        return (a.confidence - b.confidence) * dir
      default:
        return 0
    }
  })

  const totals = {
    pending: all.filter((r) => r.status === 'pending').length,
    approved: all.filter((r) => r.status === 'approved').length,
    rejected: all.filter((r) => r.status === 'rejected').length,
    deferred: all.filter((r) => r.status === 'deferred').length,
    savingsPending: all.filter((r) => r.status === 'pending').reduce((s, r) => s + r.estimatedMonthlySavings, 0),
    savingsApproved: all.filter((r) => r.status === 'approved').reduce((s, r) => s + r.estimatedMonthlySavings, 0),
  }

  const total = rows.length
  const start = (q.page - 1) * q.pageSize
  const items = rows.slice(start, start + q.pageSize)
  return { items, total, page: q.page, pageSize: q.pageSize, totals }
}