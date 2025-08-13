import { NextResponse } from "next/server"
import pool from "@/lib/database"
import type { Folder, TreeNode, ApiResponse } from "@/lib/types"

export async function GET() {
  try {
    const [rows] = await pool.execute<any[]>("SELECT id, name, parent_id, path, created_at FROM folders ORDER BY path")

    const folders = rows as Folder[]
    const tree = buildTree(folders)

    const response: ApiResponse<TreeNode[]> = {
      success: true,
      data: tree,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("Database error:", error)
    const response: ApiResponse<never> = {
      success: false,
      error: "Failed to fetch folders",
    }
    return NextResponse.json(response, { status: 500 })
  }
}

function buildTree(folders: Folder[]): TreeNode[] {
  const folderMap = new Map<number, TreeNode>()
  const rootFolders: TreeNode[] = []

  folders.forEach((folder) => {
    folderMap.set(folder.id, {
      ...folder,
      children: [],
      isExpanded: false,
    })
  })

  folders.forEach((folder) => {
    const node = folderMap.get(folder.id)!

    if (folder.parent_id === null) {
      rootFolders.push(node)
    } else {
      const parent = folderMap.get(folder.parent_id)
      if (parent) {
        parent.children.push(node)
      }
    }
  })

  return rootFolders
}
