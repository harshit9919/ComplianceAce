
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export default function SettingsPage() {
  const jiraBaseUrl = process.env.JIRA_BASE_URL || '';
  const jiraEmail = process.env.JIRA_USER_EMAIL || '';
  const jiraProjectKey = process.env.JIRA_PROJECT_KEY || '';

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Jira Integration</CardTitle>
          <CardDescription>
            Connect your Jira account to export test cases directly as issues.
            These settings are managed in your environment file.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="jira-url">Jira URL</Label>
            <Input id="jira-url" value={jiraBaseUrl} readOnly disabled />
          </div>
          <div className="space-y-2">
            <Label htmlFor="jira-email">Jira Account Email</Label>
            <Input id="jira-email" type="email" value={jiraEmail} readOnly disabled />
          </div>
           <div className="space-y-2">
            <Label htmlFor="jira-project">Jira Project Key</Label>
            <Input id="jira-project" value={jiraProjectKey} readOnly disabled />
          </div>
          <div className="space-y-2">
            <Label htmlFor="jira-pat">Personal Access Token (PAT)</Label>
            <Input id="jira-pat" type="password" value="••••••••••••••••••••" readOnly disabled />
            <p className="text-sm text-muted-foreground">
              Your PAT is stored securely in your environment variables.
            </p>
          </div>
        </CardContent>
        <CardFooter>
          <Button variant="outline" disabled>Test Connection</Button>
        </CardFooter>
      </Card>
      <Alert>
        <Info className="h-4 w-4" />
        <AlertTitle>Configuration</AlertTitle>
        <AlertDescription>
          To change these settings, you must edit the <strong>.env</strong> file in the root of the project and restart the application.
        </AlertDescription>
      </Alert>
    </div>
  );
}
