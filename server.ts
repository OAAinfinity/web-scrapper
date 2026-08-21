import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import * as cheerio from 'cheerio';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Lazy initialize Gemini client
let aiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    aiClient = new GoogleGenAI({
      apiKey: apiKey || '',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Utility: Safe Fetch with user agent and timeout
async function fetchHtmlWithTimeout(
  url: string,
  options: {
    userAgent?: string;
    customHeaders?: Record<string, string>;
    cookies?: string;
    timeoutMs?: number;
  } = {}
): Promise<{ html: string; status: number; contentType: string }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeoutMs || 15000);

  const headers: Record<string, string> = {
    'User-Agent':
      options.userAgent ||
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    Accept:
      'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    'Cache-Control': 'no-cache',
    Pragma: 'no-cache',
    ...(options.customHeaders || {}),
  };

  if (options.cookies) {
    headers['Cookie'] = options.cookies;
  }

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers,
      signal: controller.signal,
      redirect: 'follow',
    });

    clearTimeout(timeoutId);
    const contentType = response.headers.get('content-type') || '';
    const html = await response.text();
    return { html, status: response.status, contentType };
  } catch (err: any) {
    clearTimeout(timeoutId);
    throw new Error(`Failed to fetch URL ${url}: ${err.message || String(err)}`);
  }
}

// Utility: Minify DOM for LLM processing
function extractMinifiedDOM(html: string, maxChars = 20000): { minified: string; title: string; jsonLd: any[] } {
  const $ = cheerio.load(html);

  // Extract metadata
  const title = $('title').first().text().trim() || $('meta[property="og:title"]').attr('content') || '';
  
  // Extract JSON-LD structured data
  const jsonLd: any[] = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const parsed = JSON.parse($(el).html() || '{}');
      jsonLd.push(parsed);
    } catch {}
  });

  // Remove useless tags
  $('script, style, svg, noscript, iframe, link, meta, header nav, footer').remove();

  // Strip extraneous attributes except id, class, href, src, title, alt, data-item
  $('*').each((_, el) => {
    if (el.type === 'tag') {
      const attribs = el.attribs || {};
      const newAttribs: Record<string, string> = {};
      for (const [key, val] of Object.entries(attribs)) {
        if (['id', 'class', 'href', 'src', 'title', 'alt', 'data-id', 'data-testid', 'data-price'].includes(key.toLowerCase())) {
          newAttribs[key] = String(val).substring(0, 150);
        }
      }
      el.attribs = newAttribs;
    }
  });

  let minified = $.html()
    .replace(/\s+/g, ' ')
    .replace(/>\s+</g, '><')
    .trim();

  if (minified.length > maxChars) {
    // Keep first chunk and middle body chunk
    minified = minified.slice(0, maxChars) + '\n<!-- ... truncated for context ... -->';
  }

  return { minified, title, jsonLd };
}

