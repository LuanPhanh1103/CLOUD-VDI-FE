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

/**
 * Custom hook để xử lý pagination một cách tối ưu
 * Sử dụng function fetchData chung thay vì các function riêng biệt
 */
export function useOptimizedPagination(
  fetchDataFunction: (page: number, limit: number, filters?: any) => Promise<void>
) {
  const lastSearchTerm = useRef<string>('');
  const lastPageSize = useRef<number>(10);
  
  const handlePageChange = useCallback((page: number, pageSize: number, searchTerm: string = '') => {
    const filters = searchTerm.trim() !== '' ? { search: searchTerm.trim() } : undefined;
    fetchDataFunction(page, pageSize, filters);
  }, [fetchDataFunction]);

  const handlePageSizeChange = useCallback((pageSize: number, searchTerm: string = '') => {
    // Reset to page 1 when changing page size
    const filters = searchTerm.trim() !== '' ? { search: searchTerm.trim() } : undefined;
    fetchDataFunction(1, pageSize, filters);
    lastPageSize.current = pageSize;
  }, [fetchDataFunction]);

  const handleSearch = useCallback((searchTerm: string, pageSize: number) => {
    if (searchTerm.trim() === '') {
      fetchDataFunction(1, pageSize);
      lastSearchTerm.current = '';
    } else {
      const filters = { search: searchTerm.trim() };
      fetchDataFunction(1, pageSize, filters);
      lastSearchTerm.current = searchTerm.trim();
    }
  }, [fetchDataFunction]);

  return {
    handlePageChange,
    handlePageSizeChange,
    handleSearch,
    lastSearchTerm: lastSearchTerm.current,
    lastPageSize: lastPageSize.current
  };
}
