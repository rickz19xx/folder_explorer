import { NextResponse } from "next/server"
import pool from "@/lib/database"
import { readFile } from "fs/promises"
import { existsSync } from "fs"
import { join } from "path"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    console.log('📥 Download request received for file ID:', params.id)
    const fileId = Number.parseInt(params.id)
    console.log('🔢 Parsed file ID:', fileId)

    const [fileRows] = await pool.execute<any[]>(
      "SELECT id, name, folder_id, size, extension, file_path, created_at FROM files WHERE id = ?",
      [fileId],
    )
    console.log('📊 Database query result:', fileRows)

    if (fileRows.length === 0) {
      console.log('❌ File not found in database')
      return NextResponse.json({ error: "File not found" }, { status: 404 })
    }

    const file = fileRows[0]
    console.log('📄 File found:', file)

    let fileContent: Buffer | string
    let contentType: string
    let fileName: string

    if (file.file_path) {
      const filePath = join(process.cwd(), 'uploads', file.file_path)
      console.log('📁 Attempting to read file from:', filePath)
      
      if (existsSync(filePath)) {
        try {
          fileContent = await readFile(filePath)
          console.log('✅ File read from disk successfully, size:', fileContent.length)
          
          if (file.extension) {
            const ext = file.extension.toLowerCase()
            if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(ext)) {
              contentType = `image/${ext === 'jpg' ? 'jpeg' : ext}`
            } else if (['pdf'].includes(ext)) {
              contentType = 'application/pdf'
            } else if (['txt', 'md', 'json', 'js', 'ts', 'jsx', 'tsx', 'css', 'html', 'xml'].includes(ext)) {
              contentType = 'text/plain'
            } else {
              contentType = 'application/octet-stream'
            }
          } else {
            contentType = 'application/octet-stream'
          }
          
          fileName = file.name
          
        } catch (readError) {
          console.error('❌ Error reading file from disk:', readError)
          fileContent = `Error reading file: ${file.name}\nSize: ${file.size} bytes\nExtension: ${file.extension || 'None'}\nCreated: ${file.created_at}\n\nFile exists but could not be read from disk.`
          contentType = 'text/plain'
          fileName = file.name
        }
      } else {
        console.log('❌ File not found on disk, using demo content')
        fileContent = `File not found on disk: ${file.name}\nSize: ${file.size} bytes\nExtension: ${file.extension || 'None'}\nCreated: ${file.created_at}\n\nThis file was uploaded but the physical file is missing.`
        contentType = 'text/plain'
        fileName = file.name
      }
    } else {
      console.log('❌ No file_path in database, using demo content')
      fileContent = `No file path: ${file.name}\nSize: ${file.size} bytes\nExtension: ${file.extension || 'None'}\nCreated: ${file.created_at}\n\nThis file has no file path stored in the database.`
      contentType = 'text/plain'
      fileName = file.name
    }
    
    console.log('📝 File content prepared, length:', fileContent.length)
    console.log('📋 Content type:', contentType)
    console.log('📁 File name:', fileName)
    
    const response = new NextResponse(fileContent, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${fileName}"`,
        'Content-Length': fileContent.length.toString(),
        'Cache-Control': 'no-cache',
      },
    })
    console.log('✅ Download response created successfully')
    return response
  } catch (error) {
    console.error("❌ Download error:", error)
    return NextResponse.json({ 
      error: "Failed to download file",
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
} 