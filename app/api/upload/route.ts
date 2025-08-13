import { NextRequest, NextResponse } from "next/server"
import pool from "@/lib/database"
import { writeFile, mkdir } from "fs/promises"
import { join } from "path"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const folderId = formData.get("folderId") as string

    if (!file || !folderId) {
      return NextResponse.json(
        { success: false, error: "File and folder ID are required" },
        { status: 400 }
      )
    }

    const folderIdNum = parseInt(folderId)
    if (isNaN(folderIdNum)) {
      return NextResponse.json(
        { success: false, error: "Invalid folder ID" },
        { status: 400 }
      )
    }

    const fileName = file.name
    const fileSize = file.size
    const fileExtension = fileName.split('.').pop() || null
    
    const timestamp = Date.now()
    const uniqueFileName = `${timestamp}_${fileName}`
    const uploadPath = join(process.cwd(), 'uploads', uniqueFileName)

    await mkdir(join(process.cwd(), 'uploads'), { recursive: true })

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    
    await writeFile(uploadPath, buffer)
    console.log(`💾 File saved to disk: ${uploadPath}`)

    const connection = await pool.getConnection()

    try {
      await connection.beginTransaction()

      const [result] = await connection.execute(
        "INSERT INTO files (name, folder_id, size, extension, file_path, created_at) VALUES (?, ?, ?, ?, ?, NOW())",
        [fileName, folderIdNum, fileSize, fileExtension, uniqueFileName]
      )

      const fileId = (result as any).insertId

      await connection.commit()

      console.log(`✅ File uploaded successfully: ${fileName} (ID: ${fileId})`)

      return NextResponse.json({
        success: true,
        data: {
          id: fileId,
          name: fileName,
          folder_id: folderIdNum,
          size: fileSize,
          extension: fileExtension,
          file_path: uniqueFileName,
          created_at: new Date().toISOString()
        }
      })

    } catch (error) {
      await connection.rollback()
      throw error
    } finally {
      connection.release()
    }

  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json(
      { success: false, error: "Failed to upload file" },
      { status: 500 }
    )
  }
} 