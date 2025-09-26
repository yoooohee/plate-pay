import React, { useEffect, useState } from 'react';

interface NumberKeypadProps {
  onNumberClick: (number: string) => void;
  onBackspace: () => void;
  onSubmit: () => void;
  submitLabel: string;
  isSubmitDisabled?: boolean;
  randomize?: boolean;
}

export default function NumberKeypad({
  onNumberClick,
  onBackspace,
  onSubmit,
  submitLabel,
  isSubmitDisabled = false,
  randomize = false,
}: NumberKeypadProps) {
  const [keys, setKeys] = useState<(string | null)[]>([]);

  useEffect(() => {
    const numbers = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
    if (randomize) {
      // Fisher-Yates shuffle algorithm for better randomization
      for (let i = numbers.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
      }
    }
    // Create 3x4 grid layout
    const newKeys = [
        ...numbers.slice(0, 9),
        '←', // Backspace
        numbers[9], // 0
        submitLabel
    ];
    setKeys(newKeys);
  }, [randomize, submitLabel]);


  const handleKeyClick = (key: string) => {
    if (key === '←') {
      onBackspace();
    } else if (key === submitLabel) {
        onSubmit();
    } else {
      onNumberClick(key);
    }
  };

  const getSpecialKeyClass = (key: string) => {
    if (key === submitLabel) return 'keypad-submit-button';
    if (key === '←') return 'keypad-action-button';
    return 'keypad-button';
  }

  return (
    <div className="number-keypad">
      <div className="keypad-grid">
        {keys.map((key, index) => (
          <button
            key={index}
            onClick={() => key && handleKeyClick(key)}
            disabled={key === submitLabel && isSubmitDisabled}
            className={key ? getSpecialKeyClass(key) : 'keypad-empty'}
          >
            {key}
          </button>
        ))}
      </div>
    </div>
  );
}