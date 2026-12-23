import axios from 'axios';
const api=axios.create({baseURL:process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000/api',withCredentials:true});
api.interceptors.response.use(r=>r,e=>Promise.reject(new Error(e.response?.data?.error?.formErrors?.join(', ')||e.response?.data?.error?.message||e.response?.data?.error||'Request failed')));
export default api;
