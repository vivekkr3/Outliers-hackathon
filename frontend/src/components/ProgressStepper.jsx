import React from 'react';
import { Check } from 'lucide-react';

function ProgressStepper({ steps, currentStep, onStepClick }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '30px 0 40px' }}>
      {steps.map((step, index) => {
        const stepNum = index + 1;
        const isDone = stepNum < currentStep;
        const isCurrent = stepNum === currentStep;
        const Icon = step.icon;

        return (
          <React.Fragment key={step.title}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: isDone && onStepClick ? 'pointer' : 'default'
              }}
              onClick={() => isDone && onStepClick && onStepClick(stepNum)}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: isDone
                    ? 'var(--success)'
                    : isCurrent
                    ? 'var(--primary)'
                    : 'var(--border)',
                  color: isDone || isCurrent ? '#ffffff' : 'var(--text-secondary)',
                  fontWeight: 700,
                  transition: 'all 0.3s ease',
                  boxShadow: isCurrent ? '0 0 0 4px var(--primary-light)' : 'none'
                }}
              >
                {isDone ? <Check size={20} strokeWidth={3} /> : Icon ? <Icon size={20} /> : stepNum}
              </div>
              <div style={{ display: 'none', md: 'block' }}>
                <span
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--text-secondary)',
                    textTransform: 'uppercase',
                    display: 'block'
                  }}
                >
                  Step {stepNum}
                </span>
                <strong
                  style={{
                    fontSize: '0.9rem',
                    color: isCurrent ? 'var(--text-primary)' : 'var(--text-secondary)'
                  }}
                >
                  {step.title}
                </strong>
              </div>
            </div>

            {index < steps.length - 1 && (
              <div
                style={{
                  flex: 1,
                  maxWidth: '80px',
                  height: '3px',
                  backgroundColor: isDone ? 'var(--success)' : 'var(--border)',
                  margin: '0 12px',
                  borderRadius: '2px',
                  transition: 'background-color 0.3s ease'
                }}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default ProgressStepper;
