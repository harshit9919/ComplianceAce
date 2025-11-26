
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Home, FileText, ListChecks, Settings, FolderUp, BarChart, PlusCircle } from "lucide-react";
import Link from "next/link";
import { UserNav } from "./user-nav";
import { Button } from "./ui/button";
import { Logo } from "./icons";
import { UploadDocumentDialog } from "./upload-document-dialog";

const navItems = [
  { href: "/documents", icon: Home, label: "Dashboard" },
  { href: "/documents", icon: FileText, label: "Projects" },
  { href: "/test-cases", icon: ListChecks, label: "Test Cases" },
  { href: "/analytics", icon: BarChart, label: "Analytics" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

export function AppShell({ children, pageTitle }: { children: React.ReactNode, pageTitle: string }) {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/documents">
                <Logo className="h-6 w-6 text-primary" />
                <span className="sr-only">Home</span>
              </Link>
            </Button>
            <h2 className="text-lg font-headline font-semibold tracking-tight">
              CompliGen-AI
            </h2>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton asChild>
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          {/* Footer content if any */}
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
          <SidebarTrigger className="sm:hidden" />
          <h1 className="flex-1 text-xl font-headline font-semibold hidden sm:block">{pageTitle}</h1>
          <div className="ml-auto flex items-center gap-4">
            <UploadDocumentDialog>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" /> Create Project
              </Button>
            </UploadDocumentDialog>
            <UserNav />
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
