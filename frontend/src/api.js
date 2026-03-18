import axios from 'axios';

const API_BASE = 'http://localhost:8000/api';

export const getData = () => axios.get(`${API_BASE}/data`);
export const getLatest = () => axios.get(`${API_BASE}/latest`);
export const predict = (params) => axios.post(`${API_BASE}/predict`, params);
export const uploadFile = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return axios.post(`${API_BASE}/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};