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
            class="booking-table"
            style="width: 100%"
            stripe
            border
            size="small"
          >
            <!-- CHANGE ALL width TO min-width -->
            <el-table-column prop="itemNo" label="ITEM #" min-width="80" />
            <el-table-column prop="ticketNo" label="TICKET NO" min-width="120" />
            <el-table-column prop="category" label="CATEGORY" min-width="120" />
            <el-table-column prop="description" label="DESCRIPTION" min-width="200" />
            <el-table-column prop="quantity" label="QTY" min-width="80" align="center" />
            <el-table-column prop="unitPrice" label="UNIT PRICE" min-width="120" align="right">
              <template #default="scope">
                <span class="amount">{{ scope.row.unitPrice }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="amount" label="AMOUNT" min-width="120" align="right">
              <template #default="scope">
                <span class="amount">{{ scope.row.amount }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="tax" label="TAX" min-width="120" align="right">
              <template #default="scope">
                <span class="amount">{{ scope.row.tax }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="used" label="USED" min-width="100">
              <template #default="scope">
                <el-tag 
                  v-if="scope.row.used === 'Used'"
                  type="success"
                  size="small"
                >
                  {{ scope.row.used }}
                </el-tag>
                <el-tag 
                  v-if="scope.row.used === 'Unused'"
                  type="danger"
                  size="small"
                >
                  {{ scope.row.used }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="STATUS" min-width="100">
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
    
    // Parse the response correctly - based on your API structure
    if (response?.data?.data?.data?.dataList) {
      bookingDetailsData.value = response.data.data.data.dataList
      console.log('Parsed data:', bookingDetailsData.value)
    } else {
      console.log('Unexpected response structure:', response)
      bookingDetailsData.value = []
    }
  }
  catch (error) {
    console.error('Fetch Data Details Failed: ', error)
    bookingDetailsData.value = []
  } finally {
    loading.value = false
  }
}

// Process the API data for the table
const processedBookingDetails = computed(() => {
  if (!bookingDetailsData.value.length) return []
  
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
  })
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

// Get status type for tags
const getStatusType = (status) => {
  const statusMap = {
    'Active': 'success',
    'Inactive': 'danger',
    'Archived': 'warning',
    'Used': 'success',
    'Unused': 'warning'
  }
  return statusMap[status] || 'info'
}
</script>

<style scoped>
.booking-dialog-content {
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
:deep(.booking-table) {
  font-size: 0.875rem;
  table-layout: auto !important; /* Allow table to adjust column widths */
  min-width: 100%; /* Ensure table is at least as wide as container */
}

:deep(.booking-table .el-table__header-wrapper tr th) {
  background: #001F3F !important;
  color: white !important;
  font-weight: 600;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 0.75rem 1rem;
  border: none;
  white-space: nowrap; /* Prevent header text from wrapping */
}

:deep(.booking-table .el-table__body-wrapper tr td) {
  background: white;
  color: #1a202c;
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
  white-space: nowrap; /* Prevent cell content from wrapping */
}

:deep(.booking-table .el-table__row:hover > td) {
  background: #f7fafc !important;
}

/* Allow table to scroll horizontally if needed */
:deep(.booking-table .el-table__body-wrapper) {
  overflow-x: auto !important;
}

/* Remove fixed widths from table cells */
:deep(.booking-table .el-table__cell) {
  min-width: auto !important;
  width: auto !important;
}

.amount {
  font-weight: 600;
  color: #1a202c;
}

.grand-total {
  color: #001F3F;
  font-size: 1rem;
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

/* Dialog styling */
:deep(.el-dialog__header) {
  background: #10B981 !important;
  margin: 0 !important;
  padding: 1rem 1.5rem !important;
  border-bottom: 1px solid #0da271 !important;
}

:deep(.el-dialog__title) {
  color: white !important;
  font-size: 1.25rem !important;
  font-weight: 600 !important;
}

:deep(.el-dialog__headerbtn .el-dialog__close) {
  color: white !important;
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
  background-color: #001F3F !important;
  border-color: #001F3F !important;
  color: white !important;
  font-weight: 500;
  min-width: 100px;
  flex-shrink: 0; /* Prevent button from shrinking */
}

.custom-close-button:hover {
  background-color: #003366 !important;
  border-color: #003366 !important;
}

.custom-close-button:active,
.custom-close-button:focus {
  background-color: #00264d !important;
  border-color: #00264d !important;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  :deep(.booking-table) {
    font-size: 0.75rem;
  }
  
  :deep(.booking-table .el-table__header-wrapper tr th),
  :deep(.booking-table .el-table__body-wrapper tr td) {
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
:deep(.booking-details-dialog) {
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