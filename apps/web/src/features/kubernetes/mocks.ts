import type { ClusterDetailResult, ClusterListResult } from './types'

export const MOCK_CLUSTER_LIST: ClusterListResult = {
  items: [],
  total: 0,
  aggregates: {
    cluster_count: 0,
    node_count: 0,
    total_cpu_cores: 0,
    total_memory_gb: 0,
    total_monthly_cost: 0,
  },
}

export const MOCK_CLUSTER_DETAIL: ClusterDetailResult = {
  cluster: {
    id: 'mock',
    cloudAccountId: 'mock',
    accountName: 'Mock',
    provider: 'AWS',
    name: 'mock-cluster',
    version: '1.30',
    region: 'us-east-1',
    status: 'active',
    nodeCount: 0,
    totalCpuCores: 0,
    totalMemoryGb: 0,
    monthlyCost: 0,
    currency: 'USD',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    namespaceCount: 0,
    workloadCount: 0,
    overProvisionedCount: 0,
    potentialSavings: 0,
  },
  namespaces: [],
  workloads: [],
}