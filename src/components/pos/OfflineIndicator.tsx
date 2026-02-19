import { Badge } from '@/components/ui/badge';
import { Wifi, WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success('Back online!', {
        description: 'Internet connection restored'
      });
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      toast.warning('You are offline', {
        description: 'Working in offline mode. Data is saved locally.'
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <Badge
      className={`${
        isOnline
          ? 'bg-[#00d084]/20 text-[#00d084] border-[#00d084]/30'
          : 'bg-[#ff9500]/20 text-[#ff9500] border-[#ff9500]/30'
      } font-space font-semibold text-xs px-3 py-1 border`}
    >
      {isOnline ? (
        <>
          <Wifi className="h-3 w-3 mr-1.5" />
          Online
        </>
      ) : (
        <>
          <WifiOff className="h-3 w-3 mr-1.5" />
          Offline
        </>
      )}
    </Badge>
  );
}
