import { useMentions, useCreateMention } from "@/hooks/use-mentions";
import { useCompetitors } from "@/hooks/use-competitors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { 
  MessageSquarePlus, 
  Twitter, 
  Newspaper, 
  MessageCircle,
  ExternalLink,
  ThumbsUp,
  ThumbsDown,
  Minus
} from "lucide-react";
import { format } from "date-fns";

export default function Mentions() {
  const [filter, setFilter] = useState<{competitorId?: string, isOwnBrand?: string}>({});
  const { data: mentions, isLoading } = useMentions(filter);
  const { data: competitors } = useCompetitors();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold font-display tracking-tight">Mentions</h2>
          <p className="text-muted-foreground">Track social mentions and news coverage.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-lg shadow-primary/20">
              <MessageSquarePlus className="w-4 h-4" /> Log Mention
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Log New Mention</DialogTitle>
            </DialogHeader>
            <CreateMentionForm 
              competitors={competitors || []} 
              onSuccess={() => setIsDialogOpen(false)} 
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-wrap gap-4 p-4 bg-card border border-border/50 rounded-xl shadow-sm">
        <Select 
          value={filter.competitorId || "all"} 
          onValueChange={(val) => setFilter(prev => ({ ...prev, competitorId: val === "all" ? undefined : val }))}
        >
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by Competitor" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Competitors</SelectItem>
            {competitors?.map(c => (
              <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select 
          value={filter.isOwnBrand || "all"} 
          onValueChange={(val) => setFilter(prev => ({ ...prev, isOwnBrand: val === "all" ? undefined : val }))}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Brand Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Mentions</SelectItem>
            <SelectItem value="true">My Brand</SelectItem>
            <SelectItem value="false">Competitors</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-24 bg-muted/20 animate-pulse rounded-xl" />
          ))
        ) : mentions?.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            No mentions recorded yet. Start tracking!
          </div>
        ) : (
          mentions?.map((mention) => (
            <MentionCard key={mention.id} mention={mention} competitors={competitors || []} />
          ))
        )}
      </div>
    </div>
  );
}

function CreateMentionForm({ competitors, onSuccess }: { competitors: any[], onSuccess: () => void }) {
  const { mutate, isPending } = useCreateMention();
  
  const formSchema = z.object({
    content: z.string().min(1, "Content is required"),
    source: z.string().min(1, "Source is required"),
    url: z.string().optional(),
    competitorId: z.string().optional(),
    target: z.enum(["own", "competitor"]),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      content: "",
      source: "Twitter",
      target: "own",
    },
  });

  function onSubmit(data: z.infer<typeof formSchema>) {
    mutate({
      content: data.content,
      source: data.source,
      url: data.url,
      isOwnBrand: data.target === "own",
      competitorId: data.target === "competitor" && data.competitorId ? parseInt(data.competitorId) : undefined,
    }, { onSuccess });
  }

  const target = form.watch("target");

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Content</FormLabel>
              <FormControl>
                <Textarea placeholder="Paste the mention content here..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="source"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Source</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select source" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Twitter">Twitter</SelectItem>
                    <SelectItem value="News">News</SelectItem>
                    <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                    <SelectItem value="Reddit">Reddit</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="target"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Target</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="own">My Brand</SelectItem>
                    <SelectItem value="competitor">Competitor</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {target === "competitor" && (
          <FormField
            control={form.control}
            name="competitorId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Competitor</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select competitor" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {competitors.map(c => (
                      <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <FormField
          control={form.control}
          name="url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>URL (Optional)</FormLabel>
              <FormControl>
                <Input placeholder="https://..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? "Logging..." : "Log Mention"}
        </Button>
      </form>
    </Form>
  );
}

function MentionCard({ mention, competitors }: { mention: any, competitors: any[] }) {
  const competitor = competitors.find(c => c.id === mention.competitorId);
  
  const getIcon = (source: string) => {
    switch(source.toLowerCase()) {
      case 'twitter': return <Twitter className="w-4 h-4 text-blue-400" />;
      case 'news': return <Newspaper className="w-4 h-4 text-purple-400" />;
      default: return <MessageCircle className="w-4 h-4 text-gray-400" />;
    }
  };

  const getSentimentBadge = (sentiment: string) => {
    switch(sentiment) {
      case 'positive': return <Badge variant="outline" className="text-success border-success/20 bg-success/10"><ThumbsUp className="w-3 h-3 mr-1" /> Positive</Badge>;
      case 'negative': return <Badge variant="outline" className="text-destructive border-destructive/20 bg-destructive/10"><ThumbsDown className="w-3 h-3 mr-1" /> Negative</Badge>;
      default: return <Badge variant="outline" className="text-muted-foreground"><Minus className="w-3 h-3 mr-1" /> Neutral</Badge>;
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4 sm:p-6">
        <div className="flex gap-4">
          <Avatar className="w-10 h-10 border border-border hidden sm:block">
            <AvatarFallback className="bg-muted text-muted-foreground">
              {mention.source[0]}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {getIcon(mention.source)}
                <span className="font-medium text-foreground">{mention.source}</span>
                <span>•</span>
                <span>{mention.publishedAt ? format(new Date(mention.publishedAt), "MMM d, yyyy") : "Just now"}</span>
              </div>
              {getSentimentBadge(mention.sentiment)}
            </div>

            <p className="text-sm leading-relaxed text-foreground/90">
              {mention.content}
            </p>

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                {mention.isOwnBrand ? (
                  <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-0">My Brand</Badge>
                ) : (
                  <Badge variant="secondary">{competitor?.name || "Competitor"}</Badge>
                )}
              </div>
              
              {mention.url && (
                <a 
                  href={mention.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors"
                >
                  View Source <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
