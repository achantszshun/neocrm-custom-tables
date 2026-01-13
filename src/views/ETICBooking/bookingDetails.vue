<template>
  <el-dialog
    v-model="internalVisible"
    :title="dialogTitle"
    width="90%"
    :before-close="closeDialog"
    destroy-on-close
    custom-class="booking-details-dialog"
  >
    <div class="booking-dialog-content">
      <div class="content-container">
        <div class="table-section">
          <el-table 
            :data="processedBookingDetails"
            class="custom-table"
            style="width: 100%"
            stripe
            size="small"
          >
            <el-table-column prop="itemNo" label="Item No" min-width="80" />
            <el-table-column prop="ticketNo" label="Ticket No" min-width="120" />
            <el-table-column prop="category" label="Category" min-width="120" />
            <el-table-column prop="description" label="Description" min-width="200" />
            <el-table-column prop="quantity" label="Quantity" min-width="100" align="center" />
            <el-table-column prop="unitPrice" label="Unit Price" min-width="120" align="right">
              <template #default="scope">
                <span class="amount">{{ scope.row.unitPrice }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="amount" label="Amount" min-width="120" align="right">
              <template #default="scope">
                <span class="amount">{{ scope.row.amount }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="tax" label="Tax" min-width="120" align="right">
              <template #default="scope">
                <span class="amount">{{ scope.row.tax }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="used" label="Used" min-width="100">
              <template #default="scope">
                <span :class="`status-badge status-${scope.row.used.toLowerCase()}`">
                  {{ scope.row.used }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="Status" min-width="100">
              <template #default="scope">
                <span :class="`status-badge status-${scope.row.status.toLowerCase()}`">
                  {{ scope.row.status }}
                </span>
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

    <template #footer>
      <div class="single-line-footer">
        <div class="summary-items">
          <div class="summary-item">
            <span class="summary-label">Items:</span>
            <span class="summary-value">{{ processedBookingDetails.length }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">Total Amount:</span>
            <span class="summary-value">{{ totalAmount }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">Total Tax:</span>
            <span class="summary-value">{{ totalTax }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">Grand Total:</span>
            <span class="summary-value grand-total">{{ grandTotal }}</span>
          </div>
        </div>
        
        <el-button 
          type="primary" 
          @click="closeDialog" 
          size="small"
          plain
          class="custom-close-button"
        >
          Close
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, watch, ref } from 'vue'
import lapp from '../../components/NeoLappSdk.js'
import CryptoJS from 'crypto-js'

const props = defineProps({
  visible: {
    type: Boolean, 
    default: false,
  },
  orderNo: {
    type: String, 
    default: '',
  },
  customerId: {
    type: String, 
    default: '',
  }
})

const emit = defineEmits(['update:visible'])

// Create a computed property to handle v-model
const internalVisible = computed({
  get() {
    return props.visible
  },
  set(value) {
    emit('update:visible', value)
  }
})

const closeDialog = () => {
  internalVisible.value = false
}

const dialogTitle = computed(() => {
  return `Booking Details - ${props.orderNo}`
})

// Fetch API
const bookingDetailsData = ref([])
const loading = ref(false)
const corporationId = "100720251103181645009601"
const secretKey = "b335df19-ba13-4d32-a5a0-41a506089fbe"
const bizId = "100820251103183902001048"

const initializeBookingDetails = async () => {
  try {
    loading.value = true
    console.log('Fetching booking details for customerId:', props.customerId)
    
    const timestamp = Math.floor(Date.now() / 1000).toString()
    const signingContent = corporationId + timestamp
    const sign = CryptoJS.HmacSHA256(signingContent, secretKey)
      .toString(CryptoJS.enc.Base64)
    
    const response = await lapp.connection.invoke({
      url: '/rest/data/v2.0/scripts/api/cdp/customEntity/dataList',
      params: {
        bizId: bizId
      },
      headers: {
        'corporationId': corporationId,
        'timestamp': timestamp,
        'sign': sign,
      },
      data: {
        "pageNum": 1,
        "pageSize": 100,
        "queryCriteria": {
          "entityKey": "ETICBookingDtl",
          "filter": [{
            "property": "CustomerID",
            "operation": "EQUAL",
            "value": props.customerId,
          }],
          "withTags": true
        }
      },
    })
    
    console.log('API Response:', response)
    bookingDetailsData.value = response.data.data.data.dataList
    totalItems.value = bookingDetailsData.value.length
    pageNum.value = 1 
  }
  catch (error) {
    console.error('Fetch Data Details Failed: ', error)
    bookingDetailsData.value = []
  } finally {
    loading.value = false
  }
}

// Pagination
const pageNum = ref(1)
const pageSize = 5 // Fixed page size
const totalItems = ref(0)
const handleCurrentChange = (newPage) => {
    pageNum.value = newPage
}


// Process the API data for the table
const processedBookingDetails = computed(() => {
  if (!bookingDetailsData.value.length) return []
  const start = (pageNum.value - 1) * pageSize
  const end = start + pageSize
  return bookingDetailsData.value.map(item => {
    const entityData = item.entityData || {}
    
    
    return {
      itemNo: entityData.ItemNo || 'N/A',
      ticketNo: entityData.TicketNo || 'N/A',
      category: entityData.ItemCat || 'N/A',
      description: entityData.ItemDesc || 'N/A',
      quantity: entityData.Qty || 0,
      unitPrice: formatCurrency(entityData.UnitPrice || 0),
      amount: formatCurrency(entityData.SalesAmt || 0),
      tax: formatCurrency(entityData.TaxAmt || 0),
      used: entityData.UsedStatus === 'Y' ? 'Used' : 'Unused',
      status: entityData.UsedStatus === 'Y' ? 'Active' : 'Inactive',
      // Keep original data if needed
      originalData: entityData
    }
  }).slice(start, end)
})

// Helper function to format currency
const formatCurrency = (amount) => {
  if (amount === undefined || amount === null) return '¥0.00'
  return `¥${parseFloat(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
}

// Watch for dialog opening
watch(
  () => props.visible,
  (isVisible, wasVisible) => {
    if (isVisible && !wasVisible && props.customerId) {
      console.log('Dialog opened, fetching details...')
      initializeBookingDetails()
    }
  }
)

// Calculate totals based on processed data
const totalAmount = computed(() => {
  if (!processedBookingDetails.value.length) return '¥0.00'
  
  const total = processedBookingDetails.value.reduce((sum, item) => {
    // Remove currency symbol and parse
    const amount = parseFloat(item.amount.replace('¥', '').replace(/,/g, '') || 0)
    return sum + amount
  }, 0)
  
  return `¥${total.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
})

const totalTax = computed(() => {
  if (!processedBookingDetails.value.length) return '¥0.00'
  
  const total = processedBookingDetails.value.reduce((sum, item) => {
    const tax = parseFloat(item.tax.replace('¥', '').replace(/,/g, '') || 0)
    return sum + tax
  }, 0)
  
  return `¥${total.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
})

const grandTotal = computed(() => {
  if (!processedBookingDetails.value.length) return '¥0.00'
  
  const amountTotal = parseFloat(totalAmount.value.replace('¥', '').replace(/,/g, ''))
  const taxTotal = parseFloat(totalTax.value.replace('¥', '').replace(/,/g, ''))
  const grandTotal = amountTotal + taxTotal
  
  return `¥${grandTotal.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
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
.booking-dialog-content {
  font-family: "Segoe UI", sans-serif;
}

.content-container {
  display: flex;
  flex-direction: column;
  width: 100%;
}

/* Table Section - Match the booking records table style */
.table-section {
  width: 100%;
}

/* Simple table styling like the booking records table */
:deep(.custom-table) {
  font-family: "Segoe UI", sans-serif;
  font-size: 13px;
  width: 100%;
}

:deep(.custom-table .cell) {
  line-height: 20px;
}

:deep(.custom-table th.el-table__cell) {
  background-color: #f8f9fa;
  color: #495057;
  font-weight: 600;
  font-size: 12px;
  padding: 8px 12px;
}

:deep(.custom-table td.el-table__cell) {
  padding: 8px 12px;
}

:deep(.custom-table .el-table__row--striped td.el-table__cell) {
  background-color: #f8f9fa;
}

.amount {
  font-weight: 600;
  color: #1a202c;
}

.grand-total {
  color: #001F3F;
  font-weight: 700;
}

/* Status badges - same as booking records */
.status-badge {
  display: inline-block;
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.status-active,
.status-used {
  background-color: #d1fae5;
  color: #065f46;
  border: 1px solid #a7f3d0;
}

.status-inactive,
.status-unused {
  background-color: #fee2e2;
  color: #991b1b;
  border: 1px solid #fecaca;
}

/* Single line footer - simplified */
.single-line-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  gap: 16px;
  padding-top: 8px;
  border-top: 1px solid #e9ecef;
}

.summary-items {
  display: flex;
  gap: 24px;
  align-items: center;
  flex: 1;
}

.summary-item {
  display: flex;
  flex-direction: column;
}

.summary-label {
  font-size: 12px;
  color: #6c757d;
  font-weight: 500;
  margin-bottom: 2px;
}

.summary-value {
  font-size: 14px;
  font-weight: 600;
  color: #2d3748;
}

/* Dialog styling - simplified */
:deep(.el-dialog__header) {
  background: #f8f9fa !important;
  margin: 0 !important;
  padding: 12px 20px !important;
  border-bottom: 1px solid #e9ecef !important;
}

:deep(.el-dialog__title) {
  color: #495057 !important;
  font-size: 14px !important;
  font-weight: 600 !important;
  font-family: "Segoe UI Semibold", "Segoe UI", sans-serif !important;
}

:deep(.el-dialog__headerbtn .el-dialog__close) {
  color: #6c757d !important;
  opacity: 0.8;
  font-size: 16px !important;
}

:deep(.el-dialog__headerbtn:hover .el-dialog__close) {
  color: #495057 !important;
  opacity: 1;
}

:deep(.el-dialog__body) {
  padding: 16px 20px !important;
  background: white !important;
}

:deep(.el-dialog__footer) {
  padding: 12px 20px !important;
  background: #f8f9fa !important;
  border-top: 1px solid #e9ecef !important;
}

/* Button styling - match refresh button style */
.custom-close-button {
  background: #3b82f6 !important;
  color: white !important;
  border: none !important;
  font-size: 12px !important;
  padding: 4px 12px !important;
  height: 24px !important;
  font-weight: 500 !important;
  font-family: "Segoe UI", sans-serif !important;
}

.custom-close-button:hover {
  background: #2563eb !important;
}

.custom-close-button:active {
  background: #1d4ed8 !important;
}

/* Make dialog width more reasonable */
:deep(.booking-details-dialog) {
  max-width: 95vw !important;
  min-width: 80% !important;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .single-line-footer {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  
  .summary-items {
    gap: 16px;
    flex-wrap: wrap;
    justify-content: space-between;
  }
  
  .summary-item {
    min-width: 45%;
  }
}
</style>