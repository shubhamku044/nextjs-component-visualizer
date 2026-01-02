"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VisualizerPlugin = void 0;
const analyzer_1 = require("./analyzer");
const path_1 = __importDefault(require("path"));
class VisualizerPlugin {
    apply(compiler) {
        compiler.hooks.emit.tapAsync('VisualizerPlugin', (compilation, callback) => {
            console.log('VisualizerPlugin: Starting analysis...');
            console.log('VisualizerPlugin: Context:', compiler.context);
            // Run analysis
            // compiler.context is usually the project root
            const analyzer = new analyzer_1.Analyzer(compiler.context);
            const data = analyzer.analyze();
            const json = JSON.stringify(data, null, 2);
            const fs = require('fs');
            const publicDir = path_1.default.join(compiler.context, 'public');
            // Ensure public dir exists
            if (!fs.existsSync(publicDir)) {
                fs.mkdirSync(publicDir, { recursive: true });
            }
            const filePath = path_1.default.join(publicDir, 'visualizer-data.json');
            console.log('VisualizerPlugin: Writing data to', filePath);
            fs.writeFileSync(filePath, json);
            console.log('VisualizerPlugin: Data written successfully');
            // Copy client JS
            const clientJsPath = path_1.default.resolve(__dirname, '../client-dist/index.global.js');
            const destJsPath = path_1.default.join(publicDir, '__visualizer_client__.js');
            if (fs.existsSync(clientJsPath)) {
                fs.copyFileSync(clientJsPath, destJsPath);
            }
            else {
                console.error('VisualizerPlugin: Client JS not found at', clientJsPath);
            }
            // Create HTML
            const htmlPath = path_1.default.join(publicDir, 'visualizer.html');
            const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <title>Next.js Component Visualizer</title>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body style="margin:0; padding:0; background:#111;">
    <div id="root"></div>
    <script src="/__visualizer_client__.js"></script>
</body>
</html>
      `;
            fs.writeFileSync(htmlPath, htmlContent);
            callback();
        });
    }
}
exports.VisualizerPlugin = VisualizerPlugin;
