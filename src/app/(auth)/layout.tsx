import { Logo } from "@/components/icons";

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center p-4">
            <div className="mb-8 flex items-center gap-2 text-2xl font-semibold text-primary">
                <Logo className="h-8 w-8" />
                <h1 className="font-headline text-3xl">CompliGen-AI</h1>
            </div>
            {children}
        </main>
    );
}
