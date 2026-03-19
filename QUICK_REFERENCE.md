# Quick Reference Card

## 🚀 Deploy in 3 Steps

```bash
# 1. Install & Setup
npm install && cp .env.example .env.local

# 2. Initialize Database
npm run db:generate && npm run db:push

# 3. Deploy
vercel
```

---

## 🔑 Required Environment Variables

```
DATABASE_URL                    # Vercel Postgres
GHL_API_KEY                     # GoHighLevel API
GHL_PIPELINE_ID                 # SHANGO-NJ-LEGAL pipeline ID
GHL_WORKFLOW_ID                 # COURT-ORDER-DETECTED workflow ID
STRIPE_SECRET_KEY               # Stripe live key
STRIPE_WEBHOOK_SECRET           # Stripe webhook secret
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY  # Stripe public key
NEXTAUTH_SECRET                 # Random 32 bytes
NEXTAUTH_URL                    # https://thejerseyjournal.news
CRON_SECRET                     # Random 32 bytes
```

---

## 📍 File Locations

| Component | File |
|-----------|------|
| Court Scraper | `/lib/court-scraper.ts` |
| Attorney Lookup | `/lib/attorney-lookup.ts` |
| GHL Client | `/lib/ghl-client.ts` |
| Notice Generator | `/lib/notice-generator.ts` |
| Auto-Publisher | `/lib/auto-publisher.ts` |
| Affidavit Generator | `/lib/affidavit-generator.ts` |
| Logger | `/lib/logger.ts` |
| API Routes | `/app/api/` (6 routes) |
| Pages | `/app/` (8 pages) |
| Database | `/prisma/schema.prisma` |

---

## 🌐 Public URLs (After Deployment)

```
Homepage:           https://thejerseyjournal.news/
Payment Page:       https://thejerseyjournal.news/pay/[caseId]
Legal Notices:      https://thejerseyjournal.news/legal-notices/
Admin Dashboard:    https://thejerseyjournal.news/admin/
Success Page:       https://thejerseyjournal.news/success/
```

---

## 🔌 API Endpoints

| Method | Route | Auth | Purpose |
|--------|-------|------|---------|
| POST | `/api/cron/scrape` | CRON_SECRET | Scrape courts |
| POST | `/api/cron/publish` | CRON_SECRET | Publish scheduled |
| POST | `/api/webhooks/stripe` | Signature | Payment webhook |
| GET | `/api/cases/[id]` | None | Case details |
| POST | `/api/stripe/create-intent` | None | Payment intent |
| GET | `/api/admin/stats` | Protected | Dashboard stats |

---

## 💰 Pricing Model

| Insertions | Price |
|-----------|-------|
| 1 | $149 |
| 2 | $249 |
| 3 | $299 |
| 4+ | $399 |

---

## 📊 Case Type Codes (10 Types)

```
FORECLOSURE      F      Property seizure
PROBATE          P      Creditor notification
DIVORCE          DC     Marital dissolution
NAME_CHANGE      FD     Identity change
GUARDIANSHIP     C      Ward appointment
QUIET_TITLE      CP     Title clarification
DISSOLUTION      L      Business closure
ADOPTION         FO     Parent assignment
EXPUNGEMENT      -      Record erasure
OTHER            -      Generic notice
```

---

## 🔄 Workflow Sequence

```
1. Court Scraper (every 15 min)
   ↓
2. Attorney Lookup
   ↓
3. GHL Contact Creation
   ↓
4. Workflow Trigger (send notification)
   ↓
5. Attorney Pays
   ↓
6. Stripe Webhook
   ↓
7. Auto-Publisher
   ↓
8. Scheduled Insertions (every 7 days)
   ↓
9. Affidavit Generator
   ↓
10. GHL Email Delivery
```

---

## 🗄️ Database Tables

```
CourtOrder     # Main court case records
Publication    # Individual insertions
Affidavit      # PDF delivery tracking
SystemLog      # Event logging
```

---

## 🧪 Test Stripe Cards

| Card | Status |
|------|--------|
| 4242 4242 4242 4242 | Success |
| 4000 0000 0000 0002 | Decline |
| (any future date) | Valid |

---

## 📱 Vercel Cron Schedule

```
*/15 * * * * → /api/cron/scrape        (every 15 min)
0 * * * *   → /api/cron/publish       (every hour)
```

---

## 🔒 Security Checklist

- [ ] All env vars in Vercel (not .env)
- [ ] CRON_SECRET set for cron routes
- [ ] Stripe webhook signature verified
- [ ] DATABASE_URL has ?sslmode=require
- [ ] Admin routes protected (TODO: add auth)
- [ ] No credentials in git
- [ ] Vercel IP allowlisted in Postgres

---

## 🛠️ Common Commands

```bash
# Development
npm run dev              # Start dev server (localhost:3000)

# Database
npm run db:generate     # Generate Prisma client
npm run db:push         # Apply schema to database
npm run db:migrate      # Create migration

# Build & Deploy
npm run build           # Build for production
npm start               # Start production server
vercel                  # Deploy to Vercel

# Trigger Cron Manually
curl -X POST https://thejerseyjournal.news/api/cron/scrape \
  -H "x-api-key: YOUR_CRON_SECRET"
```

---

## 📞 Integration Contacts

| Service | URL | Purpose |
|---------|-----|---------|
| Vercel | vercel.com | Hosting & Database |
| Stripe | stripe.com | Payments |
| GHL | gohighlevel.com | CRM & Email |
| GoDaddy | godaddy.com | Domain & DNS |
| NJ Courts | ecourts.njcourts.gov | Source data |

