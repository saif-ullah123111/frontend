export interface IProduct {
  _id: string;
  productName: string;
  price: number;
  description: string;
  stockQuantity: number;
  imageURL: string;
  category?: string;
  brand?: string;
  rating?: number;
  reviews?: number;
  discount?: number;
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
}
