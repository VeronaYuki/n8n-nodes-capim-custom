#!/bin/bash
set -e

# Install rimraf if not present
echo "Checking for rimraf..."
if ! npm list -g rimraf >/dev/null 2>&1; then
    echo "Installing rimraf globally..."
    npm install -g rimraf
fi

# Get Package Name
echo "Getting package name from package.json..."
PACKAGE_NAME=$(node -p "require('./package.json').name")

if [ -z "$PACKAGE_NAME" ]; then
    echo "Error: Could not determine package name from package.json."
    exit 1
fi

# Define local and container paths
LOCAL_DIR="$(pwd)/dist"
VOLUME_NAME="self-hosted-ai-starter-kit_n8n_storage"
CONTAINER_PATH="/custom/$PACKAGE_NAME"

echo "Detected package name: '$PACKAGE_NAME'"
echo "Local directory: '$LOCAL_DIR'"
echo "Container path: '$CONTAINER_PATH'"

# Build the Node
echo "Building the node..."
pnpm run build

# Clean up any existing temporary container
echo "Cleaning up any existing temporary container..."
docker rm -f deploy-temp1 2>/dev/null || true

# Deploy the Build Output
echo "Creating temporary container..."
docker run -dit --name deploy-temp1 -v "$VOLUME_NAME:/data" busybox

echo "Copying files into volume..."
docker cp "$LOCAL_DIR/." "deploy-temp1:/data$CONTAINER_PATH"

echo "Cleaning up container..."
docker rm -f deploy-temp1

# Step 5: Restart n8n
echo "Restarting n8n..."
docker container restart n8n

echo "Deployment complete."

# Show logs
echo "Showing n8n logs (Press Ctrl+C to exit)..."
docker logs -f n8n

