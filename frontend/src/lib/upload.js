import api from './api';

export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append('image', file);
  
  // This calls the endpoint your teammate is building
  const res = await api.post('/api/upload/photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return res.data.url; // Returns the Cloudinary URL 
};