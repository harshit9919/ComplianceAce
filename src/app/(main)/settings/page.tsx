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

export default function SettingsPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Jira Integration</CardTitle>
          <CardDescription>
            Connect your Jira account to export test cases directly as issues.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="jira-url">Jira URL</Label>
            <Input id="jira-url" placeholder="https://your-company.atlassian.net" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="jira-email">Jira Account Email</Label>
            <Input id="jira-email" type="email" placeholder="you@company.com" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="jira-pat">Personal Access Token (PAT)</Label>
            <Input id="jira-pat" type="password" placeholder="••••••••••••••••••••" />
             <p className="text-sm text-muted-foreground">
              Your PAT is stored securely and only used for exporting test cases.
            </p>
          </div>
        </CardContent>
        <CardFooter className="flex justify-between">
            <Button variant="outline">Test Connection</Button>
            <Button>Save Settings</Button>
        </CardFooter>
      </Card>
    </div>
  );
}
