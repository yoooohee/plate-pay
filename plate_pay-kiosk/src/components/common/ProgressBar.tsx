import React from 'react';
import { Step } from '../../types';

interface ProgressBarProps {
  currentStep: Step;
}

const steps = [
  { key: 'order-confirm', label: '주문 확인' },
  { key: 'payment-method', label: '결제 방법' },
  { key: 'completion', label: '완료' },
];

export default function ProgressBar({ currentStep }: ProgressBarProps) {
  const currentStepIndex = steps.findIndex(step => step.key === currentStep);

  return (
    <div className="progress-bar">
      {steps.map((step, index) => (
        <div
          key={step.key}
          className={`progress-step ${
            index <= currentStepIndex ? 'active' : ''
          }`}
        >
          {step.label}
        </div>
      ))}
    </div>
  );
}