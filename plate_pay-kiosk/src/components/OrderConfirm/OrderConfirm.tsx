import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import ProgressBar from '../common/ProgressBar';

export default function OrderConfirm() {
  const navigate = useNavigate();
  const { state } = useApp();

  const getTotalAmount = () => {
    return state.cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  };

  const getTotalQuantity = () => {
    return state.cart.reduce((total, item) => total + item.quantity, 0);
  };

  return (
    <div className="order-confirm">
      <div className="order-confirm-modal">
        <ProgressBar currentStep="order-confirm" />

        <div className="order-items">
          <table className="order-table">
            <thead>
              <tr>
                <th>상품명</th>
                <th>수량</th>
                <th>가격(원)</th>
              </tr>
            </thead>
            <tbody>
              {state.cart.map((item) => (
                <tr key={item.product.id}>
                  <td>{item.product.name}</td>
                  <td>{item.quantity}</td>
                  <td>{(item.product.price * item.quantity).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="order-summary">
          <div className="summary-row">
            <span>총 수량</span>
            <span>{getTotalQuantity()}개</span>
            <span>주문금액</span>
            <span className="amount">{getTotalAmount().toLocaleString()}원</span>
          </div>
          <div className="summary-row">
            <span>할인금액</span>
            <span className="discount">0 원</span>
          </div>
          <div className="summary-row total">
            <span>총액</span>
            <span className="total-amount">{getTotalAmount().toLocaleString()} 원</span>
          </div>
        </div>

        <div className="order-actions">
          <button className="action-button back-button" onClick={() => navigate('/')}>
            이전
          </button>
          <button className="action-button next-button" onClick={() => navigate('/payment-method')}>
            결제
          </button>
        </div>
      </div>
    </div>
  );
}