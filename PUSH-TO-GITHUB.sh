#!/bin/bash

# Push CodeGenie to GitHub
# Run this after creating the repository on GitHub

# REPLACE THIS with your actual repository URL
REPO_URL="https://github.com/manikchhabraa/codegenie-for-cursor.git"

echo "🚀 Pushing to GitHub..."
echo "Repository: $REPO_URL"
echo ""

# Push to GitHub
git push -u origin main

echo ""
echo "✅ Done! Your code is now on GitHub"
echo "Visit: https://github.com/manikchhabraa/codegenie-for-cursor"

