import axios from "axios";


const http = axios.create({
    baseURL: "http://127.0.0.1:8000",
    headers: {
      "content-type": 'application/json',
    }
  })


//créer un intercepteur
http.interceptors.request.use(config => {
  return config;
}, (error) => {
  return Promise.reject(error);
})




export default http;