
'use client';

import { AppShell } from "@/components/app-shell";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

function getPageTitle(pathname: string): string {
  if (pathname.startsWith('/documents')) return 'Projects';
  if (pathname.startsWith('/test-cases')) return 'Test Cases';
  if (pathname.startsWith('/analytics')) return 'Analytics';
  if (pathname.startsWith('/settings')) return 'Settings';
  return 'Projects';
}

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const pageTitle = getPageTitle(pathname);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    try {
      const user = sessionStorage.getItem('currentUser');
      if (!user) {
        router.push('/login');
      }
    } catch (e) {
        console.error("Session storage not available or check failed", e)
        router.push('/login');
    }
  }, [router]);

  if (!isClient) {
    return null; 
  }

  return <AppShell pageTitle={pageTitle}>{children}</AppShell>;
}
