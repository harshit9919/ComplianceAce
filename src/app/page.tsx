'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// This is the root page, which now redirects to the main projects/documents dashboard.
export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/documents');
  }, [router]);

  return null;
}
