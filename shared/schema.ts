import { pgTable, text, serial, integer, boolean, timestamp, varchar, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Export auth and chat models
export * from "./models/auth";
export * from "./models/chat";

// Competitors
export const competitors = pgTable("competitors", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  website: text("website"),
  description: text("description"),
  trackedSince: timestamp("tracked_since").defaultNow(),
});

export const insertCompetitorSchema = createInsertSchema(competitors).omit({ id: true, trackedSince: true });
export type Competitor = typeof competitors.$inferSelect;
export type InsertCompetitor = z.infer<typeof insertCompetitorSchema>;

// Mentions (Social Media, News, etc.)
export const mentions = pgTable("mentions", {
  id: serial("id").primaryKey(),
  competitorId: integer("competitor_id").references(() => competitors.id), // Nullable for general industry or own brand
  isOwnBrand: boolean("is_own_brand").default(false),
  source: text("source").notNull(), // e.g., "Twitter", "News", "Reddit"
  content: text("content").notNull(),
  url: text("url"),
  sentiment: text("sentiment").notNull(), // "positive", "negative", "neutral"
  publishedAt: timestamp("published_at").defaultNow(),
});

export const insertMentionSchema = createInsertSchema(mentions).omit({ id: true, publishedAt: true });
export type Mention = typeof mentions.$inferSelect;
export type InsertMention = z.infer<typeof insertMentionSchema>;

// Industry News
export const industryNews = pgTable("industry_news", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  url: text("url").notNull(),
  source: text("source").notNull(),
  sentiment: text("sentiment"),
  publishedAt: timestamp("published_at").defaultNow(),
});

export const insertIndustryNewsSchema = createInsertSchema(industryNews).omit({ id: true, publishedAt: true });
export type IndustryNews = typeof industryNews.$inferSelect;
export type InsertIndustryNews = z.infer<typeof insertIndustryNewsSchema>;

// Reports
export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(), // Markdown or JSON summary
  generatedAt: timestamp("generated_at").defaultNow(),
});

export const insertReportSchema = createInsertSchema(reports).omit({ id: true, generatedAt: true });
export type Report = typeof reports.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;

// Relations
export const competitorsRelations = relations(competitors, ({ many }) => ({
  mentions: many(mentions),
}));

export const mentionsRelations = relations(mentions, ({ one }) => ({
  competitor: one(competitors, {
    fields: [mentions.competitorId],
    references: [competitors.id],
  }),
}));
