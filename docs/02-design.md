# OnboardIQ System Architecture & Technical Design

## 1. System Architecture Overview

OnboardIQ is structured as a decoupled, cloud-ready three-tier architecture:

```mermaid
flowchart TD
    subgraph ClientLayer ["Client Layer (React.js + Vite)"]
        LandingPage["Landing Page (/)"]
        AppForm["Multi-Step Onboarding Form (/apply)"]
        Tracker["Status Tracking (/status)"]
        AdminDashboard["Compliance Dashboard (/admin)"]
        ValidationEngine["Deterministic Client Validation"]
        AIPanel["AI Guidance Assistant"]
    end

    subgraph APILayer ["API & Business Logic (Node.js + Express)"]
        Router["Express REST Router"]
        AuthMiddleware["JWT & Role Authorization"]
        UploadMiddleware["Multer Bounded Memory Buffer"]
        ValService["Authoritative Validation Engine"]
        AISanitizer["AI Guardrail Sanitizer"]
        AppController["Application Lifecycle Controller"]
    end

    subgraph StorageLayer ["Persistence & Cloud Storage"]
        MongoDB[("MongoDB Atlas Database")]
        Cloudinary[("Cloudinary Authenticated Store")]
    end

    subgraph AILayer ["Artificial Intelligence"]
        GeminiAPI["Google Gemini LLM API"]
        FallbackEngine["Deterministic Fallback Engine"]
    end

    AppForm -->|FormData / REST| Router
    Tracker -->|REST / JWT| Router
    AdminDashboard -->|REST / JWT Role Check| Router

    Router --> AuthMiddleware
    AuthMiddleware --> AppController
    AppController --> ValService

    AppController -->|Mongoose ODM| MongoDB
    AppController -->|Authenticated Upload / Signed URL| Cloudinary
    AppController --> AISanitizer
    AISanitizer -->|Sanitized Context| GeminiAPI
    GeminiAPI -.->|On Timeout or Error| FallbackEngine
```

---

## 2. Customer Onboarding Journey

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Customer
    participant Frontend as React Client
    participant Backend as Express API
    participant Cloudinary as Cloudinary Store
    participant DB as MongoDB Atlas
    participant AI as Gemini AI Assistant

    Customer->>Frontend: Fill Personal Details (Name, Email, Phone, Address, Tier)
    Frontend->>Frontend: Real-time validation (Fields >= 2 chars, 10-digit phone)
    Customer->>Frontend: Advance to Step 2: Documents
    Frontend->>Backend: Auto-save draft application
    Backend->>DB: Persist Application (status: DRAFT)
    
    Customer->>Frontend: Selects Identity & Address Proofs
    Frontend->>Backend: POST /applications/:id/documents (Multipart)
    Backend->>Backend: Validate file format & size (< 5MB)
    Backend->>Cloudinary: Server-authenticated upload (Random asset ID)
    Cloudinary-->>Backend: Asset ID, format, bytes
    Backend->>DB: Save Document metadata & recalculate completeness
    Backend-->>Frontend: Stored (Completeness: 75% for Premium)

    Frontend->>Backend: POST /guidance (Sanitized Context)
    Backend->>AI: Request corrective instructions (Zero PII)
    AI-->>Backend: Structured guidance JSON
    Backend-->>Frontend: Display: "Upload Income Proof for Premium tier"

    Customer->>Frontend: Uploads Income Proof
    Frontend->>Backend: POST Document -> Cloudinary -> Recalculate
    Backend-->>Frontend: Completeness = 100%

    Customer->>Frontend: Submit Application
    Frontend->>Backend: POST /applications/:id/submit
    Backend->>Backend: Authoritative rule: completeness must be 100%
    Backend->>DB: Status -> SUBMITTED, log audit event
    Backend-->>Frontend: 200 OK + Reference ID (APP-2026-XXXXX)
