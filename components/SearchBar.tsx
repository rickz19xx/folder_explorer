"use client"

import { useState, useEffect, useRef } from "react"
import { Search, X, Upload, File } from "lucide-react"
import type { Folder, File as FileType } from "@/lib/types"

interface SearchBarProps {
  onSearchResults: (results: { folders: Folder[]; files: FileType[] }) => void
  currentFolderId?: number | null
  onFileUploaded?: () => void
}

export default function SearchBar({ onSearchResults, currentFolderId, onFileUploaded }: SearchBarProps) {
  const [query, setQuery] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query.trim()) {
        performSearch(query.trim())
      } else {
        onSearchResults({ folders: [], files: [] })
      }
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [query])

  const performSearch = async (searchQuery: string) => {
    setIsSearching(true)
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`)
      const result = await response.json()

      if (result.success) {
        onSearchResults(result.data)
      }
    } catch (error) {
      console.error("Search error:", error)
    } finally {
      setIsSearching(false)
    }
  }

  const clearSearch = () => {
    setQuery("")
    onSearchResults({ folders: [], files: [] })
  }

  const handleUploadClick = () => {
    if (!currentFolderId) {
      alert("Please open a folder first to upload files")
      return
    }
    fileInputRef.current?.click()
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0 || !currentFolderId) return

    setIsUploading(true)
    setUploadProgress(0)

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        if (file) {
          await uploadSingleFile(file, currentFolderId)
          setUploadProgress(((i + 1) / files.length) * 100)
        }
      }

      alert(`Successfully uploaded ${files.length} file(s)!`)
      if (onFileUploaded) {
        onFileUploaded()
      }
    } catch (error) {
      console.error("Upload error:", error)
      alert("Failed to upload file(s). Please try again.")
    } finally {
      setIsUploading(false)
      setUploadProgress(0)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const uploadSingleFile = async (file: File, folderId: number) => {
    if (!file) return
    
    const formData = new FormData()
    formData.append("file", file)
    formData.append("folderId", folderId.toString())

    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    })

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`)
    }

    return response.json()
  }

  return (
    <div className="flex items-center gap-3">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search folders and files..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        {query && (
          <button
            onClick={clearSearch}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        {isSearching && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
          </div>
        )}
      </div>

      <div className="relative">
        <button
          onClick={handleUploadClick}
          disabled={isUploading || !currentFolderId}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            currentFolderId
              ? "bg-blue-500 text-white hover:bg-blue-600 disabled:bg-blue-300 cursor-pointer"
              : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
          title={currentFolderId ? "Upload files to current folder" : "Please open a folder first"}
        >
          <Upload className="w-4 h-4" />
          <span className="hidden sm:inline">Upload</span>
        </button>

        {isUploading && (
          <div className="absolute -bottom-8 left-0 right-0 bg-blue-100 border border-blue-200 rounded-lg p-2 text-xs text-blue-800">
            <div className="flex items-center gap-2">
              <div className="w-full bg-blue-200 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              <span>{Math.round(uploadProgress)}%</span>
            </div>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={handleFileUpload}
        className="hidden"
        accept="*/*"
      />
    </div>
  )
}
