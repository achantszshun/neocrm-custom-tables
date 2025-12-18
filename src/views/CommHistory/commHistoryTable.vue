<template>
  <div>
    <div class="refresh-section">
      <el-button 
        type="primary" 
        :icon="Refresh" 
        @click="initializeData"
        :loading="loading"
        size="small"
        plain
        class="refresh-button"
      >
        Refresh
      </el-button>
    </div>

    <!-- Data Table -->
    <el-table 
      :data="CommHistory" 
      :loading="loading"
      class="custom-table"
      style="width: 100%"
      stripe
      border
      size="small"
    >
      <el-table-column prop="emailChannelId" label="EMAIL CHANNEL ID" width="170" />
      
      <el-table-column prop="messageId" label="MESSAGE ID" min-width="130" />
      
      <el-table-column prop="status" label="STATUS" width="130" />
      
      <el-table-column prop="campaignId" label="CAMPAIGN ID" width="130" />
      
      <el-table-column prop="taskId" label="TASK ID" width="130" />
      
      <el-table-column prop="sendDateTime" label="SEND DATE TIME" width="150" />
      
      <el-table-column prop="smsChannelId" label="SMS CHANNEL ID" width="150" />
      
      
    </el-table>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import lapp from './../../components/NeoLappSdk.js'
import CryptoJS from 'crypto-js'
import { Refresh } from '@element-plus/icons-vue'

// Reactive data
const CommHistory = ref([])
const loading = ref(false)

// API configuration
const corporationId = "100720251103181645009601"
const secretKey = "b335df19-ba13-4d32-a5a0-41a506089fbe"
const bizId = "100820251103183902001048"

// Helper function to format date/time
const formatDateTime = (dateTimeStr) => {
    if (!dateTimeStr) return ''
    const date = new Date(dateTimeStr)
    return date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).replace(',', '')
}

// Helper function to format amount
const formatAmount = (amount) => {
    if (amount === undefined || amount === null) return ''
    return `$${parseFloat(amount).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`
}

// Process API response data
const processCommHistoryData = (apiData) => {
    return apiData.map(item => {
        const entityData = item.entityData
        return {
            originalData: item,
        }
    })
}

