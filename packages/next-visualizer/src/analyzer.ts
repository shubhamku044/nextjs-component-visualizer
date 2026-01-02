import { Project, SourceFile, SyntaxKind, JsxOpeningElement, JsxSelfClosingElement } from 'ts-morph';
import path from 'path';
import { ProjectAnalysis, ComponentNode } from './types';

export class Analyzer {
  private project: Project;
  private rootDir: string;
  private analysis: ProjectAnalysis = { components: {} };

  constructor(rootDir: string) {
    this.rootDir = rootDir;
    this.project = new Project({
      tsConfigFilePath: path.join(rootDir, 'tsconfig.json'),
      skipAddingFilesFromTsConfig: true,
    });
  }

  public analyze(): ProjectAnalysis {
    // Add files from app/ and pages/ directories, and src/ if it exists
    const globs = [
      path.join(this.rootDir, 'app/**/*.{ts,tsx}'),
      path.join(this.rootDir, 'pages/**/*.{ts,tsx}'),
      path.join(this.rootDir, 'src/app/**/*.{ts,tsx}'),
      path.join(this.rootDir, 'src/pages/**/*.{ts,tsx}'),
      path.join(this.rootDir, 'components/**/*.{ts,tsx}'),
      path.join(this.rootDir, 'src/components/**/*.{ts,tsx}'),
    ];

    this.project.addSourceFilesAtPaths(globs);
    const sourceFiles = this.project.getSourceFiles();

    sourceFiles.forEach(file => {
      this.analyzeFile(file);
    });

    return this.analysis;
  }

  private analyzeFile(file: SourceFile) {
    // Find functional components
    const functions = file.getDescendantsOfKind(SyntaxKind.FunctionDeclaration);
    const arrowFunctions = file.getDescendantsOfKind(SyntaxKind.ArrowFunction);
    const variableDeclarations = file.getVariableDeclarations();

    // Check generic arrow functions assigned to variables
    variableDeclarations.forEach(v => {
      const init = v.getInitializer();
      if (init && (init.getKind() === SyntaxKind.ArrowFunction || init.getKind() === SyntaxKind.FunctionExpression)) {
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

  private analyzeComponent(name: string, file: SourceFile, node: any) {
    // TODO: Filter out non-component functions (e.g. utilities)
    // Heuristic: Function name starts with uppercase? Returns JSX?

    if (!/^[A-Z]/.test(name)) return;

    const id = `${file.getFilePath()}#${name}`;
    const component: ComponentNode = {
      id,
      name,
      filePath: file.getFilePath().replace(this.rootDir, ''),
      props: [], // TODO: Extract props from signature
      children: [],
    };

    // Find used components within this component
    const jsxOpens = node.getDescendantsOfKind(SyntaxKind.JsxOpeningElement) as JsxOpeningElement[];
    const jsxSelfClosing = node.getDescendantsOfKind(SyntaxKind.JsxSelfClosingElement) as JsxSelfClosingElement[];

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
            properties.forEach((prop: any) => {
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
