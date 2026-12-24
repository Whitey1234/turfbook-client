import axios from 'axios';
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api',
  withCredentials: true,
});
api.interceptors.response.use(
  (r) => r,
  (e) => {
    const payload = e.response?.data?.error;
    let message = 'Request failed';
    if (typeof payload === 'string') message = payload;
    else if (payload && typeof payload === 'object') {
      const fieldMessages = Object.entries(payload.fieldErrors || {}).flatMap(
        ([field, items]) => (items || []).map((item) => `${field}: ${item}`)
      );
      const formMessages = payload.formErrors || [];
      message =
        [...formMessages, ...fieldMessages].join('; ') || payload.message || message;
    } else if (typeof e.response?.data?.message === 'string')
      message = e.response.data.message;
    return Promise.reject(new Error(message));
  }
);
export default api;
