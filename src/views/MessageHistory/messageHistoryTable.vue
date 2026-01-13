<template>
  <div class="module-container">
    <div class="module-header" @click="toggleCollapse">
      <h6>
        <span class="header-icon" style="background-color: #10b981"></span>
        Message History
      </h6>
      <div class="header-controls">
        <el-button 
          type="primary" 
          :icon="Refresh" 
          @click="initializeData"
          :loading="loading"
          size="small"
          plain
          class="refresh-button"
          @click.stop
        >
          Refresh
        </el-button>
        <span class="section-subtitle">{{ isCollapsed ? 'Show' : 'Hide' }} Details</span>
        <button :class="['toggle-btn', { collapsed: isCollapsed }]">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </button>
      </div>
    </div>
    
    <div :class="['module-content', { collapsed: isCollapsed }]">
      <div class="table-container">
        <el-table 
          :data="paginatedData" 
          :loading="loading"
          class="custom-table"
          style="width: 100%"
          stripe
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
              <span class="channel-badge">
                {{ scope.row.messageChannel }}
              </span>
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
         <div class="pagination-container">
          <el-pagination
            v-model:current-page="pageNum"
            :page-size="5"
            layout="total, prev, pager, next"
            :total="totalItems"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import lapp from './../../components/NeoLappSdk.js'
import fetchCustomerId from '../../components/scraper.js'

// Reactive data
const MsgHistory = ref([])
const loading = ref(false)
const isCollapsed = ref(false)

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
}

function getQueryParam(param) {
  const params = new URLSearchParams(window.location.search);
  return params.get(param);
}

const recordId = getQueryParam('recordId')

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

const initializeData = async () => {
  try {
    loading.value = true
    const response = await lapp.connection.invoke({
      url: '/rest/data/v2.0/scripts/api/lp/msg/list', 
      data: {
        // sample: "customerId": "CRC000000000007",
        "customerId": await fetchCustomerId(recordId),
        "channel": "PERSONAL",
        "pageNo": 1, 
        "pageSize": 1000
      }
    })
    const msgArray = response.data.data.object.data
    console.log('LP array: ', msgArray)
    MsgHistory.value = msgArray.map(msg => ({
      templateCode: msg.templateCode, 
      message: msg.messageInfo[0].message, 
      messageChannel: msg.messageChannel, 
      sendTime: msg.sendTime

    }))
    totalItems.value = MsgHistory.value.length
    pageNum.value = 1
  }
  catch (error) {
    console.error('API Fetch Failed:', error)
  }
  finally {
    loading.value = false
  }
}

// Pagination
const pageNum = ref(1)
const pageSize = 5 // Fixed page size
const totalItems = ref(0)

const paginatedData = computed(() => {
  const start = (pageNum.value - 1) * pageSize
  const end = start + pageSize 
  return MsgHistory.value.slice(start, end)
})


// Load data on mount
onMounted(() => {
  initializeData()
})
</script>

<style scoped>
.pagination-container {
  margin-top: 16px;
  padding: 12px;
  background: white;
  border-top: 1px solid #e8eaec;
  display: flex;
  justify-content: flex-end;
}

.module-container {
  background: white;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  width: 100vw !important;
  position: fixed !important;
  left: 0 !important;
  right: 0 !important;
  top: 0 !important;
  z-index: 10000;
  padding: 10px 25px;
}

.module-header {
  background-color: #f8f9fa;
  padding: 12px 20px;
  border-bottom: 1px solid #e9ecef;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  user-select: none;
  transition: background-color 0.2s;
}

.module-header:hover {
  background-color: #f0f2f5;
}

.module-header h6 {
  margin-left: -9px;
  color: #495057;
  font-size: 14px;
  font-weight: 600;
  font-family: "Segoe UI Semibold", "Segoe UI", sans-serif;
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: inline-block;
}

.header-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.refresh-button {
  background: #10b981;
  color: white;
  border: none;
  font-size: 12px;
  padding: 4px 8px;
  height: 24px;
}

.refresh-button:hover {
  background: #10b981;
}

.refresh-button:active {
  background: #a1d5c4;
}

.section-subtitle {
  color: #6c757d;
  font-size: 14px;
  font-family: "Segoe UI", sans-serif;
}

.toggle-btn {
  background: none;
  border: none;
  color: #6c757d;
  padding: 0;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.toggle-btn svg {
  transition: transform 0.3s;
}

.toggle-btn.collapsed svg {
  transform: rotate(-90deg);
}

.module-content {
  padding: 0;
  max-height: 500px;
  overflow: hidden;
  transition: max-height 0.3s ease-in-out;
  width: 100%;
}

.module-content.collapsed {
  max-height: 0;
}

.table-container {
  width: 100%;
  padding: 0;
  min-width: 1200px;
}

</style>

<style>
/* SIMPLE GLOBAL STYLES LIKE YOUR COWORKER'S */
.module-content .el-table {
  font-family: "Segoe UI", sans-serif;
  font-size: 13px;
}

.module-content .el-table .cell {
  line-height: 20px;
}

.module-content .cust-table-header,
.module-content .cust-table-header th.el-table__cell {
  background-color: #f8f9fa;
}
</style>