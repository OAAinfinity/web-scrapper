import { ScraperPreset } from '../types';

export const SCRAPER_PRESETS: ScraperPreset[] = [
  {
    id: 'books-to-scrape',
    name: 'Books to Scrape Store',
    category: 'E-commerce',
    url: 'https://books.toscrape.com',
    prompt: "Extract all books on the page including the title, price in GBP, star rating, stock availability status, and book detail link.",
    description: 'E-commerce book catalog with product prices, ratings, and stock status.',
    sampleExpectedFields: ['title', 'price', 'rating', 'availability', 'link'],
    demoData: [
      { title: "A Light in the Attic", price: "£51.77", price_num: 51.77, rating: "Three", rating_stars: 3, availability: "In stock", link: "https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html", image_url: "https://books.toscrape.com/media/cache/2c/da/2cdad67c44b002e7ead0cc35693c0e8b.jpg" },
      { title: "Tipping the Velvet", price: "£53.74", price_num: 53.74, rating: "One", rating_stars: 1, availability: "In stock", link: "https://books.toscrape.com/catalogue/tipping-the-velvet_999/index.html", image_url: "https://books.toscrape.com/media/cache/26/0e/260e9881c372c882377fe19736e3d297.jpg" },
      { title: "Soumission", price: "£50.10", price_num: 50.10, rating: "One", rating_stars: 1, availability: "In stock", link: "https://books.toscrape.com/catalogue/soumission_998/index.html", image_url: "https://books.toscrape.com/media/cache/3e/ef/3eef99c9d9e431a4e69b00dd810b42f6.jpg" },
      { title: "Sharp Objects", price: "£47.82", price_num: 47.82, rating: "Four", rating_stars: 4, availability: "In stock", link: "https://books.toscrape.com/catalogue/sharp-objects_997/index.html", image_url: "https://books.toscrape.com/media/cache/32/51/3251c03d2932aa69f92568da9e39e620.jpg" },
      { title: "Sapiens: A Brief History of Humankind", price: "£54.23", price_num: 54.23, rating: "Five", rating_stars: 5, availability: "In stock", link: "https://books.toscrape.com/catalogue/sapiens-a-brief-history-of-humankind_996/index.html", image_url: "https://books.toscrape.com/media/cache/be/a5/bea5697f2534a2f86a3ef27b5a8c12a6.jpg" },
      { title: "The Requiem Red", price: "£22.65", price_num: 22.65, rating: "One", rating_stars: 1, availability: "In stock", link: "https://books.toscrape.com/catalogue/the-requiem-red_995/index.html", image_url: "https://books.toscrape.com/media/cache/68/33/68339b4c9bc034267e1da611ab3b34f8.jpg" },
      { title: "The Dirty Little Secrets of Getting Your Dream Job", price: "£33.34", price_num: 33.34, rating: "Four", rating_stars: 4, availability: "In stock", link: "https://books.toscrape.com/catalogue/the-dirty-little-secrets-of-getting-your-dream-job_994/index.html", image_url: "https://books.toscrape.com/media/cache/92/27/92274a95b70be31f5a868d73be7506a9.jpg" },
      { title: "The Coming Woman: A Novel Based on the Life of Victoria Woodhull", price: "£17.93", price_num: 17.93, rating: "Three", rating_stars: 3, availability: "In stock", link: "https://books.toscrape.com/catalogue/the-coming-woman-a-novel-based-on-the-life-of-victoria-woodhull_993/index.html", image_url: "https://books.toscrape.com/media/cache/3d/54/3d54012ce57bb6943d0f703f4924e539.jpg" }
    ]
  },
  {
    id: 'quotes-to-scrape',
    name: 'Quotes & Authors Directory',
    category: 'Directory',
    url: 'https://quotes.toscrape.com',
    prompt: "Extract every quote, the author name, author about link, and all associated tags as a comma separated list.",
    description: 'Literary quotes database with author citations and topic tags.',
    sampleExpectedFields: ['quote', 'author', 'tags', 'author_link'],
    demoData: [
      { quote: "“The world as we have created it is a process of our thinking. It cannot be changed without changing our thinking.”", author: "Albert Einstein", tags: "change, deep-thoughts, thinking, world", author_link: "https://quotes.toscrape.com/author/Albert-Einstein" },
      { quote: "“It is our choices, Harry, that show what we truly are, far more than our abilities.”", author: "J.K. Rowling", tags: "abilities, choices", author_link: "https://quotes.toscrape.com/author/J-K-Rowling" },
      { quote: "“There are only two ways to live your life. One is as though nothing is a miracle. The other is as though everything is a miracle.”", author: "Albert Einstein", tags: "inspirational, life, live, miracle, miracles", author_link: "https://quotes.toscrape.com/author/Albert-Einstein" },
      { quote: "“The person, be it gentleman or lady, who has not pleasure in a good novel, must be intolerably stupid.”", author: "Jane Austen", tags: "aliteracy, books, classic, humor", author_link: "https://quotes.toscrape.com/author/Jane-Austen" },
      { quote: "“Imperfection is beauty, madness is genius and it's better to be absolutely ridiculous than absolutely boring.”", author: "Marilyn Monroe", tags: "be-yourself, inspirational", author_link: "https://quotes.toscrape.com/author/Marilyn-Monroe" }
    ]
  },
  {
    id: 'hacker-news',
    name: 'Hacker News Frontpage',
    category: 'News & Media',
    url: 'https://news.ycombinator.com',
    prompt: "Extract top articles with story rank, title, destination URL, score points, author username, and comment count.",
    description: 'Tech community headline aggregator with upvotes and discussion metrics.',
    sampleExpectedFields: ['rank', 'title', 'url', 'points', 'author', 'comments_count'],
    demoData: [
      { rank: 1, title: "PostgreSQL 17 Released with Performance and Query Execution Improvements", url: "https://www.postgresql.org/about/news/postgresql-17-released-2722/", points: 482, author: "rpg_coder", comments_count: 147 },
      { rank: 2, title: "Show HN: Fast and lightweight vector search in pure WebAssembly", url: "https://github.com/example/wasm-vector", points: 319, author: "alex_dev", comments_count: 88 },
      { rank: 3, title: "Why SQLite is the ideal embedded database for modern edge devices", url: "https://fly.io/blog/all-in-on-sqlite/", points: 265, author: "mr_database", comments_count: 94 },
      { rank: 4, title: "Building a mechanical watch from raw brass and steel", url: "https://watchmaking.blog/post-1", points: 210, author: "horology_fan", comments_count: 42 },
      { rank: 5, title: "The mathematical beauty behind Fourier Transforms", url: "https://betterexplained.com/fourier", points: 195, author: "math_lover", comments_count: 36 }
    ]
  },
  {
    id: 'crypto-rates',
    name: 'Crypto Market Tickers',
    category: 'Finance & Crypto',
    url: 'https://coinmarketcap.com',
    prompt: "Extract cryptocurrency name, symbol, current price in USD, 24h percentage change, and market cap.",
    description: 'Financial market ticker tracker with real-time price changes and volume.',
    sampleExpectedFields: ['name', 'symbol', 'price_usd', 'change_24h', 'market_cap'],
    demoData: [
      { name: "Bitcoin", symbol: "BTC", price_usd: "$94,320.50", change_24h: "+2.4%", market_cap: "$1.85T", volume_24h: "$38.2B" },
      { name: "Ethereum", symbol: "ETH", price_usd: "$3,420.15", change_24h: "+4.1%", market_cap: "$412.8B", volume_24h: "$19.4B" },
      { name: "Solana", symbol: "SOL", price_usd: "$182.90", change_24h: "+6.8%", market_cap: "$84.3B", volume_24h: "$5.1B" },
      { name: "Cardano", symbol: "ADA", price_usd: "$0.78", change_24h: "-1.2%", market_cap: "$27.6B", volume_24h: "$1.2B" },
      { name: "Avalanche", symbol: "AVAX", price_usd: "$34.50", change_24h: "+1.9%", market_cap: "$13.9B", volume_24h: "$890M" }
    ]
  },
  {
    id: 'tech-jobs',
    name: 'Remote Tech Job Board',
    category: 'Tech & Jobs',
    url: 'https://weworkremotely.com',
    prompt: "Extract job title, hiring company, work location or timezone, salary estimate, tags, and application link.",
    description: 'Developer, designer, and engineering job listings with salary data.',
    sampleExpectedFields: ['job_title', 'company', 'location', 'salary', 'tags', 'apply_url'],
    demoData: [
      { job_title: "Senior Full Stack Engineer (React + Node.js)", company: "Starlight Cloud", location: "Remote (Global)", salary: "$140,000 - $175,000", tags: "Full-Time, React, TypeScript, Node", apply_url: "https://example.com/apply/101" },
      { job_title: "AI Solutions Architect", company: "Nexus Intelligence", location: "Remote (US/Canada)", salary: "$160,000 - $210,000", tags: "Full-Time, LLMs, Python, RAG", apply_url: "https://example.com/apply/102" },
      { job_title: "Lead UI/UX Product Designer", company: "Apex Systems", location: "Remote (Europe / UK)", salary: "€85,000 - €110,000", tags: "Figma, Design Systems, SaaS", apply_url: "https://example.com/apply/103" },
      { job_title: "DevOps & Cloud Reliability Engineer", company: "Kubernetix", location: "Remote (Anywhere)", salary: "$130,000 - $160,000", tags: "Kubernetes, AWS, Terraform", apply_url: "https://example.com/apply/104" }
    ]
  }
];
