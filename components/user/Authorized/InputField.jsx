"use client";
import React, { useState, useRef } from "react";

const InputField = ({
  disabled = false,
  type,
  value,
  onChange,
  label,
  placeholder,
}) => {
  const [focus, setFocus] = useState(false);
  const inputRef = useRef(null);

  const handleFocus = () => setFocus(true);
  const handleBlur = () => {
    if (!inputRef.current.value) {
      setFocus(false);
    }
  };

  return (
    <div className={`relative mb-8 ${focus ? "focus" : ""}`}>
      <input
        disabled={disabled}
        type={type}
        value={value}
        placeholder={focus ? placeholder : " "}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onChange={onChange}
        ref={inputRef}
        className="w-full py-2 px-3 rounded border outline-none"
      />
      <label
        className={`absolute transition-all duration-300 ${
          focus ? "-top-6 left-0 text-sm text-gray-600" : "top-2 left-2"
        }`}
        onClick={handleFocus}
      >
        {label}
      </label>
    </div>
  );
};

export default InputField;
