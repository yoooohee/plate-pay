import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import ProgressBar from '../common/ProgressBar';

export default function CarSelection() {
  const navigate = useNavigate();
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
      navigate('/auth-method');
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
          {state.availableCars.length > 0 ? (
            state.availableCars.map((car) => (
              <button
                key={car.id}
                className={`car-item ${selectedCar === car.plateNumber ? 'selected' : ''}`}
                onClick={() => handleCarSelect(car.plateNumber)}
              >
                <div className="car-plate-number">{car.plateNumber}</div>
                {car.model && <div className="car-model">{car.model}</div>}
                {car.color && <div className="car-color">{car.color}</div>}
              </button>
            ))
          ) : (
            <div className="no-cars-message">
              등록된 차량이 없습니다.
            </div>
          )}
        </div>

        <div className="car-selection-summary">
          <div className="summary-row">
            <span>총 결제금액</span>
            <span className="total-amount">{getTotalAmount().toLocaleString()}원</span>
          </div>
        </div>

        <div className="car-selection-actions">
          <button
            className="action-button back-button"
            onClick={() => navigate('/car-number-input')}
          >
            이전
          </button>
          <button
            className="action-button submit-button"
            onClick={handleSubmit}
            disabled={!selectedCar}
          >
            다음
          </button>
        </div>
      </div>
    </div>
  );
}