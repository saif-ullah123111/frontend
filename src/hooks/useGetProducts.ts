import axiosInstance from "../config/axios";
import { useEffect, useState } from "react";

interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalProducts: number;
  limit: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export const useGetProducts = (page: number = 1, limit: number = 12) => {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);

  const fetchProducts = async (pageNum: number = page, limitNum: number = limit) => {
    try {
      setIsLoading(true);
      const response = await axiosInstance.get(`/products?page=${pageNum}&limit=${limitNum}`);
      setProducts(response.data.products);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(page, limit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit]);

  return { products, fetchProducts, isLoading, pagination };
};
