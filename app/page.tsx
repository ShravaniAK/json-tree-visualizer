"use client";

import { useEffect, useState } from "react";
import ReactFlow, {
  Controls,
  Background,
  MiniMap,
  ReactFlowProvider,
  Node,
  Edge,
} from "reactflow";
import "reactflow/dist/style.css";

type JSONData = any;

interface TreeResult {
  nodes: Node[];
  edges: Edge[];
  pathMap: Record<string, string>;
}

const SAMPLE = `{
  "user": {
    "id": 42,
    "name": "Ada Lovelace",
    "address": {
      "city": "London",
      "zip": "W1A"
    },
    "skills": ["math", "programming"],
    "active": true
  },
  "items": [{"name": "notebook", "price": 7.5}, {"name": "pencil", "price": 1}]
}`;

export default function Home() {
  const [jsonText, setJsonText] = useState<string>(SAMPLE);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [searchPath, setSearchPath] = useState<string>("");
  const [searchResult, setSearchResult] = useState<string>("");
  const [highlightNode, setHighlightNode] = useState<string | null>(null);
  const [isDark, setIsDark] = useState<boolean>(false);
  const [pathMapping, setPathMapping] = useState<Record<string, string>>({});

  // validate json whenever text changes
  useEffect(() => {
    if (!jsonText.trim()) {
      setErrorMsg("");
      return;
    }
    
    try {
      JSON.parse(jsonText);
      setErrorMsg("");
    } catch (e: any) {
      setErrorMsg("Invalid JSON: " + e.message);
    }
  }, [jsonText]);

  // main tree building function
  function buildTree(data: JSONData, keyName: string | null, pathStr: string, level: number): TreeResult {
    const results: TreeResult = { nodes: [], edges: [], pathMap: {} };
    let counter = 0; // using this to make unique id's
    
    // recursive function
    function traverse(value: any, key: string | null, path: string, depth: number, parentId: string | null) {
      counter++;
      const currentId = `node_${counter}`;
      
      // check the type of data 
      if (Array.isArray(value)) {
        results.nodes.push({
          id: currentId,
          position: { x: depth * 180, y: counter * 90 },
          data: { 
            label: <span style={{
              backgroundColor: "#10b981",
              color: "white",
              padding: "6px 12px",
              borderRadius: "15px",
              fontSize: "14px"
            }}>{key || "[root]"}</span>
          }
        });
        results.pathMap[path] = currentId;
        // if parent exists, add an edge to the current node
        if (parentId) {
          results.edges.push({
            id: `${parentId}_to_${currentId}`,
            source: parentId,
            target: currentId,
            style: { stroke: "#94a3b8" }
          });
        }
        
        // loop through array items
        value.forEach((item: any, index: number) => {
          traverse(item, `[${index}]`, `${path}[${index}]`, depth + 1, currentId);
        });
        
      } else if (typeof value === "object" && value !== null) {
        results.nodes.push({
          id: currentId,
          position: { x: depth * 180, y: counter * 90 },
          data: { 
            label: <span style={{
              backgroundColor: "#6366f1",
              color: "white",
              padding: "6px 12px",
              borderRadius: "15px",
              fontSize: "14px"
            }}>{key || "{root}"}</span>
          }
        });
        results.pathMap[path] = currentId;
        
        if (parentId) {
          results.edges.push({
            id: `${parentId}_to_${currentId}`,
            source: parentId,
            target: currentId,
            style: { stroke: "#94a3b8" }
          });
        }
        
        // loop through object properties
        Object.keys(value).forEach((k: string) => {
          traverse(value[k], k, `${path}.${k}`, depth + 1, currentId);
        });
        
      } else {
        // its a primitive value 
        // Ccreate two nodes , one for key, one for value
        
        // key node
        const keyId = `${currentId}_key`;
        results.nodes.push({
          id: keyId,
          position: { x: depth * 180, y: counter * 90 },
          data: { 
            label: <span style={{
              backgroundColor: "#10b981",
              color: "white",
              padding: "6px 12px",
              borderRadius: "15px",
              fontSize: "14px"
            }}>{key}</span>
          }
        });
        
        if (parentId) {
          results.edges.push({
            id: `${parentId}_to_${keyId}`,
            source: parentId,
            target: keyId,
            style: { stroke: "#94a3b8" }
          });
        }
        
        // value node
        counter++;
        const valueId = `node_${counter}`;
        const displayValue = typeof value === "string" ? `"${value}"` : String(value);
        
        results.nodes.push({
          id: valueId,
          position: { x: (depth + 1) * 180, y: counter * 90 },
          data: { 
            label: <span style={{
              backgroundColor: "#f59e0b",
              color: "black",
              padding: "6px 12px",
              borderRadius: "15px",
              fontSize: "14px",
              fontWeight: "500"
            }}>{displayValue}</span>
          }
        });
        
        results.pathMap[path] = valueId;
        
        results.edges.push({
          id: `${keyId}_to_${valueId}`,
          source: keyId,
          target: valueId,
          style: { stroke: "#94a3b8" }
        });
      }
    }
    
    traverse(data, keyName, pathStr, level, null);
    return results;
  }

  // on clicks visualize button
  function handleVisualize() {
    if (errorMsg) {
      alert("Fix the JSON errors first!");
      return;
    }
    
    if (!jsonText.trim()) {
      alert("Please enter some JSON!");
      return;
    }
    
    try {
      const parsed = JSON.parse(jsonText);
      console.log("Parsed JSON:", parsed); 
      
      const result = buildTree(parsed, null, "$", 0);
      console.log("Generated nodes:", result.nodes.length); 
      
      setNodes(result.nodes);
      setEdges(result.edges);
      setPathMapping(result.pathMap); // store in state 
      setSearchResult("");
      setHighlightNode(null);
    } catch (e: any) {
      alert("Error: " + e.message);
    }
  }

  function handleSearch() {
    if (Object.keys(pathMapping).length === 0) {
      setSearchResult("Generate tree first!");
      return;
    }
    
    let path = searchPath.trim();
    if (!path) {
      setSearchResult("Enter a path to search");
      return;
    }
    
    // add $ prefix if not there
    if (!path.startsWith("$")) {
      if (path.startsWith(".") || path.startsWith("[")) {
        path = "$" + path;
      } else {
        path = "$." + path;
      }
    }
    
    console.log("Searching for:", path); 
    
    const nodeId = pathMapping[path];
    if (nodeId) {
      setHighlightNode(nodeId);
      setSearchResult("Match found!");
    } else {
      setHighlightNode(null);
      setSearchResult("No match found");
    }
  }

  function handleClear() {
    setJsonText("");
    setNodes([]);
    setEdges([]);
    setSearchPath("");
    setSearchResult("");
    setHighlightNode(null);
    setErrorMsg("");
    setPathMapping({});
  }

  // toggle dark mode 
  function toggleTheme() {
    setIsDark(!isDark);
    document.documentElement.classList.toggle("dark");
  }

  return (
    <div className={isDark ? "dark" : ""}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-50">
        {/* navbar */}
        <div className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h1 className="text-lg font-bold">JSON Tree Visualizer</h1>
            </div>
            <button 
              onClick={toggleTheme}
              className="px-3 py-1 rounded bg-gray-200 dark:bg-gray-700 text-sm"
            >
              {isDark ? "🌙 Dark" : "☀️ Light"}
            </button>
          </div>
        </div>

       {/* main part  */}
        <div className="max-w-7xl mx-auto p-4 grid grid-cols-1 md:grid-cols-5 gap-4">
         {/* left  */}
          <div className="md:col-span-2 space-y-3">
            <label className="block text-sm font-medium">JSON Input</label>
            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              className="w-full h-64 p-3 border border-gray-300 dark:border-gray-700 rounded-lg font-mono text-sm bg-white dark:bg-gray-950 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="Enter JSON here..."
            />
            
            {errorMsg && (
              <p className="text-red-600 text-sm">{errorMsg}</p>
            )}
            
            <div className="flex gap-2">
              <button 
                onClick={handleVisualize}
                className="px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded text-sm hover:opacity-90"
              >
                Visualize
              </button>
              <button 
                onClick={handleClear}
                className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                Clear
              </button>
            </div>

            {/* search  */}
            <div className="mt-6 space-y-2">
              <label className="block text-sm font-medium">Search by Path</label>
              <div className="flex gap-2">
                <input
                  value={searchPath}
                  onChange={(e) => setSearchPath(e.target.value)}
                  placeholder="e.g., $.user.name or items[0].price"
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-950 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                <button 
                  onClick={handleSearch}
                  className="px-4 py-2 bg-cyan-600 text-white rounded text-sm hover:bg-cyan-700"
                >
                  Search
                </button>
              </div>
              {searchResult && (
                <p className="text-xs text-gray-600 dark:text-gray-400">{searchResult}</p>
              )}
            </div>
          </div>

          {/* right  */}
          <div className="md:col-span-3">
            <div className="h-[70vh] border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-gray-950 overflow-hidden">
              {nodes.length > 0 ? (
                <ReactFlowProvider>
                  <ReactFlow
                    nodes={nodes.map(node => ({
                      ...node,
                      style: {
                        ...node.style,
                        border: highlightNode === node.id ? "3px solid #06b6d4" : "none",
                        boxShadow: highlightNode === node.id ? "0 0 0 4px rgba(6, 182, 212, 0.3)" : "none"
                      }
                    }))}
                    edges={edges}
                    fitView
                  >
                    <MiniMap />
                    <Controls />
                    <Background gap={16} />
                  </ReactFlow>
                </ReactFlowProvider>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-500 text-sm">
                  Enter JSON and click Visualize
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}