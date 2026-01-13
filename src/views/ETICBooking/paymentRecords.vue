<template>
  <el-dialog
    v-model="internalVisible"
    :title="dialogTitle"
    width="90%"
    :before-close="closeDialog"
    destroy-on-close
    custom-class="payment-details-dialog"
  >
    <div class="payment-dialog-content">
      <div class="content-container">
        <div class="table-section">
          <el-table 
            :data="processedPaymentData"
            class="custom-table"
            style="width: 100%"
            stripe
            size="small"
          >
            <el-table-column prop="paymentNo" label="Payment No" min-width="140" />
            <el-table-column prop="method" label="Method" min-width="120" />
            <el-table-column prop="reference" label="Reference" min-width="180" />
            <el-table-column prop="dateTime" label="Timestamp" min-width="160" />
            <el-table-column prop="coupon" label="Coupon" min-width="120" />
            <el-table-column prop="amount" label="Amount" min-width="120" align="right">
              <template #default="scope">
                <span class="amount">{{ scope.row.amount }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="Status" min-width="120">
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
            <span class="summary-label">Payments:</span>
            <span class="summary-value">{{ paymentCount }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">Order Total:</span>
            <span class="summary-value">{{ orderTotal }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">Total Paid:</span>
            <span class="summary-value">{{ totalPaid }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">Balance:</span>
            <span :class="['summary-value', balanceClass]">{{ balance }}</span>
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
import { ref, computed, watch } from 'vue'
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
  return `Payment Records - ${props.orderNo}`
})

// API Fetch
const paymentData = ref([])
const corporationId = "100720251103181645009601"
const secretKey = "b335df19-ba13-4d32-a5a0-41a506089fbe"
const bizId = "100820251103183902001048"

const initializePaymentDetails = async () => {
  try {
    console.log('Fetching payment details for customerId:', props.customerId)
    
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
          "entityKey": "ETICBookingPayment",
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
    
    // Parse the response correctly
    if (response?.data?.data?.data?.dataList) {
      paymentData.value = response.data.data.data.dataList
      totalItems.value = paymentData.value.length
      pageNum.value = 1
    } else if (Array.isArray(response)) {
      paymentData.value = response
    } else {
      console.log('Unexpected response structure:', response)
      paymentData.value = []
    }
  }
  catch (error) {
    console.error('Fetch Payment Details Failed: ', error)
    paymentData.value = []
  }
}

//Pagination 
const pageNum = ref(1)
const pageSize = 5 // Fixed page size
const totalItems = ref(0)
const handleCurrentChange = (newPage) => {
    pageNum.value = newPage
}


// Process the API data for the table
const processedPaymentData = computed(() => {
  if (!paymentData.value.length) return []
   const start = (pageNum.value - 1) * pageSize
  const end = start + pageSize
  return paymentData.value.map(item => {
    const entityData = item.entityData || item || {}
    
    
    return {
      paymentNo: entityData.PaymentNo || entityData.paymentNo || 'N/A',
      method: entityData.PaymentMethod || entityData.method || 'N/A',
      reference: entityData.Reference || entityData.reference || 'N/A',
      dateTime: formatDateTime(entityData.PaymentDate || entityData.dateTime),
      coupon: entityData.CouponCode || entityData.coupon || 'N/A',
      amount: formatCurrency(entityData.Amount || entityData.amount || 0),
      status: entityData.PaymentStatus || entityData.status || 'PENDING',
      // Keep original data for calculations
      originalData: entityData
    }
  }).slice(start, end)
})

// Helper function to format currency
const formatCurrency = (amount) => {
  if (amount === undefined || amount === null) return 'CNY0.00'
  return `CNY${parseFloat(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
}

// Helper function to format date/time
const formatDateTime = (dateTime) => {
  if (!dateTime) return 'N/A'
  
  try {
    const date = new Date(dateTime)
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    })
  } catch {
    return dateTime
  }
}

// Watch for dialog opening
watch(
  () => props.visible,
  (isVisible, wasVisible) => {
    if (isVisible && !wasVisible && props.customerId) {
      console.log('Dialog opened, fetching payment details...')
      initializePaymentDetails()
    }
  }
)

// Summary calculations
const paymentCount = computed(() => {
  return processedPaymentData.value.length || 0
})

// Calculate totals from payment data
const totalPaid = computed(() => {
  if (!processedPaymentData.value.length) return 'CNY0.00'
  
  const total = processedPaymentData.value.reduce((sum, item) => {
    // Only count successful payments
    const status = item.status?.toUpperCase()
    if (status === 'PAID' || status === 'COMPLETED') {
      const amount = parseFloat(item.amount.replace('CNY', '').replace(/,/g, '') || 0)
      return sum + amount
    }
    return sum
  }, 0)
  
  return `CNY${total.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
})

// These would need to come from your order data - adjust based on your API response
const orderTotal = computed(() => {
  // This should come from your order API or parent component
  // For now, let's calculate from payment data or use a default
  if (processedPaymentData.value.length) {
    // Sum all payments (including pending/failed) to get the order total intent
    const total = processedPaymentData.value.reduce((sum, item) => {
      const amount = parseFloat(item.amount.replace('CNY', '').replace(/,/g, '') || 0)
      return sum + amount
    }, 0)
    
    return `CNY${total.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`
  }
  
  return 'CNY0.00'
})

const balance = computed(() => {
  const orderTotalNum = parseFloat(orderTotal.value.replace('CNY', '').replace(/,/g, '') || 0)
  const totalPaidNum = parseFloat(totalPaid.value.replace('CNY', '').replace(/,/g, '') || 0)
  const balanceNum = orderTotalNum - totalPaidNum
  return `CNY${balanceNum.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
})

const balanceClass = computed(() => {
  const balanceNum = parseFloat(balance.value.replace('CNY', '').replace(/,/g, ''))
  return balanceNum === 0 ? 'balance-zero' : 'balance-remaining'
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
.payment-dialog-content {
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

.status-paid,
.status-completed {
  background-color: #d1fae5;
  color: #065f46;
  border: 1px solid #a7f3d0;
}

.status-pending,
.status-processing {
  background-color: #fef3c7;
  color: #92400e;
  border: 1px solid #fde68a;
}

.status-failed,
.status-cancelled {
  background-color: #fee2e2;
  color: #991b1b;
  border: 1px solid #fecaca;
}

.status-refunded {
  background-color: #dbeafe;
  color: #1e40af;
  border: 1px solid #bfdbfe;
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

.balance-zero {
  color: #38a169;
}

.balance-remaining {
  color: #e53e3e;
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
:deep(.payment-details-dialog) {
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