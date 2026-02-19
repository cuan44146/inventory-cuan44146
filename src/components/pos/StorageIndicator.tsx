import { useEffect, useState } from 'react';
import { getStorageInfo } from '@/lib/backup';
import { Badge } from '@/components/ui/badge';
import { HardDrive } from 'lucide-react';

export function StorageIndicator() {
  const [storageInfo, setStorageInfo] = useState({ used: 0, total: 0, percentage: 0 });

  useEffect(() => {
    const updateStorage = () => {
      setStorageInfo(getStorageInfo());
    };

    updateStorage();
    const interval = setInterval(updateStorage, 10000); // Update setiap 10 detik

    return () => clearInterval(interval);
  }, []);

  const getStorageColor = () => {
    if (storageInfo.percentage < 50) return 'text-[#00d084] bg-[#00d084]/10';
    if (storageInfo.percentage < 80) return 'text-[#ff9500] bg-[#ff9500]/10';
    return 'text-red-500 bg-red-500/10';
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <Badge
      className={`${getStorageColor()} font-mono font-semibold text-xs px-2 py-1 flex items-center gap-1.5`}
      title={`${formatBytes(storageInfo.used)} / ${formatBytes(storageInfo.total)}`}
    >
      <HardDrive className="h-3 w-3" />
      {storageInfo.percentage.toFixed(0)}%
    </Badge>
  );
}
