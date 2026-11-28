# PrintHubInk – Custom Printing & Artwork Studio

PrintHubInk is a full-stack custom printing and artwork design platform that allows customers to personalize print products, design artwork, calculate pricing, place orders, make payments, and review print proofs.

The platform provides separate customer and admin dashboards to manage the complete artwork review and order management workflow.

## Live Demo

- **Live Website:** https://printhubink.vercel.app
- **GitHub Repository:** https://github.com/priya-bhondwe/printhubink

---

## Features

### Customer Features

- Responsive and user-friendly interface
- Customer registration and login
- Browse six custom printing product categories
- Product customization based on material, dimensions, and quantity
- Dynamic pricing and quantity-based discounts
- Interactive artwork designer using Fabric.js
- Add and edit text, shapes, and images
- Customize font size, color, and text formatting
- Undo and redo functionality
- Save artwork to cloud storage
- Export artwork as PNG
- Checkout and Razorpay test payment integration
- Customer dashboard and order history
- Order status tracking
- View print proofs
- Approve proofs or request artwork changes
- Product inspiration gallery

### Admin Features

- Secure role-based admin access
- Admin dashboard with order and payment information
- Customer and order management
- View customer artwork and product configurations
- Update order status
- Generate print proofs
- Review customer feedback
- Edit customer artwork
- Generate revised proof versions
- Preserve previous artwork versions
- Create notification records for proof updates

---

## Product Categories

| Product              | Description                              |
| -------------------- | ---------------------------------------- |
| Labels & Stickers    | Custom labels and printed stickers       |
| Race & Event Numbers | Personalized race bibs and event numbers |
| MTB Boards           | Customized mountain bike number boards   |
| Stamps               | Personalized business and rubber stamps  |
| Trophies             | Customized awards and trophies           |
| Laser-cut Work       | Personalized laser-cut products          |

---

## Technology Stack

### Frontend

- Next.js 16
- React.js
- TypeScript
- Tailwind CSS
- Lucide React
- Fabric.js

### Backend

- Next.js API Route Handlers
- Supabase
- PostgreSQL
- PostgreSQL RPC Functions
- REST APIs

### Authentication and Security

- Supabase Authentication
- Role-Based Access Control (RBAC)
- Row-Level Security (RLS)
- Protected Routes
- Server-side Authorization
- Private Storage Buckets
- Signed URLs

### Payment Integration

- Razorpay Payment Gateway
- Server-side Payment Verification
- Razorpay Test Mode

### Deployment

- GitHub
- Vercel
- Supabase Cloud

---

## System Architecture

```mermaid
flowchart TD
    A[Customer / Admin] --> B[Next.js Application]
    B --> C[React and TypeScript UI]
    C --> D[Fabric.js Artwork Editor]
    B --> E[Next.js API Routes]
    E --> F[Supabase Authentication]
    E --> G[PostgreSQL Database]
    E --> H[Supabase Storage]
    E --> I[Razorpay Payment Gateway]
    I --> E
    D --> E
```

---

## Application Workflow

```mermaid
flowchart TD
    A[Browse Products] --> B[Customize Product]
    B --> C[Calculate Price]
    C --> D[Design Artwork]
    D --> E[Save Artwork]
    E --> F[Checkout]
    F --> G[Payment]
    G --> H[Order Confirmation]
    H --> I[Admin Artwork Review]
    I --> J[Generate Print Proof]
    J --> K{Customer Review}
    K -->|Request Changes| L[Admin Revises Artwork]
    L --> J
    K -->|Approve| M[Production Stage]
    M --> N[Completed]
```

Production and completion are modeled order stages. Automated production file generation is not implemented.

---

## Artwork Designer

The artwork designer is implemented using Fabric.js, which provides an interactive canvas for creating and modifying custom print designs.

### Editor Capabilities

- Add editable text
- Upload images
- Add rectangles and circles
- Change object colors
- Customize font sizes
- Bold text formatting
- Uppercase text conversion
- Delete selected objects
- Undo and redo changes
- Save canvas data as JSON
- Export artwork as PNG
- Store artwork in Supabase Storage

The editor supports both customer and admin modes, allowing component reuse and reducing code duplication.

---

## Dynamic Pricing

The pricing engine calculates product prices based on:

- Product base price
- Selected material
- Product width and height
- Quantity
- Material price multiplier
- Quantity-based discounts

### Quantity Discounts

| Quantity      | Discount |
| ------------- | -------- |
| Below 50      | 0%       |
| 50–99         | 5%       |
| 100–499       | 10%      |
| 500 and above | 15%      |

The pricing logic is maintained in a reusable utility function.

---

## Database Design

The application uses PostgreSQL through Supabase.

| Table            | Purpose                                      |
| ---------------- | -------------------------------------------- |
| profiles         | Customer and admin information               |
| products         | Product catalog and pricing                  |
| designs          | Saved customer artwork                       |
| orders           | Order and payment information                |
| order_items      | Product configurations and artwork snapshots |
| payments         | Payment transaction records                  |
| order_logs       | Order status history                         |
| proofs           | Version-controlled print proofs              |
| production_files | Production file metadata                     |
| notifications    | Customer notification records                |
| templates        | Artwork template data                        |

### Database Relationships

