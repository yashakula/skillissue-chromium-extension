import { build } from 'vite';
import { copyFileSync, mkdirSync, existsSync } from 'fs';

async function buildExtension() {
  try {
    console.log('Building extension...');

    // Build with Vite
    await build();

    console.log('Copying static files...');

    // Ensure directories exist
    mkdirSync('dist/popup', { recursive: true });
    mkdirSync('dist/sidepanel', { recursive: true });
    mkdirSync('dist/icons', { recursive: true });

    // Copy manifest
    copyFileSync('manifest.json', 'dist/manifest.json');

    // Copy popup HTML and CSS
    copyFileSync('src/popup/popup.html', 'dist/popup/popup.html');
    copyFileSync('src/popup/popup.css', 'dist/popup/popup.css');

    // Copy sidepanel HTML and CSS
    copyFileSync(
      'src/sidepanel/sidepanel.html',
      'dist/sidepanel/sidepanel.html'
    );
    copyFileSync('src/sidepanel/sidepanel.css', 'dist/sidepanel/sidepanel.css');

    // Create placeholder icons if they don't exist
    if (!existsSync('icons/icon16.png')) {
      console.log('Creating placeholder icons...');
      // For now, just create the directory - icons can be added later
      mkdirSync('dist/icons', { recursive: true });
    }
    console.log('✅ Extension built successfully!');
    console.log('📁 Output directory: dist/');
    console.log('🚀 Load the extension from the dist/ folder in Chrome');
  } catch (error) {
    console.error('❌ Build failed:', error);
    process.exit(1);
  }
}

buildExtension();
