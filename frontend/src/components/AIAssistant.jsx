import React, { useState, useEffect } from 'react';
import { Sparkles, Bot, Send, AlertTriangle, ShieldCheck, HelpCircle, CheckCircle } from 'lucide-react';
import { aiService } from '../services/aiService';

function AIAssistant({ validation, serviceType, applicationId }) {
  const [guidance, setGuidance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatResponses, setChatResponses] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);

  // Fetch contextual guidance whenever validation or serviceType changes
  useEffect(() => {
    let active = true;

    async function fetchGuidance() {
      setLoading(true);
      try {
        const sanitizedContext = {
          serviceType: (serviceType || 'standard').toUpperCase(),
          completenessScore: validation.completeness,
          missingFields: validation.missing.filter((m) => m.step === 1).map((m) => m.key),
          missingDocuments: validation.missing.filter((m) => m.step === 2).map((m) => m.key)
        };

        const res = await aiService.getGuidance(sanitizedContext);
        if (active) {
          setGuidance(res);
        }
      } catch (err) {
        if (active) {
          // Client-side fallback if backend API is unreachable
          setGuidance({
            provider: 'client-fallback',
            isFallback: true,
            summary: `Application is ${validation.completeness}% complete.`,
            recommendations: validation.missing.map((m) => `Complete requirement: ${m.label}`),
            nextAction: validation.canSubmit
              ? 'Review and submit your application.'
              : 'Complete all mandatory fields and documents.',
            needsHumanReview: false
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchGuidance();

    return () => {
      active = false;
    };
  }, [validation.completeness, validation.missing.length, serviceType]);

  const handleSendQuestion = async (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    const userQ = chatMessage.trim();
    setChatMessage('');
    setChatResponses((prev) => [...prev, { sender: 'user', text: userQ }]);
    setChatLoading(true);

    try {
      const sanitizedContext = {
        serviceType: (serviceType || 'standard').toUpperCase(),
        completenessScore: validation.completeness,
        missingFields: validation.missing.filter((m) => m.step === 1).map((m) => m.key),
        missingDocuments: validation.missing.filter((m) => m.step === 2).map((m) => m.key)
      };

      const res = await aiService.chat(applicationId || 'new', userQ, sanitizedContext);
      setChatResponses((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: res.answer || res.summary || 'Guidance received.',
          provider: res.provider,
          isFallback: res.isFallback
        }
      ]);
    } catch (err) {
      setChatResponses((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: 'The AI service is currently operating in offline mode. Please review the checklist on the right to complete missing requirements.',
          isFallback: true
        }
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div
      className="card ai-card"
      style={{
        background: 'linear-gradient(145deg, #f8fafc 0%, #f1f5f9 100%)',
        border: '1px solid #cbd5e1',
        borderRadius: 'var(--radius)',
        padding: '20px',
        marginBottom: '24px'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              backgroundColor: '#0f766e',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Sparkles size={18} />
          </div>
          <div>
            <strong style={{ fontSize: '1rem', color: 'var(--text-primary)', display: 'block' }}>
              OnboardIQ AI Assistant
            </strong>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              Real-time contextual onboarding guidance
            </span>
          </div>
        </div>

        {guidance && (
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              padding: '3px 8px',
              borderRadius: '9999px',
              backgroundColor: guidance.isFallback ? '#fef3c7' : '#ecfdf5',
              color: guidance.isFallback ? '#d97706' : '#059669',
              border: `1px solid ${guidance.isFallback ? '#fde68a' : '#a7f3d0'}`
            }}
          >
            {guidance.isFallback ? 'Deterministic Fallback' : 'Gemini AI Active'}
          </span>
        )}
      </div>

      {loading ? (
        <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <Sparkles size={20} className="spinning" style={{ display: 'inline-block', marginBottom: '6px' }} />
          <p style={{ fontSize: '0.85rem' }}>Analyzing application requirements...</p>
        </div>
      ) : guidance ? (
        <div>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-primary)', fontWeight: 500, marginBottom: '10px' }}>
            {guidance.summary}
          </p>

          {guidance.recommendations && guidance.recommendations.length > 0 && (
            <ul style={{ margin: '0 0 12px', paddingLeft: '18px', fontSize: '0.85rem', color: '#334155' }}>
              {guidance.recommendations.map((rec, i) => (
                <li key={i} style={{ marginBottom: '4px' }}>
                  {rec}
                </li>
              ))}
            </ul>
          )}

          {guidance.nextAction && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '0.85rem',
                color: 'var(--primary-dark)',
                backgroundColor: 'var(--primary-light)',
                padding: '8px 12px',
                borderRadius: '6px',
                marginBottom: '16px'
              }}
            >
              <CheckCircle size={16} />
              <span>
                <strong>Next Step:</strong> {guidance.nextAction}
              </span>
            </div>
          )}
        </div>
      ) : null}

      {/* AI Interactive Chat / Ask a Question */}
      <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '14px', marginTop: '10px' }}>
        <strong style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>
          Ask a Question About Requirements
        </strong>

        {chatResponses.length > 0 && (
          <div
            style={{
              maxHeight: '160px',
              overflowY: 'auto',
              marginBottom: '10px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}
          >
            {chatResponses.map((item, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: item.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  backgroundColor: item.sender === 'user' ? '#0f766e' : '#ffffff',
                  color: item.sender === 'user' ? '#ffffff' : '#1e293b',
                  padding: '8px 12px',
                  borderRadius: '10px',
                  fontSize: '0.85rem',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  border: item.sender === 'user' ? 'none' : '1px solid #e2e8f0'
                }}
              >
                {item.text}
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSendQuestion} style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            value={chatMessage}
            onChange={(e) => setChatMessage(e.target.value)}
            placeholder="e.g. Which documents count as address proof?"
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
              fontSize: '0.85rem'
            }}
            disabled={chatLoading}
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={chatLoading || !chatMessage.trim()}
            style={{ padding: '8px 12px', fontSize: '0.85rem' }}
          >
            {chatLoading ? <Sparkles size={14} className="spinning" /> : <Send size={14} />}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AIAssistant;
