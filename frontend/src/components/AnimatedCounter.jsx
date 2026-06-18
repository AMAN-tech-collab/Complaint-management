import React, { useState, useEffect } from 'react';

const AnimatedCounter = ({ value, prefix = '', suffix = '' }) => {
  const [count, setCount] = useState(0);
  const numericValue = typeof value === 'number' && !isNaN(value) ? value : 0;

  useEffect(() => {
    let start = 0;
    const end = numericValue;
    const duration = 2500; // 2.5 seconds
    const stepTime = Math.abs(Math.floor(duration / end)) || 1;

    const timer = setInterval(() => {
      start += Math.ceil(end / (duration / 50));
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, 50);

    return () => clearInterval(timer);
  }, [numericValue]);

  const formattedCount = count.toLocaleString();

  return <span>{prefix}{formattedCount}{suffix}</span>;
};

export default AnimatedCounter;
