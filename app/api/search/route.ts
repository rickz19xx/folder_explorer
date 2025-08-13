import { NextResponse } from "next/server"
import pool from "@/lib/database"
import type { Folder, File, ApiResponse } from "@/lib/types"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q")

    if (!query || query.trim().length === 0) {
      const response: ApiResponse<{ folders: Folder[]; files: File[] }> = {
        success: true,
        data: { folders: [], files: [] },
      }
      return NextResponse.json(response)
    }

    const searchTerm = `%${query.trim()}%`

    const [folderRows] = await pool.execute<any[]>(
      "SELECT id, name, parent_id, path, created_at FROM folders WHERE name LIKE ? ORDER BY name LIMIT 50",
      [searchTerm],
    )

    const [fileRows] = await pool.execute<any[]>(
      "SELECT id, name, folder_id, size, extension, created_at FROM files WHERE name LIKE ? ORDER BY name LIMIT 50",
      [searchTerm],
    )

    const response: ApiResponse<{ folders: Folder[]; files: File[] }> = {
      success: true,
      data: {
        folders: folderRows as Folder[],
        files: fileRows as File[],
      },
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("Database error:", error)
    const response: ApiResponse<never> = {
      success: false,
      error: "Search failed",
    }
    return NextResponse.json(response, { status: 500 })
  }
}
