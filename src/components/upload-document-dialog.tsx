
"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import React, { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { uploadDocumentAction } from "@/lib/actions";
import { Loader2 } from "lucide-react";

export function UploadDocumentDialog({ children }: { children: React.ReactNode }) {
    const [open, setOpen] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const { toast } = useToast();
    const router = useRouter();

    const handleUpload = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const file = formData.get('file') as File;

        if (!file || file.size === 0) {
            toast({
                variant: 'destructive',
                title: 'No file selected',
                description: 'Please select a document to upload.',
            });
            return;
        }
        
        setIsUploading(true);

        const result = await uploadDocumentAction(formData);

        if (result.success && result.newDocumentId) {
            toast({
                title: "Upload Successful",
                description: "Your document has been added to the list.",
            });
            setOpen(false);
            router.push(`/documents`); // Navigate to the documents list
            router.refresh(); // Ensure the page gets the latest data
        } else {
            toast({
                variant: 'destructive',
                title: "Upload Failed",
                description: result.message || "An unknown error occurred.",
            });
        }
        
        setIsUploading(false);
    };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-headline">Upload a Requirement Document</DialogTitle>
          <DialogDescription>
            Select a file to upload (PDF, DOCX, TXT, PNG, JPG). The content will
            be parsed and analyzed.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleUpload}>
            <div className="grid w-full items-center gap-4 py-4">
            <div className="flex flex-col space-y-1.5">
                <Label htmlFor="file">Document File</Label>
                <Input id="file" name="file" type="file" required disabled={isUploading}/>
            </div>
            </div>
            <DialogFooter>
                <DialogClose asChild>
                    <Button type="button" variant="outline" disabled={isUploading}>
                        Cancel
                    </Button>
                </DialogClose>
                <Button type="submit" disabled={isUploading}>
                    {isUploading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Uploading...</> : "Upload & Process"}
                </Button>
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
