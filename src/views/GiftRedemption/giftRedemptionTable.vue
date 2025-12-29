<template>
  <div class="module-container">
    <div class="module-header" @click="toggleCollapse">
      <h6>
        <span class="header-icon" style="background-color: #f59e0b"></span>
        Gift Redemption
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
          :data="GiftData" 
          :loading="loading"
          class="custom-table"
          style="width: 100%"
          stripe
          size="small"
        >  
          <!-- Gift Arrangement ID Column -->
          <el-table-column 
            prop="giftArrangementId" 
            label="Gift Arrangement ID" 
            width="160"
          >
            <template #default="scope">
              <span class="arrangement-id">
                {{ scope.row.giftArrangementId }}
              </span>
            </template>
          </el-table-column>

          <!-- Gift Arrangement Name Column -->
          <el-table-column 
            prop="giftArrangementName" 
            label="Gift Arrangement Name" 
            min-width="180"
          >
            <template #default="scope">
              <span class="arrangement-name">
                {{ scope.row.giftArrangementName }}
              </span>
            </template>
          </el-table-column>

          <!-- Gift Type Column -->
          <el-table-column 
            prop="giftType" 
            label="Gift Type" 
            min-width="150"
          >
            <template #default="scope">
              <span :class="getGiftTypeClass(scope.row.giftType)">
                {{ scope.row.giftType }}
              </span>
            </template>
          </el-table-column>

          <!-- Redemption ID Column -->
          <el-table-column 
            prop="redemptionId" 
            label="Redemption ID" 
            min-width="150"
          >
            <template #default="scope">
              <span class="redemption-id">
                {{ scope.row.redemptionId }}
              </span>
            </template>
          </el-table-column>

          <!-- Redemption Date Column -->
          <el-table-column 
            prop="redemptionDate" 
            label="Redemption Date" 
            min-width="140"
            sortable
            :sort-method="sortByDate"
          >
            <template #default="scope">
              <div class="date-time">
                {{ formatDate(scope.row.redemptionDate) }}
              </div>
            </template>
          </el-table-column>

          <!-- Redemption Status Column -->
          <el-table-column 
            prop="redemptionStatus" 
            label="Status" 
            min-width="120"
          >
            <template #default="scope">
              <span :class="`status-badge status-${scope.row.redemptionStatus.toLowerCase()}`">
                {{ scope.row.redemptionStatus }}
              </span>
            </template>
          </el-table-column>

          <!-- Redemption Valid From Column -->
          <el-table-column 
            prop="redemptionValidFrom" 
            label="Valid From" 
            min-width="120"
          >
            <template #default="scope">
              <div class="date-time">
                {{ formatDate(scope.row.redemptionValidFrom) }}
              </div>
            </template>
          </el-table-column>

          <!-- Redemption Valid To Column -->
          <el-table-column 
            prop="redemptionValidTo" 
            label="Valid To" 
            min-width="120"
          >
            <template #default="scope">
              <div class="date-time">
                {{ formatDate(scope.row.redemptionValidTo) }}
              </div>
            </template>
          </el-table-column>

          <!-- Reference Number Column -->
          <el-table-column 
            prop="referenceNumber" 
            label="Reference No." 
            min-width="130"
          >
            <template #default="scope">
              <span class="reference-number">
                {{ scope.row.referenceNumber }}
              </span>
            </template>
          </el-table-column>

          <!-- Gift Category Column -->
          <el-table-column 
            prop="giftCategory" 
            label="Category" 
            min-width="150"
          >
            <template #default="scope">
              <span :class="`category-badge category-${scope.row.giftCategory.toLowerCase().replace(/[&\s]+/g, '-')}`">
                {{ scope.row.giftCategory }}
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

// Reactive data
const GiftData = ref([])
const loading = ref(false)
const isCollapsed = ref(false)

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};

const getGiftTypeClass = (giftType) => {
  if (!giftType) return 'gift-type-badge'
  
  // Clean up the string for CSS class
  const cleanType = giftType.toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
  
  return `gift-type-badge gift-type-${cleanType}`
}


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

// Sort method for date column
const sortByDate = (a, b) => {
  return new Date(a.redemptionDate) - new Date(b.redemptionDate)
}

// Load mock data directly
// const loadMockData = () => {
//   loading.value = true
  
//   // Simulate API delay
//   setTimeout(() => {
//     if (giftRedemptionData?.data?.giftRedemptions) {
//       GiftData.value = giftRedemptionData.data.giftRedemptions.map(item => ({
//         giftArrangementId: item.giftArrangementId || 'N/A',
//         giftArrangementName: item.giftArrangementName || 'N/A',
//         giftType: item.giftType || 'N/A',
//         redemptionId: item.redemptionId || 'N/A',
//         redemptionDate: item.redemptionDate,
//         redemptionStatus: item.redemptionStatus || 'N/A',
//         redemptionValidFrom: item.redemptionValidFrom,
//         redemptionValidTo: item.redemptionValidTo,
//         referenceNumber: item.referenceNumber || 0,
//         giftCategory: item.giftCategory || 'N/A'
//       }))
//     }
    
