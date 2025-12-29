// utils/request.js
import axios from 'axios'

// Check if we're in development mode
const isDevelopment = import.meta.env.DEV

// Create custom axios instance
const request = axios.create({
  baseURL: isDevelopment 
    ? '' // Use relative URLs in development (handled by proxy)
    : import.meta.env.VITE_APP_BASE_URL || 'https://crm-sandbox.xiaoshouyi.com',
  
  timeout: 30000,
  withCredentials: true, // CRITICAL: Include cookies
  
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json, text/plain, */*',
  }
})

// Request interceptor
request.interceptors.request.use(
  config => {
    console.log('🚀 Request Config:', {
      url: config.url,
      method: config.method,
      baseURL: config.baseURL,
      withCredentials: config.withCredentials
    })
    
    // In development, use proxy path
    if (isDevelopment && config.url?.includes('/rest/')) {
      // Keep the URL as-is, proxy will handle it
      // OR use the proxy path:
      // config.url = '/api/neocrm' + config.url
    }
    
    // Don't set Cookie header manually
    delete config.headers['Cookie']
    
    // Add NeoCRM specific headers if needed
    config.headers['xsy-client-type'] = 'web'
    config.headers['xsy-device'] = '3'
    
    // These will be added by the proxy if needed
    if (!isDevelopment) {
      config.headers['Referer'] = 'https://crm-sandbox.xiaoshouyi.com/bff/neoweb'
      config.headers['Origin'] = 'https://crm-sandbox.xiaoshouyi.com'
    }
    
    return config
  },
  error => {
    console.error('❌ Request error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor
request.interceptors.response.use(
  response => {
    console.log('✅ Response:', {
      status: response.status,
      url: response.config.url
    })
    
    return response.data
  },
  error => {
    console.error('❌ Response error:', {
      status: error.response?.status,
      message: error.message,
      url: error.config?.url,
      headers: error.response?.headers
    })
    
    // Specific CORS error handling
    if (error.message.includes('Network Error') || error.message.includes('CORS')) {
      console.error('⚠️ CORS issue detected. Please check:')
      console.error('1. Make sure Vite dev server is running')
      console.error('2. Check browser console for CORS errors')
      console.error('3. Try using fetch with credentials: include')
    }
    
    return Promise.reject(error)
  }
)

export default request