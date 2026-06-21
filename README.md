# Art of the Chain

**Art of the Chain** is a handmade crochet product and custom order management web application.
It allows customers to browse crochet products, place custom orders, track order progress, and communicate through WhatsApp-based order workflows. The admin/owner can manage orders, quotations, payments, production stages, customers, notifications, and product catalog data from a dedicated admin console.

---

## Features

### Customer Features

* Browse handmade crochet products
* View product categories and gallery
* Place custom crochet orders
* Track custom order status
* Receive order updates
* WhatsApp-based communication support
* Clean pastel purple/pink themed user interface

### Admin / Owner Features

* Admin dashboard with business overview
* Manage custom orders
* Pending review queue
* Create and manage quotations
* Payment overview and verification
* Production queue management
* Customer overview
* Notifications panel
* Product catalog management
* Responsive admin console layout

---

## Tech Stack

### Frontend

* Next.js
* React
* TypeScript
* Tailwind CSS
* Lucide React Icons

### Backend

* Node.js
* Express.js
* TypeScript
* MongoDB
* Mongoose
* JWT Authentication

---

## Project Structure

```bash
Art-of-the-Chain/
│
├── backend/
│   ├── src/
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── public/
│   ├── services/
│   ├── types/
│   ├── package.json
│   └── .env.example
│
└── README.md
```

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/diykumarasinghe/Art-of-the-Chain.git
cd Art-of-the-Chain
```

---

## Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
NODE_ENV=development
```

Run the backend:

```bash
npm run dev
```

Backend will usually run on:

```bash
http://localhost:5000
```

---

## Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env.local` file inside the `frontend` folder.

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Run the frontend:

```bash
npm run dev
```

Frontend will usually run on:

```bash
http://localhost:3000
```

---

## Important Pages

### Public Pages

* Home
* Gallery
* All Products
* Custom Order
* Track Order
* About
* Contact

### Admin Pages

* Admin Dashboard
* Orders
* Pending Reviews
* Quotations
* Payments
* Production
* Customers
* Notifications
* Profile
* Products Catalog

---

## Admin Workflow

1. Customer places a custom order.
2. Order appears in the admin pending review queue.
3. Admin reviews the order request.
4. Admin sends quotation.
5. Customer completes payment.
6. Admin verifies payment.
7. Order moves to production.
8. Admin updates production status.
9. Order is dispatched or completed.

---

## Order Status Flow

```bash
PENDING_REVIEW
QUOTE_SENT
PAYMENT_PENDING
CONFIRMED
PROCESSING
QUALITY_CHECK
READY_FOR_PICKUP
DISPATCHED
DELIVERED
```

---

## Payment Status Flow

```bash
UNPAID
PENDING_VERIFICATION
PAID
REJECTED
REFUNDED
```

---

## Notes

* `.env` files are ignored for security.
* Do not push MongoDB URI, JWT secret, or private credentials to GitHub.
* This project is developed as a portfolio/full-stack web application.
* The UI follows a pastel purple/pink handmade crochet brand theme.

---

## Author

Developed by **Diyana Kumatasinghe**
GitHub: [diykumarasinghe](https://github.com/diykumarasinghe)

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!


