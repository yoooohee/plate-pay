import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';

interface PaymentFailureProps {
  errorMessage?: string;
}

export default function PaymentFailure({ errorMessage }: PaymentFailureProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { state } = useApp();

  const finalErrorMessage = errorMessage || location.state?.errorMessage || "결제에 실패했습니다.";

  const getTotalAmount = () => {
    return state.cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  };

  const handleRetry = () => {
    navigate('/payment-password');
  };

  const handleGoHome = () => {
    navigate('/');
  };

  const handleChangePayment = () => {
    navigate('/payment-method');
  };

  return (
    <div className="payment-failure">
      <div className="payment-failure-modal">
        <div className="failure-content">
          <div className="failure-icon">❌</div>

          <h2 className="failure-title">결제 실패</h2>

          <p className="failure-message">
            {finalErrorMessage}
          </p>

          <div className="failure-details">
            <div className="detail-row">
              <span>결제 차량</span>
              <span>{state.carNumber}</span>
            </div>
            <div className="detail-row">
              <span>결제 금액</span>
              <span className="amount">{getTotalAmount().toLocaleString()}원</span>
            </div>
            <div className="detail-row">
              <span>실패 시간</span>
              <span>{new Date().toLocaleString()}</span>
            </div>
          </div>

          <div className="failure-actions">
            <button
              className="failure-button retry-button"
              onClick={handleRetry}
            >
              다시 시도
            </button>
            <button
              className="failure-button change-button"
              onClick={handleChangePayment}
            >
              결제 방법 변경
            </button>
            <button
              className="failure-button home-button"
              onClick={handleGoHome}
            >
              메인 화면으로
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}