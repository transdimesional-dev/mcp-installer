import { ChromaClient } from "chromadb";

async function testChromaConnection() {
  try {
    console.log("Testing ChromaDB connection...");
    
    // Try different connection configurations
    const configs = [
      { host: "localhost", port: 8000, ssl: false },
      { host: "localhost", port: 8001, ssl: false },
      { host: "localhost", port: 3000, ssl: false },
      { host: "localhost", port: 8080, ssl: false }
    ];

    for (const config of configs) {
      try {
        console.log(`Trying to connect to ${config.host}:${config.port}...`);
        const client = new ChromaClient({
          host: config.host,
          port: config.port,
          ssl: config.ssl
        });
        
        const collections = await client.listCollections();
        console.log(`✅ Successfully connected to ${config.host}:${config.port}`);
        console.log(`Available collections: ${collections.map(c => c.name).join(", ")}`);
        
        // Check if memory-core collection exists
        const memoryCoreExists = collections.some(c => c.name === "memory-core");
        if (memoryCoreExists) {
          console.log("✅ memory-core collection found!");
          
          // Try to get some memories
          const collection = await client.getCollection({
            name: "memory-core"
          });
          
          const result = await collection.get({
            limit: 5,
            include: ["metadatas", "documents"]
          });
          
          console.log(`Found ${result.ids.length} memories in memory-core collection`);
          if (result.ids.length > 0) {
            console.log("Sample memory:", JSON.stringify(result, null, 2));
          }
        } else {
          console.log("❌ memory-core collection not found");
        }
        
        return config; // Return the working config
      } catch (error) {
        console.log(`❌ Failed to connect to ${config.host}:${config.port}: ${error.message}`);
      }
    }
    
    console.log("❌ Could not connect to any ChromaDB instance");
    console.log("\nTo start ChromaDB, you can:");
    console.log("1. Install and run: pip install chromadb && chroma run --host localhost --port 8000");
    console.log("2. Or use Docker: docker run -p 8000:8000 chromadb/chroma");
    console.log("3. Or use the hosted version at https://cloud.trychroma.com/");
    
  } catch (error) {
    console.error("Error testing ChromaDB connection:", error);
  }
}

testChromaConnection();