import { POSSystem } from './pos/POSSystem';
import { Toaster } from '@/components/ui/sonner';

function Home() {
  return (
    <>
      <POSSystem />
      <Toaster position="top-right" />
    </>
  )
}

export default Home
