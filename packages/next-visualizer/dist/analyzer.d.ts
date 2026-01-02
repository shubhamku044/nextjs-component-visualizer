import { ProjectAnalysis } from './types';
export declare class Analyzer {
    private project;
    private rootDir;
    private analysis;
    constructor(rootDir: string);
    analyze(): ProjectAnalysis;
    private analyzeFile;
    private analyzeComponent;
}
