const fs = require('fs');
const path = require('path');

// Ensure assets directory exists
const assetsDir = path.join(__dirname, '..', 'assets');
const iconPath = path.join(assetsDir, 'icon.png');

if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
  console.log('[Titan Setup] Created assets directory.');
}

if (!fs.existsSync(iconPath)) {
  console.log('[Titan Setup] Icon not found. Generating default icon...');
  
  // Simple Base64 Blue Square Icon
  const base64Icon = 'iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAMAAACdt4HsAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAGUExURQAAAAAAAKVnuc8AAAACdFJOU/8A5bcwSgAAAAlwSFlzAAAOwwAADsMBx2+oZAAAACVJREFUWEft0QENAAAAwqD3T20PBxQAAAAAAAAAAAAAAAB4QC8G0AABf081kwAAAABJRU5ErkJggg==';
  
  try {
    const buffer = Buffer.from(base64Icon, 'base64');
    fs.writeFileSync(iconPath, buffer);
    console.log('[Titan Setup] Default icon generated at:', iconPath);
  } catch (err) {
    console.error('[Titan Setup] Error creating icon:', err);
  }
} else {
  console.log('[Titan Setup] Icon already exists.');
}