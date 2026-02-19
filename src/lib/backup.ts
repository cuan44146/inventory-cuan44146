// Utility untuk auto-backup dan restore data dari localStorage

export interface BackupData {
  products: any[];
  transactions: any[];
  cart: any[];
  timestamp: string;
  version: string;
}

const BACKUP_KEY = 'pos_backup';
const BACKUP_INTERVAL = 5 * 60 * 1000; // 5 menit

export function createBackup(products: any[], transactions: any[], cart: any[]): void {
  try {
    const backup: BackupData = {
      products,
      transactions,
      cart,
      timestamp: new Date().toISOString(),
      version: '1.0'
    };
    
    localStorage.setItem(BACKUP_KEY, JSON.stringify(backup));
    console.log('✓ Auto-backup created successfully');
  } catch (error) {
    console.error('Failed to create backup:', error);
  }
}

export function restoreBackup(): BackupData | null {
  try {
    const backupStr = localStorage.getItem(BACKUP_KEY);
    if (!backupStr) return null;
    
    const backup: BackupData = JSON.parse(backupStr);
    return backup;
  } catch (error) {
    console.error('Failed to restore backup:', error);
    return null;
  }
}

export function clearBackup(): void {
  try {
    localStorage.removeItem(BACKUP_KEY);
    console.log('Backup cleared');
  } catch (error) {
    console.error('Failed to clear backup:', error);
  }
}

export function startAutoBackup(
  getProducts: () => any[],
  getTransactions: () => any[],
  getCart: () => any[]
): () => void {
  const intervalId = setInterval(() => {
    createBackup(getProducts(), getTransactions(), getCart());
  }, BACKUP_INTERVAL);
  
  // Return cleanup function
  return () => clearInterval(intervalId);
}

// Get storage usage information
export function getStorageInfo(): { used: number; total: number; percentage: number } {
  let used = 0;
  const total = 5 * 1024 * 1024; // 5MB (typical localStorage limit)
  
  try {
    for (let key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        used += localStorage[key].length + key.length;
      }
    }
  } catch (error) {
    console.error('Failed to calculate storage:', error);
  }
  
  return {
    used,
    total,
    percentage: (used / total) * 100
  };
}
