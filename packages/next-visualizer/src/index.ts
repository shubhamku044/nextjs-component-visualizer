import { VisualizerPlugin } from './webpack-plugin';
export * from './analyzer';
export * from './types';

export function withComponentVisualizer(nextConfig: any = {}) {
  return {
    ...nextConfig,
    webpack(config: any, options: any) {
      if (!options.dev) {
         if (typeof nextConfig.webpack === 'function') {
           return nextConfig.webpack(config, options);
         }
         return config;
      }

      console.log('Next Component Visualizer enabled');
      config.plugins.push(new VisualizerPlugin());

      if (typeof nextConfig.webpack === 'function') {
        return nextConfig.webpack(config, options);
      }
      return config;
    },
    async rewrites() {
        const existingRewrites = nextConfig.rewrites ? await nextConfig.rewrites() : [];
        const visualizerRewrite = {
            source: '/__visualize__',
            destination: '/visualizer.html',
        };
        
        if (Array.isArray(existingRewrites)) {
            return [...existingRewrites, visualizerRewrite];
        } else {
             return {
                 ...existingRewrites,
                 afterFiles: [...(existingRewrites.afterFiles || []), visualizerRewrite],
             };
        }
    }
  };
}
