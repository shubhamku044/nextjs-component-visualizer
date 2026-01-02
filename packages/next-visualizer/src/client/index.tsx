import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

interface ComponentNode {
  id: string;
  name: string;
  filePath: string;
  props: { name: string; type: string; }[];
  children: string[];
}

interface Data {
  components: Record<string, ComponentNode>;
}

const App = () => {
  const [data, setData] = useState<Data | null>(null);

  useEffect(() => {
    fetch('/visualizer-data.json')
      .then(res => res.json())
      .then(setData)
      .catch(console.error);
  }, []);

  if (!data) return <div>Loading visualization...</div>;

  // Find root components (components that are not children of others)
  // Or just list all pages?
  // Let's list pages first.
  const pages = Object.values(data.components).filter(c => c.filePath.includes('/page.tsx') || c.filePath.includes('/layout.tsx'));

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: 20, backgroundColor: '#111', color: '#fff', minHeight: '100vh' }}>
      <h1>Next.js Component Visualizer</h1>
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
        {pages.map(page => (
            <ComponentTree key={page.id} node={page} allComponents={data.components} depth={0} />
        ))}
      </div>
    </div>
  );
};

const ComponentTree = ({ node, allComponents, depth }: { node: ComponentNode, allComponents: Record<string, ComponentNode>, depth: number }) => {
    const [expanded, setExpanded] = useState(true);

    return (
        <div style={{ marginLeft: depth * 20, borderLeft: '1px solid #333', paddingLeft: 10, marginTop: 5 }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
                <button 
                  onClick={() => setExpanded(!expanded)}
                  style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer', marginRight: 5 }}
                >
                  {node.children.length > 0 ? (expanded ? '▼' : '▶') : '•'}
                </button>
                <div style={{ fontWeight: 'bold', color: '#4ade80' }}>{node.name}</div>
                <div style={{ marginLeft: 10, fontSize: '0.8em', color: '#666' }}>{node.filePath}</div>
            </div>
            
            {expanded && (
                <div>
                     {/* Props */}
                     {node.props.length > 0 && (
                        <div style={{ marginLeft: 20, fontSize: '0.8em', color: '#aaa', margin: '5px 0' }}>
                            Props: {node.props.map(p => <span key={p.name} style={{ marginRight: 10, border: '1px solid #333', padding: '2px 5px', borderRadius: 4 }}>{p.name}: {p.type}</span>)}
                        </div>
                     )}

                     {/* Children */}
                     {node.children.map((childId, i) => {
                         const childNode = allComponents[childId];
                         if (!childNode) return <div key={i} style={{ marginLeft: 20, color: '#f00' }}>Unknown Component: {childId}</div>;
                         return <ComponentTree key={i} node={childNode} allComponents={allComponents} depth={depth + 1} />;
                     })}
                </div>
            )}
        </div>
    );
};

const rootEl = document.getElementById('root');
if (rootEl) {
    createRoot(rootEl).render(<App />);
}
