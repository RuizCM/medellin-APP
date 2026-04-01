export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  preferences?: {
    budget: string;
    placeType: string[];
    ambiente: string[];
  };
}

export interface Place {
  id: string;
  name: string;
  description: string;
  category: string;
  photoUrl: string | null;
  schedule: string;
  priceRange: string;
  lat: number;
  lng: number;
  tags: string[];
  ambiente: string[];
  isActive: boolean;
  businessId: string | null;
}

export interface Promotion {
  id: string;
  placeId: string;
  title: string;
  description: string;
  validFrom: string | null;
  validUntil: string | null;
  isActive: boolean;
}

export interface RedemptionCode {
  id: string;
  userId: string;
  promotionId: string;
  code: string;
  status: string;
  generatedAt: string;
  redeemedAt: string | null;
}