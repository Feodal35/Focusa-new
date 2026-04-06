export interface SyncAction {
  id: string;
  method: string;
  url: string;
  data: any;
  timestamp: number;
}

class SyncManager {
  constructor() {}

  public queueRequest(_method: string, _url: string, _data: any) {
    // Sync queueing disabled in Supabase mode for now
  }

  public getQueue(): SyncAction[] {
    return [];
  }

  public async processQueue() {
    // No-op
  }
}

export const syncManager = new SyncManager();
