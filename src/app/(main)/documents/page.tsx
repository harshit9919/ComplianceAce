
import Link from "next/link";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, ArrowRight } from "lucide-react";
import { mockDocuments } from "@/lib/data";

// This is now a Server Component
export default function DocumentsPage() {
    const allDocuments = mockDocuments;

    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {allDocuments.map((doc) => (
                <Card key={doc.id} className="flex flex-col">
                    <CardHeader>
                        <div className="flex items-start justify-between">
                            <FileText className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <CardTitle className="pt-4 font-headline text-lg">{doc.title}</CardTitle>
                        <CardDescription>{doc.summary}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow">
                        <div className="flex flex-wrap gap-2">
                            {doc.complianceTags.map((tag) => (
                                <Badge key={tag} variant="secondary">
                                    {tag}
                                </Badge>
                            ))}
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Link href={`/documents/${doc.id}`} className="flex items-center text-sm font-medium text-primary hover:underline">
                            View Details <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </CardFooter>
                </Card>
            ))}
        </div>
    );
}