const initializeData = async () => {
    try {
        loading.value = true
        
        const timestamp = Math.floor(Date.now() / 1000).toString()
        const signingContent = corporationId + timestamp
        const sign = CryptoJS.HmacSHA256(signingContent, secretKey)
            .toString(CryptoJS.enc.Base64)

        const response = await lapp.connection.invoke({
            url: '/rest/data/v2.0/scripts/api/cdp/customEntity/dataList',
            params: {'bizId': bizId},
            method: 'post',
            headers: {
                'corporationId': corporationId,
                'timestamp': timestamp,
                'sign': sign,
            },
            data: {
                "pageNum": 1,
                "pageSize": 1000,
                "queryCriteria": {
                    "entityKey": "ETICBookingHdr",
                     "filter": [{
                "property": "MembershipNo",
                "operation": "EQUAL",
                "value": "AA_123456_02"}]          
                }
            }
        })
        
        console.log('API response:', response.data.data.data.dataList)
        const apiCommHistory = response.data.data.data.dataList
        CommHistory.value = processCommHistoryData(apiCommHistory)
    } catch (error) {
        console.error('Data list fetch failed:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    initializeData();
});
</script>

<style scoped>
* {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  box-sizing: border-box;
}

.refresh-section {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 1rem;
  padding: 0.5rem;
}

.refresh-button {
  background: #3b82f6;
  color: white;
  border: none;
}

.refresh-button:hover {
  background: #2563eb;
}

.refresh-button:active {
  background: #1d4ed8;
}

/* 紧凑舒适的表格样式 */
:deep(.custom-table) {
  background: white;
  border: none;
  border-radius: 8px;
  font-size: 0.8125rem;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

/* 表头样式 - 更紧凑 */
:deep(.custom-table .el-table__header-wrapper tr th) {
  background: #2d3748 !important;
  color: #e5e7eb !important;
  font-weight: 600;
  font-size: 0.6875rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 0.625rem 0.75rem !important;
  height: 40px;
  border-bottom: 1px solid #4a5568;
  border-right: none;
  border-left: none;
  border-top: none;
}

/* 表格行样式 - 更紧凑但舒适 */
:deep(.custom-table .el-table__body-wrapper tr td) {
  background: white;
  color: #1f2937;
  padding: 0.625rem 0.75rem !important;
  height: 48px;
  border-bottom: 1px solid #f1f5f9;
  border-right: none;
  border-left: none;
  border-top: none;
  vertical-align: middle;
  line-height: 1.3;
}

/* 斑马纹效果 */
:deep(.custom-table .el-table__row--striped td) {
  background: #f8fafc !important;
}

/* 悬停效果 */
:deep(.custom-table .el-table__row:hover > td) {
  background: #f1f5f9 !important;
  cursor: pointer;
}

/* 选中状态 */
:deep(.custom-table .el-table__row.current-row > td) {
  background: #e0f2fe !important;
}

/* 单元格内容样式 */
.order-no {
  font-family: 'Fira Code', 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace;
  font-size: 0.8125rem;
  color: #374151;
  font-weight: 500;
  letter-spacing: -0.02em;
}

.amount {
  font-weight: 600;
  color: #1f2937;
  font-size: 0.8125rem;
}

/* 徽章样式 - 更紧凑 */
.channel-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.1875rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.6875rem;
  font-weight: 500;
  text-transform: uppercase;
  min-height: 20px;
  line-height: 1.2;
}

.channel-wechat {
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: white;
}

.channel-memberapp {
  background: linear-gradient(135deg, #8b5cf6, #6d28d9);
  color: white;
}

.channel-ota {
  background: linear-gradient(135deg, #f97316, #ea580c);
  color: white;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.1875rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.6875rem;
  font-weight: 600;
  text-transform: uppercase;
  min-height: 20px;
  line-height: 1.2;
}

.status-active {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
}

.status-inactive {
  background: linear-gradient(135deg, #f59e0b, #d97706);
  color: white;
}

.status-archived {
  background: linear-gradient(135deg, #6b7280, #4b5563);
  color: white;
}

/* 操作按钮 - 更紧凑 */
.action-buttons {
  display: flex;
  gap: 0.375rem;
}

:deep(.action-buttons .el-button) {
  padding: 0.375rem !important;
  min-width: 32px;
  height: 32px;
}

:deep(.action-buttons .el-button .el-icon) {
  font-size: 0.875rem;
}

/* 滚动条样式 */
:deep(.custom-table .el-table__body-wrapper) {
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 #f1f5f9;
}

:deep(.custom-table .el-table__body-wrapper::-webkit-scrollbar) {
  width: 6px;
  height: 6px;
}

:deep(.custom-table .el-table__body-wrapper::-webkit-scrollbar-track) {
  background: #f1f5f9;
  border-radius: 3px;
}

:deep(.custom-table .el-table__body-wrapper::-webkit-scrollbar-thumb) {
  background: #cbd5e1;
  border-radius: 3px;
}

:deep(.custom-table .el-table__body-wrapper::-webkit-scrollbar-thumb:hover) {
  background: #94a3b8;
}

/* 响应式设计 */
@media (max-width: 1500px) {
  .refresh-section {
    padding: 0.5rem 0.75rem;
  }

  :deep(.custom-table .el-table__header-wrapper tr th),
  :deep(.custom-table .el-table__body-wrapper tr td) {
    padding: 0.5rem 0.625rem !important;
    font-size: 0.75rem;
    height: 44px;
  }

  .action-buttons {
    flex-direction: row;
    gap: 0.25rem;
  }
  
  :deep(.action-buttons .el-button) {
    padding: 0.25rem !important;
    min-width: 28px;
    height: 28px;
  }
}

/* 小屏幕优化 */
@media (max-width: 640px) {
  .booking-records-container {
    padding: 0.75rem;
  }

  :deep(.custom-table) {
    font-size: 0.75rem;
  }
  
  .order-no, .amount {
    font-size: 0.75rem;
  }
  
  .channel-badge, .status-badge {
    font-size: 0.625rem;
    padding: 0.125rem 0.375rem;
  }
}
</style>