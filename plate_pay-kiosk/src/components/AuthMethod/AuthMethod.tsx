import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import ProgressBar from '../common/ProgressBar';

export default function AuthMethod() {
  const navigate = useNavigate();
  const { state } = useApp();

  const getTotalAmount = () => {
    return state.cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  };

  const handlePasswordAuth = () => {
    navigate('/payment-password');
  };

  const handleFaceAuth = () => {
    // 얼굴 인식 화면으로 이동 (나중에 구현)
    navigate('/face-recognition');
  };

  return (
    <div className="auth-method">
      <div className="auth-method-modal">
        <ProgressBar currentStep="payment-method" />

        <h2 className="auth-title">인증 방법을 선택하세요</h2>

        <div className="auth-options">
          <button
            className="auth-option"
            onClick={handlePasswordAuth}
          >
            <div className="auth-icon password-icon">🔑</div>
            <span>결제 비밀번호</span>
            <p className="auth-description">6자리 비밀번호로 인증</p>
          </button>

          <button
            className="auth-option"
            onClick={handleFaceAuth}
          >
            <div className="auth-icon face-icon">👤</div>
            <span>얼굴 인식</span>
            <p className="auth-description">얼굴로 간편 인증</p>
          </button>
        </div>

        <div className="auth-summary">
          <div className="summary-row">
            <span>선택된 차량</span>
            <span className="selected-car">{state.carNumber}</span>
          </div>
          <div className="summary-row">
            <span>총 결제금액</span>
            <span className="total-amount">{getTotalAmount().toLocaleString()}원</span>
          </div>
        </div>

        <div className="auth-actions">
          <button
            className="action-button back-button"
            onClick={() => navigate('/car-selection')}
          >
            이전
          </button>
        </div>
      </div>
    </div>
  );
}