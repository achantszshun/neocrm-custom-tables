<template>
  <div>
    <div class="refresh-section">
      <el-button 
        type="primary" 
        :icon="Refresh" 
        @click="loadMockData"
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
      :data="MsgHistory" 
      :loading="loading"
      class="custom-table"
      style="width: 100%"
      stripe
      border
      size="small"
    >  
      <!-- Template Code Column -->
      <el-table-column 
        prop="templateCode" 
        label="Template Code" 
        width="150"
      >
        <template #default="scope">
          <span class="template-code">
            {{ scope.row.templateCode }}
          </span>
        </template>
      </el-table-column>

      <!-- Message Column -->
      <el-table-column 
        prop="message" 
        label="Message" 
        min-width="150"
      >
        <template #default="scope">
          <div class="message-content">
            <div class="message-title">{{ scope.row.title }}</div>
            <div class="message-text">{{ scope.row.message }}</div>
          </div>
        </template>
      </el-table-column>

      <!-- Message Channel Column -->
      <el-table-column 
        prop="channel" 
        label="Message Channel" 
        width="150"
        align="center"
      >
        <template #default="scope">
          In-app 
        </template>
      </el-table-column>

      <!-- Send Time Column -->
      <el-table-column 
        prop="sendTime" 
        label="Send Time" 
        width="180"
        sortable
        :sort-method="sortByDate"
      >
        <template #default="scope">
          <div class="send-time">
            <div class="send-date">{{ formatDate(scope.row.sendTime) }}</div>
            <div class="send-time-detail">{{ formatTime(scope.row.sendTime) }}</div>
          </div>
        </template>
      </el-table-column>
    </el-table>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import msgData from './msgHistoryMockData.js'

// Reactive data
const MsgHistory = ref([])
const loading = ref(false)

// Helper functions for date formatting
const formatDate = (timestamp) => {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

const formatTime = (timestamp) => {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  return date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })
}

// Sort method for date column
const sortByDate = (a, b) => {
  return new Date(a.sendTime) - new Date(b.sendTime)
}

// Load mock data directly
const loadMockData = () => {
  loading.value = true
  
  // Simulate API delay
  setTimeout(() => {
    if (msgData?.object?.data) {
      MsgHistory.value = msgData.object.data.map(item => ({
        templateCode: item.templateCode || 'N/A',
        title: item.messageInfo?.title || 'No Title',
        message: item.messageInfo?.message || 'No Message',
        channel: '', // Empty for now as requested
        sendTime: item.sendTime,
        isRead: item.isRead,
        redirectUrl: item.messageInfo?.redirectUrl,
        id: item.id,
        category: item.category || []
      }))
    }
    
    console.log('Loaded mock data:', MsgHistory.value.length, 'messages')
    loading.value = false
  }, 500)
}

// Load data on mount
onMounted(() => {
  loadMockData()
})

// Uncomment this when you have the actual API ready
/*
const initializeData = async () => {
  try {
    loading.value = true;
    
    const response = await request.post('/message/v1/message/inbox/list', {
      templateCode: "",
      messageType: "PERSONAL",
      isRead: true,
      pageSize: 10,
      pageNumber: 110
    });
    
    console.log('API response:', response);
    const apiMsgHistory = response.object?.data || response.data;
    
    // Process API data here
    MsgHistory.value = apiMsgHistory.map(item => ({
      templateCode: item.templateCode || 'N/A',
      title: item.messageInfo?.title || 'No Title',
      message: item.messageInfo?.message || 'No Message',
      channel: '', // You can add channel logic here
      sendTime: item.sendTime,
      isRead: item.isRead,
      redirectUrl: item.messageInfo?.redirectUrl,
      id: item.id,
      category: item.category || []
    }));
    
  } catch (error) {
    console.error('Data list fetch failed:', error);
    // Fallback to mock data if API fails
    loadMockData();
  } finally {
    loading.value = false;
  }
};
*/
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

/* 单元格内容样式 */
.template-code {
  font-family: 'Fira Code', 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace;
  font-size: 0.8125rem;
  color: #374151;
  font-weight: 500;
  letter-spacing: -0.02em;
}

.message-content {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.message-title {
  font-weight: 600;
  color: #1f2937;
  font-size: 0.8125rem;
}

.message-text {
  color: #6b7280;
  font-size: 0.75rem;
  line-height: 1.3;
}

.channel-placeholder {
  color: #9ca3af;
  font-style: italic;
  font-size: 0.75rem;
}

.send-time {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.send-date {
  font-weight: 500;
  color: #1f2937;
  font-size: 0.8125rem;
}

.send-time-detail {
  color: #6b7280;
  font-size: 0.75rem;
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
}

/* 小屏幕优化 */
@media (max-width: 640px) {
  .message-content,
  .send-time {
    font-size: 0.75rem;
  }
  
  .message-title,
  .send-date {
    font-size: 0.75rem;
  }
  
  .message-text,
  .send-time-detail,
  .channel-placeholder {
    font-size: 0.6875rem;
  }
}
</style>