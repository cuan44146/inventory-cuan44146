import { useState, useEffect } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T) {
  // State untuk menyimpan nilai
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }
    try {
      // Ambil dari local storage berdasarkan key
      const item = window.localStorage.getItem(key);
      // Parse stored json atau return initialValue jika tidak ada
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error loading ${key} from localStorage:`, error);
      return initialValue;
    }
  });

  // Fungsi untuk set nilai ke state dan local storage
  const setValue = (value: T | ((val: T) => T)) => {
    try {
      // Jika value adalah function, maka panggil function tersebut
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      
      // Simpan ke state
      setStoredValue(valueToStore);
      
      // Simpan ke local storage
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(`Error saving ${key} to localStorage:`, error);
    }
  };

  return [storedValue, setValue] as const;
}