```

---

## 3. Database Schema Design (MongoDB Atlas)

### A. `User` Schema
```json
{
  "_id": "ObjectId",
  "name": "String (required, trimmed)",
  "email": "String (unique, lowercase, validated)",
  "passwordHash": "String (bcrypt salted hash)",
  "role": "Enum ['CUSTOMER', 'EMPLOYEE']",
  "createdAt": "Timestamp",
  "updatedAt": "Timestamp"
}
```
*Security Invariant:* Public registration (`POST /api/auth/register`) enforces `role: 'CUSTOMER'`. Employee credentials must be provisioned through secure administrative seeding.

### B. `Application` Schema
```json
{
  "_id": "ObjectId",
  "applicationId": "String (Unique unpredictable reference, e.g. APP-2026-8A3F)",
  "userId": "ObjectId (ref: User)",
  "fullName": "String",
  "email": "String",
  "phone": "String (10 digits)",
  "address": "String",
  "serviceType": "Enum ['STANDARD', 'PREMIUM']",
  "status": "Enum ['DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'NEEDS_CORRECTION']",
  "completenessScore": "Number (0 to 100)",
  "missingFields": ["String"],
  "missingDocuments": ["String"],
  "invalidFields": ["String"],
  "employeeFeedback": "String",
  "reviewedBy": "ObjectId (ref: User)",
  "submittedAt": "Date",
  "createdAt": "Timestamp",
  "updatedAt": "Timestamp"
}
```

### C. `Document` Schema
```json
{
  "_id": "ObjectId",
  "applicationId": "ObjectId (ref: Application)",
  "documentType": "Enum ['IDENTITY_PROOF', 'ADDRESS_PROOF', 'INCOME_PROOF']",
  "originalName": "String",
  "cloudinaryPublicId": "String (Randomized, no customer PII)",
  "cloudinaryAssetId": "String",
  "resourceType": "String ('raw' for PDF, 'image' for JPG/PNG)",
  "deliveryType": "String ('authenticated')",
  "format": "String ('pdf', 'jpg', 'png')",
  "fileSize": "Number (bytes)",
  "uploadedAt": "Date"
}
```

### D. `ApplicationHistory` Schema (Immutable Audit Trail)
```json
{
  "_id": "ObjectId",
  "applicationId": "ObjectId (ref: Application)",
  "previousStatus": "String",
  "newStatus": "String",
  "changedBy": "ObjectId (ref: User)",
  "actorRole": "Enum ['CUSTOMER', 'EMPLOYEE', 'SYSTEM']",
  "remarks": "String",
  "createdAt": "Timestamp"
}
```

### E. `AIEvent` Schema (Privacy-Safe AI Log)
```json
{
  "_id": "ObjectId",
  "applicationId": "String",
  "provider": "String ('gemini-1.5-flash' or 'deterministic-fallback')",
  "responseMode": "Enum ['live', 'fallback']",
  "responseStatus": "Enum ['success', 'error']",
  "latency": "Number (ms)",
  "sanitizedEvent": "Mixed (Sanitized context and recommendation only)",
  "createdAt": "Timestamp"
}
```

---

## 4. Cloudinary Document Storage Architecture

### Key Security & Integrity Controls:
1. **Authenticated Delivery**: Files are stored with `type: 'authenticated'`. They cannot be accessed via public unauthenticated CDN URLs.
2. **Authorized Time-Limited Links**: Documents are viewed by authorized employees or applicants through signed download URLs expiring in 5 minutes (300s).
3. **Randomized Asset Names**: Asset IDs use cryptographic random bytes (e.g., `onboardiq/8f4c2e...`) instead of customer names or ID numbers.
4. **Zero Document Exposure to LLMs**: Document binary contents are NEVER transmitted to Google Gemini.
5. **Orphan Prevention**: Uploading a replacement document automatically deletes the previous Cloudinary asset before persisting the new metadata.

---

## 5. Gemini AI Integration & Guardrails

### Separation of Concerns:
- **Validation Engine**: Detects the problem (e.g., "Missing INCOME_PROOF").
- **Gemini Assistant**: Explains how to resolve the problem (e.g., "Upload your salary slip or tax certificate to complete your Premium tier application").
- **Human Compliance Officer**: Maintains exclusive authority to make final approval decisions.

### AI Guardrail Pipeline:
1. **Input Sanitization**: All personal identifiers (names, emails, phone numbers, addresses, account IDs) are stripped using `sanitizeAIContext()`.
2. **Strict Output Schema**: LLM is instructed to return strictly structured JSON with `summary`, `recommendations`, and `nextAction`.
3. **Prompt Injection Defense**: Questions containing malicious directives (`ignore previous`, `system prompt`, `grant admin`, SQL/script tags) are intercepted by regex filters before hitting the LLM.
4. **Deterministic Fallback**: If the Gemini API key is missing, network latency exceeds 8s, or the LLM returns invalid JSON, the system smoothly falls back to rule-based deterministic advice with explicit badge labeling.
