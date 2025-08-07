#!/bin/bash

echo "ChromaDB MCP Server Setup"
echo "========================="

# Check if Python is available
if command -v python3 &> /dev/null; then
    echo "✅ Python3 found"
else
    echo "❌ Python3 not found. Please install Python3 first."
    exit 1
fi

# Check if pip is available
if command -v pip3 &> /dev/null; then
    echo "✅ pip3 found"
else
    echo "❌ pip3 not found. Please install pip3 first."
    exit 1
fi

# Try to install chromadb
echo "Installing ChromaDB..."
pip3 install chromadb --break-system-packages 2>/dev/null || {
    echo "❌ Failed to install ChromaDB system-wide"
    echo "Trying to install in user space..."
    pip3 install --user chromadb 2>/dev/null || {
        echo "❌ Failed to install ChromaDB"
        echo "Please install ChromaDB manually:"
        echo "  pip3 install chromadb"
        exit 1
    }
}

echo "✅ ChromaDB installed"

# Check if chroma command is available
if command -v chroma &> /dev/null; then
    echo "✅ ChromaDB CLI found"
else
    echo "❌ ChromaDB CLI not found. Trying to find it in Python path..."
    python3 -c "import chromadb; print('ChromaDB available via Python')" 2>/dev/null || {
        echo "❌ ChromaDB not available"
        exit 1
    }
fi

echo ""
echo "Starting ChromaDB server on localhost:8000..."
echo "Press Ctrl+C to stop the server"
echo ""

# Try to start ChromaDB server
chroma run --host localhost --port 8000 2>/dev/null || {
    echo "❌ Failed to start ChromaDB server with 'chroma' command"
    echo "Trying alternative method..."
    python3 -m chromadb run --host localhost --port 8000 2>/dev/null || {
        echo "❌ Failed to start ChromaDB server"
        echo ""
        echo "Alternative options:"
        echo "1. Install ChromaDB manually: pip3 install chromadb"
        echo "2. Use Docker: docker run -p 8000:8000 chromadb/chroma"
        echo "3. Use hosted version at https://cloud.trychroma.com/"
        exit 1
    }
}