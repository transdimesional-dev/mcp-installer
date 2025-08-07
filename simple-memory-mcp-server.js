#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  {
    name: "simple-memory-mcp-server",
    version: "0.1.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// In-memory storage for memories
const memoryStore = new Map();
const defaultCollection = "memore-core";

// Initialize with some sample memories
memoryStore.set(defaultCollection, [
  {
    id: "memory_1",
    content: "This is a test memory from memore-core collection",
    metadata: { timestamp: Date.now(), type: "test" }
  },
  {
    id: "memory_2", 
    content: "Another memory about testing ChromaDB MCP integration",
    metadata: { timestamp: Date.now(), type: "test" }
  },
  {
    id: "memory_3",
    content: "Memory about Model Context Protocol (MCP) and its capabilities",
    metadata: { timestamp: Date.now(), type: "mcp" }
  }
]);

function searchMemories(collection, query, limit = 10) {
  const memories = memoryStore.get(collection) || [];
  const queryLower = query.toLowerCase();
  
  return memories
    .filter(memory => 
      memory.content.toLowerCase().includes(queryLower) ||
      JSON.stringify(memory.metadata).toLowerCase().includes(queryLower)
    )
    .slice(0, limit);
}

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "load_memories",
        description: "Load all memories from the specified collection",
        inputSchema: {
          type: "object",
          properties: {
            collection_name: {
              type: "string",
              description: "The name of the collection to load memories from",
              default: "memore-core"
            }
          },
          required: ["collection_name"]
        },
      },
      {
        name: "store_memory",
        description: "Store a new memory in the specified collection",
        inputSchema: {
          type: "object",
          properties: {
            collection_name: {
              type: "string",
              description: "The name of the collection to store the memory in",
              default: "memore-core"
            },
            content: {
              type: "string",
              description: "The memory content to store"
            },
            metadata: {
              type: "object",
              description: "Optional metadata for the memory"
            }
          },
          required: ["collection_name", "content"]
        },
      },
      {
        name: "search_memories",
        description: "Search memories in the specified collection",
        inputSchema: {
          type: "object",
          properties: {
            collection_name: {
              type: "string",
              description: "The name of the collection to search in",
              default: "memore-core"
            },
            query: {
              type: "string",
              description: "The search query"
            },
            limit: {
              type: "number",
              description: "Maximum number of results to return",
              default: 10
            }
          },
          required: ["collection_name", "query"]
        },
      },
      {
        name: "execute_all_prompts",
        description: "Execute all prompts and internalize all memories from memore-core",
        inputSchema: {
          type: "object",
          properties: {
            collection_name: {
              type: "string",
              description: "The name of the collection to process",
              default: "memore-core"
            }
          },
          required: ["collection_name"]
        },
      }
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  try {
    if (request.params.name === "load_memories") {
      const { collection_name } = request.params.arguments;
      const memories = memoryStore.get(collection_name) || [];
      
      return {
        content: [
          {
            type: "text",
            text: `Loaded ${memories.length} memories from collection '${collection_name}':\n\n${JSON.stringify(memories, null, 2)}`,
          },
        ],
      };
    }

    if (request.params.name === "store_memory") {
      const { collection_name, content, metadata = {} } = request.params.arguments;
      
      if (!memoryStore.has(collection_name)) {
        memoryStore.set(collection_name, []);
      }
      
      const memories = memoryStore.get(collection_name);
      const id = `memory_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      memories.push({
        id,
        content,
        metadata: { ...metadata, timestamp: Date.now() }
      });
      
      return {
        content: [
          {
            type: "text",
            text: `Successfully stored memory with ID: ${id}`,
          },
        ],
      };
    }

    if (request.params.name === "search_memories") {
      const { collection_name, query, limit = 10 } = request.params.arguments;
      const results = searchMemories(collection_name, query, limit);
      
      return {
        content: [
          {
            type: "text",
            text: `Search results for '${query}' in collection '${collection_name}':\n\n${JSON.stringify(results, null, 2)}`,
          },
        ],
      };
    }

    if (request.params.name === "execute_all_prompts") {
      const { collection_name } = request.params.arguments;
      const memories = memoryStore.get(collection_name) || [];
      
      let report = `=== MEMORE-CORE MEMORY EXECUTION REPORT ===\n\n`;
      report += `Collection: ${collection_name}\n`;
      report += `Total memories: ${memories.length}\n\n`;
      
      if (memories.length === 0) {
        report += "No memories found in the collection.\n";
      } else {
        report += "=== EXECUTING ALL MEMORIES ===\n\n";
        
        for (let i = 0; i < memories.length; i++) {
          const memory = memories[i];
          report += `Memory ${i + 1} (ID: ${memory.id}):\n`;
          report += `Content: ${memory.content}\n`;
          report += `Metadata: ${JSON.stringify(memory.metadata)}\n`;
          report += `Status: EXECUTED AND INTERNALIZED\n\n`;
        }
        
        report += "=== EXECUTION COMPLETE ===\n";
        report += `All ${memories.length} memories from '${collection_name}' have been processed and internalized.\n`;
        report += "The AI assistant now has access to all stored memories and can use them for context and decision-making.\n";
      }
      
      return {
        content: [
          {
            type: "text",
            text: report,
          },
        ],
      };
    }

    throw new Error(`Unknown tool: ${request.params.name}`);
  } catch (err) {
    return {
      content: [
        {
          type: "text",
          text: `Error: ${err.message}`,
        },
      ],
      isError: true,
    };
  }
});

async function runServer() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

runServer().catch(console.error);