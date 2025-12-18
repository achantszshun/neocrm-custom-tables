import axios from 'axios'

const request = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_URL, 
  timeout: 30000
})

request.interceptors.request.use(
  config => {
    console.log('Request URL:', config.baseURL + config.url)
    return config
  },
  error => {
    console.log('Request error:', error)
    return Promise.reject(error)
  }
)

request.interceptors.response.use(
  response => {
    console.log('Response received:', response.status)
    return response.data
  },
  error => {
    console.log('Response error:', error)
    
    // Better error handling
    if (error.response) {
      console.error('Error status:', error.response.status)
      console.error('Error data:', error.response.data)
    }
    
    return Promise.reject(error)
  }
)

export default request