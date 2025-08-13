import { NextResponse } from "next/server"
import pool from "@/lib/database"

export async function GET() {
  try {
    console.log('🧪 Testing database connection...')
    
    const [folders] = await pool.execute<any[]>("SELECT COUNT(*) as count FROM folders")
    const [files] = await pool.execute<any[]>("SELECT COUNT(*) as count FROM files")
    
    console.log(`📊 Database stats: ${folders[0].count} folders, ${files[0].count} files`)
    
    const [folderRows] = await pool.execute<any[]>("SELECT * FROM folders LIMIT 3")
    const [fileRows] = await pool.execute<any[]>("SELECT * FROM files LIMIT 3")
    
    return NextResponse.json({
      success: true,
      message: 'Database connection successful',
      stats: {
        folders: folders[0].count,
        files: files[0].count
      },
      sampleFolders: folderRows,
      sampleFiles: fileRows
    })
    
  } catch (error) {
    console.error('❌ Database test failed:', error)
    return NextResponse.json({
      success: false,
      error: 'Database connection failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
} 