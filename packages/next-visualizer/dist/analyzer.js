"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Analyzer = void 0;
const ts_morph_1 = require("ts-morph");
const path_1 = __importDefault(require("path"));
class Analyzer {
    constructor(rootDir) {
        this.analysis = { components: {} };
        this.rootDir = rootDir;
        this.project = new ts_morph_1.Project({
            tsConfigFilePath: path_1.default.join(rootDir, 'tsconfig.json'),
            skipAddingFilesFromTsConfig: true,
        });
    }
    analyze() {
        // Add files from app/ and pages/ directories, and src/ if it exists
        const globs = [
            path_1.default.join(this.rootDir, 'app/**/*.{ts,tsx}'),
            path_1.default.join(this.rootDir, 'pages/**/*.{ts,tsx}'),
            path_1.default.join(this.rootDir, 'src/app/**/*.{ts,tsx}'),
            path_1.default.join(this.rootDir, 'src/pages/**/*.{ts,tsx}'),
            path_1.default.join(this.rootDir, 'components/**/*.{ts,tsx}'),
            path_1.default.join(this.rootDir, 'src/components/**/*.{ts,tsx}'),
        ];
        this.project.addSourceFilesAtPaths(globs);
        const sourceFiles = this.project.getSourceFiles();
        sourceFiles.forEach(file => {
            this.analyzeFile(file);
        });
        return this.analysis;
    }
    analyzeFile(file) {
        // Find functional components
        const functions = file.getDescendantsOfKind(ts_morph_1.SyntaxKind.FunctionDeclaration);
        const arrowFunctions = file.getDescendantsOfKind(ts_morph_1.SyntaxKind.ArrowFunction);
        const variableDeclarations = file.getVariableDeclarations();
        // Check generic arrow functions assigned to variables
        variableDeclarations.forEach(v => {
            const init = v.getInitializer();
            if (init && (init.getKind() === ts_morph_1.SyntaxKind.ArrowFunction || init.getKind() === ts_morph_1.SyntaxKind.FunctionExpression)) {
                this.analyzeComponent(v.getName(), file, init);
            }
        });
        functions.forEach(f => {
            const name = f.getName();
            if (name) {
                this.analyzeComponent(name, file, f);
            }
        });
    }
    analyzeComponent(name, file, node) {
        // TODO: Filter out non-component functions (e.g. utilities)
        // Heuristic: Function name starts with uppercase? Returns JSX?
        if (!/^[A-Z]/.test(name))
            return;
        const id = `${file.getFilePath()}#${name}`;
        const component = {
            id,
            name,
            filePath: file.getFilePath().replace(this.rootDir, ''),
            props: [], // TODO: Extract props from signature
            children: [],
        };
        // Find used components within this component
        const jsxOpens = node.getDescendantsOfKind(ts_morph_1.SyntaxKind.JsxOpeningElement);
        const jsxSelfClosing = node.getDescendantsOfKind(ts_morph_1.SyntaxKind.JsxSelfClosingElement);
        [...jsxOpens, ...jsxSelfClosing].forEach(jsx => {
            const tagNameNode = jsx.getTagNameNode();
            const tagName = tagNameNode.getText();
            // Basic check: if tag starts with uppercase, it's likely a component
            if (/^[A-Z]/.test(tagName)) {
                // Resolve definition
                const symbol = tagNameNode.getSymbol();
                if (symbol) {
                    const declarations = symbol.getDeclarations();
                    if (declarations && declarations.length > 0) {
                        const decl = declarations[0];
                        const sourceFile = decl.getSourceFile();
                        // If it's imported, we want the original file path
                        // TODO: deeper resolution for re-exports
                        if (sourceFile) {
                            const absolutePath = sourceFile.getFilePath();
                            // Check if it's from next/ package
                            if (absolutePath.includes('node_modules/next/')) {
                                return;
                            }
                            const relativePath = absolutePath.replace(this.rootDir, '');
                            // Use the symbol name (or import name)
                            const childId = `${absolutePath}#${symbol.getName()}`;
                            component.children.push(childId);
                            return;
                        }
                    }
                }
                // Fallback if resolution fails or it's local
                // component.children.push(tagName);
            }
        });
        // Extract props
        const params = node.getParameters();
        if (params.length > 0) {
            const propsParam = params[0];
            const typeNode = propsParam.getTypeNode();
            if (typeNode) {
                const typeObj = propsParam.getType();
                const properties = typeObj.getProperties();
                properties.forEach((prop) => {
                    const declarations = prop.getDeclarations();
                    const propDecl = declarations[0];
                    let defaultValue;
                    // Try to find default value from destructuring in the function body
                    // This is complex, skipping for now or doing basic regex check on text?
                    component.props.push({
                        name: prop.getName(),
                        type: prop.getTypeAtLocation(propsParam).getText(), // simplistic type string
                        required: !prop.isOptional(),
                        defaultValue
                    });
                });
            }
        }
        this.analysis.components[id] = component;
    }
}
exports.Analyzer = Analyzer;
