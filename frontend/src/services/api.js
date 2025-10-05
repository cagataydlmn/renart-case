import axios from 'axios';


const API_BASE_URL = 'http://localhost:4000/';

export const getProducts = async () => {
  try {
    console.log('API isteği atılıyor...', `${API_BASE_URL}/`);
    const response = await axios.get(`${API_BASE_URL}/`);
    return response.data;
  } catch (error) {
    console.error('Products çekilirken hata:', error);
    console.error('Error details:', error.response?.data);
    return [];
  }
};