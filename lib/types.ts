export interface Folder {
  id: number
  name: string
  parent_id: number | null
  path: string
  created_at: string
}

export interface File {
  id: number
  name: string
  folder_id: number
  size: number
  extension: string | null
  file_path?: string | null
  created_at: string
}

export interface TreeNode extends Folder {
  children: TreeNode[]
  isExpanded?: boolean
}

export interface FolderWithFiles extends Folder {
  subfolders: Folder[]
  files: File[]
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}
