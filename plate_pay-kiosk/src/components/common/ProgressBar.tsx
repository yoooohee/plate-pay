import React from 'react';

type Step = 'order-confirm' | 'payment-method' | 'payment-complete';

interface ProgressBarProps {
  currentStep: Step;
}

const steps: { id: Step; title: string }[] = [
  { id: 'order-confirm', title: '주문 확인' },
  { id: 'payment-method', title: '결제 방법' },
  { id: 'payment-complete', title: '완료' },
];

export default function ProgressBar({ currentStep }: ProgressBarProps) {
  // A simple logic: if the current step is the same, it's active.
  const isStepActive = (step: Step) => currentStep === step;

  return (
    // The className is kept for structural consistency, styling is overridden below
    <div className="progress-bar">
      {steps.map((step) => (
        <div
          key={step.id}
          className={`progress-step ${isStepActive(step.id) ? 'active' : ''}`}
        >
          {step.title}
        </div>
      ))}
    </div>
  );
}