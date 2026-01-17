Product Requirements Document
AI Procurement Agent

1. Product Overview
   AI Procurement Agent is a web application that automates internal procurement processes using AI.
   The system covers purchase request, approval, vendor selection, purchase order generation, goods receipt, and invoice validation.

The product focuses on speed, auditability, and reduced manual work.

2. Goals

* Reduce manual procurement effort.
* Automate low risk approvals.
* Prevent budget and invoice errors.
* Provide full audit trail.
* Enable fast deployment using modern stack.

3. Target Users

* Requester. Employee who submits purchase requests.
* Approver. Manager who approves requests.
* Admin. Procurement or system admin.
* Finance. Viewer for audit and invoice validation.

4. In Scope MVP

* AI assisted purchase request creation.
* Rule based approval automation.
* Vendor recommendation using AI.
* Automatic purchase order generation.
* Goods receipt tracking.
* AI invoice validation.
* Activity log and notifications.

Out of Scope MVP

* Payment processing.
* RFQ multi vendor bidding.
* External accounting integration.

5. Tech Stack

* Frontend. Next.js App Router with TypeScript.
* UI. shadcn UI.
* Data Fetching. TanStack Query.
* Backend. Next.js API Routes and Server Actions.
* Database. Supabase Postgres.
* Storage. Supabase Storage.
* Authentication. Custom users table with hashed password.
* AI. LLM API for text analysis and extraction.
* Deployment. Vercel.

6. Architecture

* Separation of Concerns.
* UI Layer. Pages and components only.
* Application Layer. Use cases and orchestration.
* Domain Layer. Business rules and validation.
* Data Access Layer. Repositories for database access.
* AI Service Layer. All LLM interactions isolated.

7. Functional Requirements

7.1 User and Role Management

* Users login using email and password.
* Password stored as hash.
* Roles. requester, approver, admin.
* Role based access enforced in API and UI.

7.2 Purchase Request Creation

* User submits free text description.
* AI classifies category.
* AI estimates price.
* AI generates structured summary.
* Data stored in purchase_requests.

7.3 Budget Check and Approval

* System checks estimated price against threshold.
* Below threshold. Auto approve.
* Above threshold. Requires approver action.
* Approver can approve or reject with comment.

7.4 Vendor Recommendation

* System fetches vendor history.
* AI ranks vendors based on price and lead time.
* System shows recommended vendor and reason.
* User can override selection manually.

7.5 Purchase Order

* PO generated after approval.
* PO number generated sequentially.
* PO PDF generated server side.
* File stored in Supabase Storage.
* PO status tracked.

7.6 Goods Receipt

* User confirms item received.
* Upload photo proof.
* Update PO status to received.

7.7 Invoice Validation

* User uploads invoice PDF.
* AI extracts total, date, vendor.
* System compares invoice with PO and receipt.
* Status set to verified or flagged.

7.8 Activity Log

* Log all user and AI actions.
* Include timestamp and actor.
* Read only audit trail.

7.9 Notification

* Email sent on key events.
* PR created.
* Approved or rejected.
* PO issued.

8. Database Entities

* users
* vendors
* purchase_requests
* approvals
* purchase_orders
* goods_receipts
* invoices
* activity_logs

Each entity uses UUID, status enum, created_at, created_by.

9. Non Functional Requirements

* API response under 1 second for normal flow.
* AI failure must fallback to manual input.
* Full auditability required.
* Secure password storage.
* Production ready for Vercel.

10. Success Metrics

* Time from PR to PO reduced.
* Percentage of auto approved PRs.
* Invoice mismatch detection rate.
* User completion without manual correction.

11. Future Enhancements

* WhatsApp approval automation.
* RFQ automation.
* Budget forecasting.
* Accounting system integration.
