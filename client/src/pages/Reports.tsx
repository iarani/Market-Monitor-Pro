import { useReports, useGenerateReport } from "@/hooks/use-intelligence";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  Download, 
  Calendar, 
  Sparkles,
  BarChart,
  Target
} from "lucide-react";
import { format } from "date-fns";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

export default function Reports() {
  const { data: reports, isLoading } = useReports();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold font-display tracking-tight">Intelligence Reports</h2>
          <p className="text-muted-foreground">AI-generated summaries and market analysis.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-gradient-to-r from-accent to-accent/80 hover:from-accent/90 hover:to-accent text-white shadow-lg shadow-accent/25">
              <Sparkles className="w-4 h-4" /> Generate Report
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Generate New Report</DialogTitle>
            </DialogHeader>
            <GenerateReportForm onSuccess={() => setIsDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map(i => <div key={i} className="h-56 bg-muted/20 animate-pulse rounded-xl" />)}
        </div>
      ) : reports?.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No reports generated yet.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reports?.map((report) => (
            <ReportCard key={report.id} report={report} />
          ))}
        </div>
      )}
    </div>
  );
}

function GenerateReportForm({ onSuccess }: { onSuccess: () => void }) {
  const { mutate, isPending } = useGenerateReport();
  const [type, setType] = useState<string>("daily");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutate({ type: type as any }, { onSuccess });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Report Type</label>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="daily">Daily Digest</SelectItem>
            <SelectItem value="weekly">Weekly Analysis</SelectItem>
            <SelectItem value="competitor">Competitor Deep Dive</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Generating..." : "Generate Report"}
      </Button>
    </form>
  );
}

function ReportCard({ report }: { report: any }) {
  const getIcon = (title: string) => {
    if (title.toLowerCase().includes('daily')) return <Calendar className="w-5 h-5 text-blue-500" />;
    if (title.toLowerCase().includes('weekly')) return <BarChart className="w-5 h-5 text-purple-500" />;
    return <Target className="w-5 h-5 text-orange-500" />;
  };

  return (
    <Card className="hover:shadow-lg transition-all duration-300 group border-l-4 border-l-primary/50">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="p-2 bg-muted rounded-lg group-hover:bg-primary/10 transition-colors">
          {getIcon(report.title)}
        </div>
        <Badge variant="outline" className="font-mono text-xs">
          {report.generatedAt ? format(new Date(report.generatedAt), "MMM d") : "Draft"}
        </Badge>
      </CardHeader>
      <CardContent className="pt-4">
        <CardTitle className="text-lg mb-2">{report.title}</CardTitle>
        <CardDescription className="line-clamp-3">
          {report.content.substring(0, 150)}...
        </CardDescription>
      </CardContent>
      <CardFooter>
        <Button variant="outline" className="w-full gap-2" asChild>
          {/* In a real app, this would link to a detail view or download */}
          <a href="#">
            <FileText className="w-4 h-4" /> View Full Report
          </a>
        </Button>
      </CardFooter>
    </Card>
  );
}
