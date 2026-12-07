# RSR Technologies — Project Overview

## 1. Application Summary
RSR Technologies Enterprise AI CRM + ERP is a full-stack enterprise operations platform covering CRM & Lead Tracking, Customer 360, Quotations, Sales Orders, Inventory & Warehouses, Procurement & Purchase Orders, Engineering & BOMs, Delivery & Fulfilment, GST Invoicing & Payments, HR & Staff Management, After-Sales Service & AMC, Customer Portal, and Grounded RAG AI Copilot.

## 2. Technology Stack
- **Frontend:** React 18, Vite 6, Lucide Icons, Recharts
- **Backend:** Node.js, Express, JWT Authentication, Helmet, CORS, Express Rate Limit, Morgan, PDFKit
- **Database:** PostgreSQL (`pg` pool with SSL support for Render/Cloud)
- **Deployment:** Render Unified Web Service + Managed PostgreSQL (`render.yaml`)

## 3. System Architecture
- **Unified Single-Service Deployment:** Express serves REST APIs under `/api/*` and serves the built React SPA (`client/dist`) for all non-API routes.
- **Modular Backend:** Organized by domain under `server/src/modules/` (`auth`, `crm`, `customers`, `sales`, `inventory`, `procurement`, `engineering`, `fulfilment`, `finance`, `service`, `hr`, `portal`, `ai`, `reports`, `notifications`, `staff`).
- **Role-Based Access Control (RBAC):** Server-side `authenticate` and `authorize` middleware enforcing role permissions per module.
