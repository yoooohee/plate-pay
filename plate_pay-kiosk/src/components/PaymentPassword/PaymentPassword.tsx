import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import ProgressBar from '../common/ProgressBar';
import NumberKeypad from '../common/NumberKeypad';

export default function PaymentPassword() {
  const navigate = useNavigate();
  const { state, showPaymentError } = useApp();
  const [password, setPassword] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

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

  const handleSubmit = async () => {
    if (password.length === 6 && !isProcessing) {
      setIsProcessing(true);

      try {
        // 결제 처리 시뮬레이션 (실제로는 API 호출)
        await new Promise(resolve => setTimeout(resolve, 2000)); // 2초 딜레이

        const totalAmount = getTotalAmount();

        // 개발용 로직 - 실제로는 백엔드 API 응답에 따라 처리
        if (password === '123456') {
          // 잔액 부족 시뮬레이션
          navigate('/payment-failure', {
            state: { errorMessage: '잔액이 부족합니다.' }
          });
        } else if (totalAmount > 50000) {
          // 5만원 초과 시 잔액 부족으로 처리
          navigate('/payment-failure', {
            state: { errorMessage: '잔액이 부족합니다.' }
          });
        } else {
          // 결제 성공
          navigate('/payment-success');
        }
      } catch (error) {
        console.error('결제 처리 중 오류:', error);
        navigate('/payment-failure', {
          state: { errorMessage: '결제 처리 중 오류가 발생했습니다.' }
        });
      } finally {
        setIsProcessing(false);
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
          submitLabel={isProcessing ? "결제 중..." : "입력"}
          maxLength={6}
          currentValue={password}
          randomize={true}
        />

        <div className="payment-password-summary">
          <div className="summary-row">
            <span>총 결제금액</span>
            <span className="total-amount">{getTotalAmount().toLocaleString()}원</span>
          </div>
        </div>

        <div className="payment-password-actions">
          <button
            className="action-button back-button"
            onClick={() => navigate('/auth-method')}
          >
            이전
          </button>
        </div>
      </div>
    </div>
  );
}