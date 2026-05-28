import { Node, Edge, DijkstraResult } from "@/lib/graph";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Ban, RotateCcw, Route, MapPin, Flag, MousePointer2, PlusCircle, Link as LinkIcon, Trash2 } from "lucide-react";

interface ControlPanelProps {
  nodes: Node[];
  edges: Edge[];
  startId: string | null;
  endId: string | null;
  result: DijkstraResult | null;
  weightMode: "distance" | "time";
  interactionMode: "interact" | "addNode" | "addEdge" | "remove";
  onInteractionModeChange: (mode: "interact" | "addNode" | "addEdge" | "remove") => void;
  onStartChange: (id: string) => void;
  onEndChange: (id: string) => void;
  onWeightModeChange: (m: "distance" | "time") => void;
  onReset: () => void;
  onClearBlocks: () => void;
}

export default function ControlPanel({
  nodes,
  edges,
  startId,
  endId,
  result,
  weightMode,
  interactionMode,
  onInteractionModeChange,
  onStartChange,
  onEndChange,
  onWeightModeChange,
  onReset,
  onClearBlocks,
}: ControlPanelProps) {
  const blockedCount = edges.filter((e) => e.blocked).length;

  return (
    <div className="flex flex-col gap-5 p-5 glass">
      <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
        <Route className="w-5 h-5 text-primary" />
        Painel de Controle
      </h2>

      {/* Ferramentas */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground">Ferramentas</label>
        <div className="grid grid-cols-4 gap-2">
          <Button
            size="sm"
            variant={interactionMode === "interact" ? "default" : "secondary"}
            onClick={() => onInteractionModeChange("interact")}
            title="Interagir / Mover"
            className="px-0"
          >
            <MousePointer2 className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant={interactionMode === "addNode" ? "default" : "secondary"}
            onClick={() => onInteractionModeChange("addNode")}
            title="Adicionar Nó"
            className="px-0"
          >
            <PlusCircle className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant={interactionMode === "addEdge" ? "default" : "secondary"}
            onClick={() => onInteractionModeChange("addEdge")}
            title="Adicionar Aresta"
            className="px-0"
          >
            <LinkIcon className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant={interactionMode === "remove" ? "destructive" : "secondary"}
            onClick={() => onInteractionModeChange("remove")}
            title="Remover"
            className="px-0"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Start */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-primary" /> Origem
        </label>
        <Select value={startId ?? ""} onValueChange={onStartChange}>
          <SelectTrigger className="glass-subtle border-0">
            <SelectValue placeholder="Selecionar nó" />
          </SelectTrigger>
          <SelectContent>
            {nodes.map((n) => (
              <SelectItem key={n.id} value={n.id} disabled={n.id === endId}>
                Nó {n.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* End */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
          <Flag className="w-3.5 h-3.5 text-accent" /> Destino
        </label>
        <Select value={endId ?? ""} onValueChange={onEndChange}>
          <SelectTrigger className="glass-subtle border-0">
            <SelectValue placeholder="Selecionar nó" />
          </SelectTrigger>
          <SelectContent>
            {nodes.map((n) => (
              <SelectItem key={n.id} value={n.id} disabled={n.id === startId}>
                Nó {n.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Weight mode */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground">Otimizar por</label>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={weightMode === "distance" ? "default" : "secondary"}
            className="flex-1"
            onClick={() => onWeightModeChange("distance")}
          >
            Distância
          </Button>
          <Button
            size="sm"
            variant={weightMode === "time" ? "default" : "secondary"}
            className="flex-1"
            onClick={() => onWeightModeChange("time")}
          >
            Tempo
          </Button>
        </div>
      </div>

      {/* Result */}
      {result && (
        <div className="p-3 rounded-xl glass-subtle space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <p className="text-xs font-medium text-muted-foreground">Menor caminho</p>
          <div className="flex flex-wrap gap-1">
            {result.path.map((id, i) => (
              <span key={id} className="flex items-center gap-1">
                <Badge variant="outline" className="text-xs border-primary text-primary">
                  {id}
                </Badge>
                {i < result.path.length - 1 && (
                  <span className="text-muted-foreground text-xs">→</span>
                )}
              </span>
            ))}
          </div>
          <div className="flex gap-4 text-sm font-mono pt-1">
            <span className="text-primary">{result.totalDistance.toFixed(1)} km</span>
            <span className="text-accent">{result.totalTime} min</span>
          </div>
        </div>
      )}

      {startId && endId && !result && (
        <div className="p-3 rounded-xl glass-subtle text-sm text-destructive">
          Sem caminho disponível entre {startId} e {endId}
        </div>
      )}

      {/* Blocked info */}
      {blockedCount > 0 && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Ban className="w-3.5 h-3.5 text-destructive" />
            {blockedCount} rua(s) bloqueada(s)
          </span>
          <Button size="sm" variant="ghost" onClick={onClearBlocks} className="text-xs">
            Limpar
          </Button>
        </div>
      )}

      <Button variant="secondary" onClick={onReset} className="mt-auto gap-2">
        <RotateCcw className="w-4 h-4" /> Resetar Tudo
      </Button>

      <div className="text-[10px] text-muted-foreground space-y-1 pt-2 border-t border-border">
        <p>• Clique em um <strong>nó</strong> para definir origem/destino</p>
        <p>• Clique em uma <strong>aresta</strong> para bloquear/desbloquear</p>
        <p>• <strong>Duplo clique</strong> no rótulo da aresta para editar peso</p>
        <p>• O caminho é recalculado automaticamente</p>
      </div>
    </div>
  );
}
