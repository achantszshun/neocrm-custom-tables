<template>
  <div class="module-container">
    <div class="module-header" @click="toggleCollapse">
      <h6>
        <span class="header-icon" style="background-color: #10b981"></span>
        Taggings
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
      <div v-if="TaggingInfo.length === 0 && !loading" class="no-data">
        <div class="no-data-content">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#6c757d" stroke-width="1">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
            <line x1="12" y1="9" x2="12" y2="13"></line>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
          </svg>
          <p>No tag data available or tag values not found</p>
          <p class="hint">The API returns tag definitions but not actual tag values for this entity.</p>
        </div>
      </div>
      
      <div class="table-container" v-else>
        <el-table 
          :data="paginatedData" 
          :loading="loading"
          class="custom-table"
          style="width: 100%"
          stripe
          size="small"
        >  
         <el-table-column
         prop="tagName"
         label="Tag Name"
         min-width="350"
         >
         <template #default="scope">
            <span class="tag-name">{{ scope.row.tagName }}</span>
         </template>
         </el-table-column>

         <el-table-column
         prop="tagValue"
         label="Tag Value"
         min-width="350"
         >
         <template #default="scope">
            <div v-if="scope.row.tagValue">
              <span class="tag-value">{{ scope.row.tagValue }}</span>
            </div>
            <div v-else-if="scope.row.possibleValues && scope.row.possibleValues.length > 0">
              <div class="possible-values">
                <span class="no-value-text">No value assigned</span>
                <div class="value-hint">Possible values:</div>
                <el-tag 
                  v-for="(value, index) in scope.row.possibleValues" 
                  :key="index"
                  size="small"
                  class="value-tag"
                >
                  {{ value.label || value.value || value }}
                </el-tag>
              </div>
            </div>
            <div v-else>
              <span class="no-value">No value</span>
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
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import lapp from './../../components/NeoLappSdk.js'
import fetchCustomerId from '../../components/scraper.js'

const TaggingInfo = ref([])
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
      const customerId = await fetchCustomerId(recordId)
        const response = await lapp.connection.invoke({
          url: '/rest/data/v2.0/scripts/api/cdp/user/tag',
          data: {
            // sample: 'saList': 'CRC00000000325',
            'saKey': 'code__c',
            'saList': [`${customerId}`]
          },
        })
        console.log('Full API Response:', response) 
        const tagListData = response.data.data.data.tagList[0].tag
        console.log('Tag array: ', tagListData)

        TaggingInfo.value = tagListData.map((tag) => ({
          tagName: tag.tagName, 
          tagValue: tag.valueRule[0].tagValue
        })) 
        totalItems.value = TaggingInfo.value.length
        pageNum.value = 1
      }
    catch (error) {
      console.error('API fetch failed: ', error)
    }
    finally {
      loading.value = false
    }
}

//Pagination

const pageNum = ref(1)
const pageSize = 5 
const totalItems = ref(0)

const paginatedData = computed(() => {
  const start = (pageNum.value - 1) * pageSize
  const end = start + pageSize
  return TaggingInfo.value.slice(start, end)
})

const handleCurrentChange = (newPage) => {
    pageNum.value = newPage
}


onMounted(() => {
  initializeData()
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
  background: #10b981;
  color: white;
  border: none;
  font-size: 12px;
  padding: 4px 8px;
  height: 24px;
}

.refresh-button:hover {
  background: #00b478;
}

.refresh-button:active {
  background: #4dd2a6;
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