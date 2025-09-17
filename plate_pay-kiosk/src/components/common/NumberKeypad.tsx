import React, { useMemo } from 'react';

interface NumberKeypadProps {
  onNumberClick: (number: string) => void;
  onBackspace?: () => void;
  onSubmit?: () => void;
  submitLabel?: string;
  maxLength?: number;
  currentValue?: string;
  randomize?: boolean;
}

export default function NumberKeypad({
  onNumberClick,
  onBackspace,
  onSubmit,
  submitLabel = '입력',
  maxLength,
  currentValue = '',
  randomize = false,
}: NumberKeypadProps) {
  const numbers = useMemo(() => {
    if (randomize) {
      const nums = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
      const shuffled = nums.sort(() => Math.random() - 0.5);
      // 3x4 형태로 배치: 처음 9개는 그대로, 10번째는 빈 공간, 11번째는 0, 12번째는 빈 공간
      return [...shuffled.slice(0, 9), '', shuffled[9], ''];
    } else {
      // 3x4 형태: 1,2,3 / 4,5,6 / 7,8,9 / X,0,X (X는 빈 공간)
      return ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', ''];
    }
  }, [randomize]);

  const handleNumberClick = (number: string) => {
    if (maxLength && currentValue.length >= maxLength) {
      return;
    }
    onNumberClick(number);
  };

  return (
    <div className="number-keypad">
      <div className="keypad-grid">
        {numbers.map((number, index) => (
          number === '' ? (
            <div key={index} className="keypad-empty"></div>
          ) : (
            <button
              key={number}
              className="keypad-button"
              onClick={() => handleNumberClick(number)}
              disabled={maxLength ? currentValue.length >= maxLength : false}
            >
              {number}
            </button>
          )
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