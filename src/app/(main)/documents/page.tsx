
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { FileText, ArrowRight, MoreVertical, Edit, Copy, Trash2 } from "lucide-react";
import { mockDocuments } from "@/lib/data";
import { useEffect, useState } from "react";
import type { RequirementDocument } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

export default function DocumentsPage() {
    const [allDocuments, setAllDocuments] = useState<RequirementDocument[]>([]);
    const { toast } = useToast();

    // State for dialogs
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedDocument, setSelectedDocument] = useState<RequirementDocument | null>(null);
    const [newTitle, setNewTitle] = useState("");

    useEffect(() => {
        try {
            const storedDocsString = sessionStorage.getItem('uploadedDocuments');
            const uploadedDocs: RequirementDocument[] = storedDocsString ? JSON.parse(storedDocsString).map((doc: any) => ({
                ...doc,
                createdAt: new Date(doc.createdAt)
            })) : [];
            const combinedDocs = [...uploadedDocs, ...mockDocuments];
            const uniqueDocs = Array.from(new Map(combinedDocs.map(doc => [doc.id, doc])).values());
            setAllDocuments(uniqueDocs.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()));
        } catch (e) {
            console.error("Failed to load documents from sessionStorage", e);
            setAllDocuments(mockDocuments.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()));
        }
    }, []);

    const updateSessionStorage = (updatedDocs: RequirementDocument[]) => {
        try {
            const uploadedOnly = updatedDocs.filter(doc => !mockDocuments.some(mockDoc => mockDoc.id === doc.id));
            sessionStorage.setItem('uploadedDocuments', JSON.stringify(uploadedOnly));
        } catch(e) {
            console.error("Failed to update sessionStorage", e);
        }
    }

    const openEditDialog = (doc: RequirementDocument) => {
        setSelectedDocument(doc);
        setNewTitle(doc.title);
        setIsEditDialogOpen(true);
    }

    const handleEditTitle = () => {
        if (!selectedDocument || !newTitle.trim()) return;

        const updatedDocs = allDocuments.map(doc => 
            doc.id === selectedDocument.id ? { ...doc, title: newTitle.trim() } : doc
        );
        setAllDocuments(updatedDocs);
        updateSessionStorage(updatedDocs);
        setIsEditDialogOpen(false);
        setSelectedDocument(null);
        toast({ title: "Project updated", description: "The project title has been changed." });
    }

    const openDeleteDialog = (doc: RequirementDocument) => {
        setSelectedDocument(doc);
        setIsDeleteDialogOpen(true);
    }

    const handleDelete = () => {
        if (!selectedDocument) return;

        const updatedDocs = allDocuments.filter(doc => doc.id !== selectedDocument.id);
        setAllDocuments(updatedDocs);
        updateSessionStorage(updatedDocs);
        setIsDeleteDialogOpen(false);
        setSelectedDocument(null);
        toast({ title: "Project deleted", description: "The project has been removed." });
    }

    const handleDuplicate = (docToDuplicate: RequirementDocument) => {
        const newDoc: RequirementDocument = {
            ...docToDuplicate,
            id: `doc-${Date.now()}`,
            title: `${docToDuplicate.title} - Copy`,
            createdAt: new Date(),
        };

        const updatedDocs = [newDoc, ...allDocuments];
        setAllDocuments(updatedDocs);
        updateSessionStorage(updatedDocs);
        toast({ title: "Project duplicated", description: `"${newDoc.title}" has been created.` });
    }

    return (
        <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {allDocuments.map((doc) => (
                    <Card key={doc.id} className="flex flex-col">
                        <CardHeader>
                            <div className="flex items-start justify-between">
                                <FileText className="h-8 w-8 text-muted-foreground" />
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                            <MoreVertical className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem onClick={() => openEditDialog(doc)}>
                                            <Edit className="mr-2" /> Edit Title
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleDuplicate(doc)}>
                                            <Copy className="mr-2" /> Duplicate
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem className="text-destructive focus:bg-destructive/10 focus:text-destructive" onClick={() => openDeleteDialog(doc)}>
                                            <Trash2 className="mr-2" /> Delete
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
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

            {/* Edit Title Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Project Title</DialogTitle>
                        <DialogDescription>
                            Enter a new title for the project "{selectedDocument?.title}".
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-2 py-4">
                        <Label htmlFor="new-title">Project Title</Label>
                        <Input 
                            id="new-title" 
                            value={newTitle} 
                            onChange={(e) => setNewTitle(e.target.value)} 
                            onKeyDown={(e) => e.key === 'Enter' && handleEditTitle()}
                        />
                    </div>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button" variant="outline">Cancel</Button>
                        </DialogClose>
                        <Button onClick={handleEditTitle}>Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the project "{selectedDocument?.title}" and all its associated data from this session.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
