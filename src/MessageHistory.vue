<!-- src/components/CommunicationHistory.vue -->
<template>
  <div class="section-container">
    <div class="section-header">
      <div class="header-left">
        <el-icon class="title-icon">
          <MessageBox />
        </el-icon>
        <span class="section-title">Message History</span>
      </div>
      <div class="header-right">
        <span class="section-subtitle">Details</span>
      </div>
    </div>
    
    <div class="section-content">
      <messageHistoryTable />
    </div>
  </div>
</template>

<script setup>
import { MessageBox } from '@element-plus/icons-vue';
import messageHistoryTable from './views/MessageHistory/messageHistoryTable.vue';
</script>

<style scoped>
/* Same styles as above */
.section-container {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  width: 100%;
  min-height: 100vh;
  padding: 20px;
  box-sizing: border-box;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background-color: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
  margin: -20px -20px 20px -20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.title-icon {
  color: #3b82f6;
  font-size: 18px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #212529;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #6c757d;
  font-size: 14px;
}

.section-content {
  width: 100%;
}

@media (max-width: 768px) {
  .section-container {
    padding: 10px;
  }
  
  .section-header {
    padding: 14px 16px;
    margin: -10px -10px 15px -10px;
  }
  
  .section-title {
    font-size: 15px;
  }
}
</style>