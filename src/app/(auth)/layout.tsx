import { Logo } from "@/components/icons";

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen">
            <div className="hidden lg:flex lg:flex-col items-center justify-center w-1/2 bg-primary text-primary-foreground p-8">
                <div className="flex items-center gap-4 text-4xl font-bold">
                    <Logo className="h-12 w-12" />
                    <h1 className="font-headline">CompliGen-AI</h1>
                </div>
                <p className="mt-4 text-lg text-primary-foreground/80 text-center max-w-sm">
                    Streamline your compliance workflow with the power of generative AI.
                </p>
            </div>
            <main className="w-full lg:w-1/2 flex items-center justify-center p-4">
                {children}
            </main>
        </div>
    );
}
