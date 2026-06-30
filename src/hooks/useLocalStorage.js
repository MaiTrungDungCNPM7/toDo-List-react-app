import { useState, useEffect } from 'react';

export function useLocalStorage(key, initialValue) {
  // Đọc dữ liệu ban đầu từ localStorage (Lazy initialization)
  const [state, setState] = useState(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Lỗi đọc key "${key}" từ localStorage:`, error);
      return initialValue;
    }
  });

  // Đồng bộ hóa xuống ổ cứng mỗi khi giá trị state thay đổi
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch (error) {
      console.error(`Lỗi ghi key "${key}" xuống localStorage:`, error);
    }
  }, [key, state]);

  return [state, setState];
}