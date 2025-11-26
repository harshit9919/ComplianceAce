
'use client';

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
import { format } from "date-fns";
import { useEffect, useState } from "react";
import type { RequirementDocument } from "@/lib/types";

export default function DocumentsPage() {
    const [allDocuments, setAllDocuments] = useState<RequirementDocument[]>(mockDocuments);

    useEffect(() => {
        try {
            const storedDocsString = sessionStorage.getItem('uploadedDocuments');
            if (storedDocsString) {
                const uploadedDocs: RequirementDocument[] = JSON.parse(storedDocsString).map((doc: any) => ({
                    ...doc,
                    createdAt: new Date(doc.createdAt) // Ensure date is a Date object
                }));

                // Combine uploaded docs with mock docs, avoiding duplicates
                const combinedDocs = [...uploadedDocs, ...mockDocuments];
                const uniqueDocs = Array.from(new Map(combinedDocs.map(doc => [doc.id, doc])).values());
                
                setAllDocuments(uniqueDocs);
            }
        } catch (e) {
            console.error("Failed to load documents from sessionStorage", e);
            setAllDocuments(mockDocuments);
        }
    }, []);

    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {allDocuments.map((doc) => {
                const docQuery = new URLSearchParams({ doc: JSON.stringify(doc) }).toString();
                return (
                    <Card key={doc.id} className="flex flex-col">
                        <CardHeader>
                            <div className="flex items-start justify-between">
                                <FileText className="h-8 w-8 text-muted-foreground" />
                                <Badge variant="outline">{format(doc.createdAt, "MMM yyyy")}</Badge>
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
                            <Link href={`/documents/${doc.id}?${docQuery}`} className="flex items-center text-sm font-medium text-primary hover:underline">
                                View Details <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                        </CardFooter>
                    </Card>
                )
            })}
        </div>
    );
}
