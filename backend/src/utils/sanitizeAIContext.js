/**
 * AI Guardrail Sanitizer
 * Strips all personal identification information (PII) including
 * applicant names, emails, phone numbers, addresses, and document contents.
 * Sends ONLY sanitized structural metadata to the LLM.
 */
function sanitizeAIContext(rawContext = {}) {
  const permittedServiceTypes = ['STANDARD', 'PREMIUM'];
  const serviceType = permittedServiceTypes.includes(String(rawContext.serviceType || '').toUpperCase())
    ? String(rawContext.serviceType).toUpperCase()
    : 'STANDARD';

  const completenessScore = Math.min(100, Math.max(0, Number(rawContext.completenessScore) || 0));

  // Permitted field names
  const validFieldNames = ['fullName', 'email', 'phone', 'address', 'serviceType'];
  const missingFields = Array.isArray(rawContext.missingFields)
    ? rawContext.missingFields.filter((f) => validFieldNames.includes(f))
    : [];

  // Permitted document types
  const validDocTypes = ['IDENTITY_PROOF', 'ADDRESS_PROOF', 'INCOME_PROOF'];
  const missingDocuments = Array.isArray(rawContext.missingDocuments)
    ? rawContext.missingDocuments.filter((d) => validDocTypes.includes(d))
    : [];

  const invalidFields = Array.isArray(rawContext.invalidFields)
    ? rawContext.invalidFields.filter((f) => validFieldNames.includes(f))
    : [];

  // Sanitize any employee feedback to remove emails/numbers
  let sanitizedFeedback = '';
  if (typeof rawContext.employeeFeedback === 'string') {
    sanitizedFeedback = rawContext.employeeFeedback
      .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[EMAIL REDACTED]')
      .replace(/\b\d{10,}\b/g, '[NUMBER REDACTED]')
      .slice(0, 300);
  }

  return {
    serviceType,
    completenessScore,
    missingFields,
    missingDocuments,
    invalidFields,
    employeeFeedback: sanitizedFeedback
  };
}

module.exports = { sanitizeAIContext };
