# Folder Explorer

## Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8.0+
- XAMPP (for development)

### Installation

1. **Clone & Install**
   ```bash
   git clone <repository-url>
   cd folder_explorer
   npm install or npm install --legacy-peer-deps
   ```

2. **Environment Setup**
   ```bash
   # Create .env file
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=folder_explorer
   ```

3. **Database Setup**
   ```bash
   # Create database
   CREATE DATABASE folder_explorer;
   
   # Import SQL
   Import file folder_explorer.sql
   ```

4. **Start Development**
   ```bash
   npm run dev
   ```
   
   Open [http://localhost:3000](http://localhost:3000)

## Technical Architecture

### **Frontend**
- **Framework**: Vue 3 with Composition API
- **Styling**: Tailwind CSS v4
- **Features**: Custom folder tree display (built from scratch)

### **Backend**
- **Framework**: Next.js 14 with TypeScript
- **Runtime**: Node.js
- **API**: RESTful endpoints with proper HTTP methods

### **Database**
- **Type**: MySQL 8.0+
- **Schema**: Hierarchical folder structure with unlimited levels
- **Features**: Foreign key relationships, proper indexing

## API Endpoints

### **Folder Management**
- `GET /api/folders` - Get complete folder tree
- `GET /api/folders/[id]` - Get folder contents (subfolders + files)

### **File Management**
- `GET /api/files/[id]/download` - Download file
- `POST /api/upload` - Upload file to specific folder

### **Search**
- `GET /api/search` - Search files and folders

## Core Functionality

### **Windows Explorer-like Interface**
- **Left Panel**: Hierarchical folder tree with unlimited levels
- **Right Panel**: Direct subfolders and files of selected folder
- **Navigation**: Click folders to expand/collapse and view contents

### **Folder Structure**
- **Unlimited Subfolders**: Each folder can have unlimited subfolders
- **Unlimited Levels**: Deep nesting supported (e.g., Documents/Projects/Web/Vue/Components)
- **Real-time Updates**: Dynamic loading and refresh capabilities

## Development

```bash
npm run dev      # Development server (port 3000)
npm run build    # Production build
npm run start    # Production server
```

*Technical Test Submission - Windows Explorer Application* 