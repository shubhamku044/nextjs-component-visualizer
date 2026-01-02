export interface ComponentNode {
  id: string; // File path + Component Name
  name: string;
  filePath: string;
  props: PropDefinition[];
  children: string[]; // IDs of components used in this component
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
