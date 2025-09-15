import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import ProgressBar from '../common/ProgressBar';
import NumberKeypad from '../common/NumberKeypad';

interface CarNumberInputProps {
  onNext: () => void;
}

export default function CarNumberInput({ onNext }: CarNumberInputProps) {
  const { state } = useApp();
  const [carNumber, setCarNumber] = useState('');

  const getTotalAmount = () => {
    return state.cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  };

  const handleNumberClick = (number: string) => {
    if (carNumber.length < 4) {
      setCarNumber(prev => prev + number);
    }
  };

  const handleBackspace = () => {
    setCarNumber(prev => prev.slice(0, -1));
  };

  const handleSubmit = () => {
    if (carNumber.length === 4) {
      onNext();
    }
  };

  const renderCarNumberDisplay = () => {
    const boxes = [];
    for (let i = 0; i < 4; i++) {
      boxes.push(
        <div
          key={i}
          className={`car-number-box ${carNumber.length > i ? 'filled' : ''} ${carNumber.length === i ? 'active' : ''}`}
        >
          {carNumber[i] || ''}
        </div>
      );
    }
    return boxes;
  };

  return (
    <div className="car-number-input">
      <div className="car-number-input-modal">
        <ProgressBar currentStep="payment-method" />

        <h2 className="input-title">차량 뒷자리를 입력해주세요</h2>

        <div className="car-number-display">
          {renderCarNumberDisplay()}
        </div>

        <NumberKeypad
          onNumberClick={handleNumberClick}
          onBackspace={handleBackspace}
          onSubmit={handleSubmit}
          submitLabel="입력"
          maxLength={4}
          currentValue={carNumber}
        />

        <div className="car-number-summary">
          <div className="summary-row">
            <span>총 결제금액</span>
            <span className="total-amount">{getTotalAmount().toLocaleString()}원</span>
          </div>
        </div>
      </div>
    </div>
  );
}