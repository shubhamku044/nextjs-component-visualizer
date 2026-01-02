export interface ComponentNode {
    id: string;
    name: string;
    filePath: string;
    props: PropDefinition[];
    children: string[];
}
export interface PropDefinition {
    name: string;
    type: string;
    required: boolean;
    defaultValue?: string;
}
export interface ProjectAnalysis {
    components: Record<string, ComponentNode>;
}
