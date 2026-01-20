import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas, buildUrl } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import { registerAudioRoutes } from "./replit_integrations/audio";
import { openai } from "./replit_integrations/image"; // Use existing client from image integration which exports it
import { insertCompetitorSchema, insertMentionSchema, insertReportSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Integrations
  await setupAuth(app);
  registerAuthRoutes(app);
  registerChatRoutes(app);
  registerImageRoutes(app);
  registerAudioRoutes(app);

  // Competitors
  app.get(api.competitors.list.path, async (req, res) => {
    const items = await storage.getCompetitors();
    res.json(items);
  });

  app.post(api.competitors.create.path, async (req, res) => {
    try {
      const input = api.competitors.create.input.parse(req.body);
      const item = await storage.createCompetitor(input);
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete(api.competitors.delete.path, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    await storage.deleteCompetitor(id);
    res.status(204).send();
  });

  // Mentions
  app.get(api.mentions.list.path, async (req, res) => {
    const { competitorId, isOwnBrand } = req.query;
    const filters = {
      competitorId: competitorId ? parseInt(competitorId as string) : undefined,
      isOwnBrand: isOwnBrand === 'true' ? true : isOwnBrand === 'false' ? false : undefined,
    };
    const items = await storage.getMentions(filters);
    res.json(items);
  });

  app.post(api.mentions.create.path, async (req, res) => {
    try {
      const input = api.mentions.create.input.parse(req.body);
      const item = await storage.createMention(input);
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Industry News
  app.get(api.industryNews.list.path, async (req, res) => {
    const items = await storage.getIndustryNews();
    res.json(items);
  });

  // Reports (with AI generation)
  app.get(api.reports.list.path, async (req, res) => {
    const items = await storage.getReports();
    res.json(items);
  });

  app.get(api.reports.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    const item = await storage.getReport(id);
    if (!item) return res.status(404).json({ message: "Report not found" });
    res.json(item);
  });

  app.post(api.reports.create.path, async (req, res) => {
    try {
      const { type, targetId } = req.body; // Simple input for now

      // Gather context data for AI
      const mentions = await storage.getMentions();
      const news = await storage.getIndustryNews();
      const competitors = await storage.getCompetitors();

      // Simple context summary
      const context = `
        Competitors: ${competitors.map(c => c.name).join(", ")}
        Recent Mentions Count: ${mentions.length}
        Recent News Count: ${news.length}
        
        Recent News Titles:
        ${news.slice(0, 5).map(n => `- ${n.title}`).join("\n")}
      `;

      // Generate Report Content using OpenAI
      // Note: replit_integrations/chat/routes.ts exports 'openai' client initialized with env vars
      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          { role: "system", content: "You are a senior market intelligence analyst. Generate a concise, executive summary report based on the provided data." },
          { role: "user", content: `Generate a ${type} market intelligence report. \n\nData Context:\n${context}` }
        ],
      });

      const content = response.choices[0]?.message?.content || "Failed to generate report content.";
      const title = `${type.charAt(0).toUpperCase() + type.slice(1)} Market Report - ${new Date().toLocaleDateString()}`;

      const report = await storage.createReport({
        title,
        content,
      });

      res.status(201).json(report);
    } catch (err) {
      console.error("Report generation error:", err);
      res.status(500).json({ message: "Failed to generate report" });
    }
  });

  // Stats
  app.get(api.stats.get.path, async (req, res) => {
    const stats = await storage.getDashboardStats();
    res.json(stats);
  });

  // Seed Data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existing = await storage.getCompetitors();
  if (existing.length > 0) return;

  console.log("Seeding database...");

  const c1 = await storage.createCompetitor({ name: "TechFlow", website: "https://techflow.example.com", description: "Leading provider of flow automation." });
  const c2 = await storage.createCompetitor({ name: "DataStream", website: "https://datastream.example.com", description: "Big data analytics platform." });
  const c3 = await storage.createCompetitor({ name: "CloudSync", website: "https://cloudsync.example.com", description: "Enterprise cloud storage." });

  // Mentions
  await storage.createMention({
    competitorId: c1.id,
    isOwnBrand: false,
    source: "Twitter",
    content: "TechFlow's new update is buggy. Disappointed.",
    sentiment: "negative",
    url: "https://twitter.com/user/status/123"
  });
  await storage.createMention({
    competitorId: c2.id,
    isOwnBrand: false,
    source: "TechCrunch",
    content: "DataStream raises Series B to expand AI capabilities.",
    sentiment: "positive",
    url: "https://techcrunch.example.com/datastream-series-b"
  });
  await storage.createMention({
    isOwnBrand: true,
    source: "LinkedIn",
    content: "Our new dashboard feature is getting great feedback from users!",
    sentiment: "positive",
    url: "https://linkedin.com/post/123"
  });
   await storage.createMention({
    competitorId: c3.id,
    isOwnBrand: false,
    source: "Reddit",
    content: "CloudSync vs TechFlow? Which one is better for small teams?",
    sentiment: "neutral",
    url: "https://reddit.com/r/saas/comments/123"
  });

  // News
  await storage.createIndustryNews({
    title: "AI Regulation Tightens in EU",
    summary: "New policy framework affects data processing limits for SaaS companies.",
    source: "Reuters",
    url: "https://reuters.example.com/ai-regulation",
    sentiment: "neutral"
  });
  await storage.createIndustryNews({
    title: "Market Shift towards Usage-Based Pricing",
    summary: "SaaS companies are increasingly adopting consumption models over flat seats.",
    source: "SaaS Weekly",
    url: "https://saasweekly.example.com/pricing-trends",
    sentiment: "positive"
  });

  console.log("Database seeded!");
}
