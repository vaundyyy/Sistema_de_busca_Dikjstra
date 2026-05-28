export interface Node {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface Edge {
  id: string;
  from: string;
  to: string;
  distance: number; // km
  time: number; // min
  blocked: boolean;
}

export interface DijkstraResult {
  path: string[];
  totalDistance: number;
  totalTime: number;
}

// Binary min-heap for priority queue
class MinHeap<T> {
  private heap: { key: number; value: T }[] = [];

  get size() {
    return this.heap.length;
  }

  push(key: number, value: T) {
    this.heap.push({ key, value });
    this.bubbleUp(this.heap.length - 1);
  }

  pop(): { key: number; value: T } | undefined {
    if (this.heap.length === 0) return undefined;
    const top = this.heap[0];
    const last = this.heap.pop()!;
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.sinkDown(0);
    }
    return top;
  }

  private bubbleUp(i: number) {
    const h = this.heap;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (h[i].key < h[p].key) {
        [h[i], h[p]] = [h[p], h[i]];
        i = p;
      } else break;
    }
  }

  private sinkDown(i: number) {
    const h = this.heap;
    const n = h.length;
    while (true) {
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      let s = i;
      if (l < n && h[l].key < h[s].key) s = l;
      if (r < n && h[r].key < h[s].key) s = r;
      if (s !== i) {
        [h[i], h[s]] = [h[s], h[i]];
        i = s;
      } else break;
    }
  }
}

export function dijkstra(
  nodes: Node[],
  edges: Edge[],
  startId: string,
  endId: string,
  weightKey: "distance" | "time"
): DijkstraResult | null {
  // Build adjacency once
  const adjacency = new Map<string, { to: string; weight: number; edgeId: string }[]>();
  for (let i = 0; i < nodes.length; i++) adjacency.set(nodes[i].id, []);

  for (let i = 0; i < edges.length; i++) {
    const e = edges[i];
    if (e.blocked) continue;
    const w = weightKey === "distance" ? e.distance : e.time;
    adjacency.get(e.from)?.push({ to: e.to, weight: w, edgeId: e.id });
    adjacency.get(e.to)?.push({ to: e.from, weight: w, edgeId: e.id });
  }

  const dist = new Map<string, number>();
  const prev = new Map<string, string | null>();
  for (let i = 0; i < nodes.length; i++) {
    dist.set(nodes[i].id, Infinity);
    prev.set(nodes[i].id, null);
  }
  dist.set(startId, 0);

  const pq = new MinHeap<string>();
  pq.push(0, startId);

  while (pq.size > 0) {
    const { key: d, value: u } = pq.pop()!;
    if (u === endId) break;
    if (d > (dist.get(u) ?? Infinity)) continue;

    const neighbors = adjacency.get(u);
    if (!neighbors) continue;
    for (let i = 0; i < neighbors.length; i++) {
      const n = neighbors[i];
      const alt = d + n.weight;
      if (alt < (dist.get(n.to) ?? Infinity)) {
        dist.set(n.to, alt);
        prev.set(n.to, u);
        pq.push(alt, n.to);
      }
    }
  }

  if ((dist.get(endId) ?? Infinity) === Infinity) return null;

  const path: string[] = [];
  let current: string | null = endId;
  while (current) {
    path.unshift(current);
    current = prev.get(current) ?? null;
  }

  // Edge lookup by endpoint pair (undirected)
  const edgeByPair = new Map<string, Edge>();
  for (let i = 0; i < edges.length; i++) {
    const e = edges[i];
    if (e.blocked) continue;
    edgeByPair.set(e.from + "|" + e.to, e);
    edgeByPair.set(e.to + "|" + e.from, e);
  }

  let totalDistance = 0;
  let totalTime = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const edge = edgeByPair.get(path[i] + "|" + path[i + 1]);
    if (edge) {
      totalDistance += edge.distance;
      totalTime += edge.time;
    }
  }

  return { path, totalDistance, totalTime };
}

// Get edge IDs that form the path
export function getPathEdges(path: string[], edges: Edge[]): string[] {
  if (path.length < 2) return [];
  const edgeByPair = new Map<string, string>();
  for (let i = 0; i < edges.length; i++) {
    const e = edges[i];
    if (e.blocked) continue;
    edgeByPair.set(e.from + "|" + e.to, e.id);
    edgeByPair.set(e.to + "|" + e.from, e.id);
  }
  const out: string[] = [];
  for (let i = 0; i < path.length - 1; i++) {
    const id = edgeByPair.get(path[i] + "|" + path[i + 1]);
    if (id) out.push(id);
  }
  return out;
}

// Default city map
export function createDefaultGraph(): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = [
    { id: "A", label: "A", x: 120, y: 80 },
    { id: "B", label: "B", x: 320, y: 60 },
    { id: "C", label: "C", x: 520, y: 100 },
    { id: "D", label: "D", x: 80, y: 250 },
    { id: "E", label: "E", x: 280, y: 220 },
    { id: "F", label: "F", x: 480, y: 260 },
    { id: "G", label: "G", x: 680, y: 200 },
    { id: "H", label: "H", x: 150, y: 420 },
    { id: "I", label: "I", x: 350, y: 400 },
    { id: "J", label: "J", x: 550, y: 420 },
    { id: "K", label: "K", x: 700, y: 380 },
    { id: "L", label: "L", x: 250, y: 540 },
    { id: "M", label: "M", x: 500, y: 560 },
  ];

  const edges: Edge[] = [
    { id: "e1", from: "A", to: "B", distance: 3.2, time: 5, blocked: false },
    { id: "e2", from: "B", to: "C", distance: 2.8, time: 4, blocked: false },
    { id: "e3", from: "A", to: "D", distance: 2.5, time: 6, blocked: false },
    { id: "e4", from: "A", to: "E", distance: 3.0, time: 5, blocked: false },
    { id: "e5", from: "B", to: "E", distance: 2.2, time: 3, blocked: false },
    { id: "e6", from: "C", to: "F", distance: 2.0, time: 3, blocked: false },
    { id: "e7", from: "C", to: "G", distance: 2.5, time: 4, blocked: false },
    { id: "e8", from: "D", to: "E", distance: 2.8, time: 4, blocked: false },
    { id: "e9", from: "D", to: "H", distance: 2.3, time: 5, blocked: false },
    { id: "e10", from: "E", to: "F", distance: 2.6, time: 4, blocked: false },
    { id: "e11", from: "E", to: "I", distance: 2.4, time: 4, blocked: false },
    { id: "e12", from: "F", to: "G", distance: 2.2, time: 3, blocked: false },
    { id: "e13", from: "F", to: "J", distance: 2.1, time: 3, blocked: false },
    { id: "e14", from: "G", to: "K", distance: 2.0, time: 3, blocked: false },
    { id: "e15", from: "H", to: "I", distance: 2.7, time: 5, blocked: false },
    { id: "e16", from: "H", to: "L", distance: 1.8, time: 3, blocked: false },
    { id: "e17", from: "I", to: "J", distance: 2.5, time: 4, blocked: false },
    { id: "e18", from: "I", to: "L", distance: 2.0, time: 3, blocked: false },
    { id: "e19", from: "J", to: "K", distance: 2.3, time: 4, blocked: false },
    { id: "e20", from: "J", to: "M", distance: 1.9, time: 3, blocked: false },
    { id: "e21", from: "L", to: "M", distance: 3.0, time: 5, blocked: false },
    { id: "e22", from: "K", to: "M", distance: 3.5, time: 6, blocked: false },
  ];

  return { nodes, edges };
}
