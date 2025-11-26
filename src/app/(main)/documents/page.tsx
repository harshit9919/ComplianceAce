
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
import { FileText, ArrowRight, MoreVertical, Edit, Copy, Trash2 } from "lucide-react";
import { mockDocuments } from "@/lib/data";
import { format } from "date-fns";
import React, { useEffect, useState } from "react";
import type { RequirementDocument } from "@/lib/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";


export default function DocumentsPage() {
    const [allDocuments, setAllDocuments] = useState<RequirementDocument[]>(mockDocuments);
    const { toast } = useToast();

    // State for dialogs
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedDocument, setSelectedDocument] = useState<RequirementDocument | null>(null);
    const [newTitle, setNewTitle] = useState("");

    useEffect(() => {
        try {
            const storedDocsString = sessionStorage.getItem('uploadedDocuments');
            if (storedDocsString) {
                const uploadedDocs: RequirementDocument[] = JSON.parse(storedDocsString).map((doc: any) => ({
                    ...doc,
                    createdAt: new Date(doc.createdAt) // Ensure date is a Date object
                }));

                const combinedDocs = [...uploadedDocs, ...mockDocuments];
                const uniqueDocs = Array.from(new Map(combinedDocs.map(doc => [doc.id, doc])).values());
                
                setAllDocuments(uniqueDocs);
            }
        } catch (e) {
            console.error("Failed to load documents from sessionStorage", e);
            setAllDocuments(mockDocuments);
        }
    }, []);

    const updateSessionStorage = (updatedDocs: RequirementDocument[]) => {
         try {
            const storedDocsString = sessionStorage.getItem('uploadedDocuments');
            const storedDocs: RequirementDocument[] = storedDocsString ? JSON.parse(storedDocsString) : [];
            const updatedStoredDocs = updatedDocs.filter(doc => storedDocs.some(storedDoc => storedDoc.id === doc.id));
            sessionStorage.setItem('uploadedDocuments', JSON.stringify(updatedStoredDocs));
        } catch (e) {
            console.error("Failed to update sessionStorage", e);
        }
    }

    const handleEditClick = (doc: RequirementDocument) => {
        setSelectedDocument(doc);
        setNewTitle(doc.title);
        setIsEditModalOpen(true);
    };

    const handleSaveTitle = () => {
        if (!selectedDocument || !newTitle.trim()) return;

        const updatedDocs = allDocuments.map(doc => 
            doc.id === selectedDocument.id ? { ...doc, title: newTitle } : doc
        );
        setAllDocuments(updatedDocs);
        updateSessionStorage(updatedDocs);
        toast({ title: "Success", description: "Project title updated." });
        setIsEditModalOpen(false);
        setSelectedDocument(null);
    };

    const handleDeleteClick = (doc: RequirementDocument) => {
        setSelectedDocument(doc);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        if (!selectedDocument) return;

        const updatedDocs = allDocuments.filter(doc => doc.id !== selectedDocument.id);
        setAllDocuments(updatedDocs);
        updateSessionStorage(updatedDocs);
        toast({ title: "Success", description: "Project deleted." });
        setIsDeleteModalOpen(false);
        setSelectedDocument(null);
    };

    const handleDuplicateClick = (docToDuplicate: RequirementDocument) => {
        const newDoc: RequirementDocument = {
            ...docToDuplicate,
            id: `doc-${Date.now()}`,
            title: `${docToDuplicate.title} (Copy)`,
            createdAt: new Date(),
        };
        const updatedDocs = [newDoc, ...allDocuments];
        setAllDocuments(updatedDocs);
        updateSessionStorage(updatedDocs);
        toast({ title: "Success", description: "Project duplicated." });
    };

    return (
        <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {allDocuments.map((doc) => {
                    const docQuery = new URLSearchParams({ doc: JSON.stringify(doc) }).toString();
                    return (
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
                                            <DropdownMenuItem onClick={() => handleEditClick(doc)}>
                                                <Edit className="mr-2 h-4 w-4" />
                                                <span>Edit Title</span>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleDuplicateClick(doc)}>
                                                <Copy className="mr-2 h-4 w-4" />
                                                <span>Duplicate</span>
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteClick(doc)}>
                                                <Trash2 className="mr-2 h-4 w-4" />
                                                <span>Delete</span>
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
                                <Link href={`/documents/${doc.id}?${docQuery}`} className="flex items-center text-sm font-medium text-primary hover:underline">
                                    View Details <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </CardFooter>
                        </Card>
                    )
                })}
            </div>
            
            {/* Edit Dialog */}
            <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Project Title</DialogTitle>
                        <DialogDescription>
                            Change the title of your project. This will not affect the original document name.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">
                                Title
                            </Label>
                            <Input
                                id="name"
                                value={newTitle}
                                onChange={(e) => setNewTitle(e.target.value)}
                                className="col-span-3"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button" variant="outline">Cancel</Button>
                        </DialogClose>
                        <Button onClick={handleSaveTitle}>Save changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Alert Dialog */}
            <AlertDialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the project and all its associated data from this session.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
