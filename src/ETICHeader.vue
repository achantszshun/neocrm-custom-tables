<template>
  <div class="section-container">
    <div class="section-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="title-icon">
          <Calendar />
        </el-icon>
        <span class="section-title">Event & Ticketing Header</span>
      </div>
      <div class="header-right">
        <span class="section-subtitle">{{ isCollapsed ? 'Show' : 'Hide' }} Details</span>
        <el-icon class="toggle-icon" :class="{ 'rotated': !isCollapsed }">
          <ArrowDown />
        </el-icon>
      </div>
    </div>
    
    <div v-if="!isCollapsed" class="section-content">
      <bookingRecordsTable />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { Calendar, ArrowDown } from '@element-plus/icons-vue';
import bookingRecordsTable from './views/ETICBooking/bookingRecordsTable.vue';

const isCollapsed = ref(false);

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};
</script>

<style scoped>
.section-container {
  background-color: white;
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background-color: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
  cursor: pointer;
  user-select: none;
  flex-shrink: 0; /* Prevent header from shrinking */
}

.section-header:hover {
  background-color: #f0f2f5;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.title-icon {
  color: #3b82f6;
  font-size: 16px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #212529;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #6c757d;
  font-size: 12px;
  font-weight: 500;
}

.toggle-icon {
  font-size: 12px;
  transition: transform 0.2s ease;
  color: #6c757d;
}

.toggle-icon.rotated {
  transform: rotate(180deg);
}

.section-content {
  flex: 1; /* Take all remaining space */
  overflow: hidden;
  min-height: 0; /* Important for flex child to respect overflow */
}

/* Make the table fill the space */
.section-content :deep(.bookingRecordsTable-container),
.section-content :deep(.custom-table),
.section-content :deep(.el-table) {
  height: 100% !important;
  width: 100% !important;
}

/* Table scrolling */
.section-content :deep(.el-table__body-wrapper) {
  height: 100% !important;
  overflow-y: auto !important;
}

/* Responsive */
@media (max-width: 768px) {
  .section-header {
    padding: 10px 12px;
  }
}
</style>