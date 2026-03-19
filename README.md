# The Jersey Journal - Legal Notices System

Automated court order detection and publication system for The Jersey Journal with integrated GHL CRM and Stripe payments.

## Features

✅ **Court Order Detection** - Automated scraping of NJ court system for publication notices
✅ **Attorney Lookup** - Automatic enrichment with contact information
✅ **GHL Integration** - Seamless contact creation and workflow automation
✅ **Stripe Payments** - Secure payment processing with automatic publishing
✅ **Notice Generation** - Legal-compliant notices for 10 case types
✅ **Publication Scheduling** - Automatic multi-week insertion scheduling
✅ **Affidavit Generation** - Professional PDF affidavits with signatures
✅ **Public Archive** - Searchable legal notice repository
✅ **Admin Dashboard** - Real-time metrics, Kanban pipeline, revenue tracking
✅ **Cron Automation** - Vercel Cron integration for scraping and publishing

## Tech Stack

- **Frontend**: Next.js 14, React 19, Tailwind CSS
- **Backend**: Next.js API Routes, TypeScript
- **Database**: Prisma ORM, Vercel Postgres
- **Payments**: Stripe API, Elements
- **CRM**: GoHighLevel API
- **PDFs**: pdf-lib
- **Scraping**: Puppeteer
- **Hosting**: Vercel

## Project Structure

```
jersey-journal-legal/
├── app/
│   ├── api/
│   │   ├── cron/
│   │   │   ├── scrape/       # Court scraper cron job
│   │   │   └── publish/      # Publication scheduler
│   │   ├── webhooks/stripe/  # Stripe webhook handler
│   │   ├── stripe/           # Payment intent creation
│   │   ├── cases/[id]/       # Case details API
│   │   └── admin/stats/      # Dashboard stats
│   ├── admin/                # Admin dashboard
│   ├── legal-notices/        # Public archive
│   ├── pay/[caseId]/         # Payment page
│   ├── layout.tsx            # Root layout
│   ├── page.tsx              # Homepage
│   └── globals.css           # Global styles
├── components/
│   └── CheckoutForm.tsx      # Stripe Elements form
├── lib/
│   ├── court-scraper.ts      # NJ court scraper
│   ├── attorney-lookup.ts    # Attorney info enrichment
│   ├── ghl-client.ts         # GHL API client
│   ├── notice-generator.ts   # Legal notice templates
│   ├── auto-publisher.ts     # Publication automation
│   ├── affidavit-generator.ts # PDF generation
│   └── logger.ts             # Event logging
├── prisma/
│   └── schema.prisma         # Database schema
├── .env.example              # Environment variables template
├── DEPLOYMENT.md             # Deployment guide
├── README.md                 # This file
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.js
```

## Database Schema

### CourtOrder
```typescript
- id: String (PK)
- caseNumber: String (unique)
- caseType: String (10 types)
- county: String
- courtDivision: String
- judgeName: String?
- propertyAddress: String?
- plaintiffName: String
- defendantName: String?
- attorneyName: String?
- attorneyEmail: String?
- attorneyPhone: String?
- firmName: String?
- barNumber: String?
- orderDate: DateTime
- publicationDeadline: DateTime
- insertionsRequired: Int
- status: String (DETECTED|NOTIFIED|PAID|PUBLISHING|COMPLETE|LOST)
- ghlContactId: String?
- stripePaymentIntentId: String?
- amount: Float?
- noticeText: String?
- affidavitUrl: String?
- createdAt: DateTime
- updatedAt: DateTime
```

### Publication & Affidavit tables
Track individual insertions and PDF delivery.

## API Endpoints

### Public
- `GET /` - Homepage
- `GET /legal-notices` - Archive search
- `GET /legal-notices/[caseNumber]` - Individual notice
- `GET /pay/[caseId]` - Payment page

### Cron (Protected with CRON_SECRET)
- `POST /api/cron/scrape` - Scrape courts
- `POST /api/cron/publish` - Publish scheduled insertions

### Webhooks
- `POST /api/webhooks/stripe` - Stripe payment events

