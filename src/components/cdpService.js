// cdpService.js - Pure API service (no Vue)
import CryptoJS from 'crypto-js';

// Check if NeoLapp SDK is loaded
const checkSDK = () => {
    if (!window.lapp || !window.lapp.connection) {
        throw new Error('NeoLapp SDK not loaded. Make sure NeoLappSdk.js is loaded in HTML.');
    }
    return window.lapp;
};

// Generate auth headers
const generateAuthHeaders = () => {
    const now = new Date();
    const timestamp = (now.getTime() / 1000).toFixed(); // Postman's exact method
    const corporationId = "100720251103181645009601";
    const secretKey = "b335df19-ba13-4d32-a5a0-41a506089fbe";
    
    const signingContent = corporationId + timestamp;
    const sign = CryptoJS.HmacSHA256(signingContent, secretKey).toString(CryptoJS.enc.Base64);
    
    return {
        'corporationId': corporationId,
        'timestamp': timestamp,
        'sign': sign
    };
};

// Main CDP API function
export const queryETICBookingHDR = async (pageNum = 1, pageSize = 10, membershipNo = "AA_123456_02") => {
    const lapp = checkSDK();
    
    const requestBody = {
        "pageNum": pageNum,
        "pageSize": pageSize,
        "queryCriteria": {
            "entityKey": "ETICBookingHdr",
            "filter": [
                { 
                    "property": "MembershipNo", 
                    "operation": "EQUAL", 
                    "value": membershipNo 
                }
            ]
        }
    };

    const url = 'https://tmac.qidian.qq.com/api/gateway/v1/cdp-entity/open/dataList?bizId=100820251103183902001048';
    const headers = generateAuthHeaders();
    
    console.log('📡 Making CDP API call via NeoLapp SDK...');
    
    try {
        const response = await lapp.connection.invoke({
            url: url,
            method: 'post',
            contentType: 'application/json',
            headers: headers,
            data: requestBody
        });
        
        console.log('✅ CDP API Response received');
        return response.data; // Returns { code, msg, data }
        
    } catch (error) {
        console.error('❌ CDP API Error:', error);
        throw error;
    }
};

// Mock function for development
export const mockQueryETICBookingHDR = async () => {
    console.log('📋 Using mock CDP data');
    
    return {
        code: 0,
        msg: "Success (Mock)",
        data: {
            totalCount: 5,
            dataList: [
                {
                    entityData: {
                        OrderNo: "TKT-2025-001",
                        Description: "Annual Gala Dinner",
                        EventDateTime: "2025-12-20 15:30:00",
                        TransactionDate: "2025-12-19",
                        Channel: "WeChat",
                        SalesTotalAmt: 1500,
                        TaxTotalAmt: 150,
                        StatusCode: "Active"
                    }
                }
            ]
        }
    };
};

// Test the SDK
export const testNeoLappSDK = async () => {
    try {
        const lapp = checkSDK();
        
        const testResult = await lapp.connection.invoke({
            url: 'https://jsonplaceholder.typicode.com/todos/1',
            method: 'get'
        });
        
        return {
            success: true,
            message: 'NeoLapp SDK is working',
            data: testResult
        };
        
    } catch (error) {
        return {
            success: false,
            message: 'NeoLapp SDK failed: ' + error.message
        };
    }
};