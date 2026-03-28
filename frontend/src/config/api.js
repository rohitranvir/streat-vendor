// Centralized API config - works locally and on Vercel.
// VITE_API_URL must be set in Vercel Dashboard > Environment Variables.
// Fallback ensures deployed builds don't silently fail.
export const API_URL = import.meta.env.VITE_API_URL || 'https://vendorconnect-backend.onrender.com';
