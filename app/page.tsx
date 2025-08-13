"use client"

import { useState, useEffect } from "react"
import FolderTree from "@/components/FolderTree"
import FolderContents from "@/components/FolderContents"
import SearchBar from "@/components/SearchBar"
import type { TreeNode, FolderWithFiles, Folder, File } from "@/lib/types"
import { ApiResponse } from "@/lib/types"

export default function WindowsExplorer() {
  const [folders, setFolders] = useState<TreeNode[]>([])
  const [selectedFolderId, setSelectedFolderId] = useState<number | null>(null)
  const [folderContents, setFolderContents] = useState<FolderWithFiles | null>(null)
  const [loading, setLoading] = useState(true)
  const [contentsLoading, setContentsLoading] = useState(false)
  const [searchResults, setSearchResults] = useState<{ folders: Folder[]; files: File[] }>({ folders: [], files: [] })

  useEffect(() => {
    loadFolders()
  }, [])

  const loadFolders = async () => {
    try {
      console.log('🔄 Loading folders...')
      const response = await fetch("/api/folders")
      console.log('📡 API response:', response)
      
      const result = await response.json() as ApiResponse<TreeNode[]>
      console.log('📦 API result:', result)

      if (result.success) {
        console.log('✅ Setting folders:', result.data)
        setFolders(result.data!)
      } else {
        console.error('❌ API error:', result.error)
      }
    } catch (error) {
      console.error("❌ Failed to load folders:", error)
    } finally {
      setLoading(false)
    }
  }

  const loadFolderContents = async (folderId: number) => {
    setContentsLoading(true)
    try {
      const response = await fetch(`/api/folders/${folderId}`)
      const result = await response.json() as ApiResponse<FolderWithFiles>

      if (result.success) {
        setFolderContents(result.data!)
      }
    } catch (error) {
      console.error("Failed to load folder contents:", error)
    } finally {
      setContentsLoading(false)
    }
  }

  const handleFolderSelect = (folderId: number) => {
    setSelectedFolderId(folderId)
    loadFolderContents(folderId)
  }

  const handleToggleExpand = (folderId: number) => {
    const updateExpanded = (nodes: TreeNode[]): TreeNode[] => {
      return nodes.map((node) => {
        if (node.id === folderId) {
          return { ...node, isExpanded: !node.isExpanded }
        }
        if (node.children.length > 0) {
          return { ...node, children: updateExpanded(node.children) }
        }
        return node
      })
    }

    setFolders(updateExpanded(folders))
  }

  const handleSearchResults = (results: { folders: Folder[]; files: File[] }) => {
    setSearchResults(results)
  }

  const handleFileUploaded = () => {
    if (selectedFolderId) {
      loadFolderContents(selectedFolderId)
    }
  }

  const handleFileOpen = (file: File) => {
    console.log('Opening file:', file)
    
    if (file.extension) {
      switch (file.extension.toLowerCase()) {
        case 'txt':
        case 'md':
        case 'json':
        case 'js':
        case 'ts':
        case 'jsx':
        case 'tsx':
        case 'css':
        case 'html':
          console.log(`Opening text file: ${file.name}`)
          break
        case 'jpg':
        case 'jpeg':
        case 'png':
        case 'gif':
        case 'svg':
          console.log(`Opening image file: ${file.name}`)
          break
        case 'pdf':
          console.log(`Opening PDF file: ${file.name}`)
          break
        default:
          console.log(`File: ${file.name}\nSize: ${file.size} bytes\nExtension: ${file.extension}`)
      }
    } else {
      console.log(`File: ${file.name}\nSize: ${file.size} bytes\nNo extension`)
    }
  }

  const hasSearchResults = searchResults.folders.length > 0 || searchResults.files.length > 0

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading Folder Explorer...</div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-gray-800">Folder Explorer</h1>
          <div className="w-96">
            <SearchBar 
              onSearchResults={handleSearchResults} 
              currentFolderId={selectedFolderId}
              onFileUploaded={handleFileUploaded} 
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Folder Tree */}
        <div className="w-80 flex-shrink-0">
          <FolderTree
            folders={folders}
            selectedFolderId={selectedFolderId}
            onFolderSelect={handleFolderSelect}
            onToggleExpand={handleToggleExpand}
          />
        </div>

        {/* Right Panel - Folder Contents or Search Results */}
        <div className="flex-1">
          {hasSearchResults ? (
            <div className="h-full bg-gray-50">
              <div className="p-4 border-b border-gray-200 bg-white">
                <h2 className="text-lg font-semibold text-gray-800">Search Results</h2>
                <p className="text-sm text-gray-600">
                  Found {searchResults.folders.length + searchResults.files.length} items
                </p>
              </div>
              <div className="p-4 overflow-auto" style={{ height: "calc(100% - 80px)" }}>
                <div className="space-y-6">
                  {searchResults.folders.length > 0 && (
                    <div>
                      <h3 className="text-md font-medium text-gray-700 mb-3">Folders</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                        {searchResults.folders.map((folder) => (
                          <div
                            key={folder.id}
                            className="flex items-center p-3 bg-white rounded-lg border border-gray-200 hover:border-blue-300 cursor-pointer"
                            onClick={() => handleFolderSelect(folder.id)}
                          >
                            <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center mr-3">📁</div>
                            <div>
                              <div className="text-sm font-medium text-gray-800">{folder.name}</div>
                              <div className="text-xs text-gray-500">{folder.path}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.files.length > 0 && (
                    <div>
                      <h3 className="text-md font-medium text-gray-700 mb-3">Files</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                        {searchResults.files.map((file) => (
                          <div
                            key={file.id}
                            className="flex items-center p-3 bg-white rounded-lg border border-gray-200 hover:border-gray-300"
                          >
                            <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center mr-3">📄</div>
                            <div>
                              <div className="text-sm font-medium text-gray-800">{file.name}</div>
                              <div className="text-xs text-gray-500">{file.extension || 'No extension'}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <FolderContents 
              folderData={folderContents} 
              loading={contentsLoading}
              onFolderSelect={handleFolderSelect}
              onFileOpen={handleFileOpen}
            />
          )}
        </div>
      </div>
    </div>
  )
}
