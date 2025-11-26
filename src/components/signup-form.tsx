'use client';

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { GoogleIcon } from "./icons";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";

const formSchema = z.object({
    email: z.string().email({
        message: "Please enter a valid email.",
    }),
    password: z.string().min(8, {
        message: "Password must be at least 8 characters.",
    }),
});

export function SignupForm() {
    const router = useRouter();
    const { toast } = useToast();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    async function onSubmit(values: z.infer<typeof formSchema>) {
        try {
            const usersString = sessionStorage.getItem('users');
            const users = usersString ? JSON.parse(usersString) : [];
            
            const existingUser = users.find((u: any) => u.email === values.email);
            if (existingUser) {
                toast({
                    variant: 'destructive',
                    title: "Account Already Exists",
                    description: "An account with this email already exists. Please sign in.",
                });
                return;
            }

            const newUser = { email: values.email, password: values.password };
            users.push(newUser);
            sessionStorage.setItem('users', JSON.stringify(users));
            sessionStorage.setItem('currentUser', JSON.stringify(newUser));

            toast({
                title: "Account Created",
                description: "Redirecting to your dashboard...",
            });
            await new Promise((resolve) => setTimeout(resolve, 1000));
            router.push("/documents");
        } catch(e) {
            console.error("Signup error:", e);
             toast({
                variant: "destructive",
                title: "An Error Occurred",
                description: "Could not create account. Please try again later.",
            });
        }
    }

    async function onGoogleSignIn() {
        // Mock Google SSO
        const googleUser = { email: 'user@google.com' };
        sessionStorage.setItem('currentUser', JSON.stringify(googleUser));
        toast({
            title: "Signing up with Google",
            description: "Redirecting...",
        });
        await new Promise((resolve) => setTimeout(resolve, 1000));
        router.push("/documents");
    }

    return (
        <Card className="w-full max-w-md">
            <CardHeader className="text-center">
                <CardTitle className="text-2xl font-headline">Create an Account</CardTitle>
                <CardDescription>
                    Get started with AI-powered compliance.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email</FormLabel>
                                    <FormControl>
                                        <Input placeholder="name@example.com" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Password</FormLabel>
                                    <FormControl>
                                        <Input type="password" placeholder="••••••••" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit" className="w-full">
                            Create Account
                        </Button>
                    </form>
                </Form>
                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">
                            Or continue with
                        </span>
                    </div>
                </div>
                <Button variant="outline" className="w-full" onClick={onGoogleSignIn}>
                    <GoogleIcon className="mr-2 h-4 w-4" />
                    Google
                </Button>
                <div className="mt-6 text-center text-sm">
                    Already have an account?{" "}
                    <Link href="/login" className="font-medium text-primary hover:underline">
                        Sign in
                    </Link>
                </div>
            </CardContent>
        </Card>
    );
}
