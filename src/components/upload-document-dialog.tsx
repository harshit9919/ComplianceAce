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
import { UploadCloud } from "lucide-react";
import React, { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";

export function UploadDocumentDialog({ children }: { children: React.ReactNode }) {
    const [open, setOpen] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const { toast } = useToast();
    const router = useRouter();

    const handleUpload = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsUploading(true);
        // Mock upload logic
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        toast({
            title: "Upload Successful",
            description: "Your document has been uploaded and is being processed.",
        });
        
        setIsUploading(false);
        setOpen(false);
        
        // In a real app, you might get a new document ID and redirect.
        // For now, we just refresh the documents page.
        router.refresh();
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
                <Input id="file" type="file" required />
            </div>
            </div>
            <DialogFooter>
                <DialogClose asChild>
                    <Button type="button" variant="outline" disabled={isUploading}>
                        Cancel
                    </Button>
                </DialogClose>
                <Button type="submit" disabled={isUploading}>
                    {isUploading ? "Uploading..." : "Upload & Process"}
                </Button>
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
