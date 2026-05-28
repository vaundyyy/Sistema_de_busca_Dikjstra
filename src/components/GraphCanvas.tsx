import { memo, useCallback, useMemo, useRef, useState } from "react";
import type { Node, Edge } from "@/lib/graph";

interface GraphCanvasProps {
  nodes: Node[];
  edges: Edge[];
  pathNodeIds: string[];
  pathEdgeIds: string[];
  startId: string | null;
  endId: string | null;
  interactionMode: "interact" | "addNode" | "addEdge" | "remove";
  pendingEdgeStart: string | null;
  onNodeClick: (id: string) => void;
  onNodeMove?: (id: string, x: number, y: number) => void;
  onEdgeBlock: (id: string) => void;
  onEdgeWeightChange: (id: string, distance: number, time: number) => void;
  onCanvasClick: (x: number, y: number) => void;
}

interface EdgeViewProps {
  edge: Edge;
  ax: number;
  ay: number;
  bx: number;
  by: number;
  isPath: boolean;
  isEditing: boolean;
  removeMode: boolean;
  onBlock: (id: string) => void;
  onOpenEditor: (e: Edge) => void;
}

const EdgeView = memo(function EdgeView({
  edge,
  ax,
  ay,
  bx,
  by,
  isPath,
  isEditing,
  removeMode,
  onBlock,
  onOpenEditor,
}: EdgeViewProps) {
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  return (
    <g>
      <line
        x1={ax}
        y1={ay}
        x2={bx}
        y2={by}
        stroke="transparent"
        strokeWidth="16"
        className={`cursor-pointer peer ${removeMode ? "hover:stroke-destructive/20" : ""}`}
        onClick={() => onBlock(edge.id)}
      />
      <line
        x1={ax}
        y1={ay}
        x2={bx}
        y2={by}
        stroke={
          edge.blocked
            ? "hsl(var(--edge-blocked))"
            : isPath
            ? "hsl(var(--edge-path))"
            : "hsl(var(--edge))"
        }
        strokeWidth={isPath ? 3.5 : 2}
        strokeDasharray={edge.blocked ? "8 4" : undefined}
        opacity={edge.blocked ? 0.5 : 1}
        filter={isPath ? "url(#glow)" : undefined}
        className={
          isPath
            ? "animate-draw-path"
            : `transition-all duration-300 ${
                removeMode
                  ? "peer-hover:stroke-destructive peer-hover:stroke-[3px] peer-hover:opacity-80"
                  : "peer-hover:stroke-[hsl(var(--primary))] peer-hover:stroke-[3px] peer-hover:opacity-80"
              }`
        }
      />
      <rect
        x={mx - 26}
        y={my - 12}
        width="52"
        height="24"
        rx="8"
        fill="hsl(var(--glass-bg) / 0.85)"
        stroke={isEditing ? "hsl(var(--primary))" : "hsl(var(--border) / 0.6)"}
        strokeWidth={isEditing ? 1.5 : 0.75}
        className="cursor-pointer transition-colors hover:stroke-[hsl(var(--primary))] hover:stroke-[1.5px]"
        onClick={() => onBlock(edge.id)}
        onDoubleClick={(ev) => {
          ev.stopPropagation();
          onOpenEditor(edge);
        }}
      />
      <text
        x={mx}
        y={my + 4}
        textAnchor="middle"
        className="text-[9px] font-mono fill-muted-foreground pointer-events-none select-none"
      >
        {edge.distance}km · {edge.time}min
      </text>
    </g>
  );
});

interface NodeViewProps {
  node: Node;
  isStart: boolean;
  isEnd: boolean;
  isInPath: boolean;
  isPending: boolean;
  interactionMode: GraphCanvasProps["interactionMode"];
  onPointerDown: (e: React.PointerEvent, id: string) => void;
  onClick: (id: string) => void;
}