### Admin (Protected)
- `GET /api/admin/stats` - Dashboard statistics

### Internal APIs
- `GET /api/cases/[id]` - Case details
- `POST /api/stripe/create-intent` - Create payment intent

## Workflows

### 1. Court Order Detection
```
Cron (15 min) → Scrape NJ courts
             → Extract case details
             → Attorney lookup
             → Create GHL contact
             → Store in database
```

### 2. Payment Flow
```
Attorney visits /pay/[caseId]
                 → Stripe Elements checkout
                 → Payment processing
                 → Webhook confirmation
                 → Update GHL stage to PAID
                 → Trigger auto-publisher
```

### 3. Publication
```
Payment confirmed → Publish notice immediately
                  → Create publication record
                  → Schedule future insertions
                  → Update GHL with URL
```

### 4. Affidavit Delivery
```
Final insertion completes → Generate PDF
                          → Upload to Vercel Blob
                          → Send via GHL email
                          → Update status to COMPLETE
```

## Environment Setup

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete setup instructions.

### Quick Start (Development)
```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env.local
# Edit .env.local with your values

# Initialize database
npm run db:generate
npm run db:push

# Start dev server
npm run dev
```

## Pricing Model

| Insertions | Price |
|-----------|-------|
| 1         | $149  |
| 2         | $249  |
| 3         | $299  |
| 4         | $399  |
| Annual    | $997  |

## Case Types Supported

1. FORECLOSURE
2. PROBATE
3. NAME_CHANGE
4. DIVORCE
5. GUARDIANSHIP
6. QUIET_TITLE
7. DISSOLUTION
8. ADOPTION
9. EXPUNGEMENT
10. OTHER

## Key Features Explained

### Court Scraper
- Connects to NJ eCourts at ecourts.njcourts.gov
- Searches for publication-related keywords
- Filters by case type codes
- Extracts attorney bar numbers
- Checks for duplicates before creating records

### Attorney Lookup
- Queries NJ bar directory
- Extracts name, email, phone, firm
- Handles PRO SE (self-represented) filers
- Enriches with additional data sources

### GHL Integration
- Creates contacts automatically
- Adds custom fields for case data
- Triggers workflows for notifications
- Updates stages on payment/completion
- Manages all email communication

### Notice Generation
- Templates for 10 case types
- NJ legal compliance
- Jersey Journal masthead
- Auto-populated with case data
- Fully editable before publishing

### Auto-Publisher
- Publishes immediately on payment
- Schedules future insertions
- Creates publication records
- Updates GHL and database
- Generates archives

### Affidavit Generator
- Professional PDF with pdf-lib
- Jersey Journal branding
- Complete publication record
- Attorney signature block
- Notary certification
- Uploaded to Vercel Blob
- Emailed via GHL workflow

### Admin Dashboard
- Revenue metrics (daily/weekly/monthly)
- Case pipeline (Kanban view)
- System health monitoring
- Email and affidavit stats
- Error tracking
- Last scraper run timestamp

## Testing

### Manual Cron Triggers
```bash
# Scrape courts
curl -X POST http://localhost:3000/api/cron/scrape \
  -H "x-api-key: test-secret"

# Publish scheduled
curl -X POST http://localhost:3000/api/cron/publish \
  -H "x-api-key: test-secret"
```

### Stripe Test Cards
- Success: 4242 4242 4242 4242
- Decline: 4000 0000 0000 0002

## Monitoring

- **System Logs**: Database SystemLog table
- **Error Tracking**: Vercel Logs
- **Payment Events**: Stripe Dashboard
- **GHL Workflow**: GHL Platform
- **Database**: Vercel Postgres Dashboard

## Contributing

1. Create feature branch
2. Make changes
3. Test locally
4. Submit PR
5. Deploy to staging/production

## License

Proprietary - The Jersey Journal

## Support

For issues or questions:
- Email: [support email]
- Phone: [support phone]
- Dashboard: https://thejerseyjournal.news/admin

---

Built with ❤️ for The Jersey Journal. Automating legal notice publication since 2026.
