"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.withComponentVisualizer = withComponentVisualizer;
const webpack_plugin_1 = require("./webpack-plugin");
__exportStar(require("./analyzer"), exports);
__exportStar(require("./types"), exports);
function withComponentVisualizer(nextConfig = {}) {
    return {
        ...nextConfig,
        webpack(config, options) {
            if (!options.dev) {
                if (typeof nextConfig.webpack === 'function') {
                    return nextConfig.webpack(config, options);
                }
                return config;
            }
            console.log('Next Component Visualizer enabled');
            config.plugins.push(new webpack_plugin_1.VisualizerPlugin());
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
            }
            else {
                return {
                    ...existingRewrites,
                    afterFiles: [...(existingRewrites.afterFiles || []), visualizerRewrite],
                };
            }
        }
    };
}
