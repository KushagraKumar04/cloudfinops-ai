export type ClusterStatus = 'active' | 'degraded' | 'inactive'
export type WorkloadKind = 'Deployment' | 'StatefulSet' | 'DaemonSet' | 'Job' | 'CronJob'

export interface KubernetesCluster {
  id: string
  cloudAccountId: string
  accountName: string
  provider: 'AWS' | 'Azure'
  name: string
  version: string
  region: string
  status: ClusterStatus
  nodeCount: number
  totalCpuCores: number
  totalMemoryGb: number
  monthlyCost: number
  currency: string
  createdAt: string
  updatedAt: string
  namespaceCount: number
  workloadCount: number
  overProvisionedCount: number
  potentialSavings: number
}

export interface KubernetesNamespace {
  id: string
  clusterId: string
  name: string
  cpuRequestCores: number
  cpuLimitCores: number
  cpuUsageAvgCores: number
  memoryRequestGb: number
  memoryLimitGb: number
  memoryUsageAvgGb: number
  monthlyCost: number
  currency: string
  labels: Record<string, string>
}

export interface KubernetesWorkload {
  id: string
  clusterId: string
  namespaceId: string
  namespaceName: string
  name: string
  kind: WorkloadKind
  replicas: number
  cpuRequestCores: number
  cpuLimitCores: number
  cpuUsageAvgCores: number
  memoryRequestGb: number
  memoryLimitGb: number
  memoryUsageAvgGb: number
  monthlyCost: number
  potentialSavings: number
  overProvisioned: boolean
  currency: string
  labels: Record<string, string>
}

export interface ClusterAggregates {
  cluster_count: number
  node_count: number
  total_cpu_cores: number
  total_memory_gb: number
  total_monthly_cost: number
}

export interface ClusterListResult {
  items: KubernetesCluster[]
  total: number
  aggregates: ClusterAggregates
}

export interface ClusterDetailResult {
  cluster: KubernetesCluster
  namespaces: KubernetesNamespace[]
  workloads: KubernetesWorkload[]
}

export interface KubernetesCostTrendPoint {
  date: string
  cost: number
  cpuCost: number
  memoryCost: number
  storageCost: number
  networkCost: number
}