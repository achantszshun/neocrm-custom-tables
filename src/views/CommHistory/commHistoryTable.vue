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
          :data="EventData" 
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
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import lapp from './../../components/NeoLappSdk.js'

const EventData = ref([])
const loading = ref(false)
const isCollapsed = ref(false)

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};

const initializeData = async () => {
    try {
      loading.value = true
        const response = await lapp.connection.invoke({
          url: '/rest/data/v2.0/scripts/api/cdp/user/event',
          data: {
            'oneIdList': ['47']
          },
        })
        console.log('API Response:', response)
        
        if (response?.data?.data?.eventList) {
          EventData.value = response.data.data.eventList.map(event => ({
            eventId: event.eventId || 'N/A',
            name: event.name || 'N/A',
            time: event.time || 'N/A'
          }))
          
          console.log('Processed Events:', EventData.value)
        }
    }
    catch (error) {
        console.error('Failed to initialize event API: ', error)
        EventData.value = []
    }
    finally {
        loading.value = false
    }
}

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

.refresh-button {
  background: #f97316;
  color: white;
  border: none;
  font-size: 12px;
  padding: 4px 8px;
  height: 24px;
}

.refresh-button:hover {
  background: #ea580c;
}

.refresh-button:active {
  background: #c2410c;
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
  min-width: 1050px;
}

.event-id {
  font-family: 'Fira Code', 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace;
  font-size: 12px;
  color: #374151;
  font-weight: 500;
}

.event-name {
  font-size: 13px;
  color: #1f2937;
  font-weight: 600;
}

.event-time {
  font-size: 13px;
  color: #374151;
  font-weight: 500;
}
</style>

<style>
.module-content .el-table {
  font-family: "Segoe UI", sans-serif;
  font-size: 13px;
}

.module-content .el-table .cell {
  line-height: 20px;
  padding: 8px 12px !important;
}

.module-content .cust-table-header,
.module-content .cust-table-header th.el-table__cell {
  background-color: #f8f9fa;
}

.module-content .el-table__header-wrapper th.el-table__cell {
  background-color: #f8f9fa !important;
  color: #495057 !important;
  font-weight: 600;
  border-bottom: 1px solid #e9ecef;
  padding: 8px 12px !important;
}

.module-content .el-table__body-wrapper td.el-table__cell {
  border-bottom: 1px solid #e9ecef;
  padding: 8px 12px !important;
  vertical-align: middle;
}

.module-content .el-table__body tr:hover > td.el-table__cell {
  background-color: #f8f9fa;
}

.module-content .el-table--striped .el-table__body tr.el-table__row--striped td.el-table__cell {
  background-color: #fcfcfc;
}

.module-content .el-table {
  border-radius: 0;
  overflow: hidden;
}

.module-content .el-table--border {
  border: none;
}

.module-content .el-table--border th.el-table__cell,
.module-content .el-table--border td.el-table__cell {
  border-right: none;
}
</style>