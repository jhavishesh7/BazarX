# B2B Nepal Marketplace

An AI-powered multi-vendor B2B eCommerce platform designed specifically for the Nepal market. This platform combines features from Amazon Business and Alibaba with advanced AI capabilities for procurement and vendor matching.

## Features

### Core Platform Features

#### Multi-Vendor Marketplace
- Vendor onboarding with KYC verification (PAN/VAT)
- Product bulk listing with MOQ and tiered pricing
- Multi-warehouse inventory management
- Vendor trust scoring and analytics

#### AI-Powered Procurement
- Conversational AI assistant for creating RFQs
- Natural language processing to extract structured data
- Smart vendor matching algorithm
- Automated bidding recommendations

#### RFQ (Request for Quotation) System
- Buyers create custom procurement requests
- AI extracts: product, quantity, budget, location, timeline
- Vendors submit competitive bids
- Real-time negotiation system
- Progress tracking and status updates

#### Admin Moderation
- Vendor verification and approval
- RFQ moderation and routing
- Order monitoring and dispute resolution
- Platform analytics and insights
- Commission rate management

### Nepal-Specific Features

#### Localization
- English and Nepali language support
- NPR currency throughout
- Nepal-specific categories with Nepali translations
- Major Nepal cities supported for delivery

#### Payment Methods (Ready for Integration)
- eSewa
- Khalti
- IME Pay
- Bank Transfer
- Cash on Delivery (B2B controlled)

#### Regional Support
- Location-aware delivery logistics
- Inter-city delivery tracking
- Support for major Nepal cities:
  - Kathmandu, Pokhara, Lalitpur, Bhaktapur
  - Biratnagar, Birgunj, Dharan, Hetauda

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL (Supabase)
- **Backend**: Supabase Edge Functions
- **Authentication**: Supabase Auth
- **Icons**: Lucide React

## Database Schema

The platform includes a comprehensive database schema with:

- **User Management**: Role-based access (Admin, Vendor, Buyer)
- **Vendor Profiles**: Business details, KYC, trust scoring
- **Buyer Profiles**: Business type, credit management
- **Products**: With bulk pricing tiers and inventory
- **RFQs**: AI-assisted procurement requests
- **Bids**: Vendor responses to RFQs
- **Orders**: Complete order lifecycle management
- **Reviews**: Product and vendor reviews with AI sentiment
- **Negotiations**: Real-time messaging between buyers and vendors
- **AI Interactions**: Logging for AI improvement

All tables have Row Level Security (RLS) enabled for data protection.

## Getting Started

### Prerequisites

1. Node.js 18+ installed
2. A Supabase account and project

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file based on `.env.example`:
   ```
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Build for production:
   ```bash
   npm run build
   ```

## User Roles

### Buyer Portal
- AI Procurement Assistant (conversational interface)
- Create and manage RFQs
- View and compare vendor bids
- Order management
- Save favorite suppliers
- Dashboard with analytics

### Vendor Portal
- Product catalog management
- Browse available RFQs
- Submit competitive bids
- Order fulfillment
- Performance analytics
- Trust score tracking

### Admin Portal
- Vendor verification and management
- Buyer account monitoring
- RFQ moderation and approval
- Order oversight
- Platform analytics
- Commission management
- Regional demand insights

## AI Features

### Procurement Assistant
The AI assistant helps buyers create detailed RFQs through natural conversation:

**Example Input:**
"I need 500 LED bulbs for hotel rooms, delivery in Pokhara within 10 days, budget NPR 80 per unit"

**AI Extracts:**
- Product: LED bulbs
- Quantity: 500
- Budget: NPR 80/unit
- Location: Pokhara
- Timeline: 10 days
- Use case: Hotel rooms

### Vendor Matching
The AI vendor matching function analyzes:
- Vendor trust scores
- Historical performance
- Location feasibility
- Pricing compatibility
- Category expertise

Returns ranked list of best-matched vendors for each RFQ.

## Product Categories

The platform includes 12 main categories with subcategories:

1. Office Supplies
2. Electrical & Electronics
3. Hotel & Restaurant Supplies
4. Construction Materials
5. Medical & Healthcare
6. Food & Beverage
7. Furniture & Fixtures
8. Industrial Machinery
9. Textiles & Garments
10. Automotive Parts
11. Cleaning & Sanitation
12. Packaging Materials

All categories include Nepali translations.

## Edge Functions

### AI Vendor Matching
**Endpoint:** `/functions/v1/ai-vendor-matching`

Matches RFQs with suitable vendors based on multiple criteria:
- Trust scores
- Experience level
- Historical performance
- Budget compatibility

**Usage:**
```javascript
const response = await fetch(
  `${SUPABASE_URL}/functions/v1/ai-vendor-matching`,
  {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ rfqId: 'your-rfq-id' })
  }
);
```

## Security

- Row Level Security (RLS) enabled on all tables
- Role-based access control
- Restrictive policies by default
- Secure authentication with Supabase Auth
- JWT-based authorization
- Admin approval required for vendors

## Future Enhancements

- Group buying features
- Credit-based purchasing
- Escrow system for large orders
- Smart restocking reminders
- AI demand forecasting
- Voice-based RFQ creation
- Mobile app (React Native)
- Real-time chat between buyers and vendors
- Advanced analytics dashboard
- Payment gateway integration
- SMS notifications via Nepal telecom

## Design Principles

- Clean, trust-focused B2B design
- Dashboard-first layout
- Large readable typography
- Mobile-first responsive design
- High contrast for readability
- Fast loading (low bandwidth friendly)
- Consistent 8px spacing system
- Professional color palette (no purple/indigo)

## Contributing

This is a production-ready MVP. To extend:

1. Implement payment gateway integrations
2. Add real-time notifications
3. Build mobile apps
4. Enhance AI capabilities
5. Add more Nepal-specific features
6. Implement advanced analytics

## License

Proprietary - All rights reserved

## Support

For issues or questions, please contact the development team.

---

Built with modern web technologies for the Nepal B2B market.
