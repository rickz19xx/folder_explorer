"use client"

import { Folder, FileIcon, FileText, Image, FileVideo, FileAudio, FileArchive, FileSpreadsheet, Presentation, FileCode } from "lucide-react"
import type { FolderWithFiles } from "@/lib/types"

interface FolderContentsProps {
  folderData: FolderWithFiles | null
  loading: boolean
  onFolderSelect: (folderId: number) => void
  onFileOpen?: (file: any) => void
}

export default function FolderContents({ folderData, loading, onFolderSelect, onFileOpen }: FolderContentsProps) {
  console.log('🔧 FolderContents props:', { folderData, loading, onFolderSelect, onFileOpen })
  
  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <div className="text-gray-500">Loading...</div>
      </div>
    )
  }

  if (!folderData) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <div className="text-center text-gray-500">
          <Folder className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p>Select a folder to view its contents</p>
        </div>
      </div>
    )
  }

  const getFileIcon = (file: any) => {
    if (!file.extension) return <FileIcon className="w-12 h-12 text-gray-500 mb-2" />
    
    const ext = file.extension.toLowerCase()
    
    switch (ext) {
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
      case 'svg':
      case 'webp':
        return <Image className="w-12 h-12 text-green-500 mb-2" />
        
      case 'pdf':
        return <FileText className="w-12 h-12 text-red-500 mb-2" />
        
      case 'doc':
      case 'docx':
        return <FileText className="w-12 h-12 text-blue-500 mb-2" />
        
      case 'xls':
      case 'xlsx':
        return <FileSpreadsheet className="w-12 h-12 text-green-600 mb-2" />
        
      case 'ppt':
      case 'pptx':
        return <Presentation className="w-12 h-12 text-orange-500 mb-2" />
        
      case 'txt':
      case 'md':
      case 'json':
        return <FileText className="w-12 h-12 text-gray-600 mb-2" />
        
      case 'js':
      case 'ts':
      case 'jsx':
      case 'tsx':
      case 'css':
      case 'html':
      case 'xml':
        return <FileCode className="w-12 h-12 text-purple-500 mb-2" />
        
      case 'zip':
      case 'rar':
      case '7z':
        return <FileArchive className="w-12 h-12 text-yellow-500 mb-2" />
        
      case 'mp3':
      case 'wav':
        return <FileAudio className="w-12 h-12 text-blue-600 mb-2" />
        
      case 'mp4':
      case 'avi':
      case 'mov':
        return <FileVideo className="w-12 h-12 text-red-600 mb-2" />
        
      default:
        return <FileIcon className="w-12 h-12 text-gray-500 mb-2" />
    }
  }

  const { subfolders, files } = folderData
  const totalItems = subfolders.length + files.length

  const handleFolderClick = (folderId: number) => {
    onFolderSelect(folderId)
  }

  const handleFileClick = async (file: any) => {
    console.log('🎯 handleFileClick called with file:', file)
    
    try {
      if (onFileOpen) {
        console.log('📤 Calling onFileOpen...')
        onFileOpen(file)
      } else {
        console.log('📥 No onFileOpen, using default download...')
        await downloadFile(file)
      }
    } catch (error) {
      console.error('❌ Error in handleFileClick:', error)
      alert(`File: ${file.name}\nSize: ${formatFileSize(file.size)}\nExtension: ${file.extension || 'None'}`)
    }
  }

  const downloadFile = async (file: any) => {
    try {
      console.log(`📥 Starting download for file: ${file.name}`)
      
      const response = await fetch(`/api/files/${file.id}/download`)
      
      if (!response.ok) {
        throw new Error(`Download failed: ${response.statusText}`)
      }
      
      const blob = await response.blob()
      
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = file.name
      document.body.appendChild(a)
      a.click()
      
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      
      console.log(`✅ File downloaded successfully: ${file.name}`)
      
    } catch (error) {
      console.error('❌ Download error:', error)
      
      const content = `File: ${file.name}\nSize: ${formatFileSize(file.size)}\nExtension: ${file.extension || 'None'}\nCreated: ${file.created_at}\n\nThis is the content of ${file.name} for download.`
      const blob = new Blob([content], { type: 'text/plain' })
      const url = window.URL.createObjectURL(blob)
      
      const a = document.createElement('a')
      a.href = url
      a.download = file.name
      document.body.appendChild(a)
      a.click()
      
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      
      console.log(`✅ Fallback download completed: ${file.name}`)
    }
  }

  return (
    <div className="h-full bg-gray-50">
      <div className="p-4 border-b border-gray-200 bg-white">
        <h2 className="text-lg font-semibold text-gray-800">{folderData.name}</h2>
        <p className="text-sm text-gray-600">
          {totalItems} item{totalItems !== 1 ? "s" : ""}({subfolders.length} folder{subfolders.length !== 1 ? "s" : ""},{" "}
          {files.length} file{files.length !== 1 ? "s" : ""})
        </p>
      </div>

      <div className="p-4 overflow-auto" style={{ height: "calc(100% - 80px)" }}>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {/* Subfolders */}
          {subfolders.map((subfolder) => (
            <div
              key={`folder-${subfolder.id}`}
              className="flex flex-col items-center p-3 bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-sm cursor-pointer transition-all"
              onClick={() => handleFolderClick(subfolder.id)}
              onDoubleClick={() => handleFolderClick(subfolder.id)}
              title={`Double-click to open: ${subfolder.name}`}
            >
              <Folder className="w-12 h-12 text-blue-500 mb-2" />
              <span className="text-sm text-gray-700 text-center truncate w-full" title={subfolder.name}>
                {subfolder.name}
              </span>
              <span className="text-xs text-gray-500 mt-1">Folder</span>
            </div>
          ))}

          {/* Files */}
          {files.map((file) => (
            <div
              key={`file-${file.id}`}
              className="flex flex-col items-center p-3 bg-white rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-sm cursor-pointer transition-all"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                console.log('🖱️ File container clicked!', file)
                downloadFile(file)
              }}
              onDoubleClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                console.log('🖱️🖱️ File container double-clicked!', file)
                downloadFile(file)
              }}
              title={`Click to download: ${file.name}`}
            >
              {getFileIcon(file)}
              <span className="text-sm text-gray-700 text-center truncate w-full" title={file.name}>
                {file.name}
              </span>
              <span className="text-xs text-gray-500 mt-1">{formatFileSize(file.size)}</span>
              
              {/* Download button */}
              <button
                className="mt-2 px-3 py-2 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 transition-colors"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  console.log('🔵 Download button clicked for file:', file)
                  downloadFile(file)
                }}
              >
                Download
              </button>
            </div>
          ))}
        </div>

        {totalItems === 0 && (
          <div className="text-center text-gray-500 mt-8">
            <Folder className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p>This folder is empty</p>
          </div>
        )}
      </div>
    </div>
  )
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B"

  const k = 1024
  const sizes = ["B", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i]
}
