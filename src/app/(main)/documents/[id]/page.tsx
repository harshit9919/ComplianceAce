
'use client';

import { useFormStatus } from 'react-dom';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import type { RequirementDocument, TestCase } from '@/lib/types';
import {
  generateSummaryAndSections,
  generateTestCasesAction,
} from '@/lib/actions';
import { useActionState, useEffect, useState, use, Suspense, useRef } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, Wand2, FileText, Bot } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useToast } from '@/hooks/use-toast';
import { mockDocuments } from '@/lib/data';
import { notFound, useSearchParams, useParams } from 'next/navigation';
import { getAllComplianceLabels } from '@/lib/compliance';

function SubmitButton({ text, icon: Icon, ...props }: { text: string, icon: React.ElementType, [key: string]: any }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} {...props}>
      {pending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Icon className="mr-2 h-4 w-4" />
      )}
      {text}
    </Button>
  );
}

function DocumentDetailClient({ document }: { document: RequirementDocument }) {
  const [summaryState, summaryFormAction] = useActionState(generateSummaryAndSections, null);
  const [testCaseState, testCaseFormAction] = useActionState(generateTestCasesAction, null);
  const { toast } = useToast();

  const [selectedStandards, setSelectedStandards] = useState<string[]>(document.complianceTags);
  const [customTags, setCustomTags] = useState<string[]>([]);
  const [customTagInput, setCustomTagInput] = useState('');
  const allComplianceStandards = getAllComplianceLabels();

  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const handleStandardChange = (standard: string, checked: boolean) => {
    setSelectedStandards(prev => 
      checked ? [...prev, standard] : prev.filter(s => s !== standard)
    );
  };
  
  useEffect(() => {
    if (summaryState?.error) {
      toast({ variant: 'destructive', title: 'Error', description: summaryState.error });
    }
    if (testCaseState?.error) {
      toast({ variant: 'destructive', title: 'Error', description: testCaseState.error });
    }
    if (testCaseState?.testCases) {
      toast({ title: 'Success', description: 'Test cases generated successfully!' });
      
      // Save to sessionStorage
      try {
        const storedTcsString = sessionStorage.getItem('generatedTestCases');
        const storedTcs: TestCase[] = storedTcsString ? JSON.parse(storedTcsString) : [];
        
        // Filter out old test cases for the current document
        const otherDocumentTcs = storedTcs.filter(tc => tc.documentId !== document.id);
        
        // Add the new test cases
        const newTcs = [...otherDocumentTcs, ...testCaseState.testCases];

        // Avoid duplicates (just in case)
        const uniqueTcs = Array.from(new Map(newTcs.map(tc => [tc.id, tc])).values());
        sessionStorage.setItem('generatedTestCases', JSON.stringify(uniqueTcs));
      } catch (e) {
        console.error("Failed to save test cases to sessionStorage", e);
      }
    }
  }, [summaryState, testCaseState, toast, document.id]);

  const handleCustomTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && customTagInput.trim()) {
      e.preventDefault();
      if (!customTags.includes(customTagInput.trim())) {
        setCustomTags([...customTags, customTagInput.trim()]);
      }
      setCustomTagInput('');
    }
  };

  const handleGenerateClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      const storedTcsString = sessionStorage.getItem('generatedTestCases');
      if (storedTcsString) {
        const storedTcs: TestCase[] = JSON.parse(storedTcsString);
        const existingTcs = storedTcs.some(tc => tc.documentId === document.id);
        if (existingTcs) {
          setIsAlertOpen(true);
          return;
        }
      }
    } catch (error) {
      console.error("Error checking sessionStorage", error);
    }
    // If no existing test cases, submit form directly
    formRef.current?.requestSubmit();
  };

  const testCasesAsMarkdown = testCaseState?.testCases
    ?.map(
      (tc: TestCase) =>
        `### ${tc.id}: ${tc.title}\n\n**Description:** ${
          tc.description
        }\n\n**Steps:**\n${tc.steps
          .map((step, i) => `${i + 1}. ${step}`)
          .join('\n')}\n\n**Expected Results:** ${
          tc.expectedResult
        }\n\n---`
    )
    .join('\n');


  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <FileText />
              {document.title}
            </CardTitle>
            <CardDescription>
              Parsed requirement text. You can manually edit the content below.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={summaryFormAction}>
              <Textarea
                name="text"
                defaultValue={document.parsedText}
                className="min-h-[400px] font-mono text-sm"
              />
              <div className="mt-4 flex justify-end">
                <SubmitButton text="Generate Summary & Sections" icon={Wand2} />
              </div>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Compliance Standards</CardTitle>
            <CardDescription>
              Select applicable standards and add custom tags.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {allComplianceStandards.map((standard) => (
                  <div key={standard} className="flex items-center space-x-2">
                    <Checkbox 
                        id={standard} 
                        checked={selectedStandards.includes(standard)}
                        onCheckedChange={(checked) => handleStandardChange(standard, !!checked)}
                    />
                    <Label htmlFor={standard} className="text-sm font-normal">
                      {standard}
                    </Label>
                  </div>
                ))}
              </div>
              <div>
                <Label>Custom Tags</Label>
                <Input
                  placeholder="Add a tag and press Enter"
                  value={customTagInput}
                  onChange={(e) => setCustomTagInput(e.target.value)}
                  onKeyDown={handleCustomTagKeyDown}
                />
                <div className="mt-2 flex flex-wrap gap-2">
                  {customTags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                      <button className="ml-1 rounded-full p-0.5 hover:bg-destructive/20" onClick={() => setCustomTags(customTags.filter(t => t !== tag))}>
                        &times;
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
                <Bot />
                AI Analysis
            </CardTitle>
            <CardDescription>
              Summary and sections generated by AI.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {summaryState?.summary && (
              <Alert>
                <AlertTitle className="font-semibold">Document Summary</AlertTitle>
                <AlertDescription>{summaryState.summary}</AlertDescription>
              </Alert>
            )}
            {summaryState?.sections && summaryState.sections.length > 0 && (
              <div>
                <h3 className="mb-2 font-semibold">Extracted Sections</h3>
                <Accordion type="single" collapsible className="w-full">
                  {summaryState.sections.map((section, index) => (
                    <AccordionItem value={`item-${index}`} key={index}>
                      <AccordionTrigger>{section.title}</AccordionTrigger>
                      <AccordionContent className="prose prose-sm dark:prose-invert max-w-none">
                        {section.content}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            )}
            {!summaryState && (
                <div className="text-center text-muted-foreground py-8">Click "Generate" to see AI analysis.</div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Test Case Generation</CardTitle>
            <CardDescription>
              Generate test cases based on the requirement document and selected
              compliance standards.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={testCaseFormAction} ref={formRef}>
                <input type="hidden" name="requirementText" value={document.parsedText} />
                <input type="hidden" name="complianceTags" value={selectedStandards.join(',')} />
                <input type="hidden" name="documentId" value={document.id} />
                <SubmitButton text="Generate Test Cases" icon={Wand2} onClick={handleGenerateClick} />
            </form>

            <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Replace Existing Test Cases?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This document already has generated test cases. Generating new ones will replace the existing ones. Do you want to continue?
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => formRef.current?.requestSubmit()}>
                    Replace
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            {testCasesAsMarkdown && (
                <div className="mt-4">
                    <Label>Generated Test Cases (Markdown)</Label>
                    <Textarea
                        readOnly
                        value={testCasesAsMarkdown}
                        className="mt-2 min-h-[200px] font-mono text-sm"
                    />
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


function DocumentDetailPageContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const docQuery = searchParams.get('doc');
  
  let document: RequirementDocument | undefined;

  // Priority 1: Check for document data in the URL query parameters
  if (docQuery) {
    try {
      const doc = JSON.parse(docQuery);
      // Basic validation to ensure it's a document-like object
      if (doc && doc.id === params.id) {
          document = {
              ...doc,
              createdAt: new Date(doc.createdAt) // Ensure date is a Date object
          };
      }
    } catch (e) {
      console.error("Failed to parse document from query", e);
    }
  }

  // Priority 2: Check sessionStorage for uploaded documents
  if (!document) {
    try {
      const storedDocsString = sessionStorage.getItem('uploadedDocuments');
      if (storedDocsString) {
        const uploadedDocs: RequirementDocument[] = JSON.parse(storedDocsString);
        document = uploadedDocs.find((doc) => doc.id === params.id);
        if (document) {
            document.createdAt = new Date(document.createdAt);
        }
      }
    } catch (e) {
        console.error("Failed to parse documents from sessionStorage", e);
    }
  }

  // Priority 3: Fall back to static mock data
  if (!document) {
      document = mockDocuments.find((doc) => doc.id === params.id);
  }
  
  if (!document) {
    notFound();
  }

  return <DocumentDetailClient document={document} />;
}

// This is the default export which is a Server Component wrapper
export default function DocumentDetailPageWrapper() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DocumentDetailPageContent />
    </Suspense>
  )
}

    