export const API_URL = 'http://192.168.1.12:3000';

export const ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
  },
  PLACES: {
    ALL: '/places',
    BY_ID: (id: string) => `/places/${id}`,
    BY_CATEGORY: (category: string) => `/places/category/${category}`,
  },
  RECOMMENDATIONS: {
    BY_USER: (userId: string) => `/recommendations/${userId}`,
  },
  PROMOTIONS: {
    ALL: '/promotions',
    BY_PLACE: (placeId: string) => `/promotions/place/${placeId}`,
    REDEEM: (id: string) => `/promotions/${id}/redeem`,
    VALIDATE_CODE: '/promotions/codes/validate',
  },
  USERS: {
    PREFERENCES: (id: string) => `/users/${id}/preferences`,
  },
};