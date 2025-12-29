<template>
  <div class="sections-wrapper">
    <!-- First Section -->
    <div class="section-container" :class="{ 'collapsed': !isOpen1 }">
      <div 
        class="section-header" 
        @click="toggleSection(1)"
      >
        <div class="header-left">
          <el-icon class="title-icon">
            <Calendar />
          </el-icon>
          <span class="section-title">Event & Ticketing Header</span>
        </div>
        <div class="header-right">
          <span class="section-subtitle">{{ isOpen1 ? 'Hide' : 'Show' }} Details</span>
          <el-icon class="toggle-icon" :class="{ 'open': isOpen1 }">
            <ArrowDown />
          </el-icon>
        </div>
      </div>
      
      <div class="content-wrapper" :style="{ height: isOpen1 ? contentHeight1 + 'px' : '0' }">
        <div class="section-content" ref="contentRef1">
          <bookingRecordsTable />
        </div>
      </div>
    </div>

    <!-- Second Section -->
    <div class="section-container" :class="{ 'collapsed': !isOpen2 }">
      <div 
        class="section-header" 
        @click="toggleSection(2)"
      >
        <div class="header-left">
          <el-icon class="title-icon">
            <Notification />
          </el-icon>
          <span class="section-title">Communication History</span>
        </div>
        <div class="header-right">
          <span class="section-subtitle">{{ isOpen2 ? 'Hide' : 'Show' }} Details</span>
          <el-icon class="toggle-icon" :class="{ 'open': isOpen2 }">
            <ArrowDown />
          </el-icon>
        </div>
      </div>
      
      <div class="content-wrapper" :style="{ height: isOpen2 ? contentHeight2 + 'px' : '0' }">
        <div class="section-content" ref="contentRef2">
          <commHistoryTable />
        </div>
      </div>
    </div>

    <!-- Third Section -->
    <div class="section-container" :class="{ 'collapsed': !isOpen3 }">
      <div 
        class="section-header" 
        @click="toggleSection(3)"
      >
        <div class="header-left">
          <el-icon class="title-icon">
            <MessageBox />
          </el-icon>
          <span class="section-title">Message History</span>
        </div>
        <div class="header-right">
          <span class="section-subtitle">{{ isOpen3 ? 'Hide' : 'Show' }} Details</span>
          <el-icon class="toggle-icon" :class="{ 'open': isOpen3 }">
            <ArrowDown />
          </el-icon>
        </div>
      </div>
      
      <div class="content-wrapper" :style="{ height: isOpen3 ? 380 + 'px' : '0' }">
        <div class="section-content" ref="contentRef3">
            <messageHistoryTable />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue';
import { ArrowDown, Calendar, MessageBox, Notification } from '@element-plus/icons-vue';
import bookingRecordsTable from './views/ETICBooking/bookingRecordsTable.vue';
import commHistoryTable from './views/CommHistory/commHistoryTable.vue';
import messageHistoryTable from './views/MessageHistory/messageHistoryTable.vue';

const isOpen1 = ref(true);
const isOpen2 = ref(true);
const isOpen3 = ref(true);
const contentHeight1 = ref(0);
const contentHeight2 = ref(0);
const contentHeight3 = ref(0);
const contentRef1 = ref(null);
const contentRef2 = ref(null);
const contentRef3 = ref(null);

const toggleSection = async (sectionNumber) => {
  if (sectionNumber === 1) {
    isOpen1.value = !isOpen1.value;
    if (isOpen1.value) {
      await nextTick();
      calculateContentHeight1();
    }
  } else if (sectionNumber === 2) {
    isOpen2.value = !isOpen2.value;
    if (isOpen2.value) {
      await nextTick();
      calculateContentHeight2();
    }
  } else {
    isOpen3.value = !isOpen3.value;
    if (isOpen3.value) {
      await nextTick();
      calculateContentHeight3();
    }
  }
};

const calculateContentHeight1 = () => {
  if (contentRef1.value) {
    const contentHeight = contentRef1.value.scrollHeight;
    contentHeight1.value = contentHeight;
  }
};

const calculateContentHeight2 = () => {
  if (contentRef2.value) {
    const contentHeight = contentRef2.value.scrollHeight;
    contentHeight2.value = contentHeight;
  }
};

