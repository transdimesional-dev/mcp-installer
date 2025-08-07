# ChromaDB MCP Server

This MCP server allows you to access ChromaDB collections, specifically the `memory-core` collection, through MCP tools.

## Setup Instructions

### Option 1: Local ChromaDB Server

1. **Install ChromaDB**:
   ```bash
   pip install chromadb
   ```

2. **Start ChromaDB server**:
   ```bash
   chroma run --host localhost --port 8000
   ```

### Option 2: Docker (if available)

```bash
docker run -d --name chromadb -p 8000:8000 chromadb/chroma
```

### Option 3: Hosted ChromaDB

Use the hosted version at https://cloud.trychroma.com/ and update the connection parameters in the MCP server.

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

## Usage Examples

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

## Troubleshooting

1. **Connection failed**: Make sure ChromaDB server is running on the specified host and port
2. **memory-core collection not found**: The collection may not exist or may have a different name
3. **SSL errors**: Set `ssl: false` for local development

## Next Steps

1. Start a ChromaDB server using one of the options above
2. Use the `setup_chroma_connection` tool to test the connection
3. Use the other tools to access and search memories in the `memory-core` collection