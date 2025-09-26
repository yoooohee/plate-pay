import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import ProgressBar from '../common/ProgressBar';

export default function PaymentSuccess() {
  const navigate = useNavigate();
  const { clearCart } = useApp();

  // 5초 후 자동으로 메인 화면으로 이동
  useEffect(() => {
    const timer = setTimeout(() => {
      clearCart();
      navigate('/');
    }, 5000);

    return () => clearTimeout(timer);
  }, [navigate, clearCart]);

  const handleGoHome = () => {
    clearCart();
    navigate('/');
  };

  return (
    <div className="payment-success">
      <div className="payment-success-modal">
        <ProgressBar currentStep="payment-complete" />

        <div className="success-content">
          {/* Checkmark Icon SVG from Figma */}
          <svg className="success-icon" width="84" height="84" viewBox="0 0 84 84" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M42 0C18.8025 0 0 18.8025 0 42C0 65.1975 18.8025 84 42 84C65.1975 84 84 65.1975 84 42C84 18.8025 65.1975 0 42 0ZM34.02 63L14.7 43.68L22.05 36.33L34.02 48.3L61.95 20.37L69.3 27.72L34.02 63Z" fill="#0064FF"/>
          </svg>

          <h2 className="success-title">주문 완료!!</h2>

          <p className="success-message">
            출차 시 주차비와 함께 결제됩니다.
          </p>

          <button
            className="success-button"
            onClick={handleGoHome}
          >
            완료
          </button>
        </div>
      </div>
    </div>
  );
}