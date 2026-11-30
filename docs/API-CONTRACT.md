# OnboardIQ API Contract Documentation

**Base URL**: `http://localhost:5000/api`  
**Data Format**: JSON (except file upload endpoints which use `multipart/form-data`)  
**Authorization**: `Bearer <JWT_TOKEN>` in HTTP `Authorization` header

---

## 1. Authentication Endpoints

### `POST /auth/register`
Creates a new customer account.
- **Access**: Public
- **Request Body**:
  ```json
  {
    "name": "Alex Sample",
    "email": "alex@example.com",
    "password": "password123"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "message": "Account created successfully.",
    "token": "eyJhbGciOi...",
    "user": {
      "_id": "674...",
      "name": "Alex Sample",
      "email": "alex@example.com",
      "role": "CUSTOMER"
    }
  }
  ```

### `POST /auth/login`
Authenticates a customer or employee.
- **Access**: Public
- **Request Body**:
  ```json
  {
    "email": "customer@example.com",
    "password": "password123"
  }
  ```
- **Response (200 OK)**: Returns JWT token and user profile including `role` (`CUSTOMER` or `EMPLOYEE`).

### `GET /auth/me`
Returns currently authenticated user session.
- **Access**: Authenticated

---

## 2. Applications Endpoints

### `POST /applications`
Initializes a new customer application draft.
- **Access**: Authenticated (`CUSTOMER` or `EMPLOYEE`)
- **Request Body**:
  ```json
  {
    "fullName": "Alex Sample",
    "email": "alex@example.com",
    "phone": "9876543210",
    "address": "21 Sample Street, Demo City",
    "serviceType": "STANDARD"
  }
  ```
- **Response (201 Created)**: Returns created application with generated `applicationId` (e.g. `APP-2026-XXXXX`), status `DRAFT`, and initial `completenessScore`.

### `GET /applications`
Lists applications.
- **Access**: Authenticated. Customers receive only their own applications; Employees receive all applications.
- **Query Parameters**:
  - `status`: Optional filter (`DRAFT`, `SUBMITTED`, `UNDER_REVIEW`, `APPROVED`, `REJECTED`, `NEEDS_CORRECTION`, or `ALL`).

### `GET /applications/:id`
Retrieves single application by MongoDB `_id` or reference `applicationId`. Populates attached documents.
- **Access**: Application owner or `EMPLOYEE`.

### `PATCH /applications/:id`
Updates application draft fields.
- **Access**: Application owner or `EMPLOYEE`.
- **Response (200 OK)**: Returns updated application with recalculated completeness score.

### `POST /applications/:id/validate`
Executes authoritative server-side deterministic validation.
- **Access**: Authenticated.
- **Response (200 OK)**:
  ```json
  {
    "completenessScore": 88,
    "completed": 7,
    "total": 8,
    "missingFields": [],
    "missingDocuments": ["INCOME_PROOF"],
    "invalidFields": [],
    "isComplete": false
  }
  ```

### `POST /applications/:id/submit`
Submits application for compliance review.
- **Access**: Application owner.
- **Precondition**: `completenessScore` MUST equal 100%. Incomplete applications return `400 Bad Request`.
- **Response (200 OK)**: Status transitioned to `SUBMITTED`.

### `GET /applications/:id/history`
Returns immutable audit trail of all status transitions and staff remarks.
- **Access**: Application owner or `EMPLOYEE`.

### `POST /applications/:id/review`
Submits employee compliance review decision.
- **Access**: `EMPLOYEE` role only.
- **Request Body**:
  ```json
  {
    "action": "APPROVE | REJECT | REQUEST_CORRECTION",
    "feedback": "Optional review notes or required correction details"
  }
  ```
- **Precondition for APPROVE**: Completeness score must be 100%.

---

## 3. Documents Endpoints

### `POST /applications/:id/documents`
Uploads a document file to authenticated Cloudinary storage and persists metadata in MongoDB.
- **Access**: Application owner or `EMPLOYEE`.
- **Content-Type**: `multipart/form-data`
- **Form Fields**:
  - `document`: File buffer (PDF, JPG, PNG, max 5MB).
  - `documentType`: `IDENTITY_PROOF` | `ADDRESS_PROOF` | `INCOME_PROOF`
- **Response (201 Created)**:
  ```json
  {
    "message": "Document uploaded successfully to Cloudinary.",
    "document": {
      "_id": "674...",
      "applicationId": "674...",
      "documentType": "IDENTITY_PROOF",
      "originalName": "passport.pdf",
      "cloudinaryPublicId": "onboardiq/8f4c2e...",
      "fileSize": 450210
    },
    "completenessScore": 75
  }
  ```

### `GET /applications/:id/documents`
Lists all documents attached to an application.

### `GET /applications/:id/documents/:documentId/download`
Generates a secure, time-limited signed download URL.
- **Response (200 OK)**:
  ```json
  {
    "downloadUrl": "https://res.cloudinary.com/.../download?...&signature=...",
    "expiresIn": 300
  }
  ```

### `DELETE /applications/:id/documents/:documentId`
Removes document from Cloudinary and deletes MongoDB record. Recalculates application completeness.

---

## 4. AI Guidance Endpoints

### `POST /guidance`
Returns personalized corrective recommendations based on sanitized application state.
- **Access**: Public / Authenticated
- **Request Body (Sanitized context only)**:
  ```json
  {
    "serviceType": "PREMIUM",
    "completenessScore": 75,
    "missingFields": [],
    "missingDocuments": ["INCOME_PROOF"]
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "summary": "Your application is 75% complete. Income proof is required for Premium tier.",
    "recommendations": ["Upload your salary slip or tax certificate to complete requirements."],
    "nextAction": "Upload your Income Proof.",
    "provider": "gemini-1.5-flash",
    "isFallback": false
  }
  ```

### `POST /ai/chat`
Interactive Q&A assistant for customer inquiries regarding onboarding requirements.
- **Request Body**:
  ```json
  {
    "applicationId": "APP-2026-8A3F",
    "message": "What counts as a valid address proof?",
    "context": { "serviceType": "STANDARD" }
  }
  ```

---

## 5. Dashboard Endpoints

### `GET /dashboard/stats`
Returns compliance KPI counts across application states.
- **Access**: `EMPLOYEE` role only.
- **Response (200 OK)**:
  ```json
  {
    "total": 24,
    "pending": 7,
    "submitted": 5,
    "underReview": 2,
    "approved": 12,
    "rejected": 2,
    "needsCorrection": 3,
    "draft": 0
  }
  ```

---

## 6. System Health

### `GET /health`
Returns system health, connected storage engine, and AI provider status.
- **Response (200 OK)**:
  ```json
  {
    "status": "ok",
    "database": "mongodb",
    "cloudinary": "active",
    "ai": "active"
  }
  ```
