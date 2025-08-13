<template>
  <div class="windows-explorer">
    <div class="header">
      <h1 class="title">
        <FolderIcon class="icon" />
        Folder Explorer
      </h1>
      <div class="search-container">
        <div class="search-box">
          <SearchIcon class="search-icon" />
          <input
            v-model="searchQuery"
            @input="handleSearch"
            placeholder="Search folders..."
            class="search-input"
          />
          <button
            v-if="searchQuery"
            @click="clearSearch"
            class="clear-button"
          >
            <XIcon class="clear-icon" />
          </button>
        </div>
      </div>
    </div>

    <div class="explorer-container">
      <!-- Left Panel - Folder Tree -->
      <div class="left-panel">
        <div class="panel-header">
          <h2>Folders</h2>
          <button @click="refreshTree" class="refresh-button" :disabled="loading">
            <RefreshCwIcon :class="['refresh-icon', { 'spinning': loading }]" />
          </button>
        </div>
        
        <div class="tree-container">
          <div v-if="loading && !folderTree.length" class="loading">
            <LoaderIcon class="loader-icon spinning" />
            Loading folders...
          </div>
          
          <div v-else-if="error" class="error">
            <AlertCircleIcon class="error-icon" />
            {{ error }}
          </div>
          
          <div v-else-if="searchResults.length > 0" class="search-results">
            <h3 class="search-title">Search Results</h3>
            <div
              v-for="folder in searchResults"
              :key="`search-${folder.id}`"
              @click="selectFolder(folder.id)"
              :class="['search-item', { 'selected': selectedFolderId === folder.id }]"
            >
              <FolderIcon class="folder-icon" />
              <span class="folder-name">{{ folder.name }}</span>
              <span class="folder-path">{{ folder.path }}</span>
            </div>
          </div>
          
          <div v-else class="tree">
            <TreeNode
              v-for="node in folderTree"
              :key="node.id"
              :node="node"
              :selected-id="selectedFolderId"
              @select="selectFolder"
              @toggle="toggleFolder"
            />
          </div>
        </div>
      </div>

      <!-- Right Panel - Folder Contents -->
      <div class="right-panel">
        <div class="panel-header">
          <h2>{{ selectedFolderName || 'Select a folder' }}</h2>
          <div v-if="selectedFolderPath" class="breadcrumb">
            {{ selectedFolderPath }}
          </div>
        </div>
        
        <div class="content-container">
          <div v-if="loadingContents" class="loading">
            <LoaderIcon class="loader-icon spinning" />
            Loading contents...
          </div>
          
          <div v-else-if="contentsError" class="error">
            <AlertCircleIcon class="error-icon" />
            {{ contentsError }}
          </div>
          
          <div v-else-if="!selectedFolderId" class="empty-state">
            <FolderOpenIcon class="empty-icon" />
            <p>Select a folder from the left panel to view its contents</p>
          </div>
          
          <div v-else class="contents">
            <!-- Subfolders -->
            <div v-if="subfolders.length > 0" class="section">
              <h3 class="section-title">
                <FolderIcon class="section-icon" />
                Folders ({{ subfolders.length }})
              </h3>
              <div class="items-grid">
                <div
                  v-for="folder in subfolders"
                  :key="`subfolder-${folder.id}`"
                  @click="selectFolder(folder.id)"
                  @dblclick="selectAndExpandFolder(folder.id)"
                  class="item folder-item"
                >
                  <FolderIcon class="item-icon" />
                  <span class="item-name">{{ folder.name }}</span>
                </div>
              </div>
            </div>
            
            <!-- Files -->
            <div v-if="files.length > 0" class="section">
              <h3 class="section-title">
                <FileIcon class="section-icon" />
                Files ({{ files.length }})
              </h3>
              <div class="items-grid">
                <div
                  v-for="file in files"
                  :key="`file-${file.id}`"
                  class="item file-item"
                >
                  <component :is="getFileIcon(file.extension)" class="item-icon file-icon" />
                  <span class="item-name">{{ file.name }}</span>
                  <span class="item-size">{{ formatFileSize(file.size) }}</span>
                </div>
              </div>
            </div>
            
            <!-- Empty folder -->
            <div v-if="subfolders.length === 0 && files.length === 0" class="empty-folder">
              <FolderOpenIcon class="empty-icon" />
              <p>This folder is empty</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, watch } from 'vue'
