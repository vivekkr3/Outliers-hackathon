const { isGeminiConfigured, getGeminiModel, modelName } = require('../config/gemini');
const { sanitizeAIContext } = require('../utils/sanitizeAIContext');
const AIEvent = require('../models/AIEvent');

/**
 * Deterministic Fallback Guidance Generator
 * Used when Gemini API key is unavailable, network fails, or validation guardrails trigger.
 */
function generateDeterministicFallback(sanitizedContext) {
  const { completenessScore, missingFields, missingDocuments, serviceType, employeeFeedback } = sanitizedContext;

  const recommendations = [];

  if (missingFields.length > 0) {
    recommendations.push(`Complete mandatory personal fields: ${missingFields.join(', ')}.`);
  }

  if (missingDocuments.length > 0) {
    const formattedDocs = missingDocuments.map((d) => d.replace('_', ' ').toLowerCase());
    recommendations.push(`Upload required compliance documents: ${formattedDocs.join(', ')}.`);
  }

  if (employeeFeedback) {
    recommendations.push(`Review employee feedback: "${employeeFeedback}" and update your details.`);
  }

  let summary = '';
  let nextAction = '';

  if (completenessScore === 100) {
    summary = 'Your onboarding application is 100% complete and verified against business rules.';
    nextAction = 'Submit your application for human employee review.';
  } else if (completenessScore >= 60) {
    summary = `Your application is ${completenessScore}% complete. Only a few requirements remain.`;
    nextAction = missingDocuments.length > 0 ? 'Upload missing documents to proceed.' : 'Fill missing fields.';
  } else {
    summary = `Your application is currently at ${completenessScore}%. Please complete mandatory sections.`;
    nextAction = 'Fill your personal details and upload required proofs.';
  }

  return {
    summary,
    recommendations,
    nextAction,
    needsHumanReview: false,
    provider: 'deterministic-fallback',
    isFallback: true,
    responseMode: 'fallback'
  };
}

/**
 * Generates AI-assisted guidance for application completion.
 */
async function getApplicationGuidance(rawContext, applicationId = 'GENERAL') {
  const startTime = Date.now();
  const sanitized = sanitizeAIContext(rawContext);

  if (!isGeminiConfigured()) {
    const fallbackResult = generateDeterministicFallback(sanitized);
    await logAIEvent(applicationId, 'deterministic-fallback', 'fallback', 'success', Date.now() - startTime, {
      context: sanitized,
      result: fallbackResult
    });
    return fallbackResult;
  }

  try {
    const model = getGeminiModel();

    const prompt = `
You are OnboardIQ's AI Onboarding Assistant. Help the customer complete their onboarding application based on the following sanitized application status.

Application Status:
- Service Tier: ${sanitized.serviceType}
- Current Completeness: ${sanitized.completenessScore}%
- Missing Mandatory Fields: ${JSON.stringify(sanitized.missingFields)}
- Missing Documents: ${JSON.stringify(sanitized.missingDocuments)}
- Invalid Fields: ${JSON.stringify(sanitized.invalidFields)}
- Staff Feedback: ${sanitized.employeeFeedback || 'None'}

Guardrails:
1. Return ONLY a valid JSON object matching this schema:
{
  "summary": "Clear 1-2 sentence explanation of the application state",
  "recommendations": ["Actionable step 1", "Actionable step 2"],
  "nextAction": "The single most important immediate next action",
  "needsHumanReview": false
}
2. Never invent documents beyond IDENTITY_PROOF, ADDRESS_PROOF, or INCOME_PROOF.
3. Be professional, encouraging, and concise.
4. Do not include markdown code block backticks, just raw JSON.
`;

    const result = await Promise.race([
      model.generateContent(prompt),
      new Promise((_, reject) => setTimeout(() => reject(new Error('AI Request Timeout')), 8000))
    ]);

    const responseText = result.response.text().trim();
    // Clean potential code fences
    const cleanJson = responseText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleanJson);

    // Validate structured response against permitted requirements
    const safeResult = {
      summary: String(parsed.summary || `Application is ${sanitized.completenessScore}% complete.`),
      recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations.slice(0, 5) : [],
      nextAction: String(parsed.nextAction || 'Complete pending requirements.'),
      needsHumanReview: !!parsed.needsHumanReview,
      provider: modelName,
      isFallback: false,
      responseMode: 'live'
    };

    await logAIEvent(applicationId, modelName, 'live', 'success', Date.now() - startTime, {
      context: sanitized,
      result: safeResult
    });

    return safeResult;
  } catch (err) {
    console.warn('Gemini guidance request failed or timed out. Using deterministic fallback:', err.message);
    const fallback = generateDeterministicFallback(sanitized);

    await logAIEvent(applicationId, 'deterministic-fallback', 'fallback', 'error', Date.now() - startTime, {
      context: sanitized,
      error: err.message
    });

    return fallback;
  }
}

