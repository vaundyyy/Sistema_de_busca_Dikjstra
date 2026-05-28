import { useState, useMemo, useCallback } from "react";
import GraphCanvas from "@/components/GraphCanvas";
import ControlPanel from "@/components/ControlPanel";
import { createDefaultGraph, dijkstra, getPathEdges } from "@/lib/graph";
import type { Node, Edge } from "@/lib/graph";

export type InteractionMode = "interact" | "addNode" | "addEdge" | "remove";

const getNextNodeLabel = (nodes: Node[]) => {
  const existingLabels = nodes.map(n => n.label);
  for (let i = 0; i < 100; i++) {
    const label = String.fromCharCode(65 + (i % 26)) + (i >= 26 ? Math.floor(i / 26).toString() : "");
    if (!existingLabels.includes(label)) return label;
  }
  return "?";
};

export default function Index() {
  const defaultGraph = useMemo(() => createDefaultGraph(), []);
  const [nodes, setNodes] = useState(defaultGraph.nodes);
  const [edges, setEdges] = useState<Edge[]>(defaultGraph.edges);
  const [startId, setStartId] = useState<string | null>(null);
  const [endId, setEndId] = useState<string | null>(null);
  const [weightMode, setWeightMode] = useState<"distance" | "time">("distance");
  const [interactionMode, setInteractionMode] = useState<InteractionMode>("interact");
  const [pendingEdgeStart, setPendingEdgeStart] = useState<string | null>(null);

  const result = useMemo(() => {
    if (!startId || !endId) return null;
    return dijkstra(nodes, edges, startId, endId, weightMode);
  }, [nodes, edges, startId, endId, weightMode]);

  const pathEdgeIds = useMemo(() => {
    if (!result) return [];
    return getPathEdges(result.path, edges);
  }, [result, edges]);

  const handleNodeClick = useCallback(
    (id: string) => {
      if (interactionMode === "remove") {
        setNodes((prev) => prev.filter((n) => n.id !== id));
        setEdges((prev) => prev.filter((e) => e.from !== id && e.to !== id));
        if (startId === id) setStartId(null);
        if (endId === id) setEndId(null);
        return;
      }
      
      if (interactionMode === "addEdge") {
        if (!pendingEdgeStart) {
          setPendingEdgeStart(id);
        } else {
          if (pendingEdgeStart !== id) {
            const edgeExists = edges.some(
              (e) => (e.from === pendingEdgeStart && e.to === id) || (e.from === id && e.to === pendingEdgeStart)
            );
            if (!edgeExists) {
              const newEdge: Edge = {
                id: `e${Date.now()}`,
                from: pendingEdgeStart,
                to: id,
                distance: 5,
                time: 10,
                blocked: false,
              };
              setEdges((prev) => [...prev, newEdge]);
            }
          }
          setPendingEdgeStart(null);
        }
        return;
      }

      if (interactionMode === "interact" || interactionMode === "addNode") {
        if (!startId) {
          setStartId(id);
        } else if (!endId && id !== startId) {
          setEndId(id);
        } else if (id === startId) {
          setStartId(endId);
          setEndId(null);
        } else if (id === endId) {
          setEndId(null);
        } else {
          setStartId(id);
          setEndId(null);
        }
      }
    },
    [startId, endId, interactionMode, pendingEdgeStart, edges]
  );

  const handleCanvasClick = useCallback((x: number, y: number) => {
    if (interactionMode === "addNode") {
      const newNode: Node = {
        id: `n${Date.now()}`,
        label: getNextNodeLabel(nodes),
        x,
        y,
      };
      setNodes((prev) => [...prev, newNode]);
    } else if (interactionMode === "addEdge") {
      setPendingEdgeStart(null);
    }
  }, [interactionMode, nodes]);

  const handleEdgeBlock = useCallback((id: string) => {
    if (interactionMode === "remove") {
      setEdges((prev) => prev.filter((e) => e.id !== id));
      return;
    }
    setEdges((prev) =>
      prev.map((e) => (e.id === id ? { ...e, blocked: !e.blocked } : e))
    );
  }, [interactionMode]);

  const handleEdgeWeightChange = useCallback(
    (id: string, distance: number, time: number) => {
      setEdges((prev) =>
        prev.map((e) => (e.id === id ? { ...e, distance, time } : e))
      );
    },
    []
  );

  const handleNodeMove = useCallback((id: string, x: number, y: number) => {
    setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, x, y } : n)));
  }, []);

  const handleReset = useCallback(() => {
    setNodes(defaultGraph.nodes);
    setEdges(defaultGraph.edges);
    setStartId(null);
    setEndId(null);
  }, [defaultGraph]);

  const handleClearBlocks = useCallback(() => {
    setEdges((prev) => prev.map((e) => ({ ...e, blocked: false })));
  }, []);

  return (
    <div className="min-h-screen flex flex-col relative">
      <div className="absolute inset-0 bg-noise opacity-[0.5] pointer-events-none" />

      {/* Header */}
      <header className="sticky top-3 z-30 mx-3 mt-3 px-5 py-3 glass flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">
            Simulador de Rotas — <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Dijkstra</span>
          </h1>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Visualização de grafo com cálculo de menor caminho em tempo real
          </p>
        </div>
        <span className="text-xs font-mono text-muted-foreground glass-pill px-3 py-1.5 rounded-full">
          {nodes.length} nós · {edges.length} arestas
        </span>
      </header>

      {/* Main content */}
      <div className="flex-1 flex flex-col-reverse md:flex-row gap-3 p-3 relative z-10">
        {/* Graph */}
        <div className="flex-1 min-w-0 glass p-3 overflow-hidden">
          <GraphCanvas
            nodes={nodes}
            edges={edges}
            pathNodeIds={result?.path ?? []}
            pathEdgeIds={pathEdgeIds}
            startId={startId}
            endId={endId}
            interactionMode={interactionMode}
            pendingEdgeStart={pendingEdgeStart}
            onNodeClick={handleNodeClick}
            onNodeMove={handleNodeMove}
            onEdgeBlock={handleEdgeBlock}
            onEdgeWeightChange={handleEdgeWeightChange}
            onCanvasClick={handleCanvasClick}
          />
        </div>

        {/* Controls */}
        <div className="w-full md:w-72 lg:w-80 shrink-0">

          <ControlPanel
            nodes={nodes}
            edges={edges}
            startId={startId}
            endId={endId}
            result={result}
            weightMode={weightMode}
            interactionMode={interactionMode}
            onInteractionModeChange={(mode) => {
              setInteractionMode(mode);
              setPendingEdgeStart(null);
            }}
            onStartChange={setStartId}
            onEndChange={setEndId}
            onWeightModeChange={setWeightMode}
            onReset={handleReset}
            onClearBlocks={handleClearBlocks}
          />
        </div>
      </div>
    </div>
  );
}