import {
  FolderIcon,
  FolderOpenIcon,
  FileIcon,
  FileTextIcon,
  ImageIcon,
  MusicIcon,
  VideoIcon,
  SearchIcon,
  XIcon,
  RefreshCwIcon,
  LoaderIcon,
  AlertCircleIcon,
  ChevronRightIcon,
  ChevronDownIcon
} from 'lucide-vue-next'

// Types
interface TreeNode {
  id: number
  name: string
  path: string
  children: TreeNode[]
  isExpanded?: boolean
}

interface Folder {
  id: number
  name: string
  parent_id: number | null
  path: string
  created_at: string
  updated_at: string
}

interface File {
  id: number
  name: string
  folder_id: number
  size: number
  extension: string | null
  created_at: string
  updated_at: string
}

interface FolderContents {
  id: number
  name: string
  path: string
  children: Folder[]
  files: File[]
}

// State
const folderTree = ref<TreeNode[]>([])
const selectedFolderId = ref<number | null>(null)
const selectedFolderName = ref<string>('')
const selectedFolderPath = ref<string>('')
const subfolders = ref<Folder[]>([])
const files = ref<File[]>([])
const loading = ref(false)
const loadingContents = ref(false)
const error = ref<string>('')
const contentsError = ref<string>('')
const searchQuery = ref('')
const searchResults = ref<Folder[]>([])
const searchTimeout = ref<number | null>(null)

// API Base URL
const API_BASE = 'http://localhost:3001/api/v1'

// Computed
const isSearching = computed(() => searchQuery.value.trim().length > 0)

// Methods
const fetchFolderTree = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const response = await fetch(`${API_BASE}/folders/tree`)
    const data = await response.json()
    
    if (data.success) {
      folderTree.value = data.data
    } else {
      error.value = data.error || 'Failed to load folder tree'
    }
  } catch (err) {
    error.value = 'Network error occurred'
    console.error('Error fetching folder tree:', err)
  } finally {
    loading.value = false
  }
}

const fetchFolderContents = async (folderId: number) => {
  loadingContents.value = true
  contentsError.value = ''
  
  try {
    const response = await fetch(`${API_BASE}/folders/${folderId}/contents`)
    const data = await response.json()
    
    if (data.success) {
      const contents: FolderContents = data.data
      selectedFolderName.value = contents.name
      selectedFolderPath.value = contents.path
      subfolders.value = contents.children || []
      files.value = contents.files || []
    } else {
      contentsError.value = data.error || 'Failed to load folder contents'
    }
  } catch (err) {
    contentsError.value = 'Network error occurred'
    console.error('Error fetching folder contents:', err)
  } finally {
    loadingContents.value = false
  }
}

const searchFolders = async (query: string) => {
  if (!query.trim()) {
    searchResults.value = []
    return
  }
  
  try {
    const response = await fetch(`${API_BASE}/folders/search?q=${encodeURIComponent(query)}`)
    const data = await response.json()
    
    if (data.success) {
      searchResults.value = data.data
    } else {
      console.error('Search error:', data.error)
      searchResults.value = []
    }
  } catch (err) {
    console.error('Error searching folders:', err)
    searchResults.value = []
  }
}

const selectFolder = (folderId: number) => {
  selectedFolderId.value = folderId
  fetchFolderContents(folderId)
}

const selectAndExpandFolder = (folderId: number) => {
  selectFolder(folderId)
  const node = findNodeById(folderTree.value, folderId)
  if (node) {
    node.isExpanded = true
  }
}

const toggleFolder = (folderId: number) => {
  const node = findNodeById(folderTree.value, folderId)
  if (node) {
    node.isExpanded = !node.isExpanded
  }
}

