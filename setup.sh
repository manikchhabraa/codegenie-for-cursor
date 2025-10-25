#!/bin/bash

# CodeGenie for Cursor Extension Setup Script

echo "🚀 Setting up CodeGenie for Cursor Extension..."
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the extension root directory"
    exit 1
fi

# Install Node dependencies
echo "📦 Installing dependencies..."
npm install

# Compile TypeScript
echo "🔨 Compiling TypeScript..."
npm run compile

if [ $? -eq 0 ]; then
    echo "✅ Cursor extension compiled successfully!"
else
    echo "❌ Compilation failed. Please check errors above."
    exit 1
fi

# Generate placeholder icons if they don't exist
echo ""
echo "🎨 Checking Chrome extension icons..."

cd chrome-extension

if [ ! -f "icon16.png" ]; then
    echo "📸 Icons not found. Attempting to generate..."
    
    # Check if ImageMagick is installed
    if command -v convert &> /dev/null; then
        echo "✨ ImageMagick found! Generating icons from SVG..."
        convert icon.svg -resize 16x16 icon16.png 2>/dev/null
        convert icon.svg -resize 48x48 icon48.png 2>/dev/null
        convert icon.svg -resize 128x128 icon128.png 2>/dev/null
        cp icon48.png icon48-active.png 2>/dev/null
        echo "✅ Icons generated successfully!"
    else
        echo "⚠️  ImageMagick not found. Creating placeholder icons..."
        # Create simple colored squares as placeholders
        if command -v sips &> /dev/null; then
            # macOS sips command
            for size in 16 48 128; do
                # Create a colored square using macOS tools
                python3 - <<EOF
from PIL import Image
img = Image.new('RGB', ($size, $size), color='#3B82F6')
img.save('icon${size}.png')
EOF
            done
            cp icon48.png icon48-active.png
            echo "✅ Placeholder icons created!"
        else
            echo "⚠️  Please manually create icon files (see icon-instructions.txt)"
        fi
    fi
else
    echo "✅ Icons already exist"
fi

cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. In Cursor, press Cmd+Shift+P"
echo "2. Run 'Developer: Install Extension from Location'"
echo "3. Select this folder: $(pwd)"
echo "4. In Chrome, go to chrome://extensions/"
echo "5. Enable Developer mode and click 'Load unpacked'"
echo "6. Select: $(pwd)/chrome-extension"
echo ""
echo "📖 See SETUP.md for detailed instructions"
echo "🎯 Test at: http://localhost:9876/health (after installing in Cursor)"

