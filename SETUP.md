# Setup Guide - B2B Nepal Marketplace

## Quick Start

### 1. Database Setup

The database schema has already been created with all necessary tables and relationships.

### 2. Create Admin Account

To create the first admin account, you'll need to:

1. Sign up through the application as a vendor or buyer
2. Then manually update the role in the database:

```sql
-- Update user role to admin
UPDATE profiles
SET role = 'admin'
WHERE email = 'your-admin-email@example.com';
```

Alternatively, you can directly insert an admin profile after creating the auth user.

### 3. Environment Variables

Make sure your `.env` file contains:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Test Accounts

For testing, you can create:

**Admin Account:**
- Email: admin@b2bnepal.com
- Role: admin

**Vendor Account:**
- Email: vendor@example.com
- Role: vendor
- Business Type: Wholesaler

**Buyer Account:**
- Email: buyer@example.com
- Role: buyer
- Business Type: Hotel

## Sample Data

The database has been seeded with:

✅ 12 main product categories
✅ Multiple subcategories
✅ English and Nepali translations
✅ Nepal-specific categories

## Testing the AI Features

### AI Procurement Assistant

Test the AI assistant with these sample queries:

```
"I need 100 office chairs, budget NPR 8000 each, delivery in Kathmandu"

"Need 1000 disposable cups, budget NPR 5 per cup, delivery in Pokhara within 5 days"

"I need 500 LED bulbs 15W for hotel, budget NPR 150 each, delivery in Lalitpur within 10 days"

"Looking for 50 sets of bed linens for hotel, budget NPR 2000 per set, delivery in Kathmandu within 2 weeks"
```

The AI will extract:
- Product name
- Quantity
- Budget per unit
- Delivery location
- Timeline

### AI Vendor Matching

Once you have:
1. Created vendor accounts
2. Created an RFQ

You can test the vendor matching edge function:

```javascript
const response = await fetch(
  `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-vendor-matching`,
  {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ rfqId: 'your-rfq-id' })
  }
);

const data = await response.json();
console.log('Matched vendors:', data.matches);
```

## User Workflows

### Buyer Journey

1. **Sign Up** → Select "I'm a Buyer" → Fill business details
2. **AI Assistant** → Describe what you need to purchase
3. **Create RFQ** → AI extracts data and creates structured request
4. **Review Bids** → Vendors submit competitive bids
5. **Negotiate** → Chat with vendors, counter-offer
6. **Place Order** → Accept best bid and complete order
7. **Review** → Rate vendor and product

### Vendor Journey

1. **Sign Up** → Select "I'm a Vendor" → Fill business details + PAN
2. **Wait for Approval** → Admin verifies your account
3. **Add Products** → List products with bulk pricing tiers
4. **Browse RFQs** → Find procurement requests
5. **Submit Bids** → Offer competitive pricing
6. **Negotiate** → Discuss with buyers
7. **Fulfill Orders** → Ship products and update status

### Admin Journey

1. **Sign In** → Access admin portal
2. **Verify Vendors** → Approve/reject vendor applications
3. **Moderate RFQs** → Review and approve procurement requests
4. **Monitor Orders** → Track platform transactions
5. **Resolve Disputes** → Handle conflicts between parties
6. **View Analytics** → Track platform performance

## Nepal-Specific Testing

### Test Different Cities

- Kathmandu (काठमाडौं)
- Pokhara (पोखरा)
- Lalitpur (ललितपुर)
- Bhaktapur (भक्तपुर)
- Biratnagar (बिराटनगर)
- Birgunj (बीरगंज)

### Test Categories in Nepali

The AI should recognize both English and Nepali category names:
- "कार्यालय सामग्री" (Office Supplies)
- "विद्युतीय तथा इलेक्ट्रोनिक्स" (Electrical & Electronics)
- "होटल तथा रेस्टुरेन्ट सामग्री" (Hotel & Restaurant Supplies)

## Development Tips

### Running the App

```bash
# Development
npm run dev

# Build
npm run build

# Preview production build
npm run preview

# Type checking
npm run typecheck

# Linting
npm run lint
```

### Accessing Different Portals

The app automatically routes users based on their role:
- **Admin** → Admin Dashboard
- **Vendor** → Vendor Dashboard
- **Buyer** → Buyer Dashboard

### Database Queries

Use Supabase Studio to:
- View tables and data
- Run SQL queries
- Monitor RLS policies
- Check edge function logs

## Common Issues

### Issue: Can't sign in after creating account
**Solution:** Make sure the profile was created in the profiles table. Check:
```sql
SELECT * FROM profiles WHERE email = 'your-email@example.com';
```

### Issue: Vendor sees "Pending Verification"
**Solution:** Admin needs to approve the vendor:
```sql
UPDATE vendor_profiles
SET verification_status = 'verified',
    verified_at = NOW()
WHERE user_id = 'vendor-user-id';
```

### Issue: RFQ not showing to vendors
**Solution:** Admin needs to approve the RFQ:
```sql
UPDATE rfqs
SET admin_approved = true,
    status = 'published'
WHERE id = 'rfq-id';
```

### Issue: AI not extracting data correctly
**Solution:** The AI uses basic pattern matching. For production, integrate with OpenAI or similar NLP service.

## Next Steps

1. ✅ Create your admin account
2. ✅ Create test vendor accounts
3. ✅ Create test buyer accounts
4. ✅ Verify vendors through admin portal
5. ✅ Add some products as vendors
6. ✅ Create RFQs as buyers using AI assistant
7. ✅ Submit bids as vendors
8. ✅ Test the complete order flow

## Production Checklist

Before going live:

- [ ] Configure real payment gateways (eSewa, Khalti, IME Pay)
- [ ] Set up email notifications (Supabase or SendGrid)
- [ ] Integrate SMS notifications
- [ ] Set up proper domain and SSL
- [ ] Configure CDN for images
- [ ] Set up monitoring and analytics
- [ ] Create Terms of Service and Privacy Policy
- [ ] Set up customer support system
- [ ] Configure backup and disaster recovery
- [ ] Load testing and optimization
- [ ] Security audit
- [ ] Compliance with Nepal e-commerce regulations

## Support

For technical issues:
1. Check the console for errors
2. Review Supabase logs
3. Check edge function logs
4. Verify RLS policies

---

Happy building! 🇳🇵