const findNodeById = (nodes: TreeNode[], id: number): TreeNode | null => {
  for (const node of nodes) {
    if (node.id === id) return node
    const found = findNodeById(node.children, id)
    if (found) return found
  }
  return null
}

const refreshTree = () => {
  fetchFolderTree()
}

const handleSearch = () => {
  if (searchTimeout.value) {
    clearTimeout(searchTimeout.value)
  }
  
  searchTimeout.value = setTimeout(() => {
    searchFolders(searchQuery.value)
  }, 300)
}

const clearSearch = () => {
  searchQuery.value = ''
  searchResults.value = []
}

const getFileIcon = (extension: string | null) => {
  if (!extension) return FileIcon
  
  const ext = extension.toLowerCase()
  
  if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg'].includes(ext)) {
    return ImageIcon
  } else if (['mp3', 'wav', 'flac', 'aac'].includes(ext)) {
    return MusicIcon
  } else if (['mp4', 'avi', 'mkv', 'mov'].includes(ext)) {
    return VideoIcon
  } else if (['txt', 'md', 'doc', 'docx', 'pdf'].includes(ext)) {
    return FileTextIcon
  }
  
  return FileIcon
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

// Tree Node Component
const TreeNode = {
  name: 'TreeNode',
  props: {
    node: {
      type: Object as () => TreeNode,
      required: true
    },
    selectedId: {
      type: Number,
      default: null
    }
  },
  emits: ['select', 'toggle'],
  setup(props: any, { emit }: any) {
    const hasChildren = computed(() => props.node.children && props.node.children.length > 0)
    const isSelected = computed(() => props.selectedId === props.node.id)
    
    const handleClick = () => {
      emit('select', props.node.id)
    }
    
    const handleToggle = (e: Event) => {
      e.stopPropagation()
      if (hasChildren.value) {
        emit('toggle', props.node.id)
      }
    }
    
    return {
      hasChildren,
      isSelected,
      handleClick,
      handleToggle
    }
  },
  template: `
    <div class="tree-node">
      <div 
        @click="handleClick"
        :class="['tree-item', { 'selected': isSelected, 'has-children': hasChildren }]"
      >
        <button
          v-if="hasChildren"
          @click="handleToggle"
          class="expand-button"
        >
          <ChevronRightIcon v-if="!node.isExpanded" class="expand-icon" />
          <ChevronDownIcon v-else class="expand-icon" />
        </button>
        <div v-else class="expand-spacer"></div>
        
        <FolderIcon class="folder-icon" />
        <span class="folder-name">{{ node.name }}</span>
      </div>
      
      <div v-if="node.isExpanded && hasChildren" class="tree-children">
        <TreeNode
          v-for="child in node.children"
          :key="child.id"
          :node="child"
          :selected-id="selectedId"
          @select="$emit('select', $event)"
          @toggle="$emit('toggle', $event)"
        />
      </div>
    </div>
  `,
  components: {
    FolderIcon,
    ChevronRightIcon,
    ChevronDownIcon
  }
}

// Lifecycle
onMounted(() => {
  fetchFolderTree()
})
</script>

