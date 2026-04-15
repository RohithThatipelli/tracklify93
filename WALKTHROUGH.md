# Tracklify Walkthrough

This document outlines the full end-to-end user navigation flow that an agent or human tester can experience when testing the **Tracklify** application natively.

---

## 🏗️ Pre-Requisite Seeding

If the system detects that standard local MongoDB is missing (or completely empty), it boots an **In-Memory database** upon `npm start` and auto-creates realistic seed data spanning Clients, Freelancers, Projects, Time Sheets, and Invoices.

**Sample Credentials Populated:**
- **Freelancer:** `freelancer@tracklify.com` | `password123`
- **Client:** `client@tracklify.com` | `password123`

---

## 🧗 Flow 1: Freelancer Workflow

### 1. Registration / Login
- Users arrive at `/` for Login, or `/register` to sign up. 
- The UI handles errors cleanly (e.g. "Please fill all fields" or "Account exists").
- Submitting the Freelancer credentials immediately issues a JWT token and routes you to the Main Dashboard (`/dashboard`).

### 2. Freelancer Dashboard (`/dashboard`)
- **Key Display:** Real-time dynamic stats. 
- **Widgets:** 
  - `Total Earnings` pulls from your `PAID` invoice aggregations.
  - `Hours This Month` extracts time diff calculation from `TimeLog` collections mapped against active 30-day windows.
  - `Active Projects` maps from internal collections.

### 3. Project Management (`/projects`)
- Summarizes the active projects you've been assigned by clients. 
- Expandable lists mapped by `status` displaying assigned Rates.

### 4. Time Tracking (`/time`)
- Select an active project from the dropdown. 
- Use the **Live Stopwatch** widget to manually punch hours in real-time.
- View historic Time Logs segmented beautifully with absolute and relative date formatters.
- Deletions update total aggregates live.

### 5. Invoicing Generator (`/invoices`)
- This is the cornerstone feature. The engine scans your un-invoiced completed logs.
- It auto-calculates `hours * project_rate = total_due`.
- It connects the client details inherently.
- Clicking **Download PDF** invokes the remote `pdfkit` controller mapping an inline-styled `attachment` header forcing a professional invoice download.

---

## 🏢 Flow 2: Client Workflow

### 1. View Toggles
- Exiting the freelancer framework sets the JWT identifier scope. Logging in smoothly identifies your `role: "client"` and auto-navigates you to `/client-dashboard`.

### 2. Client Dashboard (`/client-dashboard`)
- Visual display of overarching spend management. Financial metrics summarize paid vs upcoming unpaid balances across all active projects.
- Displays lists of freelancers currently attached to your projects via lookup refs.

### 3. Freelancer Discovery (`/freelancers`)
- A grid of active, available talent. 
- Mock capability to "Hire" directly injects a new `Project` draft in `PENDING` status attached between the two object IDs.

### 4. Invoice Processing & Razorpay (`/client-invoices`)
- Lists invoices compiled by all freelance constituents. 
- A designated **“Pay”** button invokes a verified frontend Razorpay modal overlay.
- Secure cryptographic transmission of signatures completes the receipt, switching the invoice local state from `UNPAID` dynamically to `PAID` with beautiful emerald checkmarks overlayed on success.
