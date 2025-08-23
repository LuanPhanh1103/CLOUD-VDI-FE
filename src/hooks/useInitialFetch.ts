import { useCallback, useEffect, useRef } from 'react';

/**
 * Custom hook để fetch data ban đầu chỉ một lần khi component mount
 * Tránh việc gọi API liên tục khi chuyển trang
 */
export function useInitialFetch<T extends (...args: any[]) => any>(
  fetchFunction: T,
  dependencies: any[] = []
) {
  const hasFetched = useRef(false);
  
  const initialFetch = useCallback((...args: Parameters<T>) => {
    if (!hasFetched.current) {
      fetchFunction(...args);
      hasFetched.current = true;
    }
  }, [fetchFunction]);

  useEffect(() => {
    // Reset flag when dependencies change
    hasFetched.current = false;
  }, dependencies);

  return initialFetch;
}

/**
 * Custom hook để fetch data với điều kiện
 * Chỉ fetch khi điều kiện thỏa mãn
 */
export function useConditionalFetch<T extends (...args: any[]) => any>(
  fetchFunction: T,
  condition: boolean,
  dependencies: any[] = []
) {
  const hasFetched = useRef(false);
  
  const conditionalFetch = useCallback((...args: Parameters<T>) => {
    if (condition && !hasFetched.current) {
      fetchFunction(...args);
      hasFetched.current = true;
    }
  }, [fetchFunction, condition]);

  useEffect(() => {
    // Reset flag when dependencies change
    hasFetched.current = false;
  }, dependencies);

  return conditionalFetch;
}