<style scoped>
.windows-explorer {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.header {
  background: white;
  border-bottom: 1px solid #e0e0e0;
  padding: 1rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #333;
}

.title .icon {
  width: 1.5rem;
  height: 1.5rem;
  color: #0078d4;
}

.search-container {
  flex: 1;
  max-width: 400px;
  margin-left: 2rem;
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  width: 1rem;
  height: 1rem;
  color: #666;
  z-index: 1;
}

.search-input {
  width: 100%;
  padding: 0.5rem 0.75rem 0.5rem 2.5rem;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 0.875rem;
  outline: none;
  transition: border-color 0.2s;
}

.search-input:focus {
  border-color: #0078d4;
  box-shadow: 0 0 0 2px rgba(0, 120, 212, 0.2);
}

.clear-button {
  position: absolute;
  right: 0.5rem;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.clear-button:hover {
  background: #f0f0f0;
}

.clear-icon {
  width: 0.875rem;
  height: 0.875rem;
  color: #666;
}

.explorer-container {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.left-panel,
.right-panel {
  background: white;
  border-right: 1px solid #e0e0e0;
  display: flex;
  flex-direction: column;
}

.left-panel {
  width: 300px;
  min-width: 250px;
  max-width: 500px;
  resize: horizontal;
  overflow: auto;
}

.right-panel {
  flex: 1;
  border-right: none;
}

.panel-header {
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e0e0e0;
  background: #fafafa;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.panel-header h2 {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #333;
}

.breadcrumb {
  font-size: 0.75rem;
  color: #666;
  margin-top: 0.25rem;
}

.refresh-button {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.refresh-button:hover:not(:disabled) {
  background: #e0e0e0;
}

.refresh-button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.refresh-icon {
  width: 1rem;
  height: 1rem;
  color: #666;
}

.spinning {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.tree-container,
.content-container {
  flex: 1;
  overflow: auto;
  padding: 0.5rem;
}

.loading,
.error,
.empty-state,
.empty-folder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  text-align: center;
  color: #666;
  gap: 0.5rem;
}

.loader-icon,
.error-icon,
.empty-icon {
  width: 2rem;
  height: 2rem;
  margin-bottom: 0.5rem;
}

.error-icon {
  color: #d32f2f;
}

.empty-icon {
  color: #999;
}

.search-results {
  padding: 0.5rem;
}

.search-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: #333;
  margin: 0 0 0.5rem 0;
  padding: 0 0.5rem;
}

.search-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.search-item:hover {
  background: #f0f0f0;
}

.search-item.selected {
  background: #e3f2fd;
  color: #0078d4;
}

.search-item .folder-icon {
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
}

.search-item .folder-name {
  font-weight: 500;
}

.search-item .folder-path {
  font-size: 0.75rem;
  color: #666;
  margin-left: auto;
}

.tree-node {
  user-select: none;
}

.tree-item {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.tree-item:hover {
  background: #f0f0f0;
}

.tree-item.selected {
  background: #e3f2fd;
  color: #0078d4;
}

.expand-button {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.125rem;
  border-radius: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1rem;
  height: 1rem;
}

.expand-button:hover {
  background: rgba(0, 0, 0, 0.1);
}

.expand-spacer {
  width: 1rem;
  height: 1rem;
}

.expand-icon {
  width: 0.75rem;
  height: 0.75rem;
}

.tree-item .folder-icon {
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
}

.tree-item .folder-name {
  font-size: 0.875rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tree-children {
  margin-left: 1rem;
  border-left: 1px solid #e0e0e0;
  padding-left: 0.5rem;
}

.contents {
  padding: 0.5rem;
}

.section {
  margin-bottom: 1.5rem;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: #333;
  margin: 0 0 0.75rem 0;
  padding: 0.5rem;
  background: #f8f9fa;
  border-radius: 4px;
}

.section-icon {
  width: 1rem;
  height: 1rem;
}

.items-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 0.5rem;
}

.item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  background: white;
}

.item:hover {
  border-color: #0078d4;
  box-shadow: 0 2px 8px rgba(0, 120, 212, 0.1);
  transform: translateY(-1px);
}

.folder-item:active {
  transform: translateY(0);
}

.item-icon {
  width: 2rem;
  height: 2rem;
  flex-shrink: 0;
}

.folder-item .item-icon {
  color: #ffa726;
}

.file-icon {
  color: #666;
}

.item-name {
  font-size: 0.75rem;
  text-align: center;
  word-break: break-word;
  line-height: 1.2;
  max-width: 100%;
}

.item-size {
  font-size: 0.625rem;
  color: #999;
  margin-top: -0.25rem;
}

/* Responsive design */
@media (max-width: 768px) {
  .header {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
  
  .search-container {
    margin-left: 0;
    max-width: none;
  }
  
  .explorer-container {
    flex-direction: column;
  }
  
  .left-panel {
    width: 100%;
    height: 40vh;
    resize: vertical;
  }
  
  .right-panel {
    height: 60vh;
  }
  
  .items-grid {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  }
}
</style>
