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
            class="payment-table"
            style="width: 100%"
            stripe
            border
            size="small"
          >
            <!-- CHANGE ALL width TO min-width -->
            <el-table-column prop="paymentNo" label="PAYMENT NO" min-width="140" />
            <el-table-column prop="method" label="METHOD" min-width="120" />
            <el-table-column prop="reference" label="REFERENCE" min-width="180" />
            <el-table-column prop="dateTime" label="DATE/TIME" min-width="160" />
            <el-table-column prop="coupon" label="COUPON" min-width="120" />
            <el-table-column prop="amount" label="AMOUNT" min-width="120" align="right">
              <template #default="scope">
                <span class="amount">{{ scope.row.amount }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="STATUS" min-width="120">
              <template #default="scope">
                <el-tag 
                  :type="getStatusType(scope.row.status)"
                  size="small"
                >
                  {{ scope.row.status }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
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
      console.log('Parsed payment data:', paymentData.value)
    } else if (Array.isArray(response)) {
      // Direct array response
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

// Process the API data for the table
const processedPaymentData = computed(() => {
  if (!paymentData.value.length) return []
  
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
  })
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

// Get status tag type
const getStatusType = (status) => {
  const statusMap = {
    'PAID': 'success',
    'COMPLETED': 'success',
    'PENDING': 'warning',
    'PROCESSING': 'warning',
    'FAILED': 'danger',
    'REFUNDED': 'info',
    'CANCELLED': 'danger'
  }
  return statusMap[status?.toUpperCase()] || 'info'
}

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
.payment-dialog-content {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
}

.content-container {
  display: flex;
  flex-direction: column;
  width: 100%;
}

/* Table Section - Make it fluid */
.table-section {
  background: #f8fafc;
  border-radius: 8px;
  overflow: auto; /* Changed from hidden to auto */
  border: 1px solid #e2e8f0;
  width: 100%;
}

/* Make table cells flexible */
:deep(.payment-table) {
  font-size: 0.875rem;
  table-layout: auto !important; /* Allow table to adjust column widths */
  min-width: 100%; /* Ensure table is at least as wide as container */
}

:deep(.payment-table .el-table__header-wrapper tr th) {
  background: #10B981 !important;
  color: white !important;
  font-weight: 600;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 0.75rem 1rem;
  border: none;
  white-space: nowrap; /* Prevent header text from wrapping */
}

:deep(.payment-table .el-table__body-wrapper tr td) {
  background: white;
  color: #1a202c;
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
  white-space: nowrap; /* Prevent cell content from wrapping */
}

:deep(.payment-table .el-table__row:hover > td) {
  background: #f7fafc !important;
}

/* Allow table to scroll horizontally if needed */
:deep(.payment-table .el-table__body-wrapper) {
  overflow-x: auto !important;
}

/* Remove fixed widths from table cells */
:deep(.payment-table .el-table__cell) {
  min-width: auto !important;
  width: auto !important;
}

.amount {
  font-weight: 600;
  color: #1a202c;
}

/* Single line footer */
.single-line-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  gap: 1rem;
  min-width: 0; /* Allow flex item to shrink */
}

.summary-items {
  display: flex;
  gap: 2rem;
  align-items: center;
  flex: 1;
  min-width: 0; /* Allow flex container to shrink */
  flex-wrap: wrap; /* Allow items to wrap on smaller screens */
}

.summary-item {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex-shrink: 0; /* Prevent items from shrinking too much */
}

.summary-label {
  font-size: 0.7rem;
  color: #718096;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-weight: 600;
  margin-bottom: 0.125rem;
  white-space: nowrap;
}

.summary-value {
  font-size: 0.9rem;
  font-weight: 700;
  color: #2d3748;
  white-space: nowrap;
}

.balance-zero {
  color: #38a169;
}

.balance-remaining {
  color: #e53e3e;
}

/* Dialog styling */
:deep(.el-dialog__header) {
  background: #2d3748 !important;
  margin: 0 !important;
  padding: 1rem 1.5rem !important;
  border-bottom: 1px solid #4a5568 !important;
}

:deep(.el-dialog__title) {
  color: white !important;
  font-size: 1.25rem !important;
  font-weight: 600 !important;
}

:deep(.el-dialog__headerbtn .el-dialog__close) {
  color: #a0aec0 !important;
  opacity: 0.8;
  font-size: 1.25rem !important;
}

:deep(.el-dialog__headerbtn:hover .el-dialog__close) {
  color: white !important;
  opacity: 1;
}

:deep(.el-dialog__body) {
  padding: 1.5rem !important;
  background: #f8fafc !important;
}

:deep(.el-dialog__footer) {
  padding: 0.75rem 1.5rem !important;
  background: #f8f9fa !important;
  border-top: 1px solid #e2e8f0 !important;
}

/* Button styling */
.custom-close-button {
  background-color: #2d3748 !important;
  border-color: #2d3748 !important;
  color: white !important;
  font-weight: 500;
  min-width: 100px;
  flex-shrink: 0; /* Prevent button from shrinking */
}

.custom-close-button:hover {
  background-color: #4a5568 !important;
  border-color: #4a5568 !important;
}

.custom-close-button:active,
.custom-close-button:focus {
  background-color: #1a202c !important;
  border-color: #1a202c !important;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  :deep(.payment-table) {
    font-size: 0.75rem;
  }
  
  :deep(.payment-table .el-table__header-wrapper tr th),
  :deep(.payment-table .el-table__body-wrapper tr td) {
    padding: 0.5rem;
  }
  
  .single-line-footer {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
  
  .summary-items {
    gap: 1rem;
    flex-wrap: wrap;
    justify-content: space-between;
  }
  
  .summary-item {
    min-width: 45%;
  }
  
  .summary-label {
    font-size: 0.65rem;
  }
  
  .summary-value {
    font-size: 0.8rem;
  }
}

/* Prevent empty space on zoom out */
:deep(.el-dialog) {
  max-width: 95vw !important;
}

:deep(.el-dialog__wrapper) {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Ensure table fills dialog */
:deep(.el-dialog__body) {
  min-width: 0 !important; /* Allow dialog body to shrink */
}

/* Make dialog more flexible */
:deep(.payment-details-dialog) {
  width: auto !important;
  min-width: 80%;
  max-width: 95vw;
}
</style>

<style>
/* Global style to make table cells flexible */
.el-table__body-wrapper .el-table__cell {
  min-width: auto !important;
}
</style>