<template>
  <div class="module-container">
    <div class="module-header" @click="toggleCollapse">
      <h6>
        <span class="header-icon" style="background-color: #f97316"></span>
        Communication History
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
         <el-table-column
         prop="eventId"
         label="Event ID"
         min-width="450"
         >
         <template #default="scope">
            <span class="event-id">{{ scope.row.eventId }}</span>
         </template>
         </el-table-column>

         <el-table-column
         prop="name"
         label="Event Name"
         min-width="450"
         >
         <template #default="scope">
            <span class="event-name">{{ scope.row.name }}</span>
         </template>
         </el-table-column>

         <el-table-column
         prop="time"
         label="Time Sent"
         min-width="450"
         sortable
         >
         <template #default="scope">
            <span class="event-time">{{ scope.row.time }}</span>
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

const EventData = ref([])
const loading = ref(false)
const isCollapsed = ref(false)

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};


function getQueryParam(param) {
  const params = new URLSearchParams(window.location.search);
  return params.get(param);
}
const recordId = getQueryParam('recordId')

const initializeData = async () => {
    try {
      loading.value = true
      const now = Date.now();
      const currentDate = new Date(now);
      const threeMonthsAgoDate = new Date(currentDate);
      threeMonthsAgoDate.setMonth(currentDate.getMonth() - 3);
      const threeMonthsAgo = threeMonthsAgoDate.getTime();
        const response = await lapp.connection.invoke({
          url: '/rest/data/v2.0/scripts/api/cdp/user/query',
          method: 'post',
          maxBodyLength: Infinity,
          data: {
            "query": "behaviorTrace",
            "data": {

              "identity": {
                // sample: "identityValue": "CRC00000012161",
                "identityValue": await fetchCustomerId(recordId),
                "identityType": 55
              },
              "eventList": [
              // {'code': '$sms_send'},
              // {'code': '$email_send'},
              ],
              "time": {
                "from": threeMonthsAgo,
                "to": now,
              },
              "pageSize": 100,
              "cursorId": ""
            }
          },
        })
        console.log('API Response:', response)
        EventData.value = response.data.data.data.eventList
        .filter(event => event.code === '$sms_send' || event.code === '$email_send')
        .map(event => ({
            eventId: event.projectId, 
            name: event.name,
            time: event.time,
          }))
          totalItems.value = EventData.value.length
          pageNum.value = 1
        }
    catch (error) {
        console.error('Failed to initialize event API: ', error)
    }
    finally {
        loading.value = false
    }
}

//pagination 
const pageNum = ref(1)
const pageSize = 5
const totalItems = ref(0)

const handleCurrentChange = (newPage) => {
  pageNum.value = newPage
}

const paginatedData = computed(() => {
  const start = (pageNum.value - 1) * pageSize
  const end = start + pageSize
  return EventData.value.slice(start, end)
})

onMounted(() => {
  initializeData()
})
</script>

<style scoped>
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
.pagination-container {
  margin-top: 16px;
  padding: 12px;
  background: white;
  border-top: 1px solid #e8eaec;
  display: flex;
  justify-content: flex-end;
}
.refresh-button {
  background: #f97316;
  color: white;
  border: none;
  font-size: 12px;
  padding: 4px 8px;
  height: 24px;
}

.refresh-button:hover {
  background: #b64c00;
}

.refresh-button:active {
  background: #fa9145;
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