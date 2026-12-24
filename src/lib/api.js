import axios from 'axios';
const api = axios.create({
  // Next.js proxies /api to the backend. Browser requests stay same-origin,
  // which lets the auth cookie work even when third-party cookies are blocked.
  baseURL: '/api',
  withCredentials: true,
});
api.interceptors.response.use(
  (r) => r,
  (e) => {
    // No response at all: the API is down or the network dropped.
    if (!e.response)
      return Promise.reject(
        new Error(
          'Could not reach the TurfBook server. Check your connection and try again.'
        )
      );
    const payload = e.response.data?.error;
    let message = `Something went wrong (error ${e.response.status}). Please try again.`;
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
