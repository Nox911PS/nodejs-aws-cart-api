#!/bin/bash

# Destroy Script for AWS CDK Infrastructure
# Safely removes all AWS resources while keeping code intact for easy redeployment

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "=================================================="
echo "AWS CDK Infrastructure Destroy Script"
echo "=================================================="
echo ""
echo "⚠️  WARNING: This will destroy all AWS resources including:"
echo "   - RDS Database"
echo "   - Lambda Functions"
echo "   - API Gateway"
echo "   - IAM Roles and Policies"
echo "   - VPC and Network Resources"
echo ""
echo "✅ Your source code will NOT be deleted"
echo ""

# Check if --force flag is provided
FORCE_FLAG=""
if [[ "$1" == "--force" ]] || [[ "$1" == "-f" ]]; then
  FORCE_FLAG="--force"
  echo "Running in force mode (no confirmation)..."
  echo ""
else
  echo "Press Enter to continue with destruction, or Ctrl+C to cancel..."
  read -r
  FORCE_FLAG="--force"
fi

echo "Destroying infrastructure..."
echo ""

# Navigate to infrastructure directory and run destroy
cd "$SCRIPT_DIR/infrastructure"
npm run destroy

echo ""
echo "=================================================="
echo "✅ Infrastructure destroyed successfully!"
echo "=================================================="
echo ""
echo "To redeploy, run:"
echo "  npm run deploy"
echo ""
echo "For more information, see DESTROY_GUIDE.md"

