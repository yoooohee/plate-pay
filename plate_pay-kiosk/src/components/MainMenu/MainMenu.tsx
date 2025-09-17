import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import { Product } from '../../types';

const mockProducts: Product[] = [
  { id: '1', name: '빨계떡', price: 4500, image: 'teumsae1.png' },
  { id: '2', name: '빨해떡', price: 5500, image: 'teumsae2.png' },
  { id: '3', name: '빨부대', price: 5500, image: 'teumsae3.png' },
  { id: '4', name: '치즈빨계떡', price: 5000, image: 'teumsae4.png' },
  { id: '5', name: '만두빨계떡', price: 5500, image: 'teumsae5.png' },
  { id: '6', name: '순두부 빨계떡', price: 5500, image: 'teumsae6.png' },
];

export default function MainMenu() {
  const navigate = useNavigate();
  const { state, addToCart, removeFromCart, clearCart } = useApp();

  const getTotalAmount = () => {
    return state.cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  };

  const getTotalQuantity = () => {
    return state.cart.reduce((total, item) => total + item.quantity, 0);
  };

  const getItemQuantity = (productId: string) => {
    const item = state.cart.find(item => item.product.id === productId);
    return item ? item.quantity : 0;
  };

  return (
    <div className="main-menu">
      <div className="products-grid">
        {mockProducts.map((product) => (
          <div key={product.id} className="product-card" onClick={() => addToCart(product)}>
            <div className="product-image">
              {product.image ? (
                <img
                  src={`/images/${product.image}`}
                  alt={product.name}
                  className="product-image-img"
                />
              ) : (
                <div className="product-image-placeholder"></div>
              )}
            </div>
            <div className="product-info">
              <h3 className="product-name">{product.name}</h3>
              <p className="product-price">{product.price.toLocaleString()}원</p>
            </div>
            {getItemQuantity(product.id) > 0 && (
              <div className="quantity-badge">
                {getItemQuantity(product.id)}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="cart-summary">
        <table className="cart-table">
          <thead>
            <tr>
              <th>상품명</th>
              <th>수량</th>
              <th>가격(원)</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {state.cart.map((item) => (
              <tr key={item.product.id}>
                <td>{item.product.name}</td>
                <td>{item.quantity}</td>
                <td>{(item.product.price * item.quantity).toLocaleString()}</td>
                <td>
                  <button
                    className="remove-button"
                    onClick={() => removeFromCart(item.product.id)}
                  >
                    삭제
                  </button>
                </td>
              </tr>
            ))}
            {state.cart.length === 0 && (
              <tr>
                <td colSpan={4} className="empty-cart">장바구니가 비어있습니다</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="bottom-controls">
        <div className="control-buttons">
          <button className="control-button home-button">홈</button>
          <button className="control-button reset-button" onClick={clearCart}>
            초기화
          </button>
          <button
            className="control-button checkout-button"
            onClick={() => navigate('/order-confirm')}
            disabled={state.cart.length === 0}
          >
            결제하기 →
          </button>
        </div>
      </div>
    </div>
  );
}