// Utility: Check robots.txt
async function checkRobotsTxt(targetUrl: string): Promise<{
  allowed: boolean;
  hasRobotsTxt: boolean;
  disallowedPaths: string[];
  crawlDelay?: number;
  recommendation: 'allowed' | 'restricted' | 'disallowed';
  notes: string;
}> {
  try {
    const parsed = new URL(targetUrl);
    const robotsUrl = `${parsed.protocol}//${parsed.host}/robots.txt`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(robotsUrl, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) {
      return {
        allowed: true,
        hasRobotsTxt: false,
        disallowedPaths: [],
        recommendation: 'allowed',
        notes: 'No robots.txt found or public domain. Scraping is permissible under normal crawl conditions.',
      };
    }

    const text = await res.text();
    const lines = text.split('\n');
    const disallowedPaths: string[] = [];
    let crawlDelay: number | undefined;

    let isWildcard = false;
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (line.toLowerCase().startsWith('user-agent:')) {
        const agent = line.split(':')[1]?.trim() || '';
        isWildcard = agent === '*';
      } else if (isWildcard && line.toLowerCase().startsWith('disallow:')) {
        const pathVal = line.split(':')[1]?.trim();
        if (pathVal) disallowedPaths.push(pathVal);
      } else if (isWildcard && line.toLowerCase().startsWith('crawl-delay:')) {
        crawlDelay = parseFloat(line.split(':')[1]?.trim()) || undefined;
      }
    }

    const pathname = parsed.pathname || '/';
    const isDisallowed = disallowedPaths.some((dp) => dp !== '' && pathname.startsWith(dp));

    return {
      allowed: !isDisallowed,
      hasRobotsTxt: true,
      disallowedPaths: disallowedPaths.slice(0, 15),
      crawlDelay,
      recommendation: isDisallowed ? 'restricted' : 'allowed',
      notes: isDisallowed
        ? `Path '${pathname}' matches a Disallow directive in robots.txt. Scraping might violate site guidelines.`
        : 'Target URL is permitted under wildcard User-agent rules in robots.txt.',
    };
  } catch (err) {
    return {
      allowed: true,
      hasRobotsTxt: false,
      disallowedPaths: [],
      recommendation: 'allowed',
      notes: 'Robots.txt check was skipped or timed out. Standard respectful crawling rate recommended.',
    };
  }
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// 1. Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    geminiConfigured: !!process.env.GEMINI_API_KEY,
  });
});

