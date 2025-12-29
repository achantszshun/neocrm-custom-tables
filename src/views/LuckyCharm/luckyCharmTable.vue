<template>
  <div class="module-container">
    <div class="module-header" @click="toggleCollapse">
      <h6>
        <span class="header-icon" style="background-color: #8b5cf6"></span>
        Lucky Charm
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
          :data="LuckyCharm" 
          :loading="loading"
          class="custom-table"
          style="width: 100%"
          stripe
          size="small"
        >  
          <el-table-column 
            prop="eventType" 
            label="Event Type" 
            min-width="300"
          >
            <template #default="scope">
              <span class="event-badge">
                {{ scope.row.eventType }}
              </span>
            </template>
          </el-table-column>

          <el-table-column 
            prop="eventTime" 
            label="Event Time" 
            min-width="300"
            sortable
            :sort-method="sortByDate"
          >
            <template #default="scope">
              <div class="date-time">
                {{ formatDateTime(scope.row.eventTime) }}
              </div>
            </template>
          </el-table-column>

          <el-table-column 
            prop="point" 
            label="Points" 
            min-width="250"
          >
            <template #default="scope">
              <span class="point-value">
                +{{ scope.row.point }}
              </span>
            </template>
          </el-table-column>

          <el-table-column 
            prop="expiredDate" 
            label="Expiry Date" 
            min-width="280"
          >
            <template #default="scope">
              <div class="date-time">
                {{ formatDate(scope.row.expiredDate) }}
              </div>
            </template>
          </el-table-column>

          <el-table-column 
            prop="scoreBalance" 
            label="Score Balance" 
            min-width="280"
          >
            <template #default="scope">
              <span class="score-balance">
                {{ scope.row.scoreBalance.toLocaleString() }}
              </span>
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
import lapp from '../../components/NeoLappSdk.js'
import fetchCustomerId from '../../components/scraper.js'

const LuckyCharm = ref([])
const loading = ref(false)
const isCollapsed = ref(false)

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};

const formatDate = (timestamp) => {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

const formatDateTime = (timestamp) => {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const sortByDate = (a, b) => {
  return new Date(a.eventTime) - new Date(b.eventTime)
}

// const loadMockData = () => {
//   loading.value = true
  
//   setTimeout(() => {
//     if (luckyCharmData?.data?.luckyCharms) {
//       LuckyCharm.value = luckyCharmData.data.luckyCharms.map(item => ({
//         eventType: item.eventType || 'N/A',
//         eventTime: item.eventTime,
//         point: item.point || 0,
//         expiredDate: item.expiredDate,
//         scoreBalance: item.scoreBalance || 0
//       }))
//     }
    
//     console.log('Loaded lucky charm data:', LuckyCharm.value.length, 'records')
//     loading.value = false
//   }, 500)
// }
function getQueryParam(param) {
  const params = new URLSearchParams(window.location.search);
  return params.get(param);
}
const recordId = getQueryParam('recordId')

const initializeData = async () => {
  try {
    loading.value = true
    const customerId = await fetchCustomerId(recordId)
     if (!customerId) {
            console.error('Could not fetch customer ID')
            loading.value = false
            return
        }

    const response = await lapp.connection.invoke({
      url: '/rest/data/v2.0/scripts/api/lp/point/balance',
      data: {
        // "customerId": customerId,
        "customerId": "CRC000000000007",
        "point_system": "LUCKY_CHANCE",
        "pageNo": 1,
        "pageSize": 5
      }
    })

    console.log('Lucky Charm API Success: ', response)
  }
  catch (error) {
    console.error('LP Lucky Charm Failed:', error)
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
  background: #8b5cf6;
  color: white;
  border: none;
  font-size: 12px;
  padding: 4px 8px;
  height: 24px;
}

.refresh-button:hover {
  background: #7c3aed;
}

.refresh-button:active {
  background: #6d28d9;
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
  min-width: 800px;
}

.event-badge {
  display: inline-block;
  padding: 4px 8px;
  font-size: 12px;
  font-weight: 600;
  color: white;
  background: #8b5cf6;
}

.date-time {
  font-size: 13px;
  color: #1f2937;
  font-weight: 500;
  white-space: nowrap;
}

.point-value {
  font-size: 13px;
  color: #10b981;
  font-weight: 600;
}

.score-balance {
  font-size: 13px;
  color: #1d4ed8;
  font-weight: 700;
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