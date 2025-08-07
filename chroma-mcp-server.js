#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { ChromaClient } from "chromadb";

const server = new Server(
  {
    name: "chroma-mcp-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Initialize ChromaDB client with proper configuration
const client = new ChromaClient({
  host: "localhost",
  port: 8000,
  ssl: false
});

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_memory_core_collections",
        description: "List all collections in ChromaDB",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "get_memory_core_memories",
        description: "Retrieve memories from the memory-core collection",
        inputSchema: {
          type: "object",
          properties: {
            limit: {
              type: "number",
              description: "Maximum number of memories to retrieve (default: 100)",
            },
            where: {
              type: "object",
              description: "Filter conditions for the query",
            },
            include: {
              type: "array",
              items: { type: "string" },
              description: "What to include in the results (metadatas, documents, embeddings)",
            },
          },
        },
      },
      {
        name: "search_memory_core",
        description: "Search for specific memories in the memory-core collection",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "Search query text",
            },
            limit: {
              type: "number",
              description: "Maximum number of results to return (default: 10)",
            },
            where: {
              type: "object",
              description: "Filter conditions for the search",
            },
          },
          required: ["query"],
        },
      },
      {
        name: "setup_chroma_connection",
        description: "Test and setup ChromaDB connection with different configurations",
        inputSchema: {
          type: "object",
          properties: {
            host: {
              type: "string",
              description: "ChromaDB host (default: localhost)",
            },
            port: {
              type: "number",
              description: "ChromaDB port (default: 8000)",
            },
            ssl: {
              type: "boolean",
              description: "Use SSL connection (default: false)",
            },
          },
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  try {
    if (request.params.name === "setup_chroma_connection") {
      const host = request.params.host || "localhost";
      const port = request.params.port || 8000;
      const ssl = request.params.ssl || false;
      
      try {
        const testClient = new ChromaClient({
          host: host,
          port: port,
          ssl: ssl
        });
        
        const collections = await testClient.listCollections();
        return {
          content: [
            {
              type: "text",
              text: `✅ Successfully connected to ChromaDB at ${host}:${port}\nAvailable collections: ${collections.map(c => c.name).join(", ")}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `❌ Failed to connect to ChromaDB at ${host}:${port}\nError: ${error.message}\n\nTo start ChromaDB:\n1. Install: pip install chromadb\n2. Run: chroma run --host localhost --port 8000\n3. Or use Docker: docker run -p 8000:8000 chromadb/chroma\n4. Or use hosted version at https://cloud.trychroma.com/`,
            },
          ],
        };
      }
    }

    if (request.params.name === "get_memory_core_collections") {
      const collections = await client.listCollections();
      return {
        content: [
          {
            type: "text",
            text: `Available collections: ${collections.map(c => c.name).join(", ")}`,
          },
        ],
      };
    }

    if (request.params.name === "get_memory_core_memories") {
      const collection = await client.getCollection({
        name: "memory-core"
      });

      const limit = request.params.limit || 100;
      const where = request.params.where || {};
      const include = request.params.include || ["metadatas", "documents"];

      const result = await collection.get({
        limit: limit,
        where: where,
        include: include,
      });

      return {
        content: [
          {
            type: "text",
            text: `Retrieved ${result.ids.length} memories from memory-core collection:\n\n${JSON.stringify(result, null, 2)}`,
          },
        ],
      };
    }

    if (request.params.name === "search_memory_core") {
      const collection = await client.getCollection({
        name: "memory-core"
      });

      const query = request.params.query;
      const limit = request.params.limit || 10;
      const where = request.params.where || {};

      const result = await collection.query({
        queryTexts: [query],
        nResults: limit,
        where: where,
        include: ["metadatas", "documents", "distances"],
      });

      return {
        content: [
          {
            type: "text",
            text: `Search results for "${query}":\n\n${JSON.stringify(result, null, 2)}`,
          },
        ],
      };
    }

    throw new Error(`Unknown tool: ${request.params.name}`);
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error: ${error.message}`,
        },
      ],
    };
  }
});

const transport = new StdioServerTransport();
server.connect(transport);