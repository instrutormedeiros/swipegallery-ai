import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.instrutormedeiros.swipegalleryai',
  appName: 'SwipeGallery AI',
  webDir: 'dist',
  plugins: {
    Camera: {
      permissions: ['photos']
    }
  }
};

export default config;