```mermaid
erDiagram
PROFILES ||--o{ ORDERS : places
PROFILES ||--o{ DESIGNS : creates
PRODUCTS ||--o{ DESIGNS : supports
ORDERS ||--o{ ORDER_ITEMS : contains
PRODUCTS ||--o{ ORDER_ITEMS : references
DESIGNS ||--o{ ORDER_ITEMS : references
ORDERS ||--o{ PAYMENTS : has
ORDERS ||--o{ ORDER_LOGS : tracks
ORDERS ||--o{ PROOFS : contains
PROFILES ||--o{ NOTIFICATIONS : receives

```

---

## Print Proof Versioning

The application supports version-controlled artwork review.

1. Admin generates the initial print proof.
2. Customer reviews the proof.
3. Customer can request changes with feedback.
4. Admin loads the previous artwork into the editor.
5. Admin modifies the artwork.
6. Revised artwork is saved separately.
7. A new proof version is generated.
8. Previous proof versions remain available for reference.

PostgreSQL transactions, order locking, and version validation are used to maintain consistency during proof generation.

---

## Security Implementation

- Supabase authentication for user registration and login
- Customer and admin role separation
- Server-side authentication and authorization
- Row-Level Security policies
- Private artwork storage
- Time-limited signed URLs
- Server-side payment verification
- Input validation in API routes
- Environment variables for sensitive credentials

Sensitive credentials are not stored in the frontend source code or committed to GitHub.

---

## Project Structure

```text
printhubink/
├── public/
│   └── images/
│       ├── hero.jpeg
│       └── products/
├── src/
│   ├── app/
│   │   ├── admin/
│   │   ├── api/
│   │   │   ├── admin/
│   │   │   ├── orders/
│   │   │   ├── payments/
│   │   │   └── proofs/
│   │   ├── checkout/
│   │   ├── dashboard/
│   │   ├── designer/
│   │   ├── gallery/
│   │   ├── login/
│   │   ├── products/
│   │   ├── signup/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── dashboard/
│   │   ├── designer/
│   │   ├── home/
│   │   ├── layout/
│   │   └── products/
│   ├── lib/
│   │   ├── supabase/
│   │   ├── artwork.ts
│   │   ├── pricing.ts
│   │   ├── proof-preview.ts
│   │   └── order-status.ts
│   ├── types/
│   └── proxy.ts
├── package.json
├── next.config.ts
├── tsconfig.json
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 20.9 or later
- npm
- Git
- Supabase account
- Razorpay test account

### 1. Clone the Repository

```bash
git clone https://github.com/priya-bhondwe/printhubink.git
```

### 2. Navigate to the Project

```bash
cd printhubink
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory.

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
SUPABASE_SECRET_KEY=your_supabase_secret_key

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

If webhook processing is configured, also provide:

```env
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
```

Never commit the `.env.local` file to GitHub.

### 5. Configure Supabase

The application requires:

- PostgreSQL database tables
- Product seed data
- Authentication configuration
- Profile creation trigger
- Row-Level Security policies
- PostgreSQL RPC functions
- Private `artworks` storage bucket
- Private `proof-artworks` storage bucket

The database was configured using the Supabase SQL Editor. A complete automated migration setup has not yet been verified.

### 6. Run the Application

```bash
npm run dev
```

Open:

http://localhost:3000

### 7. Create Production Build

```bash
npx tsc --noEmit
npm run build
```

---

## Deployment

The application is deployed on Vercel using GitHub integration.

Deployment steps:

1. Push the source code to GitHub.
2. Import the repository into Vercel.
3. Select Next.js as the application framework.
4. Configure environment variables.
5. Deploy the application.
6. Configure Supabase authentication URLs.
7. Verify the deployed application.

---

## Key Technical Implementations

- Reusable React components
- Next.js App Router architecture
- Server and client components
- Dynamic product routes
- TypeScript interfaces and type safety
- Dynamic pricing calculations
- Fabric.js canvas serialization
- Cloud-based artwork storage
- Role-based dashboards
- REST API development
- PostgreSQL transactions
- Print proof version control
- Server-side payment verification
- Responsive UI design
- Environment-based configuration

---

## Testing and Validation

The following workflows were tested during development:

- Customer and admin authentication
- Product configuration
- Dynamic pricing
- Artwork creation and cloud storage
- Razorpay test payment
- Order creation
- Admin order status updates
- Initial proof generation
- Customer change requests
- Admin artwork revision
- Revised proof generation
- Next.js production build
- Initial Vercel production deployment

Final customer approval and full live end-to-end regression testing remain to be verified.

---

## Known Limitations

- Razorpay is configured in test mode.
- Automated production PDF, PNG, and CSV file generation is not implemented.
- The gallery displays static illustrative product samples.
- Final proof approval requires additional verification.
- Webhook delivery and payment reconciliation require further testing.
- Production-grade print resolution and bleed validation require further improvements.
- Comprehensive automated testing and security auditing are pending.

---

## Future Enhancements

- Automated print-ready PDF generation
- Production PNG and CSV exports
- Advanced artwork templates
- Real-time customer notifications
- Email notifications
- Advanced analytics dashboard
- Production-ready payment integration
- Automated end-to-end testing
- Improved artwork resolution validation
- Automated database migrations

---

## Author

**Priya Bhondwe**

Full-Stack Developer

GitHub: https://github.com/priya-bhondwe

---

## About the Project

PrintHubInk was developed as a full-stack technical assignment to demonstrate frontend development, backend integration, database management, authentication, interactive artwork editing, payment integration, and deployment capabilities.
