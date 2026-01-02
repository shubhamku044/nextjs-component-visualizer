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
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importStar(require("react"));
const client_1 = require("react-dom/client");
const App = () => {
    const [data, setData] = (0, react_1.useState)(null);
    (0, react_1.useEffect)(() => {
        fetch('/visualizer-data.json')
            .then(res => res.json())
            .then(setData)
            .catch(console.error);
    }, []);
    if (!data)
        return react_1.default.createElement("div", null, "Loading visualization...");
    // Find root components (components that are not children of others)
    // Or just list all pages?
    // Let's list pages first.
    const pages = Object.values(data.components).filter(c => c.filePath.includes('/page.tsx') || c.filePath.includes('/layout.tsx'));
    return (react_1.default.createElement("div", { style: { fontFamily: 'system-ui, sans-serif', padding: 20, backgroundColor: '#111', color: '#fff', minHeight: '100vh' } },
        react_1.default.createElement("h1", null, "Next.js Component Visualizer"),
        react_1.default.createElement("div", { style: { display: 'flex', gap: 20, flexWrap: 'wrap' } }, pages.map(page => (react_1.default.createElement(ComponentTree, { key: page.id, node: page, allComponents: data.components, depth: 0 }))))));
};
const ComponentTree = ({ node, allComponents, depth }) => {
    const [expanded, setExpanded] = (0, react_1.useState)(true);
    return (react_1.default.createElement("div", { style: { marginLeft: depth * 20, borderLeft: '1px solid #333', paddingLeft: 10, marginTop: 5 } },
        react_1.default.createElement("div", { style: { display: 'flex', alignItems: 'center' } },
            react_1.default.createElement("button", { onClick: () => setExpanded(!expanded), style: { background: 'none', border: 'none', color: '#888', cursor: 'pointer', marginRight: 5 } }, node.children.length > 0 ? (expanded ? '▼' : '▶') : '•'),
            react_1.default.createElement("div", { style: { fontWeight: 'bold', color: '#4ade80' } }, node.name),
            react_1.default.createElement("div", { style: { marginLeft: 10, fontSize: '0.8em', color: '#666' } }, node.filePath)),
        expanded && (react_1.default.createElement("div", null,
            node.props.length > 0 && (react_1.default.createElement("div", { style: { marginLeft: 20, fontSize: '0.8em', color: '#aaa', margin: '5px 0' } },
                "Props: ",
                node.props.map(p => react_1.default.createElement("span", { key: p.name, style: { marginRight: 10, border: '1px solid #333', padding: '2px 5px', borderRadius: 4 } },
                    p.name,
                    ": ",
                    p.type)))),
            node.children.map((childId, i) => {
                const childNode = allComponents[childId];
                if (!childNode)
                    return react_1.default.createElement("div", { key: i, style: { marginLeft: 20, color: '#f00' } },
                        "Unknown Component: ",
                        childId);
                return react_1.default.createElement(ComponentTree, { key: i, node: childNode, allComponents: allComponents, depth: depth + 1 });
            })))));
};
const rootEl = document.getElementById('root');
if (rootEl) {
    (0, client_1.createRoot)(rootEl).render(react_1.default.createElement(App, null));
}
