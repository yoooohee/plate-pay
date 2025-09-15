import React from 'react';

interface NumberKeypadProps {
  onNumberClick: (number: string) => void;
  onBackspace?: () => void;
  onSubmit?: () => void;
  submitLabel?: string;
  maxLength?: number;
  currentValue?: string;
}

export default function NumberKeypad({
  onNumberClick,
  onBackspace,
  onSubmit,
  submitLabel = '입력',
  maxLength,
  currentValue = '',
}: NumberKeypadProps) {
  const numbers = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

  const handleNumberClick = (number: string) => {
    if (maxLength && currentValue.length >= maxLength) {
      return;
    }
    onNumberClick(number);
  };

  return (
    <div className="number-keypad">
      <div className="keypad-grid">
        {numbers.map((number) => (
          <button
            key={number}
            className="keypad-button"
            onClick={() => handleNumberClick(number)}
            disabled={maxLength ? currentValue.length >= maxLength : false}
          >
            {number}
          </button>
        ))}
      </div>
      <div className="keypad-actions">
        {onBackspace && (
          <button className="keypad-action-button" onClick={onBackspace}>
            ←
          </button>
        )}
        {onSubmit && (
          <button className="keypad-submit-button" onClick={onSubmit}>
            {submitLabel}
          </button>
        )}
      </div>
    </div>
  );
}