//     console.log('Loaded gift redemption data:', GiftData.value.length, 'records')
//     loading.value = false
//   }, 500)
// }
function getQueryParam(param) {
  const params = new URLSearchParams(window.location.search)
  return params.get(param)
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
      url: '/rest/data/v2.0/scripts/api/lp/gift/history',
      data: {
        // "customerId": customerId,
        "customerId": "CRC000000000007",
        "pageNo": 1,
        "pageSize": 5
      }
    })
    console.log('Gift Redemption API Success: ', response)
    const giftRedemptionArray = response.data.data.object.data
    GiftData.value = giftRedemptionArray.map(data => ({
      giftArrangementId: data.giftArrangementId, 
      giftArrangementName: data.giftArrangementName, 
      giftType: data.giftType, 
      redemptionId: data.redemptionId,
      redemptionDate: data.redemptionDate,
      redemptionStatus: data.redemptionStatus, 
      redemptionValidFrom: data.redemptionValidFrom, 
      redemptionValidTo: data.redemptionValidTo,
      referenceNumber: data.referenceNumber

    }))
  }
  catch (error) {
    console.error('LP Gift Redemption Failed:', error)
  }
  finally {
    loading.value = false
  }
}

// Load data on mount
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
  background: #f59e0b;
  color: white;
  border: none;
  font-size: 12px;
  padding: 4px 8px;
  height: 24px;
}

.refresh-button:hover {
  background: #d97706;
}

.refresh-button:active {
  background: #b45309;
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
  min-width: 1400px;
}

/* ID styling */
.arrangement-id,
.redemption-id {
  font-family: 'Fira Code', 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace;
  font-size: 12px;
  color: #374151;
  font-weight: 500;
  letter-spacing: -0.02em;
}

/* Name styling */
.arrangement-name {
  font-weight: 600;
  color: #1f2937;
  font-size: 13px;
}

/* Gift Type Badge */
.gift-type-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 8px;
  border-radius: 0; /* Remove border-radius for rectangular look */
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
  height: 20px;
  line-height: 1.2;
  white-space: nowrap;
}

.gift-type-physical-gift {
  background: #3b82f6; /* Simpler solid color */
  color: white;
}

.gift-type-saddle-pal-gear {
  background: #10b981; /* Simpler solid color */
  color: white;
}

/* Status Badge */
.status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 8px;
  border-radius: 0; /* Remove border-radius for rectangular look */
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
  height: 20px;
  line-height: 1.2;
  white-space: nowrap;
}

.status-redeemed {
  background: #10b981;
  color: white;
}

.status-pending {
  background: #f59e0b;
  color: white;
}

.status-expired {
  background: #6b7280;
  color: white;
}

.status-cancelled {
  background: #ef4444;
  color: white;
}

.status-active {
  background: #8b5cf6;
  color: white;
}

/* Category Badge */
.category-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 8px;
  border-radius: 0; /* Remove border-radius for rectangular look */
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
  height: 20px;
  line-height: 1.2;
  white-space: nowrap;
}

.category-travel-lifestyle {
  background: #8b5cf6;
  color: white;
}

.category-accessories {
  background: #f97316;
  color: white;
}

/* Date/Time styling */
.date-time {
  font-size: 12px;
  color: #374151;
  font-weight: 500;
}

/* Reference Number */
.reference-number {
  font-family: 'Fira Code', 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace;
  font-size: 12px;
  color: #374151;
  font-weight: 600;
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
  padding: 8px 12px !important;
}

.module-content .cust-table-header,
.module-content .cust-table-header th.el-table__cell {
  background-color: #f8f9fa;
}

/* Table header styling */
.module-content .el-table__header-wrapper th.el-table__cell {
  background-color: #f8f9fa !important;
  color: #495057 !important;
  font-weight: 600;
  border-bottom: 1px solid #e9ecef;
  padding: 8px 12px !important;
}

/* Table body styling */
.module-content .el-table__body-wrapper td.el-table__cell {
  border-bottom: 1px solid #e9ecef;
  padding: 8px 12px !important;
  vertical-align: middle;
}

/* Hover effect */
.module-content .el-table__body tr:hover > td.el-table__cell {
  background-color: #f8f9fa;
}

/* Striped rows */
.module-content .el-table--striped .el-table__body tr.el-table__row--striped td.el-table__cell {
  background-color: #fcfcfc;
}

/* Border radius for table */
.module-content .el-table {
  border-radius: 0;
  overflow: hidden;
}

/* Remove outer borders */
.module-content .el-table--border {
  border: none;
}

.module-content .el-table--border th.el-table__cell,
.module-content .el-table--border td.el-table__cell {
  border-right: none;
}
</style>