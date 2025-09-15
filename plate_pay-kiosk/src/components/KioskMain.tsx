import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import MainMenu from './MainMenu/MainMenu';
import OrderConfirm from './OrderConfirm/OrderConfirm';
import PaymentMethod from './PaymentMethod/PaymentMethod';
import CarNumberInput from './CarNumberInput/CarNumberInput';
import CarSelection from './CarSelection/CarSelection';
import PaymentPassword from './PaymentPassword/PaymentPassword';
import PaymentError from './PaymentError/PaymentError';

type Screen = 'main-menu' | 'order-confirm' | 'payment-method' | 'car-number-input' | 'car-selection' | 'payment-password';

export default function KioskMain() {
  const { state } = useApp();
  const [currentScreen, setCurrentScreen] = useState<Screen>('main-menu');

  const renderScreen = () => {
    switch (currentScreen) {
      case 'main-menu':
        return <MainMenu onProceedToCheckout={() => setCurrentScreen('order-confirm')} />;
      case 'order-confirm':
        return <OrderConfirm onBack={() => setCurrentScreen('main-menu')} onNext={() => setCurrentScreen('payment-method')} />;
      case 'payment-method':
        return <PaymentMethod onBack={() => setCurrentScreen('order-confirm')} onNext={() => setCurrentScreen('car-number-input')} />;
      case 'car-number-input':
        return <CarNumberInput onNext={() => setCurrentScreen('car-selection')} />;
      case 'car-selection':
        return <CarSelection onNext={() => setCurrentScreen('payment-password')} />;
      case 'payment-password':
        return <PaymentPassword onComplete={() => setCurrentScreen('main-menu')} />;
      default:
        return <MainMenu onProceedToCheckout={() => setCurrentScreen('order-confirm')} />;
    }
  };

  return (
    <div className="kiosk-main">
      <header className="kiosk-header">
        <h1>들새라면 장덕점</h1>
      </header>
      <main className="kiosk-content">
        {renderScreen()}
      </main>
      {state.isPaymentErrorVisible && <PaymentError />}
    </div>
  );
}