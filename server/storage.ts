import { 
  competitors, mentions, industryNews, reports,
  type Competitor, type InsertCompetitor,
  type Mention, type InsertMention,
  type IndustryNews, type InsertIndustryNews,
  type Report, type InsertReport
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and } from "drizzle-orm";

export interface IStorage {
  // Competitors
  getCompetitors(): Promise<Competitor[]>;
  createCompetitor(competitor: InsertCompetitor): Promise<Competitor>;
  deleteCompetitor(id: number): Promise<void>;

  // Mentions
  getMentions(filters?: { competitorId?: number; isOwnBrand?: boolean }): Promise<Mention[]>;
  createMention(mention: InsertMention): Promise<Mention>;
  
  // Industry News
  getIndustryNews(): Promise<IndustryNews[]>;
  createIndustryNews(news: InsertIndustryNews): Promise<IndustryNews>;

  // Reports
  getReports(): Promise<Report[]>;
  getReport(id: number): Promise<Report | undefined>;
  createReport(report: InsertReport): Promise<Report>;

  // Stats
  getDashboardStats(): Promise<{
    competitorCount: number;
    mentionCount: number;
    avgSentiment: number;
    shareOfVoice: { name: string; value: number }[];
    sentimentTrend: { date: string; positive: number; negative: number; neutral: number }[];
  }>;
}

export class DatabaseStorage implements IStorage {
  async getCompetitors(): Promise<Competitor[]> {
    return await db.select().from(competitors).orderBy(desc(competitors.trackedSince));
  }

  async createCompetitor(insertCompetitor: InsertCompetitor): Promise<Competitor> {
    const [competitor] = await db.insert(competitors).values(insertCompetitor).returning();
    return competitor;
  }

  async deleteCompetitor(id: number): Promise<void> {
    await db.delete(competitors).where(eq(competitors.id, id));
  }

  async getMentions(filters?: { competitorId?: number; isOwnBrand?: boolean }): Promise<Mention[]> {
    let query = db.select().from(mentions).orderBy(desc(mentions.publishedAt));
    
    if (filters) {
      const conditions = [];
      if (filters.competitorId) conditions.push(eq(mentions.competitorId, filters.competitorId));
      if (filters.isOwnBrand !== undefined) conditions.push(eq(mentions.isOwnBrand, filters.isOwnBrand));
      
      if (conditions.length > 0) {
        // @ts-ignore
        query = query.where(and(...conditions));
      }
    }
    
    return await query;
  }

  async createMention(insertMention: InsertMention): Promise<Mention> {
    const [mention] = await db.insert(mentions).values(insertMention).returning();
    return mention;
  }

  async getIndustryNews(): Promise<IndustryNews[]> {
    return await db.select().from(industryNews).orderBy(desc(industryNews.publishedAt));
  }

  async createIndustryNews(insertNews: InsertIndustryNews): Promise<IndustryNews> {
    const [news] = await db.insert(industryNews).values(insertNews).returning();
    return news;
  }

  async getReports(): Promise<Report[]> {
    return await db.select().from(reports).orderBy(desc(reports.generatedAt));
  }

  async getReport(id: number): Promise<Report | undefined> {
    const [report] = await db.select().from(reports).where(eq(reports.id, id));
    return report;
  }

  async createReport(insertReport: InsertReport): Promise<Report> {
    const [report] = await db.insert(reports).values(insertReport).returning();
    return report;
  }

  async getDashboardStats() {
    // 1. Counts
    const [competitorCount] = await db.select({ count: sql<number>`count(*)` }).from(competitors);
    const [mentionCount] = await db.select({ count: sql<number>`count(*)` }).from(mentions);

    // 2. Avg Sentiment (Simulated calculation: Positive=1, Neutral=0, Negative=-1)
    // This is a simplified SQL approach. 
    // In a real app, you might store numeric sentiment or do this in code.
    // For now, let's just get raw counts of sentiments
    const sentimentCounts = await db.select({
      sentiment: mentions.sentiment,
      count: sql<number>`count(*)`
    }).from(mentions).groupBy(mentions.sentiment);

    let totalScore = 0;
    let totalMentions = 0;
    sentimentCounts.forEach(s => {
      const count = Number(s.count);
      totalMentions += count;
      if (s.sentiment === 'positive') totalScore += count;
      if (s.sentiment === 'negative') totalScore -= count;
    });
    const avgSentiment = totalMentions > 0 ? (totalScore / totalMentions) * 100 : 0; // -100 to 100 scale logic-ish

    // 3. Share of Voice
    // Count mentions per competitor + own brand
    // We need to join mentions with competitors to get names
    const shareData = await db.select({
      name: competitors.name,
      value: sql<number>`count(${mentions.id})`
    })
    .from(mentions)
    .leftJoin(competitors, eq(mentions.competitorId, competitors.id))
    .where(eq(mentions.isOwnBrand, false)) // Competitors only for this chart usually, or mix
    .groupBy(competitors.name);

    // Add own brand count
    const [ownBrandCount] = await db.select({ count: sql<number>`count(*)` }).from(mentions).where(eq(mentions.isOwnBrand, true));
    
    const shareOfVoice = shareData.map(d => ({ name: d.name || 'Unknown', value: Number(d.value) }));
    if (ownBrandCount && Number(ownBrandCount.count) > 0) {
      shareOfVoice.push({ name: 'Our Brand', value: Number(ownBrandCount.count) });
    }

    // 4. Sentiment Trend (Last 7 days mock)
    // For MVP, returning a static or simple structure. 
    // Implementing distinct date grouping in SQL can be verbose.
    // Let's grab recent mentions and aggregate in JS for simplicity/robustness across DBs
    const recentMentions = await db.select().from(mentions).limit(50).orderBy(desc(mentions.publishedAt));
    // Aggregate by date
    const trendMap = new Map<string, { positive: number, negative: number, neutral: number }>();
    
    recentMentions.forEach(m => {
      if (!m.publishedAt) return;
      const date = m.publishedAt.toISOString().split('T')[0];
      if (!trendMap.has(date)) trendMap.set(date, { positive: 0, negative: 0, neutral: 0 });
      const entry = trendMap.get(date)!;
      // @ts-ignore
      if (entry[m.sentiment]) entry[m.sentiment]++;
    });

    const sentimentTrend = Array.from(trendMap.entries()).map(([date, counts]) => ({
      date,
      ...counts
    })).sort((a, b) => a.date.localeCompare(b.date));

    return {
      competitorCount: Number(competitorCount.count),
      mentionCount: Number(mentionCount.count),
      avgSentiment,
      shareOfVoice,
      sentimentTrend
    };
  }
}

export const storage = new DatabaseStorage();