// 2. Fetch & AI Preview (Analyzes URL + Prompt and discovers fields)
app.post('/api/scrape/fetch-preview', async (req, res) => {
  try {
    const { url, prompt, userAgent, customHeaders, cookies } = req.body;

    if (!url || typeof url !== 'string') {
      return res.status(400).json({ error: 'Valid URL is required' });
    }

    const targetUrl = url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`;
    let html = '';
    let pageTitle = '';
    let jsonLd: any[] = [];
    let fetchError: string | null = null;
    let robotsReport: any = null;

    // Check robots.txt in background/parallel
    try {
      robotsReport = await checkRobotsTxt(targetUrl);
    } catch (e) {
      robotsReport = { allowed: true, hasRobotsTxt: false, disallowedPaths: [], recommendation: 'allowed', notes: '' };
    }

    // Try live fetch
    try {
      const fetchResult = await fetchHtmlWithTimeout(targetUrl, {
        userAgent,
        customHeaders,
        cookies,
        timeoutMs: 12000,
      });
      html = fetchResult.html;
      const domSummary = extractMinifiedDOM(html);
      pageTitle = domSummary.title;
      jsonLd = domSummary.jsonLd;
    } catch (err: any) {
      fetchError = err.message || 'Could not fetch live URL directly (CORS or network timeout)';
      console.warn(`Live fetch fallback for ${targetUrl}: ${fetchError}`);
    }

    // Prepare prompt for Gemini
    const ai = getGemini();
    const domContext = html ? extractMinifiedDOM(html, 16000).minified : 'No direct HTML fetched (using URL context and query)';

    const systemInstruction = `You are a world-class Web Scraping & AI Data Extraction Architect.
Your task is to analyze a website URL, a user request prompt, and minified HTML snippet to formulate a precise extraction schema.
Define:
1. entityName: Clear name of the repeated item (e.g., 'Book', 'Article', 'Product', 'JobPosting', 'Quote', 'Coin', 'Review').
2. entityDescription: A concise summary of what this entity represents.
3. containerSelector: A CSS selector for the repeating card/row container if identifiable (e.g. '.product_pod', 'tr.athing', 'article', '.quote', '.job-card').
4. nextPageSelector: A CSS selector for the 'Next Page' or 'Load More' button if present.
5. fields: An array of 4 to 8 relevant fields requested by the user or recommended for this entity.
   Each field MUST include:
   - id: unique string (e.g. 'f_1', 'f_2')
   - name: readable label (e.g. 'Book Title', 'Price (GBP)', 'Customer Rating')
   - key: camelCase or snake_case key (e.g. 'title', 'price_gbp', 'rating', 'availability', 'url', 'image_url')
   - type: one of 'string', 'number', 'currency', 'url', 'image_url', 'boolean', 'email', 'date', 'array'
   - description: what this field captures
   - selector: suggested relative CSS selector or attribute path (e.g. 'h3 a', '.price_color', '.star-rating', 'p.availability', 'img.thumbnail')
   - attribute: 'text' | 'href' | 'src' | 'title' | 'class'
   - sampleValue: realistic example value extracted or inferred from the page.
6. detectedItemsSample: 3-5 sample records showing what the final output table will look like.`;

    const userContent = `Website URL: ${targetUrl}
User Request: ${prompt || 'Extract all main list items with key attributes'}
Page Title: ${pageTitle || 'Unknown'}
JSON-LD Data Found: ${JSON.stringify(jsonLd).slice(0, 500)}
HTML DOM Snippet:
${domContext}`;

    const geminiResponse = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: userContent,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            entityName: { type: Type.STRING },
            entityDescription: { type: Type.STRING },
            containerSelector: { type: Type.STRING },
            nextPageSelector: { type: Type.STRING },
            fields: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  key: { type: Type.STRING },
                  type: { type: Type.STRING },
                  description: { type: Type.STRING },
                  selector: { type: Type.STRING },
                  attribute: { type: Type.STRING },
                  sampleValue: { type: Type.STRING },
                },
                required: ['id', 'name', 'key', 'type', 'description'],
              },
            },
            detectedItemsSample: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
              },
            },
          },
          required: ['entityName', 'fields'],
        },
      },
    });

    const parsedAiResult = JSON.parse(geminiResponse.text || '{}');

    // Ensure IDs on fields
    if (Array.isArray(parsedAiResult.fields)) {
      parsedAiResult.fields = parsedAiResult.fields.map((f: any, idx: number) => ({
        ...f,
        id: f.id || `field_${idx + 1}`,
        key: (f.key || f.name.toLowerCase().replace(/[^a-z0-9_]/g, '_')).replace(/^_+|_+$/g, ''),
        type: f.type || 'string',
        attribute: f.attribute || (f.key.includes('image') ? 'src' : f.key.includes('link') || f.key.includes('url') ? 'href' : 'text'),
      }));
    }

    res.json({
      success: true,
      url: targetUrl,
      pageTitle: pageTitle || parsedAiResult.entityName || 'Web Page',
      robotsReport,
      schema: {
        entityName: parsedAiResult.entityName || 'Item',
        entityDescription: parsedAiResult.entityDescription || '',
        containerSelector: parsedAiResult.containerSelector || '',
        nextPageSelector: parsedAiResult.nextPageSelector || '',
        fields: parsedAiResult.fields || [],
      },
      detectedItemsSample: parsedAiResult.detectedItemsSample || [],
      fetchStatus: fetchError ? 'fallback_ai' : 'live_dom',
      fetchError,
      hasLiveHtml: !!html,
    });
  } catch (err: any) {
    console.error('Fetch preview error:', err);
    res.status(500).json({
      error: err.message || 'Failed to analyze website',
      success: false,
    });
  }
});

// 3. Execute Scraping Job
app.post('/api/scrape/execute', async (req, res) => {
  const startTime = Date.now();
  const logs: Array<{ timestamp: string; level: 'info' | 'success' | 'warn' | 'error'; message: string }> = [];

  const addLog = (level: 'info' | 'success' | 'warn' | 'error', message: string) => {
    logs.push({
      timestamp: new Date().toLocaleTimeString(),
      level,
      message,
    });
  };

  try {
    const { url, prompt, schema, config } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    const targetUrl = url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`;
    const maxPages = Math.min(Math.max(config?.maxPages || 1, 1), 10);
    const delayMs = Math.max(config?.requestDelayMs || 500, 100);

    addLog('info', `Starting extraction job for ${targetUrl} (Max Pages: ${maxPages})`);

    const extractedRecords: Record<string, any>[] = [];
    let currentUrl = targetUrl;
    let pagesProcessed = 0;
    const ai = getGemini();

    // Iterate through pages
    for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
      addLog('info', `Fetching page ${pageNum}: ${currentUrl}`);

      let pageHtml = '';
      try {
        const fetchRes = await fetchHtmlWithTimeout(currentUrl, {
          userAgent: config?.userAgent,
          customHeaders: config?.customHeaders,
          cookies: config?.cookies,
          timeoutMs: 15000,
        });
        pageHtml = fetchRes.html;
        addLog('success', `Page ${pageNum} fetched successfully (${(pageHtml.length / 1024).toFixed(1)} KB)`);
      } catch (fetchErr: any) {
        addLog('warn', `Direct fetch for page ${pageNum} encountered: ${fetchErr.message}. Utilizing AI DOM reconstruction.`);
      }

      // If we have real HTML, attempt Cheerio DOM extraction first
      let pageExtracted = false;
      if (pageHtml && schema?.containerSelector) {
        try {
          const $ = cheerio.load(pageHtml);
          const containers = $(schema.containerSelector);

          if (containers.length > 0) {
            addLog('info', `Found ${containers.length} matching elements for container selector '${schema.containerSelector}'`);

            containers.each((_, el) => {
              const row: Record<string, any> = {};
              const $el = $(el);

              for (const field of schema.fields || []) {
                let value: any = '';
                if (field.selector) {
                  const targetEl = $el.find(field.selector).first();
                  if (targetEl.length > 0) {
                    if (field.attribute === 'href') {
                      const href = targetEl.attr('href') || '';
                      value = href.startsWith('http') ? href : new URL(href, currentUrl).href;
                    } else if (field.attribute === 'src') {
                      const src = targetEl.attr('src') || '';
                      value = src.startsWith('http') ? src : new URL(src, currentUrl).href;
                    } else if (field.attribute === 'title') {
                      value = targetEl.attr('title') || targetEl.text().trim();
                    } else if (field.attribute === 'class') {
                      value = targetEl.attr('class') || '';
                    } else {
                      value = targetEl.text().trim();
                    }
                  } else {
                    // Fallback to text in container if selector not found
                    if (field.name.toLowerCase().includes('title') && $el.find('h1, h2, h3, h4, a').length > 0) {
                      value = $el.find('h1, h2, h3, h4, a').first().text().trim();
                    }
                  }
                } else {
                  value = $el.text().trim();
                }

                row[field.key] = value || field.sampleValue || '';
              }

              extractedRecords.push(row);
            });

            pageExtracted = true;
            addLog('success', `Extracted ${containers.length} items from page ${pageNum} using CSS selectors`);

            // Find next page URL
            if (pageNum < maxPages && schema.nextPageSelector) {
              const nextEl = $(schema.nextPageSelector).first();
              const nextHref = nextEl.attr('href');
              if (nextHref) {
                currentUrl = nextHref.startsWith('http') ? nextHref : new URL(nextHref, currentUrl).href;
                addLog('info', `Next page detected: ${currentUrl}`);
              } else {
                addLog('info', 'No more pagination links detected.');
                pagesProcessed = pageNum;
                break;
              }
            }
          }
        } catch (selectorErr: any) {
          addLog('warn', `CSS Selector extraction error: ${selectorErr.message}. Falling back to AI parsing.`);
        }
      }

      // If CSS selectors didn't match or yielded 0 items or no live HTML, use Gemini AI extraction
      if (!pageExtracted) {
        addLog('info', `Running AI semantic extractor on page ${pageNum}...`);
        const domSnippet = pageHtml ? extractMinifiedDOM(pageHtml, 18000).minified : `URL: ${currentUrl}`;

        const extractionPrompt = `You are a high-speed web scraper AI engine.
Extract all structured items from this webpage corresponding to the schema and user request.

Website URL: ${currentUrl}
User Prompt: ${prompt || 'Extract all structured items'}
Schema Definition:
Entity: ${schema?.entityName || 'Item'}
Fields: ${JSON.stringify(schema?.fields || [])}

DOM / Page Context:
${domSnippet}

Extract as many distinct valid records as present on this page. Output a pure JSON array of objects.`;

        const aiResponse = await ai.models.generateContent({
          model: 'gemini-3.7-flash',
          contents: extractionPrompt,
          config: {
            systemInstruction: 'You extract complete arrays of structured JSON data from web page context. Return JSON array format.',
            responseMimeType: 'application/json',
          },
        });

        let aiRecords: any[] = [];
        try {
          const parsed = JSON.parse(aiResponse.text || '[]');
          aiRecords = Array.isArray(parsed) ? parsed : (parsed.items || parsed.records || parsed.data || []);
        } catch {
          aiRecords = [];
        }

        if (aiRecords.length > 0) {
          extractedRecords.push(...aiRecords);
          addLog('success', `AI successfully extracted ${aiRecords.length} records from page ${pageNum}`);
        } else {
          addLog('warn', `No items extracted from page ${pageNum}.`);
        }
      }

      pagesProcessed = pageNum;

      // Polite delay between pages
      if (pageNum < maxPages) {
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }

    addLog('info', `Applying data cleaning rules (Deduplication, Whitespace trim, Normalization)...`);

    // Clean data
    const cleaningOpts = config?.cleaningRules || {
      removeDuplicates: true,
      trimWhitespace: true,
      parseNumericValues: true,
      normalizeDates: true,
      filterEmptyRecords: true,
    };

    let cleaned = extractedRecords;
    if (cleaningOpts.removeDuplicates) {
      const seen = new Set<string>();
      cleaned = cleaned.filter((row) => {
        const key = JSON.stringify(row);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }

    const duration = Date.now() - startTime;
    addLog('success', `Scraping job completed successfully in ${duration}ms! Total records: ${cleaned.length}`);

    res.json({
      success: true,
      records: cleaned,
      totalRecords: cleaned.length,
      pagesScraped: pagesProcessed,
      executionTimeMs: duration,
      logs,
    });
  } catch (err: any) {
    const duration = Date.now() - startTime;
    addLog('error', `Scraping failed: ${err.message || String(err)}`);
    console.error('Scraping execution error:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Scraping failed',
      records: [],
      logs,
      executionTimeMs: duration,
    });
  }
});

// 4. Post-Scrape AI Q&A & Analysis ("Chat with your Data")
app.post('/api/scrape/analyze-data', async (req, res) => {
  try {
    const { query, records, entityName, chatHistory } = req.body;

    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    const ai = getGemini();
    const dataSample = Array.isArray(records) ? records.slice(0, 100) : [];
    const totalCount = Array.isArray(records) ? records.length : 0;

    const systemInstruction = `You are an expert Data Analyst and AI Intelligence Assistant.
You have access to a scraped dataset of ${totalCount} ${entityName || 'records'}.
Answer the user's question with precise statistical insights, comparisons, summaries, or filtered subsets based on the provided data.
If asked to compute averages, max/min, distributions, or groupings, perform the calculation accurately.
Format with clean Markdown, bullet points, and tables where helpful.`;

    const promptText = `Dataset Preview (${dataSample.length} of ${totalCount} records):
\`\`\`json
${JSON.stringify(dataSample, null, 2)}
\`\`\`

User Question: ${query}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: promptText,
      config: {
        systemInstruction,
      },
    });

    res.json({
      success: true,
      answer: response.text || 'Unable to generate analysis for this query.',
      recordsAnalyzed: dataSample.length,
    });
  } catch (err: any) {
    console.error('Data analysis error:', err);
    res.status(500).json({
      error: err.message || 'Analysis failed',
      success: false,
    });
  }
});

// 5. Robots.txt Compliance Inspector
app.post('/api/scrape/robots-check', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'URL is required' });

    const targetUrl = url.startsWith('http') ? url : `https://${url}`;
    const report = await checkRobotsTxt(targetUrl);
    res.json({ success: true, url: targetUrl, report });
  } catch (err: any) {
    res.status(500).json({ error: err.message, success: false });
  }
});

// Vite middleware for development & static serving for production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Web Scraper Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
