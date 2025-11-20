export type ServiceStatus = 'idle' | 'running' | 'success' | 'error';

export interface ServiceData {
  id: string;
  name: string;
  description: string;
  lastRun: string | null; // ISO date string
  status: ServiceStatus;
  executionCount: number;
  lastDuration: number; // in ms
  lastMessage: string;
}

// Initialize 20 mock services
const INITIAL_SERVICES: ServiceData[] = Array.from({ length: 20 }, (_, i) => ({
  id: `service-${i + 1}`,
  name: [
    "User Data Sync", "Daily Report Gen", "Cache Cleanup", "Email Queue", "Payment Retry",
    "Log Rotation", "Backup DB", "Analytics Agg", "Sitemap Build", "Image Optimize",
    "Token Refresh", "Audit Log Archive", "Health Check", "Inventory Sync", "Price Update",
    "Notification Batch", "Session Prune", "Metrics Export", "GDPR Compliance", "System Update"
  ][i],
  description: `Simulated background task for ${[
    "syncing user profiles", "generating PDF reports", "clearing redis cache", "sending emails", "retrying failed payments",
    "rotating server logs", "backing up postgres", "aggregating daily stats", "rebuilding sitemap.xml", "compressing uploads",
    "refreshing auth tokens", "archiving audit logs", "checking system health", "syncing inventory count", "updating product prices",
    "batching push notifs", "pruning old sessions", "exporting prometheus metrics", "checking data privacy", "running system maintenance"
  ][i]}`,
  lastRun: null,
  status: 'idle',
  executionCount: 0,
  lastDuration: 0,
  lastMessage: 'Waiting for trigger...',
}));

const globalStore = globalThis as unknown as { serviceStore?: ServiceData[] };

try {
  if (!globalStore.serviceStore) {
    globalStore.serviceStore = JSON.parse(JSON.stringify(INITIAL_SERVICES));
  }
} catch (e) {
  console.error('[v0] Failed to initialize global store:', e);
  // Fallback to local variable if global fails (though persistence won't work across reloads)
  if (!globalStore.serviceStore) {
    globalStore.serviceStore = JSON.parse(JSON.stringify(INITIAL_SERVICES));
  }
}

export const serviceStore = {
  getAll: () => {
    return globalStore.serviceStore || INITIAL_SERVICES;
  },
  
  getById: (id: string) => {
    const services = globalStore.serviceStore || INITIAL_SERVICES;
    return services.find(s => s.id === id);
  },
  
  update: (id: string, updates: Partial<ServiceData>) => {
    const services = globalStore.serviceStore || INITIAL_SERVICES;
    const index = services.findIndex(s => s.id === id);
    
    if (index !== -1) {
      services[index] = { ...services[index], ...updates };
      globalStore.serviceStore = services;
      return services[index];
    }
    return null;
  },
  
  reset: () => {
    globalStore.serviceStore = JSON.parse(JSON.stringify(INITIAL_SERVICES));
  }
};