const NodeView = memo(function NodeView({
  node,
  isStart,
  isEnd,
  isInPath,
  isPending,
  interactionMode,
  onPointerDown,
  onClick,
}: NodeViewProps) {
  let fillColor = "hsl(var(--secondary))";
  let strokeColor = "hsl(var(--node))";
  let r = 18;

  if (isPending) {
    fillColor = "hsl(var(--primary) / 0.3)";
    strokeColor = "hsl(var(--primary))";
    r = 22;
  } else if (isStart) {
    fillColor = "hsl(var(--primary))";
    strokeColor = "hsl(var(--primary))";
    r = 22;
  } else if (isEnd) {
    fillColor = "hsl(var(--accent))";
    strokeColor = "hsl(var(--accent))";
    r = 22;
  } else if (isInPath) {
    fillColor = "hsl(var(--edge-path) / 0.3)";
    strokeColor = "hsl(var(--edge-path))";
  }

  let cursorClass = "cursor-grab active:cursor-grabbing";
  if (interactionMode === "remove")
    cursorClass = "cursor-pointer hover:!fill-destructive hover:!stroke-destructive";
  if (interactionMode === "addNode") cursorClass = "cursor-default";
  if (interactionMode === "addEdge") cursorClass = "cursor-pointer";

  return (
    <g
      className={cursorClass}
      onPointerDown={(e) => onPointerDown(e, node.id)}
      onClick={() => onClick(node.id)}
    >
      {(isStart || isEnd) && (
        <circle
          cx={node.x}
          cy={node.y}
          r={r + 6}
          fill="none"
          stroke={strokeColor}
          strokeWidth="1.5"
          opacity="0.3"
          className="animate-pulse"
        />
      )}
      <circle
        cx={node.x}
        cy={node.y}
        r={r}
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth="2.5"
        className="transition-all duration-300 hover:brightness-125"
      />
      <text
        x={node.x}
        y={node.y + 5}
        textAnchor="middle"
        className="text-sm font-bold fill-foreground pointer-events-none select-none"
      >
        {node.label}
      </text>
    </g>
  );
});

