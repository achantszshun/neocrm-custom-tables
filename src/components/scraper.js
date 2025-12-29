export const fetchCustomerId = async (recordId) => {
    try {
        const response = await lapp.connection.invoke({
            url: `/rest/data/v2/query?q=select member_code__c from profile__c where id=${recordId}`,
            method: 'get', 
            headers: {
                "Authorization": "Bearer 91984494-d2ff-4d0f-a682-a32dc9fbf81c0"
            }
        })
        
        // FIX: response.data.result.records (not response.result.records)
        const crcArray = response.data?.result?.records
        
        if (crcArray && crcArray.length > 0) {
            return crcArray[0].member_code__c
        } else {
            console.warn('No member code found for recordId:', recordId)
            return null
        }
    } catch (error) {
        console.error('Fetch customer ID failed:', error)
        return null
    }
}

export default fetchCustomerId