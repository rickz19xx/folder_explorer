"use client"

import type React from "react"
import { ChevronRight, ChevronDown, Folder, FolderOpen } from "lucide-react"
import type { TreeNode } from "@/lib/types"

interface FolderTreeProps {
  folders: TreeNode[]
  selectedFolderId: number | null
  onFolderSelect: (folderId: number) => void
  onToggleExpand: (folderId: number) => void
}

export default function FolderTree({ folders, selectedFolderId, onFolderSelect, onToggleExpand }: FolderTreeProps) {
  return (
    <div className="h-full overflow-auto bg-white border-r border-gray-200">
      <div className="p-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Folders</h2>
        <div className="space-y-1">
          {folders.map((folder) => (
            <TreeNodeComponent
              key={folder.id}
              node={folder}
              selectedFolderId={selectedFolderId}
              onFolderSelect={onFolderSelect}
              onToggleExpand={onToggleExpand}
              level={0}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

interface TreeNodeComponentProps {
  node: TreeNode
  selectedFolderId: number | null
  onFolderSelect: (folderId: number) => void
  onToggleExpand: (folderId: number) => void
  level: number
}

function TreeNodeComponent({ node, selectedFolderId, onFolderSelect, onToggleExpand, level }: TreeNodeComponentProps) {
  const hasChildren = node.children.length > 0
  const isSelected = selectedFolderId === node.id
  const isExpanded = node.isExpanded

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (hasChildren) {
      onToggleExpand(node.id)
    }
  }

  const handleSelect = () => {
    onFolderSelect(node.id)
  }

  return (
    <div>
      <div
        className={`flex items-center py-1 px-2 rounded cursor-pointer hover:bg-gray-100 ${
          isSelected ? "bg-blue-100 text-blue-800" : "text-gray-700"
        }`}
        style={{ paddingLeft: `${level * 20 + 8}px` }}
        onClick={handleSelect}
      >
        <div className="flex items-center justify-center w-4 h-4 mr-1" onClick={handleToggle}>
          {hasChildren ? (
            isExpanded ? (
              <ChevronDown className="w-3 h-3" />
            ) : (
              <ChevronRight className="w-3 h-3" />
            )
          ) : (
            <div className="w-3 h-3" />
          )}
        </div>

        <div className="flex items-center mr-2">
          {isExpanded && hasChildren ? (
            <FolderOpen className="w-4 h-4 text-blue-500" />
          ) : (
            <Folder className="w-4 h-4 text-blue-500" />
          )}
        </div>

        <span className="text-sm truncate">{node.name}</span>
      </div>

      {isExpanded && hasChildren && (
        <div>
          {node.children.map((child) => (
            <TreeNodeComponent
              key={child.id}
              node={child}
              selectedFolderId={selectedFolderId}
              onFolderSelect={onFolderSelect}
              onToggleExpand={onToggleExpand}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  )
}
