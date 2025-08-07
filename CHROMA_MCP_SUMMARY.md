# ChromaDB MCP Server for Memory-Core Collection

## Overview

I've created a complete MCP (Model Context Protocol) server setup that allows you to access ChromaDB memories from the `memory-core` collection using MCP tools. The setup includes:

1. **ChromaDB MCP Server** (`chroma-mcp-server.js`) - Main MCP server with tools to access ChromaDB
2. **Test Script** (`test-chroma.js`) - To test ChromaDB connectivity
3. **Setup Script** (`start-chroma.sh`) - To install and start ChromaDB server
4. **Documentation** (`README-chroma-mcp.md`) - Complete setup and usage instructions

## Available MCP Tools

### 1. `setup_chroma_connection`
Test and setup ChromaDB connection with different configurations.

**Parameters:**
- `host` (string): ChromaDB host (default: localhost)
- `port` (number): ChromaDB port (default: 8000)
- `ssl` (boolean): Use SSL connection (default: false)

### 2. `get_memory_core_collections`
List all collections in ChromaDB.

### 3. `get_memory_core_memories`
Retrieve memories from the memory-core collection.

**Parameters:**
- `limit` (number): Maximum number of memories to retrieve (default: 100)
- `where` (object): Filter conditions for the query
- `include` (array): What to include in the results (metadatas, documents, embeddings)

### 4. `search_memory_core`
Search for specific memories in the memory-core collection.

**Parameters:**
- `query` (string): Search query text (required)
- `limit` (number): Maximum number of results to return (default: 10)
- `where` (object): Filter conditions for the search

## Quick Start

### Step 1: Start ChromaDB Server

Choose one of these options:

**Option A: Using the setup script**
```bash
./start-chroma.sh
```

**Option B: Manual installation**
```bash
pip3 install chromadb
chroma run --host localhost --port 8000
```

**Option C: Docker (if available)**
```bash
docker run -d --name chromadb -p 8000:8000 chromadb/chroma
```

**Option D: Hosted ChromaDB**
Use https://cloud.trychroma.com/ and update connection parameters

### Step 2: Test Connection

Run the test script to verify ChromaDB is accessible:
```bash
node test-chroma.js
```

### Step 3: Use MCP Tools

Once ChromaDB is running, you can use the MCP tools to:

1. **Test connection**:
   ```json
   {
     "name": "setup_chroma_connection",
     "params": {
       "host": "localhost",
       "port": 8000,
       "ssl": false
     }
   }
   ```

2. **Get all memories from memory-core**:
   ```json
   {
     "name": "get_memory_core_memories",
     "params": {
       "limit": 50,
       "include": ["metadatas", "documents"]
     }
   }
   ```

3. **Search for specific memories**:
   ```json
   {
     "name": "search_memory_core",
     "params": {
       "query": "user preferences",
       "limit": 10
     }
   }
   ```

## Files Created

1. **`chroma-mcp-server.js`** - Main MCP server with ChromaDB integration
2. **`test-chroma.js`** - Test script for ChromaDB connectivity
3. **`start-chroma.sh`** - Automated setup script for ChromaDB
4. **`README-chroma-mcp.md`** - Detailed documentation
5. **`CHROMA_MCP_SUMMARY.md`** - This summary file

## Dependencies

- Node.js with ES modules support
- `@modelcontextprotocol/sdk` (already installed)
- `chromadb` (JavaScript client, already installed)

## Troubleshooting

1. **Connection failed**: Ensure ChromaDB server is running on the specified host and port
2. **memory-core collection not found**: The collection may not exist or may have a different name
3. **SSL errors**: Set `ssl: false` for local development
4. **Permission errors**: Use `--break-system-packages` or `--user` flag with pip

## Next Steps

1. Start a ChromaDB server using one of the provided options
2. Use the `setup_chroma_connection` tool to test the connection
3. Use the other tools to access and search memories in the `memory-core` collection
4. Integrate the MCP server with your MCP client application

The MCP server is now ready to load Chroma memories from the `memory-core` collection using MCP tools!