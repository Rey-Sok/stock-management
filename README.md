# Stock Management System

**Stock OS** is a web application for small teams to run day-to-day stock operations: maintain a product catalog, record purchases from suppliers, record sales to customers, track stock movements, run reports, and manage who can do what through roles.

---

## Features

### Authentication and users

- **Sign in** with email and password (secure sessions via NextAuth).
- **Self-registration** at `/register` — creates a **Staff** account so new teammates can join without an admin (first-time setups often use seed data or an admin-created account instead).
- **User management (Admin only)** — under **Users** in the sidebar: create accounts, set name, email, password, and role (**Staff**, **Manager**, or **Admin**).

### Dashboard

- **Summary cards**: counts of products, categories, and suppliers; all-time purchase and sales totals; revenue for **today** and **this month**.
- **Charts**: sales vs purchases over the last **30 days**; **top selling products** by quantity.
- **Low stock list**: products that need attention, with links to their detail pages.

### Products

- **List and search** products in a table (codes, names, prices, stock, category, supplier).
- **Product detail** page per item.
- **Create / edit / delete** (**Manager** and **Admin** only) with fields including: unique **product code**, **name**, **description**, **selling price**, **cost price**, **on-hand quantity**, optional **barcode**, **category**, and **supplier**.
- **Product images**: upload an image file on the product form; it is stored and linked for display (files live under `public/uploads/products/`).

### Categories and suppliers

- **Categories**: name and description; products must reference a category.
- **Suppliers**: name, company, phone, email, address; products and **purchases** reference a supplier.
- **Create / edit / delete** for categories and suppliers is for **Manager** and **Admin**; **Staff** can browse where the UI allows.

### Purchases (stock in)

- **List** recent purchase orders with supplier and line items.
- **New purchase**: pick a **supplier**, add **lines** (product, quantity, **unit cost** for that receipt). Choosing a product fills the default cost from the catalog; you can change it per order. Submitting increases stock and records the purchase total.
- **Purchase detail** page to review a saved order.
- **Staff**, **Manager**, and **Admin** can create purchases.

### Sales (stock out)

- **List** sales with invoice numbers and totals.
- **New sale**: add **lines** (product, quantity, **unit selling price**). Choosing a product fills the default price from the catalog; you can override per line. The system checks available stock before completing the sale.
- After saving, you are taken to the **sale detail** page (invoice-style view).
- **Staff**, **Manager**, and **Admin** can create sales.

### Inventory and stock movements

- **Movement history**: every change leaves a trail (purchases, sales, manual adjustments) with time, product, type, quantity, and optional notes.
- **Filter** the table by **product ID** (paste the internal ID from the product URL or API).
- **Manual adjustment** (**Manager** and **Admin** only): enter **product ID**, a **quantity delta** (positive adds stock, negative removes), and an optional **note** (e.g. damaged goods, stocktake correction). Submit applies the change and appends a movement row.

### Reports (Manager and Admin)

- **Report type**: Sales, Purchases, Inventory snapshot, or **Profit (sale − cost)** (profit is not offered to Staff).
- **Period**: Today, last 7 days, this month, or this year.
- **Refresh** to reload data from the server.
- **Export**: download the current result set as **PDF** or **Excel** (line-level detail for sales and purchases is flattened for export).

### Mobile-friendly shell

- Collapsible **sidebar** on small screens (menu button in the header), **logout**, and visible **role** badge.

---

## How to use the system

### 1. Open the app and sign in

1. Go to **`/login`** (use the full URL your server shows, e.g. `http://localhost:3000/login`).
2. Enter your **email** and **password**.
3. If you have no account yet: go to **`/register`**, complete the form, then sign in. New accounts are **Staff** unless an Admin promotes them or creates a higher role under **Users**.

**Demo accounts** (after `npm run db:seed`): `admin@demo.local`, `manager@demo.local`, or `staff@demo.local` — password **`demo1234`**.

### 2. Typical setup order (Managers / Admins)

Before day-to-day sales and purchases work smoothly, maintain the catalog:

1. **Categories** — Add the groups you sell in (e.g. Beverages, Food).
2. **Suppliers** — Add vendors you buy from (name and contact details).
3. **Products** — **New product**: set **product code**, name, prices, initial quantity if you like, category, supplier; optionally barcode and **upload an image**. Save.

**Staff** can skip this if Managers or Admins have already set up the catalog.

### 3. Recording a purchase (receiving stock)

1. Open **Purchases** → **New purchase** (or equivalent button).
2. Select the **supplier** you received goods from.
3. For each line: choose a **product**, enter **quantity** and **cost price** for this delivery (defaults may fill when you pick the product).
4. Add more lines if needed, then **submit**. Stock increases and the purchase appears in the list.

### 4. Recording a sale

1. Open **Sales** → **New sale**.
2. For each line: choose a **product** (the list shows current stock), **quantity**, and **selling price** (default can fill from the catalog).
3. Submit. If quantity exceeds stock, the server will reject the sale — receive stock with a **purchase** or adjust inventory first.
4. You land on the **sale detail** page with the generated **invoice** information.

### 5. Checking the business at a glance

1. Open **Dashboard** for KPIs, low-stock alerts, and charts.
2. Open **Products** or a product’s page to edit prices, costs, or images (if your role allows).

### 6. Inventory corrections

1. Open **Inventory**.
2. Optionally **filter by product ID** to focus movements for one SKU.
3. If you are **Manager** or **Admin**, use **Manual adjustment**: get the product’s ID from the product page URL (`/products/<id>`), enter **delta** (+/-) and a **note**, then **Apply adjustment**.

### 7. Reports and exports

1. **Managers** and **Admins**: open **Reports**.
2. Choose **report** type and **period**, click **Refresh**.
3. Use **Download PDF** or **Download Excel** when the table has data.

### 8. Managing users (Admins only)

1. Open **Users** in the sidebar.
2. Fill in **name**, **email**, **password**, and **role**, then create the user. Share credentials securely with that person; they sign in at **`/login`**.

---

## Roles at a glance

| Capability | Staff | Manager | Admin |
|------------|:-----:|:-------:|:-----:|
| Dashboard, purchases, sales | Yes | Yes | Yes |
| Manage products, categories, suppliers | — | Yes | Yes |
| Inventory adjustments | — | Yes | Yes |
| Reports | — | Yes | Yes |
| User management | — | — | Yes |
| Self-service `/register` | Creates Staff only | — | — |

---

## Installation (developers)

- **Node.js** 20+, **PostgreSQL**, then:

  ```bash
  npm install
  cp .env.example .env   # Windows: copy .env.example .env
  ```

  Set `DATABASE_URL`, `AUTH_SECRET` (e.g. `openssl rand -base64 32`), and `NEXTAUTH_URL` to match how you open the app.

  ```bash
  npm run db:migrate
  npm run db:seed        # optional demo data
  npm run dev
  ```

- **`NEXTAUTH_URL`** must match the browser URL (including port).
- Other scripts: `npm run build`, `npm run start`, `npm run db:studio`.

---

## Tech stack

Next.js (App Router), React, TypeScript, Tailwind CSS, Prisma (PostgreSQL), NextAuth.js v5, Zod, TanStack Table, Recharts, ExcelJS, jsPDF.
