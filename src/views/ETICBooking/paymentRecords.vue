<template>
  <el-dialog
    v-model="internalVisible"
    :title="dialogTitle"
    width="76.5%"
    :before-close="closeDialog"
    destroy-on-close
  >
    <div class="payment-dialog-content">
      <!-- Debug info removed -->
      <div class="content-container">
        <!-- Table Section -->
        <div class="table-section">
          <el-table 
            :data="paymentData"
            class="payment-table"
            style="width: 100%"
            stripe
            border
            size="small"
          >
            <el-table-column prop="paymentNo" label="PAYMENT NO" width="140" />
            <el-table-column prop="method" label="METHOD" width="120" />
            <el-table-column prop="reference" label="REFERENCE" width="180" />
            <el-table-column prop="dateTime" label="DATE/TIME" width="160" />
            <el-table-column prop="coupon" label="COUPON" width="120" />
            <el-table-column prop="amount" label="AMOUNT" width="120" align="right" />
            <el-table-column prop="status" label="STATUS" width="120">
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
      <!-- Everything in one line -->
      <div class="single-line-footer">
        <!-- Summary items -->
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
        
        <!-- Close Button on the same line -->
        <el-button 
          type="primary" 
          @click="closeDialog" 
          size="small"
          plain
        >
          Close
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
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

// Dialog title
const dialogTitle = computed(() => {
  return `Payment Records - ${props.orderNo}`
})

//API Fetch
const paymentData = ref([])
const corporationId = "100720251103181645009601"
const secretKey = "b335df19-ba13-4d32-a5a0-41a506089fbe"
const bizId = "100820251103183902001048"
const initializePaymentDetails = async () => {
  try {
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
    "pageSize": 10,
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
    paymentData.value = response
    console.log('API Response: ', paymentData.value)
  }
  catch (error) {
    console.error('Fetch Data Details Failed: ', error)
  }
}

watch(
  () => props.visible,
  (isVisible) => {
    console.log('WATCHER FIRED: visible =', isVisible);
    console.log('customerId prop =', props.customerId);
    console.log('orderNo prop =', props.orderNo);
    
    if (isVisible && props.customerId) {
      console.log('Calling initializePaymentDetails...');
      initializePaymentDetails();
    }
  },
  { immediate: true }
);

// Get status tag type
const getStatusType = (status) => {
  const statusMap = {
    'PAID': 'success',
    'PENDING': 'warning',
    'FAILED': 'danger',
    'REFUNDED': 'info'
  }
  return statusMap[status?.toUpperCase()] || 'info'
}

// Summary calculations
const paymentCount = computed(() => {
  return paymentData.value.length || 0
})

const orderTotal = computed(() => {
  // Try to get from jsonData.salesTotal or from the payment object
  return paymentData?.salesTotal || 
         paymentData?.orderTotal || 
         'CNY0.00'
})

const totalPaid = computed(() => {
  return paymentData?.paymentDetails?.amount || 
         paymentData?.amount || 
         'CNY0.00'
})

const balance = computed(() => {
  const orderTotalNum = parseFloat(orderTotal.value.replace('CNY', '')) || 0
  const totalPaidNum = parseFloat(totalPaid.value.replace('CNY', '')) || 0
  const balanceNum = orderTotalNum - totalPaidNum
  return `CNY${balanceNum.toFixed(2)}`
})

const balanceClass = computed(() => {
  const balanceNum = parseFloat(balance.value.replace('CNY', ''))
  return balanceNum === 0 ? 'balance-zero' : 'balance-remaining'
})

// Create a computed property to handle v-model
const internalVisible = computed({
  get() {
    return props.visible
  },
  set(value) {
    emit('update:visible', value)
  }
})

// Close dialog
const closeDialog = () => {
  internalVisible.value = false
}

</script>

<style scoped>
.payment-dialog-content {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
}

.content-container {
  display: flex;
  flex-direction: column;
}

/* Table Section */
.table-section {
  background: #f8fafc;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
}

:deep(.payment-table) {
  font-size: 0.875rem;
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
}

:deep(.payment-table .el-table__body-wrapper tr td) {
  background: white;
  color: #1a202c;
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
}

:deep(.payment-table .el-table__row:hover > td) {
  background: #f7fafc !important;
}

/* Single line footer */
.single-line-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  gap: 1rem;
}

.summary-items {
  display: flex;
  gap: 2rem;
  align-items: center;
  flex: 1;
}

.summary-item {
  display: flex;
  flex-direction: column;
  min-width: 0;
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

/* Dialog styling */
:deep(.el-dialog__header) {
  background: #2d3748;
  margin: 0;
  padding: 1rem 1.5rem !important;
  border-bottom: 1px solid #4a5568;
}

:deep(.el-dialog__title) {
  color: white !important;
  font-size: 1.25rem !important;
  font-weight: 600 !important;
}

:deep(.el-dialog__headerbtn .el-dialog__close) {
  color: #a0aec0 !important;
  font-size: 1.25rem !important;
}

:deep(.el-dialog__headerbtn:hover .el-dialog__close) {
  color: white !important;
}

:deep(.el-dialog__body) {
  padding: 1.5rem !important;
  background: #f8fafc !important;
}

:deep(.el-dialog__footer) {
  padding: 0.75rem 1.5rem !important;
  background: white !important;
  border-top: 1px solid #e2e8f0;
}
</style>