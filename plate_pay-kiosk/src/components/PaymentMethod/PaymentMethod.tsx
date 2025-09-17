import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import ProgressBar from '../common/ProgressBar';
import { PaymentMethod as PaymentMethodType } from '../../types';

export default function PaymentMethod() {
  const navigate = useNavigate();
  const { state, setPaymentMethod } = useApp();

  const getTotalAmount = () => {
    return state.cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  };

  const handlePaymentMethodSelect = (method: PaymentMethodType) => {
    setPaymentMethod(method);
    navigate('/car-number-input');
  };

  return (
    <div className="payment-method">
      <div className="payment-method-modal">
        <ProgressBar currentStep="payment-method" />

        <h2 className="payment-title">결제 수단을 선택하세요</h2>

        <div className="payment-options">
          <button
            className="payment-option"
            onClick={() => handlePaymentMethodSelect('card')}
          >
            <div className="payment-icon card-icon">💳</div>
            <span>카드/페이</span>
          </button>

          <button
            className="payment-option"
            onClick={() => handlePaymentMethodSelect('carpay')}
          >
            <div className="payment-icon car-icon">🚗</div>
            <span>카페이</span>
          </button>
        </div>

        <div className="payment-summary">
          <div className="summary-row">
            <span>총 결제금액</span>
            <span className="total-amount">{getTotalAmount().toLocaleString()}원</span>
          </div>
        </div>

        <div className="payment-actions">
          <button className="action-button back-button" onClick={() => navigate('/order-confirm')}>
            이전
          </button>
        </div>
      </div>
    </div>
  );
}