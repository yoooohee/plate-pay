import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';

export default function PaymentSuccess() {
  const navigate = useNavigate();
  const { state, clearCart } = useApp();

  const getTotalAmount = () => {
    return state.cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  };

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
        <div className="success-content">
          <div className="success-icon">✅</div>

          <h2 className="success-title">결제 완료!</h2>

          <p className="success-message">
            결제가 성공적으로 완료되었습니다.
          </p>

          <div className="success-details">
            <div className="detail-row">
              <span>결제 차량</span>
              <span>{state.carNumber}</span>
            </div>
            <div className="detail-row">
              <span>결제 금액</span>
              <span className="amount">{getTotalAmount().toLocaleString()}원</span>
            </div>
            <div className="detail-row">
              <span>결제 시간</span>
              <span>{new Date().toLocaleString()}</span>
            </div>
          </div>

          <div className="success-items">
            <h3>주문 내역</h3>
            {state.cart.map((item) => (
              <div key={item.product.id} className="success-item">
                <span>{item.product.name}</span>
                <span>{item.quantity}개</span>
                <span>{(item.product.price * item.quantity).toLocaleString()}원</span>
              </div>
            ))}
          </div>

          <p className="auto-redirect">
            5초 후 자동으로 메인 화면으로 이동합니다.
          </p>

          <button
            className="success-button"
            onClick={handleGoHome}
          >
            메인 화면으로
          </button>
        </div>
      </div>
    </div>
  );
}