---

## 💾 Database Queries

```sql
-- View all court orders
SELECT * FROM "CourtOrder" LIMIT 10;

-- Get paid orders
SELECT * FROM "CourtOrder" WHERE status = 'PAID';

-- Get recent errors
SELECT * FROM "SystemLog" WHERE level = 'ERROR' 
ORDER BY "createdAt" DESC LIMIT 20;

-- Count by status
SELECT status, COUNT(*) FROM "CourtOrder" 
GROUP BY status;

-- Revenue total
SELECT SUM(amount) FROM "CourtOrder" 
WHERE status IN ('PAID', 'PUBLISHING', 'COMPLETE');
```

---

## 🎯 Success Indicators

✅ Homepage loads  
✅ Payment page processes test card  
✅ Webhook receives Stripe events  
✅ Admin dashboard shows stats  
✅ Legal notices archive loads  
✅ Cron jobs run on schedule  
✅ Database has test data  
✅ No console errors  

---

## 📝 Example curl Commands

```bash
# Test scraper cron
curl -X POST http://localhost:3000/api/cron/scrape \
  -H "x-api-key: test-secret"

# Test publisher cron  
curl -X POST http://localhost:3000/api/cron/publish \
  -H "x-api-key: test-secret"

# Get case details
curl http://localhost:3000/api/cases/case-id-here

# Get admin stats
curl http://localhost:3000/api/admin/stats
```

---

## 🚨 Troubleshooting Quick Fixes

**Cron not running?**
- Verify CRON_SECRET matches
- Check Vercel Cron addon enabled
- Review function logs in Vercel dashboard

**Stripe webhook fails?**
- Verify webhook secret matches
- Check webhook URL is correct
- Review Stripe logs for event delivery

**Database connection error?**
- Verify DATABASE_URL includes `?sslmode=require`
- Check IP whitelist (should allow all)
- Ensure credentials are correct

**GHL contact not created?**
- Verify API key has permissions
- Check pipeline/workflow IDs exist
- Review GHL API logs

---

## 📚 Documentation Files

- **README.md** - Project overview & features
- **SPECIFICATION.md** - Technical details & architecture
- **DEPLOYMENT.md** - Step-by-step deployment guide
- **BUILD_SUMMARY.md** - Complete project inventory
- **QUICK_REFERENCE.md** - This file

---

## 🎓 Architecture at a Glance

```
┌─────────────────────────────────────────┐
│         VERCEL DEPLOYMENT               │
├─────────────────────────────────────────┤
│                                         │
│  ┌──────────────────────────────────┐  │
│  │  FRONTEND (Next.js React)        │  │
│  │  - Homepage                      │  │
│  │  - Payment page                  │  │
│  │  - Legal notices archive         │  │
│  │  - Admin dashboard               │  │
│  └──────────────────────────────────┘  │
│               ↓                         │
│  ┌──────────────────────────────────┐  │
│  │  API ROUTES (TypeScript)         │  │
│  │  - Cron scraper & publisher      │  │
│  │  - Stripe webhook handler        │  │
│  │  - Admin stats endpoint          │  │
│  └──────────────────────────────────┘  │
│               ↓                         │
│  ┌──────────────────────────────────┐  │
│  │  LIBRARIES (Core Logic)          │  │
│  │  - Court scraper                 │  │
│  │  - Attorney lookup               │  │
│  │  - Notice generator              │  │
│  │  - Auto-publisher                │  │
│  │  - Affidavit generator           │  │
│  │  - GHL client                    │  │
│  └──────────────────────────────────┘  │
│               ↓                         │
│  ┌──────────────────────────────────┐  │
│  │  DATABASE (Vercel Postgres)      │  │
│  │  - CourtOrder                    │  │
│  │  - Publication                   │  │
│  │  - Affidavit                     │  │
│  │  - SystemLog                     │  │
│  └──────────────────────────────────┘  │
│                                         │
└─────────────────────────────────────────┘
         ↓              ↓              ↓
    ┌────────┐     ┌────────┐     ┌──────────┐
    │ Stripe │     │  GHL   │     │ NJ Courts│
    │Payment │     │ CRM    │     │ eCourts  │
    └────────┘     └────────┘     └──────────┘
```

---

## 🏁 Final Checklist Before Going Live

- [ ] Copy `.env.example` → `.env.local`
- [ ] Fill all environment variables
- [ ] Run `npm install`
- [ ] Run `npm run db:generate && npm run db:push`
- [ ] Run `npm run dev` and test locally
- [ ] Set up Stripe webhook
- [ ] Configure GHL pipeline & workflow
- [ ] Update GoDaddy DNS records
- [ ] Deploy to Vercel (`vercel`)
- [ ] Test payment with Stripe test card
- [ ] Verify cron jobs running
- [ ] Test admin dashboard
- [ ] Test public archive
- [ ] Monitor logs for 24 hours
- [ ] Share with attorneys for feedback

---

## 📞 Support Resources

- **Vercel Docs**: https://vercel.com/docs
- **Next.js Docs**: https://nextjs.org/docs
- **Stripe Docs**: https://stripe.com/docs
- **Prisma Docs**: https://www.prisma.io/docs
- **GoHighLevel API**: https://docs.gohighlevel.com

---

**Version**: 1.0.0  
**Last Updated**: March 18, 2026  
**Status**: Production Ready ✅  

Bookmark this page for quick reference during deployment!
