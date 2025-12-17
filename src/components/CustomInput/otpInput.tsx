import React, { useState, useRef, useEffect } from 'react';
import { Input, InputProps } from 'antd';

interface CustomOtpInputProps {
  length?: number;
  value?: string;
  onChange?: (value: string) => void;
  inputProps?: InputProps;
  autoFocus?: boolean;
}

const CustomOtpInput: React.FC<CustomOtpInputProps> = ({
  length = 6,
  value = '',
  onChange,
  inputProps = {},
  autoFocus = true,
}) => {
  const [otp, setOtp] = useState<string[]>(Array(length).fill(''));
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (value) {
      const newOtp = value.split('').slice(0, length);
      setOtp([...newOtp, ...Array(length - newOtp.length).fill('')]);
    } else {
      setOtp(Array(length).fill(''));
    }
  }, [value, length]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const newValue = e.target.value.toUpperCase();
    
    if (!/^[A-Z0-9]*$/.test(newValue)) return;

    const newOtp = [...otp];
    newOtp[index] = newValue.slice(-1);
    setOtp(newOtp);

    const joinedValue = newOtp.join('');
    onChange?.(joinedValue);

    if (newValue && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text/plain').toUpperCase();
    const filteredData = pasteData.replace(/[^A-Z0-9]/g, '').slice(0, length);
    
    const newOtp = [...otp];
    for (let i = 0; i < filteredData.length; i++) {
      if (i < length) {
        newOtp[i] = filteredData[i];
      }
    }
    
    setOtp(newOtp);
    onChange?.(newOtp.join(''));
    
    const lastFilledIndex = Math.min(filteredData.length, length - 1);
    inputsRef.current[lastFilledIndex]?.focus();
  };

  return (
    <div className="flex items-center justify-center gap-2">
      {otp.map((digit, index) => (
        <Input
          key={index}
          ref={(el) => {
            // AntD Input passes InputRef or null, extract the input element
            inputsRef.current[index] = el ? (el.input as HTMLInputElement) : null;
          }}
          value={digit}
          onChange={(e) => handleChange(e, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onPaste={handlePaste}
          maxLength={1}
          autoFocus={autoFocus && index === 0}
          className="w-12 h-12 text-2xl font-semibold text-center bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-300"
          style={{ textAlign: 'center' }}
          {...inputProps}
        />
      ))}
    </div>
  );
};

export default CustomOtpInput;