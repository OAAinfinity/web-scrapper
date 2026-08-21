export type DataType = 
  | 'string'
  | 'number'
  | 'currency'
  | 'url'
  | 'image_url'
  | 'boolean'
  | 'email'
  | 'phone'
  | 'date'
  | 'array';

export interface FieldDefinition {
  id: string;
  name: string;
  key: string;
  type: DataType;
  description: string;
  selector?: string;
  attribute?: string; // 'text' | 'href' | 'src' | 'data-*' | 'title'
  required?: boolean;
  sampleValue?: string | number | boolean;
}

export interface ExtractionSchema {
  entityName: string;
  entityDescription: string;
  containerSelector?: string;
  nextPageSelector?: string;
  fields: FieldDefinition[];
}

export interface CrawlSettings {
  maxPages: number;
  requestDelayMs: number;
  userAgent: string;
  customHeaders?: Record<string, string>;
  cookies?: string;
  enableJsRendering: boolean;
  followPagination: boolean;
  respectRobotsTxt: boolean;
  proxyLocation?: 'auto' | 'us' | 'eu' | 'asia';
  cleaningRules: {
    removeDuplicates: boolean;
    trimWhitespace: boolean;
    parseNumericValues: boolean;
    normalizeDates: boolean;
    filterEmptyRecords: boolean;
  };
}

export interface ScrapingJob {
  id: string;
  title: string;
  url: string;
  prompt: string;
  status: 'idle' | 'analyzing' | 'scraping' | 'cleaning' | 'completed' | 'failed';
  createdAt: string;
  completedAt?: string;
  executionTimeMs?: number;
  schema?: ExtractionSchema;
  config: CrawlSettings;
  results: Record<string, any>[];
  pagesScraped: number;
  totalRecords: number;
  logs: ScrapingLogEntry[];
  errorMessage?: string;
  robotsCompliant?: boolean;
  metadata?: {
    pageTitle?: string;
    domain?: string;
    byteSize?: number;
    httpStatus?: number;
  };
}

export interface ScrapingLogEntry {
  timestamp: string;
  level: 'info' | 'success' | 'warn' | 'error';
  message: string;
  details?: any;
}

export interface RobotsReport {
  domain: string;
  url: string;
  accessible: boolean;
  hasRobotsTxt: boolean;
  disallowedPaths: string[];
  allowedPaths: string[];
  crawlDelay?: number;
  sitemaps: string[];
  userAgentRules: Record<string, { disallow: string[]; allow: string[] }>;
  recommendation: 'allowed' | 'restricted' | 'disallowed';
  notes: string;
}

export interface ScheduledTask {
  id: string;
  name: string;
  url: string;
  prompt: string;
  frequency: 'hourly' | 'every_6_hours' | 'daily' | 'weekly' | 'monthly';
  cronExpression?: string;
  isActive: boolean;
  lastRun?: string;
  nextRun: string;
  webhookUrl?: string;
  notificationEmail?: string;
  config: CrawlSettings;
}

export interface ScraperPreset {
  id: string;
  name: string;
  category: 'E-commerce' | 'News & Media' | 'Finance & Crypto' | 'Tech & Jobs' | 'Directory';
  url: string;
  prompt: string;
  description: string;
  sampleExpectedFields: string[];
  demoData?: Record<string, any>[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  dataPoints?: Record<string, any>[];
}
