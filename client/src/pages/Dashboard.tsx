import { useStats } from "@/hooks/use-intelligence";
import { MetricCard } from "@/components/MetricCard";
import { 
  Activity, 
  Users, 
  MessageSquareText, 
  TrendingUp,
  BarChart3
} from "lucide-react";
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";

const COLORS = ['hsl(221, 83%, 53%)', 'hsl(262, 83%, 58%)', 'hsl(142, 76%, 36%)', 'hsl(38, 92%, 50%)', 'hsl(0, 84%, 60%)'];

export default function Dashboard() {
  const { data: stats, isLoading } = useStats();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (!stats) return null;

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold font-display tracking-tight">Market Overview</h2>
        <p className="text-muted-foreground">Real-time intelligence dashboard for your industry.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <motion.div variants={itemVariants}>
          <MetricCard
            title="Competitors Tracked"
            value={stats.competitorCount}
            icon={<Users className="w-4 h-4" />}
            description="Active monitoring"
          />
        </motion.div>
        <motion.div variants={itemVariants}>
          <MetricCard
            title="Total Mentions"
            value={stats.mentionCount}
            icon={<MessageSquareText className="w-4 h-4" />}
            description="Last 30 days"
            trend={{ value: 12.5, label: "vs last month", direction: "up" }}
          />
        </motion.div>
        <motion.div variants={itemVariants}>
          <MetricCard
            title="Avg. Sentiment"
            value={`${Math.round(stats.avgSentiment * 100)}%`}
            icon={<Activity className="w-4 h-4" />}
            description="Overall market mood"
            trend={{ value: 2.1, label: "vs last month", direction: "up" }}
          />
        </motion.div>
        <motion.div variants={itemVariants}>
          <MetricCard
            title="Share of Voice"
            value={stats.shareOfVoice.length > 0 ? "Active" : "Calculating"}
            icon={<BarChart3 className="w-4 h-4" />}
            description="Brand visibility metric"
          />
        </motion.div>
      </div>

      <div className="grid gap-4 md:grid-cols-7">
        <motion.div variants={itemVariants} className="md:col-span-4">
          <Card className="h-full hover-card-effect">
            <CardHeader>
              <CardTitle>Sentiment Trend</CardTitle>
              <CardDescription>
                Market sentiment analysis over the last 30 days
              </CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.sentimentTrend}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                    <XAxis 
                      dataKey="date" 
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                      tickMargin={10}
                    />
                    <YAxis 
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                      tickFormatter={(value) => `${value}`}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'var(--card)', 
                        borderColor: 'var(--border)',
                        borderRadius: 'var(--radius)',
                        boxShadow: 'var(--shadow-lg)'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="positive" 
                      stroke="var(--success)" 
                      strokeWidth={2} 
                      dot={false}
                      activeDot={{ r: 6 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="negative" 
                      stroke="var(--destructive)" 
                      strokeWidth={2} 
                      dot={false} 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants} className="md:col-span-3">
          <Card className="h-full hover-card-effect">
            <CardHeader>
              <CardTitle>Share of Voice</CardTitle>
              <CardDescription>
                Mention volume distribution by competitor
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.shareOfVoice}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {stats.shareOfVoice.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'var(--card)', 
                        borderColor: 'var(--border)',
                        borderRadius: 'var(--radius)',
                        boxShadow: 'var(--shadow-lg)'
                      }}
                    />
                    <Legend 
                      verticalAlign="bottom" 
                      height={36}
                      iconType="circle"
                      formatter={(value) => <span className="text-sm text-foreground ml-1">{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-5 w-64" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map(i => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-7">
        <Skeleton className="md:col-span-4 h-[400px] rounded-xl" />
        <Skeleton className="md:col-span-3 h-[400px] rounded-xl" />
      </div>
    </div>
  );
}
