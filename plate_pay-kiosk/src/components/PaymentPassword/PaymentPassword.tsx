import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import ProgressBar from '../common/ProgressBar';
import NumberKeypad from '../common/NumberKeypad';

interface PaymentPasswordProps {
  onComplete: () => void;
}

export default function PaymentPassword({ onComplete }: PaymentPasswordProps) {
  const { state, showPaymentError } = useApp();
  const [password, setPassword] = useState('');

  const getTotalAmount = () => {
    return state.cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  };

  const handleNumberClick = (number: string) => {
    if (password.length < 6) {
      setPassword(prev => prev + number);
    }
  };

  const handleBackspace = () => {
    setPassword(prev => prev.slice(0, -1));
  };

  const handleSubmit = () => {
    if (password.length === 6) {
      // 임시로 결제 오류를 발생시켜 볼 수 있음
      if (password === '123456') {
        showPaymentError();
      } else {
        onComplete();
      }
    }
  };

  const renderPasswordDisplay = () => {
    const boxes = [];
    for (let i = 0; i < 6; i++) {
      boxes.push(
        <div
          key={i}
          className={`password-box ${password.length > i ? 'filled' : ''} ${password.length === i ? 'active' : ''}`}
        >
          {password[i] ? '●' : ''}
        </div>
      );
    }
    return boxes;
  };

  return (
    <div className="payment-password">
      <div className="payment-password-modal">
        <ProgressBar currentStep="payment-method" />

        <h2 className="password-title">결제 비밀번호</h2>

        <div className="password-display">
          {renderPasswordDisplay()}
        </div>

        <NumberKeypad
          onNumberClick={handleNumberClick}
          onBackspace={handleBackspace}
          onSubmit={handleSubmit}
          submitLabel="입력"
          maxLength={6}
          currentValue={password}
        />

        <div className="payment-password-summary">
          <div className="summary-row">
            <span>총 결제금액</span>
            <span className="total-amount">{getTotalAmount().toLocaleString()}원</span>
          </div>
        </div>
      </div>
    </div>
  );
}