function GraphCanvas({
  nodes,
  edges,
  pathNodeIds,
  pathEdgeIds,
  startId,
  endId,
  interactionMode,
  pendingEdgeStart,
  onNodeClick,
  onNodeMove,
  onEdgeBlock,
  onEdgeWeightChange,
  onCanvasClick,
}: GraphCanvasProps) {
  const nodeMap = useMemo(() => {
    const m = new Map<string, Node>();
    for (let i = 0; i < nodes.length; i++) m.set(nodes[i].id, nodes[i]);
    return m;
  }, [nodes]);

  const pathEdgeSet = useMemo(() => new Set(pathEdgeIds), [pathEdgeIds]);
  const pathNodeSet = useMemo(() => new Set(pathNodeIds), [pathNodeIds]);

  const [editingEdge, setEditingEdge] = useState<string | null>(null);
  const [editDist, setEditDist] = useState("");
  const [editTime, setEditTime] = useState("");
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggedNodeRef = useRef<string | null>(null);
  const isDraggingRef = useRef(false);
  const rafIdRef = useRef<number | null>(null);
  const pendingPointRef = useRef<{ x: number; y: number } | null>(null);

  const getSvgPoint = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    return pt.matrixTransform(ctm.inverse());
  }, []);

  const getEdgeMidpoint = useCallback(
    (e: Edge) => {
      const a = nodeMap.get(e.from);
      const b = nodeMap.get(e.to);
      if (!a || !b) return { x: 0, y: 0 };
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    },
    [nodeMap]
  );

  const openEditor = useCallback((e: Edge) => {
    setEditingEdge(e.id);
    setEditDist(String(e.distance));
    setEditTime(String(e.time));
  }, []);

  const saveEdit = () => {
    if (!editingEdge) return;
    const d = parseFloat(editDist);
    const t = parseFloat(editTime);
    if (!isNaN(d) && d > 0 && !isNaN(t) && t > 0) {
      onEdgeWeightChange(editingEdge, Math.round(d * 10) / 10, Math.round(t));
    }
    setEditingEdge(null);
  };

  const cancelEdit = () => setEditingEdge(null);

  const flushPointer = useCallback(() => {
    rafIdRef.current = null;
    const p = pendingPointRef.current;
    if (!p) return;
    if (interactionMode === "addEdge" && pendingEdgeStart) {
      setCursorPos({ x: p.x, y: p.y });
    }
    const dragged = draggedNodeRef.current;
    if (dragged && onNodeMove) {
      isDraggingRef.current = true;
      onNodeMove(dragged, Math.round(p.x), Math.round(p.y));
    }
  }, [interactionMode, pendingEdgeStart, onNodeMove]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (
        !draggedNodeRef.current &&
        !(interactionMode === "addEdge" && pendingEdgeStart)
      ) {
        return;
      }
      const p = getSvgPoint(e.clientX, e.clientY);
      if (!p) return;
      pendingPointRef.current = { x: p.x, y: p.y };
      if (rafIdRef.current == null) {
        rafIdRef.current = requestAnimationFrame(flushPointer);
      }
    },
    [getSvgPoint, flushPointer, interactionMode, pendingEdgeStart]
  );

  const handlePointerUp = useCallback(() => {
    draggedNodeRef.current = null;
    if (isDraggingRef.current) {
      setTimeout(() => {
        isDraggingRef.current = false;
      }, 50);
    }
  }, []);

  const handleNodePointerDown = useCallback((e: React.PointerEvent, id: string) => {
    e.stopPropagation();
    if (e.button !== 0) return;
    draggedNodeRef.current = id;
    isDraggingRef.current = false;
    (e.target as Element).setPointerCapture(e.pointerId);
  }, []);

  const handleNodeClickGuarded = useCallback(
    (id: string) => {
      if (!isDraggingRef.current) onNodeClick(id);
    },
    [onNodeClick]
  );

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (
        interactionMode !== "addNode" &&
        !(interactionMode === "addEdge" && pendingEdgeStart)
      ) {
        return;
      }
      const p = getSvgPoint(e.clientX, e.clientY);
      if (p) onCanvasClick(Math.round(p.x), Math.round(p.y));
    },
    [interactionMode, pendingEdgeStart, getSvgPoint, onCanvasClick]
  );

  const editingEdgeObj = editingEdge ? edges.find((e) => e.id === editingEdge) : null;

  return (
    <div className="relative w-full h-full min-h-[400px]">
      <svg
        ref={svgRef}
        viewBox="0 0 800 640"
        className="w-full h-full touch-none"
        preserveAspectRatio="xMidYMid meet"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onClick={handleCanvasClick}
      >
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="hsl(var(--border))"
              strokeWidth="0.5"
              opacity="0.3"
            />
          </pattern>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <rect width="800" height="640" fill="url(#grid)" />

        {interactionMode === "addEdge" && pendingEdgeStart && cursorPos && (() => {
          const startNode = nodeMap.get(pendingEdgeStart);
          if (!startNode) return null;
          return (
            <line
              x1={startNode.x}
              y1={startNode.y}
              x2={cursorPos.x}
              y2={cursorPos.y}
              stroke="hsl(var(--primary))"
              strokeWidth="2"
              strokeDasharray="4"
              opacity="0.6"
              className="pointer-events-none"
            />
          );
        })()}

        {edges.map((e) => {
          const a = nodeMap.get(e.from);
          const b = nodeMap.get(e.to);
          if (!a || !b) return null;
          return (
            <EdgeView
              key={e.id}
              edge={e}
              ax={a.x}
              ay={a.y}
              bx={b.x}
              by={b.y}
              isPath={pathEdgeSet.has(e.id)}
              isEditing={editingEdge === e.id}
              removeMode={interactionMode === "remove"}
              onBlock={onEdgeBlock}
              onOpenEditor={openEditor}
            />
          );
        })}

        {nodes.map((n) => (
          <NodeView
            key={n.id}
            node={n}
            isStart={n.id === startId}
            isEnd={n.id === endId}
            isInPath={pathNodeSet.has(n.id)}
            isPending={n.id === pendingEdgeStart}
            interactionMode={interactionMode}
            onPointerDown={handleNodePointerDown}
            onClick={handleNodeClickGuarded}
          />
        ))}
      </svg>

      {editingEdgeObj && (() => {
        const mid = getEdgeMidpoint(editingEdgeObj);
        const leftPct = (mid.x / 800) * 100;
        const topPct = (mid.y / 640) * 100;
        return (
          <div
            className="absolute z-50 glass p-3"
            style={{
              left: `${leftPct}%`,
              top: `${topPct}%`,
              transform: "translate(-50%, -120%)",
              minWidth: 200,
            }}
          >
            <p className="text-xs font-semibold text-foreground mb-2">
              Editar peso — {editingEdgeObj.from} ↔ {editingEdgeObj.to}
            </p>
            <div className="flex gap-2 mb-2">
              <div className="flex-1">
                <label className="text-[10px] text-muted-foreground">Dist (km)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={editDist}
                  onChange={(e) => setEditDist(e.target.value)}
                  className="w-full glass-subtle rounded-md px-2 py-1 text-xs text-foreground outline-none focus:ring-1 focus:ring-primary"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") saveEdit();
                    if (e.key === "Escape") cancelEdit();
                  }}
                />
              </div>
              <div className="flex-1">
                <label className="text-[10px] text-muted-foreground">Tempo (min)</label>
                <input
                  type="number"
                  step="1"
                  min="1"
                  value={editTime}
                  onChange={(e) => setEditTime(e.target.value)}
                  className="w-full glass-subtle rounded-md px-2 py-1 text-xs text-foreground outline-none focus:ring-1 focus:ring-primary"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") saveEdit();
                    if (e.key === "Escape") cancelEdit();
                  }}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={saveEdit}
                className="flex-1 text-[11px] bg-primary text-primary-foreground rounded-md px-2 py-1 hover:opacity-90 transition"
              >
                Salvar
              </button>
              <button
                onClick={cancelEdit}
                className="flex-1 text-[11px] glass-subtle text-muted-foreground rounded-md px-2 py-1 hover:text-foreground transition"
              >
                Cancelar
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}


export default memo(GraphCanvas);
