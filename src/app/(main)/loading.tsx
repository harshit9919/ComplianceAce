import { LoadingAnimation } from '@/components/loading-animation';

export default function Loading() {
  return (
    <div className="flex h-[calc(100vh-10rem)] w-full items-center justify-center">
      <LoadingAnimation />
    </div>
  );
}
