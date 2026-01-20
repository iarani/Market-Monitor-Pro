import { useIndustryNews } from "@/hooks/use-intelligence";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, Clock, TrendingUp } from "lucide-react";
import { format } from "date-fns";

export default function IndustryNews() {
  const { data: news, isLoading } = useIndustryNews();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold font-display tracking-tight">Industry News</h2>
        <p className="text-muted-foreground">AI-curated news relevant to your market.</p>
      </div>

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-64 bg-muted/20 animate-pulse rounded-xl" />)}
        </div>
      ) : news?.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No news items found.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {news?.map((item) => (
            <NewsCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

function NewsCard({ item }: { item: any }) {
  return (
    <Card className="flex flex-col h-full hover:shadow-lg transition-all duration-300 group border-border/50">
      <CardHeader className="space-y-3">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            {item.publishedAt ? format(new Date(item.publishedAt), "MMM d, h:mm a") : "Just now"}
          </div>
          <Badge variant="outline" className="font-normal bg-accent/5 text-accent border-accent/20">
            {item.source}
          </Badge>
        </div>
        <CardTitle className="leading-tight group-hover:text-primary transition-colors">
          {item.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-between gap-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          {item.summary}
        </p>
        
        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          {item.sentiment && (
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <TrendingUp className="w-3.5 h-3.5" />
              <span className="capitalize">{item.sentiment} Impact</span>
            </div>
          )}
          <Button variant="ghost" size="sm" className="ml-auto gap-1 text-xs" asChild>
            <a href={item.url} target="_blank" rel="noopener noreferrer">
              Read More <ExternalLink className="w-3 h-3" />
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
