<template>
  <div class="module-container">
    <div class="module-header" @click="toggleCollapse">
      <h6>
        <span class="header-icon" style="background-color: #3b82f6"></span>
        Event & Ticketing Header 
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
          :data="paginatedBookings" 
          :loading="loading"
          class="custom-table"
          style="width: 100%"
          stripe
          size="small"
        >
          <el-table-column prop="orderNo" label="Order No" width="130">
            <template #default="scope">
              <span class="order-no">{{ scope.row.orderNo }}</span>
            </template>
          </el-table-column>
          
          <el-table-column prop="description" label="Description" min-width="170" />
        
          <el-table-column prop="eventDateTime" label="Event Date" width="170" />
          
          <el-table-column prop="transactionDate" label="Transaction Date" width="170" />

          <el-table-column prop="createdOn" label="Creation Date" width="140" />
          
          <el-table-column prop="status" label="Status" width="120">
            <template #default="scope">
              <span :class="`status-badge status-${scope.row.status.toLowerCase()}`">
                {{ scope.row.status }}
              </span>
            </template>
          </el-table-column>

          <el-table-column prop="salesTotal" label="Sales Total" width="130" align="right">
            <template #default="scope">
              <span class="amount">{{ scope.row.salesTotal }}</span>
            </template>
          </el-table-column>
          
          <el-table-column prop="taxTotal" label="Tax Total" width="130" align="right">
            <template #default="scope">
              <span class="amount">{{ scope.row.taxTotal }}</span>
            </template>
          </el-table-column>
          
          <el-table-column prop="channel" label="Book Channel" width="120">
            <template #default="scope">
              <span :class="`channel-badge channel-${scope.row.channel.toLowerCase()}`">
                {{ scope.row.channel }}
              </span>
            </template>
          </el-table-column>
          
          
          <el-table-column label="Actions" width="140" fixed="right">
            <template #default="scope">
              <div class="action-buttons">
                <el-button 
                  type="info" 
                  :icon="Document" 
                  size="small"
                  @click="viewBookingDetails(scope.row.CustomerID, scope.row.orderNo)"
                />
                <el-button 
                  type="success" 
                  :icon="Wallet" 
                  size="small"
                  @click="viewPaymentRecords(scope.row.CustomerID, scope.row.orderNo)"
                />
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

      <!-- Dialogs -->
      <paymentRecords 
        v-model:visible="paymentRecordsVisible"
        :orderNo="selectedOrderNo"
        :customerId="fetchCustomerId(recordId)"
      />
      <bookingDetails 
        v-model:visible="bookingDetailsVisible"
        :orderNo="selectedOrderNo"
        :customerId="fetchCustomerId(recordId)"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import paymentRecords from './paymentRecords.vue'
import bookingDetails from './bookingDetails.vue'
import lapp from './../../components/NeoLappSdk.js'
import CryptoJS from 'crypto-js'
import { Refresh, Document, Wallet } from '@element-plus/icons-vue'
import fetchCustomerId from '../../components/scraper.js'

// Reactive data
const allBookings = ref([])
const loading = ref(false)
const isCollapsed = ref(false)

// Pagination
const pageNum = ref(1)
const pageSize = 5 // Fixed page size
const totalItems = ref(0)

// Computed property for paginated data
const paginatedBookings = computed(() => {
  const start = (pageNum.value - 1) * pageSize
  const end = start + pageSize
  return allBookings.value.slice(start, end)
})

// Dialogs 
const paymentRecordsVisible = ref(false)
const bookingDetailsVisible = ref(false)

// Data store 
const selectedOrderNo = ref('')
const bookingCustomerID = ref('')
const paymentCustomerID = ref('')

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};

const viewPaymentRecords = (CustomerID, orderNo) => {
    selectedOrderNo.value = orderNo;
    paymentCustomerID.value = CustomerID
    paymentRecordsVisible.value = true;
};

const viewBookingDetails = (CustomerID, orderNo) => {
    selectedOrderNo.value = orderNo;
    bookingCustomerID.value = CustomerID;
    bookingDetailsVisible.value = true;
}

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

// API configuration
const corporationId = "100720251103181645009601"
const secretKey = "b335df19-ba13-4d32-a5a0-41a506089fbe"
const bizId = "100820251103183902001048"

function getQueryParam(param) {
  const params = new URLSearchParams(window.location.search);
  return params.get(param);
}

const recordId = getQueryParam('recordId')

// Process API response data
const processBookingsData = (apiData) => {
    return apiData.map(item => {
        const entityData = item.entityData
        return {
            // Keep reference to original data if needed
            originalData: item,
            // Table display data
            orderNo: entityData.OrderNo,
            description: entityData.OrderDesc,
            eventDateTime: formatDateTime(entityData.EventDateTime),
            transactionDate: entityData.TransactionDateTime ? 
                entityData.TransactionDateTime.split(' ')[0] : '',
            channel: entityData.BookChannel,
            salesTotal: formatAmount(entityData.SalesTotalAmt),
            taxTotal: formatAmount(entityData.TaxTotalAmt),
            status: entityData.StatusCode,
            CustomerID: entityData.CustomerID,
            membershipNo: entityData.MembershipNo,
            createdOn: formatDateTime(entityData.createTime),
        }
    })
}

const initializeData = async () => {
    try {
        loading.value = true
        
        const customerId = await fetchCustomerId(recordId) 
        
        if (!customerId) {
            console.error('Could not fetch customer ID')
            loading.value = false
            return
        }
        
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
                        "property": "CustomerID",
                        "operation": "EQUAL",
                        "value": customerId 
                        // SAMPLE: CRC00000000049

                    }]          
                }
            }
        })
        
        const allApiBookings = response.data.data.data.dataList
        
        // Process and store all data
        allBookings.value = processBookingsData(allApiBookings)
        
        // Set total items count
        totalItems.value = allBookings.value.length
        
        // Reset to first page
        pageNum.value = 1
        
    } catch (error) {
        console.error('Data list fetch failed:', error)
    } finally {
        loading.value = false
    }
}

const handleCurrentChange = (newPage) => {
    pageNum.value = newPage
}

onMounted(() => {
  initializeData();
});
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
  background: #3b82f6;
  color: white;
  border: none;
  font-size: 12px;
  padding: 4px 8px;
  height: 24px;
}

.refresh-button:hover {
  background: #2563eb;
}

.refresh-button:active {
  background: #1d4ed8;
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

.pagination-container {
  margin-top: 16px;
  padding: 12px;
  background: white;
  border-top: 1px solid #e8eaec;
  display: flex;
  justify-content: flex-end;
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