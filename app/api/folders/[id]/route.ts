import { NextResponse } from "next/server"
import pool from "@/lib/database"
import type { Folder, File, FolderWithFiles, ApiResponse } from "@/lib/types"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const folderId = Number.parseInt(params.id)

    const [folderRows] = await pool.execute<any[]>(
      "SELECT id, name, parent_id, path, created_at FROM folders WHERE id = ?",
      [folderId],
    )

    if (folderRows.length === 0) {
      const response: ApiResponse<never> = {
        success: false,
        error: "Folder not found",
      }
      return NextResponse.json(response, { status: 404 })
    }

    const folder = folderRows[0] as Folder

    const [subfolderRows] = await pool.execute<any[]>(
      "SELECT id, name, parent_id, path, created_at FROM folders WHERE parent_id = ? ORDER BY name",
      [folderId],
    )

    const [fileRows] = await pool.execute<any[]>(
      "SELECT id, name, folder_id, size, extension, created_at FROM files WHERE folder_id = ? ORDER BY name",
      [folderId],
    )

    const folderWithFiles: FolderWithFiles = {
      ...folder,
      subfolders: subfolderRows as Folder[],
      files: fileRows as File[],
    }

    const response: ApiResponse<FolderWithFiles> = {
      success: true,
      data: folderWithFiles,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("Database error:", error)
    const response: ApiResponse<never> = {
      success: false,
      error: "Failed to fetch folder contents",
    }
    return NextResponse.json(response, { status: 500 })
  }
}
