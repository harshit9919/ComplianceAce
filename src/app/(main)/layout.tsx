'use client';

import { AppShell } from "@/components/app-shell";
import { usePathname } from "next/navigation";

function getPageTitle(pathname: string): string {
  if (pathname.startsWith('/documents')) return 'Projects';
  if (pathname.startsWith('/test-cases')) return 'Test Cases';
  if (pathname.startsWith('/analytics')) return 'Analytics';
  if (pathname.startsWith('/settings')) return 'Settings';
  return 'CompliGen-AI';
}

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const pageTitle = getPageTitle(pathname);

  return <AppShell pageTitle={pageTitle}>{children}</AppShell>;
}
