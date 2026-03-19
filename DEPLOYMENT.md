# Jersey Journal Legal Notices - Deployment Guide

## Prerequisites

- Node.js 18+ and npm
- Vercel account
- Vercel Postgres database
- Stripe account (live mode)
- GoHighLevel account with API access
- GoDaddy account for DNS management

## Step 1: Clone and Setup

```bash
git clone <your-repo-url>
cd jersey-journal-legal
npm install
```

## Step 2: Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in all required values:

```bash
cp .env.example .env.local
```

### Required Environment Variables:

```
# Vercel Postgres
DATABASE_URL=postgresql://user:password@vercel-postgres.vercel.postgres.com:5432/verceldb?sslmode=require

# GoHighLevel Integration
GHL_API_KEY=your-ghl-api-key
GHL_PIPELINE_ID=your-ghl-pipeline-id (SHANGO-NJ-LEGAL)
GHL_WORKFLOW_ID=your-ghl-workflow-id (COURT-ORDER-DETECTED)

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...

# NextAuth
NEXTAUTH_SECRET=generate-with: openssl rand -base64 32
NEXTAUTH_URL=https://thejerseyjournal.news

# Security
CRON_SECRET=generate-with: openssl rand -base64 32
```

## Step 3: Setup Vercel Postgres

1. Create a new Vercel Postgres database in your Vercel project
2. Copy the DATABASE_URL to your .env.local

## Step 4: Initialize Database

```bash
npm run db:generate
npm run db:push
```

This creates the required tables:
- `CourtOrder` - Main case records
- `Publication` - Insertion tracking
- `Affidavit` - PDF URLs and email tracking
- `SystemLog` - Event and error logging

## Step 5: Configure Stripe Webhook

1. Go to Stripe Dashboard → Developers → Webhooks
2. Add endpoint: `https://thejerseyjournal.news/api/webhooks/stripe`
3. Select events:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
4. Copy webhook signing secret to STRIPE_WEBHOOK_SECRET

## Step 6: Setup GoHighLevel Integration

1. Create custom fields in GHL for each court order detail:
   - `caseNumber` (Text)
   - `caseType` (Dropdown)
   - `county` (Text)
   - `propertyAddress` (Text)
   - `deadline` (DateTime)
   - `insertions` (Number)
   - `amount` (Currency)
   - `noticeText` (Long Text)
   - `publicationUrl` (URL)
   - `affidavitUrl` (URL)

2. Create pipeline "SHANGO-NJ-LEGAL" with stages:
   - DETECTED
   - NOTIFIED
   - OPENED
   - CLICKED
   - PAID
   - PUBLISHING
   - COMPLETE
   - LOST

3. Create workflow "COURT-ORDER-DETECTED" that:
   - Sends initial notification email to attorney
   - Updates contact with payment link
   - Awaits payment status update

4. Create email template for affidavit delivery

## Step 7: Configure GoDaddy DNS

Add these DNS records:

```
Type: A
Name: @
Value: Vercel IP (from Vercel domains page)

Type: CNAME
Name: www
Value: cname.vercel-dns.com

Type: CNAME
Name: api
Value: cname.vercel-dns.com
```

Add Vercel nameservers if using full DNS:
```
NS: ns1.vercel-dns.com
NS: ns2.vercel-dns.com
NS: ns3.vercel-dns.com
NS: ns4.vercel-dns.com
```

## Step 8: Deploy to Vercel

Option A: GitHub Integration (Recommended)
```bash
# Push to GitHub
git push origin main

# Vercel auto-deploys on push
```

Option B: Vercel CLI
```bash
npm install -g vercel
vercel
```

## Step 9: Configure Cron Jobs

In `vercel.json`, cron jobs are pre-configured:

- **Court Scraper**: Every 15 minutes → `/api/cron/scrape`
- **Publisher**: Every hour → `/api/cron/publish`

To trigger manually for testing:

```bash
curl -X POST https://thejerseyjournal.news/api/cron/scrape \
  -H "x-api-key: $CRON_SECRET"

curl -X POST https://thejerseyjournal.news/api/cron/publish \
  -H "x-api-key: $CRON_SECRET"
```

## Step 10: Verify Deployment

1. **Database**: Check Vercel Postgres dashboard for tables
2. **Website**: Visit https://thejerseyjournal.news
3. **Admin**: Visit https://thejerseyjournal.news/admin
4. **Legal Notices**: Visit https://thejerseyjournal.news/legal-notices
5. **Payment**: Test with case ID at /pay/[caseId]

## Testing Payment Flow

Use Stripe test cards:

```
Card: 4242 4242 4242 4242
Expiry: 12/25
CVC: 123
```

## Monitoring & Troubleshooting

### View Logs
```bash
vercel logs --follow
```

### Check Database
```bash
# Connect to Vercel Postgres
psql $DATABASE_URL

# Query tables
SELECT * FROM "CourtOrder" LIMIT 10;
SELECT * FROM "SystemLog" ORDER BY "createdAt" DESC LIMIT 20;
```

### Common Issues

**Cron jobs not running:**
- Verify Vercel Cron addon is enabled
- Check x-api-key header matches CRON_SECRET
- Look at function logs in Vercel dashboard

**Stripe webhook failures:**
- Verify webhook URL is correct
- Check webhook signing secret matches
- Review Stripe logs for event delivery

**GHL integration not working:**
- Verify API key has correct permissions
- Check pipeline and workflow IDs exist in GHL
- Review GHL API logs

**Database connection issues:**
- Verify DATABASE_URL includes `?sslmode=require`
- Check IP whitelist (should allow all for Vercel)
- Ensure database credentials are correct

## Production Checklist

- [ ] All environment variables set in Vercel
- [ ] Database migrations completed
- [ ] Stripe webhook configured and tested
- [ ] GHL pipeline and workflow created
- [ ] DNS records pointing to Vercel
- [ ] SSL certificate auto-configured by Vercel
- [ ] Cron jobs running successfully
- [ ] Test payment completed successfully
- [ ] Admin dashboard accessible
- [ ] Legal notices accessible publicly
- [ ] Error logging working
- [ ] Backup strategy in place

## Security Notes

- Never commit `.env.local` to git
- Use strong CRON_SECRET and NEXTAUTH_SECRET
- Restrict admin dashboard access (implement auth)
- Enable Stripe account security features
- Monitor API logs for unauthorized access
- Regular database backups via Vercel

## Support & Maintenance

- Monitor system logs daily
- Review failed cases/errors
- Update court scraper keywords as needed
- Test email flows monthly
- Review Stripe and GHL integrations quarterly

---

For questions or issues, contact The Jersey Journal at [contact info]