const calculateContentHeight3 = () => {
  if (contentRef3.value) {
    const contentHeight = contentRef3.value.scrollHeight;
    contentHeight3.value = contentHeight;
  }
};

// Calculate all heights initially
onMounted(async () => {
  await nextTick();
  // Wait a bit longer to ensure all content is rendered
  setTimeout(() => {
    calculateContentHeight1();
    calculateContentHeight2();
    calculateContentHeight3();
  }, 100);
});

// Recalculate when window resizes
window.addEventListener('resize', () => {
  if (isOpen1.value) calculateContentHeight1();
  if (isOpen2.value) calculateContentHeight2();
  if (isOpen3.value) calculateContentHeight3();
});
</script>

<style scoped>
/* Container that fits within viewport */
.sections-wrapper {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: calc(100vw - 32px); /* Full viewport minus padding */
  padding: 16px;
  box-sizing: border-box;
  margin: 0 auto;
}

/* Section container - never wider than viewport */
.section-container {
  background-color: white;
  border-radius: 6px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 100%;
  overflow: hidden; /* Prevent container from overflowing */
  transition: all 0.3s ease;
}

.section-container.collapsed {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

/* SHORTER HEADER */
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 16px;
  height: 44px;
  background-color: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
  position: relative;
  z-index: 10;
}

.section-container.collapsed .section-header {
  border-bottom-color: transparent;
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
  transition: transform 0.2s ease;
}

.section-header:hover .title-icon {
  color: #2563eb;
  transform: scale(1.05);
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #212529;
  letter-spacing: -0.01em;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #6c757d;
  font-size: 12px;
}

.section-subtitle {
  transition: color 0.2s;
}

.section-header:hover .section-subtitle {
  color: #495057;
}

.toggle-icon {
  transition: transform 0.3s ease;
  color: #6c757d;
  font-size: 12px;
}

.toggle-icon.open {
  transform: rotate(180deg);
}

/* Content wrapper - fits within container */
.content-wrapper {
  overflow: hidden;
  transition: height 0.3s ease;
  width: 100%;
  background-color: white;
}

/* Section content - table can scroll horizontally inside */
.section-content {
  width: 100%;
  overflow-x: auto; /* Horizontal scrolling for table only */
  background-color: white;
  min-width: unset !important;
}

/* Container for table should fit within section-content */
.section-content :deep(.bookingRecordsTable-container) {
  width: 100%;
  min-width: 600px; /* Minimum width before scrolling */
}

/* Table can be wider than container and scroll horizontally */
.section-content :deep(.custom-table),
.section-content :deep(.el-table) {
  width: auto !important; /* Let table be as wide as it needs */
  min-width: 100%; /* At least as wide as container */
}

/* Table wrapper should allow horizontal scrolling */
.section-content :deep(.el-table__body-wrapper) {
  overflow-x: auto !important;
}

/* Table cells should not force minimum widths that break layout */
:deep(.el-table th.el-table__cell),
:deep(.el-table td.el-table__cell) {
  min-width: unset !important;
  white-space: nowrap; /* Prevent text wrapping in cells */
}

/* Table styling */
:deep(.el-table th.el-table__cell) {
  padding: 10px 12px !important;
  font-size: 13px !important;
}

:deep(.el-table td.el-table__cell) {
  padding: 10px 12px !important;
  font-size: 13px !important;
}

.placeholder-content {
  padding: 20px;
  text-align: center;
  color: #666;
  border-top: 1px solid #e9ecef;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .sections-wrapper {
    padding: 12px;
    gap: 12px;
    max-width: calc(100vw - 24px); /* Less padding on mobile */
  }
  
  .section-header {
    padding: 8px 12px;
    height: 40px;
  }
  
  .section-title {
    font-size: 13px;
  }
  
  .header-right {
    font-size: 11px;
    gap: 4px;
  }
  
  .title-icon {
    font-size: 14px;
  }
  
  .toggle-icon {
    font-size: 10px;
  }
  
  .placeholder-content {
    padding: 12px;
  }
  
  :deep(.el-table th.el-table__cell),
  :deep(.el-table td.el-table__cell) {
    padding: 8px 10px !important;
    font-size: 12px !important;
  }
}


</style>