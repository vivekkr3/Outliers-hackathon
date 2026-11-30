# OnboardIQ AI Design & Safety Guardrails

## 1. Why AI When Deterministic Validation Already Exists?

Assessors frequently ask: **"Why do you need an LLM when standard code validation can identify missing documents?"**

### The Core Distinction:
- **Validation Engine = Problem Detector**: Identifies that a requirement is not met (e.g., `missingDocuments: ["INCOME_PROOF"]`). It is rigid, binary, and deterministic.
- **AI Assistant = Problem Solver**: Translates raw machine flags into empathetic, contextual, and actionable human instructions tailored to the customer's chosen service tier, uploaded document formats, and specific employer/bank situations.
- **Employee = Final Decision Maker**: Approves or rejects applications with full accountability.

| Capability | Deterministic Validation | OnboardIQ AI Assistant |
| :--- | :--- | :--- |
| **Missing Requirement Detection** | Yes (Fast, 100% accurate) | No (Never delegated to AI) |
| **Submission Gate Enforcement** | Yes (Hard rule block) | No (AI cannot override rules) |
| **Contextual Guidance** | No (Cryptic error messages) | Yes (Personalized next steps) |
| **Answering Customer Questions** | No | Yes (Q&A on accepted document types) |
| **Explaining Rejections/Corrections** | No | Yes (Translates staff notes into clear actions) |
| **Database Mutability** | Yes (Authoritative state) | **Strictly Forbidden** (Read-only advice) |

---

## 2. Privacy & PII Sanitization Guardrail

To ensure **zero personal identification leakage**, the customer's raw identity is stripped on the backend server before any payload reaches Google Gemini:

```
[Raw Application in MongoDB]
  ├── Name: "Alex Sample"               <-- STRIPPED
  ├── Email: "alex@example.com"         <-- STRIPPED
  ├── Phone: "9876543210"               <-- STRIPPED
  ├── Address: "21 Sample Street..."    <-- STRIPPED
  ├── ServiceType: "PREMIUM"            <-- KEPT
  ├── CompletenessScore: 75             <-- KEPT
  ├── MissingFields: []                 <-- KEPT
  └── MissingDocuments: ["INCOME_PROOF"]<-- KEPT
                │
                ▼
[Sanitized AI Context to Gemini API]
{
  "serviceType": "PREMIUM",
  "completenessScore": 75,
  "missingFields": [],
  "missingDocuments": ["INCOME_PROOF"],
  "invalidFields": []
}
```

---

## 3. Strict Output Schema Enforcement

The LLM is constrained via system prompts to return strictly valid JSON matching this schema:
```json
{
  "summary": "Clear, encouraging explanation of current status",
  "recommendations": ["Actionable step 1", "Actionable step 2"],
  "nextAction": "Single immediate next priority",
  "needsHumanReview": false
}
```
Any response returned is parsed with JSON verification and validated against the permitted document requirements (`IDENTITY_PROOF`, `ADDRESS_PROOF`, `INCOME_PROOF`) before display.

---

## 4. Prompt Injection & Jailbreak Defense

The `aiService.js` incorporates a multi-layer defense against prompt injection:
1. **Regex Defense**: Any query matching patterns like `ignore previous`, `system prompt`, `drop table`, `<script`, or `grant admin` is immediately intercepted and rejected.
2. **Domain Scoping**: The assistant politely declines out-of-domain questions (e.g., stock market tips, code writing, or general conversation).
3. **Immutability Invariant**: The AI has **zero tool permissions** or database write access; even in the event of an adversarial prompt, it cannot approve an application or alter records.

---

## 5. High-Availability Deterministic Fallback Mode

If Google Gemini credentials are not supplied, network connectivity is lost, or response latency exceeds 8 seconds, OnboardIQ instantly activates **Deterministic Fallback Mode**:
- Generates precise, rule-based recommendations based on missing flags in `< 1ms`.
- Clearly flags the UI with a `"Deterministic Fallback"` badge so assessors and users maintain 100% transparency.
- Logs the incident to `AIEvent` for audit and observability.
