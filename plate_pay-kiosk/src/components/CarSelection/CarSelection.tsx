import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import ProgressBar from '../common/ProgressBar';

interface CarSelectionProps {
  onNext: () => void;
}

const mockCarNumbers = [
  '123가 1234',
  '123가 1234',
  '123가 1234',
  '123가 1234',
];

export default function CarSelection({ onNext }: CarSelectionProps) {
  const { state, setCarNumber } = useApp();
  const [selectedCar, setSelectedCar] = useState<string>('');

  const getTotalAmount = () => {
    return state.cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  };

  const handleCarSelect = (carNumber: string) => {
    setSelectedCar(carNumber);
    setCarNumber(carNumber);
  };

  const handleSubmit = () => {
    if (selectedCar) {
      onNext();
    }
  };

  return (
    <div className="car-selection">
      <div className="car-selection-modal">
        <ProgressBar currentStep="payment-method" />

        <h2 className="selection-title">본인 차량을 선택해주세요</h2>

        <div className="car-number-header">
          <span>차량번호</span>
        </div>

        <div className="car-list">
          {mockCarNumbers.map((carNumber, index) => (
            <button
              key={index}
              className={`car-item ${selectedCar === carNumber ? 'selected' : ''}`}
              onClick={() => handleCarSelect(carNumber)}
            >
              {carNumber}
            </button>
          ))}
        </div>

        <div className="car-selection-summary">
          <div className="summary-row">
            <span>총 결제금액</span>
            <span className="total-amount">{getTotalAmount().toLocaleString()}원</span>
          </div>
        </div>

        <div className="car-selection-actions">
          <button
            className="action-button submit-button"
            onClick={handleSubmit}
            disabled={!selectedCar}
          >
            입력
          </button>
        </div>
      </div>
    </div>
  );
}