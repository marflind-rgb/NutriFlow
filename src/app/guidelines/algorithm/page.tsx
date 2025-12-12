import AppLayout from '@/app/_components/layout';
import AlgorithmClientPage from '@/app/_components/algorithm-client-page';

export default function AlgorithmPage() {
  return (
    <AppLayout>
      <div className="bg-background/70 min-h-screen -m-4 sm:-m-6">
        <AlgorithmClientPage />
      </div>
    </AppLayout>
  );
}
