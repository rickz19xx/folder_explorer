export interface Folder {
  id: number
  name: string
  parent_id: number | null
  path: string
  created_at: string
  updated_at: string
  children?: Folder[]
}

export interface File {
  id: number
  name: string
  folder_id: number
  size: number
  extension: string | null
  created_at: string
  updated_at: string
}

export interface FolderWithFiles extends Folder {
  files?: File[]
}

export interface TreeNode {
  id: number
  name: string
  path: string
  children: TreeNode[]
  isExpanded?: boolean
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}
