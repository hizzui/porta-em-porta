# PORTA EM PORTA

WhatsApp-first e-commerce storefront and store management panel for architectural doors, digital locks, hardware, and installation services, built with React, TypeScript, Tailwind CSS, and Supabase.

Live demo: https://hizzui.github.io/porta-em-porta/

![Storefront Home](docs/screenshots/home.png)

![Catalog and Filters](docs/screenshots/catalog.png)

![Door Configurator](docs/screenshots/configurator.png)

![Store Admin Dashboard](docs/screenshots/admin-dashboard.png)

## Features

- **WhatsApp-first storefront** - Landing page, filterable catalog (category, sale mode, material, environment, width), quote list drawer, and pre-formatted WhatsApp checkout distributed across configured attendants.
- **Technical door configurator** - Product pages for pivot doors, sliding doors, and ready-to-install kits with dimension selection, masonry opening calculation, SVG floorplan opening-direction preview, finishes, and hardware options.
- **Admin panel (`/admin`)** - Dashboard KPIs, product catalog CRUD with image uploads, quote CRM with A4 printable PDF view, inventory movements, scheduled supplier deliveries with projected stock, promotional campaigns, and store settings.
- **Supabase integration** - PostgreSQL persistence with Row Level Security (`products`, `quotes`, `stock_movements`, `incoming_deliveries`, `promotions`, `store_settings`), Supabase Auth for merchant login, and Supabase Storage media uploads.

## Stack

- React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React, Motion
- Supabase (PostgreSQL, Auth, Storage)
- GitHub Actions and GitHub Pages for static deployment

## Notes

- To inspect the management panel on the live demo without credentials, click **Área do Lojista** in the top bar and select **Explorar Painel (Modo Demo)**. Demo mode runs locally in the browser and does not write to the production database.