/**
 * Handles conversational queries with strict security guardrails.
 */
async function answerCustomerQuery(applicationId, userQuestion, rawContext) {
  const startTime = Date.now();
  const sanitized = sanitizeAIContext(rawContext);

  // Security guardrail: reject prompt injections, system prompt leak attempts, or code executions
  const dangerousPatterns = /ignore previous|system prompt|drop table|exec\(|<script|bypass|grant admin|sudo/i;
  if (dangerousPatterns.test(userQuestion)) {
    return {
      answer: "I am designed only to assist with OnboardIQ customer onboarding requirements. For compliance reasons, I cannot process unrelated or privileged commands.",
      provider: 'security-guardrail',
      isFallback: true
    };
  }

  if (!isGeminiConfigured()) {
    return {
      answer: `Based on your ${sanitized.serviceType} service tier, your application is currently ${sanitized.completenessScore}% complete. ` +
        (sanitized.missingDocuments.length > 0
          ? `You need to upload: ${sanitized.missingDocuments.join(', ')}.`
          : 'All documents are satisfied. Please complete any remaining fields and submit.'),
      provider: 'deterministic-fallback',
      isFallback: true
    };
  }

  try {
    const model = getGeminiModel();
    const prompt = `
You are OnboardIQ's AI Onboarding Assistant.
A customer is asking a question about their onboarding application.

Customer Application Status:
- Service Tier: ${sanitized.serviceType}
- Completeness: ${sanitized.completenessScore}%
- Missing Documents: ${JSON.stringify(sanitized.missingDocuments)}
- Missing Fields: ${JSON.stringify(sanitized.missingFields)}

Customer Question: "${userQuestion.replace(/"/g, "'")}"

Instructions:
1. Answer concisely (2-3 sentences max).
2. Permitted documents: Identity Proof (Passport, Driving License, National ID), Address Proof (Utility Bill, Bank Statement, Rental Agreement), and Income Proof (Salary Slip, Tax Return for Premium tier).
3. If the user asks something completely outside of customer onboarding or compliance, politely decline and redirect them to their onboarding checklist.
`;

    const result = await Promise.race([
      model.generateContent(prompt),
      new Promise((_, reject) => setTimeout(() => reject(new Error('AI Query Timeout')), 8000))
    ]);

    const answer = result.response.text().trim();
    await logAIEvent(applicationId, modelName, 'live', 'success', Date.now() - startTime, {
      question: userQuestion.slice(0, 100),
      answer
    });

    return {
      answer,
      provider: modelName,
      isFallback: false
    };
  } catch (err) {
    console.warn('Gemini chat failed, returning deterministic response:', err.message);
    return {
      answer: `Your application is currently at ${sanitized.completenessScore}%. Please complete your required uploads (${sanitized.missingDocuments.join(', ') || 'none'}) and submit for employee verification.`,
      provider: 'deterministic-fallback',
      isFallback: true
    };
  }
}

async function logAIEvent(applicationId, provider, responseMode, responseStatus, latency, sanitizedEvent) {
  try {
    await AIEvent.create({
      applicationId: String(applicationId),
      provider,
      responseMode,
      responseStatus,
      latency,
      sanitizedEvent
    });
  } catch (logErr) {
    // Non-blocking log failure
  }
}

module.exports = {
  getApplicationGuidance,
  answerCustomerQuery,
  generateDeterministicFallback
};
