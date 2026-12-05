import type { Side, TeamNode } from '@/types/domain'

/** The API returns three levels below the member; deeper people exist only as counts. */
export const VISIBLE_DEPTH = 3
/** Rows drawn at once: the focused node plus three generations, shrinking with depth. */
export const ROWS = 4

export interface IndexedNode {
  node: TeamNode
  /** Depth below the signed-in member (0 = you). */
  depth: number
  /** memberIds from you down to this node, inclusive. */
  path: readonly string[]
}

export function indexTree(root: TeamNode): ReadonlyMap<string, IndexedNode> {
  const walk = (node: TeamNode | null, depth: number, path: readonly string[]): [string, IndexedNode][] => {
    if (!node) return []
    const here = [...path, node.memberId]
    return [[node.memberId, { node, depth, path: here }], ...walk(node.left, depth + 1, here), ...walk(node.right, depth + 1, here)]
  }
  return new Map(walk(root, 0, []))
}

/** Left/right downline counts — only known while the children are within the visible depth. */
export function legCounts(node: TeamNode, depth: number): { left: number; right: number } | null {
  if (depth >= VISIBLE_DEPTH) return null
  return {
    left: node.left ? node.left.downlineCount + 1 : 0,
    right: node.right ? node.right.downlineCount + 1 : 0,
  }
}

interface SlotBase {
  key: string
  /** Row in the current view (0 = focused node). */
  row: number
  /** Horizontal centre as a fraction of the canvas width. */
  cx: number
  /** Parent centre (fraction) — absent for the focused node. */
  parentCx?: number
}

export type Slot =
  | (SlotBase & { kind: 'node'; node: TeamNode; depth: number; side?: Side })
  | (SlotBase & { kind: 'open'; parent: TeamNode; side: Side })
  | (SlotBase & { kind: 'more'; parent: TeamNode; count: number })

const centre = (row: number, index: number) => (2 * index + 1) / 2 ** (row + 1)

/**
 * Flatten the focused subtree into positioned slots. A null child within the visible
 * depth is a real open spot; below it we only know a count, drawn as a "more" stub.
 */
export function buildSlots(focus: TeamNode, focusDepth: number): Slot[] {
  const walk = (node: TeamNode, row: number, index: number, depth: number, parentCx?: number, side?: Side): Slot[] => {
    const cx = centre(row, index)
    const self: Slot = { kind: 'node', key: node.memberId, row, cx, parentCx, node, depth, side }
    if (row + 1 >= ROWS) return [self]
    if (depth >= VISIBLE_DEPTH) {
      return node.downlineCount > 0 ? [self, { kind: 'more', key: `more-${node.memberId}`, row: row + 1, cx, parentCx: cx, parent: node, count: node.downlineCount }] : [self]
    }
    const children = (['left', 'right'] as const).flatMap((s, k): Slot[] => {
      const child = node[s]
      const childIndex = index * 2 + k
      return child
        ? walk(child, row + 1, childIndex, depth + 1, cx, s)
        : [{ kind: 'open', key: `open-${node.memberId}-${s}`, row: row + 1, cx: centre(row + 1, childIndex), parentCx: cx, parent: node, side: s }]
    })
    return [self, ...children]
  }
  return walk(focus, 0, 0, focusDepth)
}

// ───────────── geometry (px) ─────────────

export interface RowSpec {
  top: number
  height: number
  maxWidth: number
  gap: number
}

export const ROW_SPECS: readonly RowSpec[] = [
  { top: 18, height: 100, maxWidth: 260, gap: 24 },
  { top: 168, height: 116, maxWidth: 172, gap: 14 },
  { top: 330, height: 112, maxWidth: 88, gap: 6 },
  { top: 486, height: 44, maxWidth: 44, gap: 0 },
]

export const CANVAS_HEIGHT = 548
const MORE_HEIGHT = 44
const MORE_MAX = [0, 200, 104, 60] as const

export function slotBox(row: number, canvasWidth: number, kind: Slot['kind']): { top: number; width: number; height: number } {
  const spec = ROW_SPECS[Math.min(row, ROW_SPECS.length - 1)]!
  if (kind === 'more') {
    const parentLane = canvasWidth / 2 ** Math.max(0, row - 1)
    return { top: spec.top, height: MORE_HEIGHT, width: Math.min(MORE_MAX[Math.min(row, 3)] ?? 60, parentLane - 10) }
  }
  const lane = canvasWidth / 2 ** row
  return { top: spec.top, height: spec.height, width: Math.max(36, Math.min(spec.maxWidth, lane - spec.gap)) }
}

/** Rounded elbow from parent bottom-centre to child top-centre. */
export function elbow(px: number, py: number, cx: number, cy: number): string {
  if (Math.abs(cx - px) < 0.5) return `M${px},${py}V${cy}`
  const mid = py + (cy - py) / 2
  const dir = cx > px ? 1 : -1
  const r = Math.min(10, Math.abs(cx - px) / 2, (cy - py) / 2)
  return `M${px},${py}V${mid - r}Q${px},${mid} ${px + dir * r},${mid}H${cx - dir * r}Q${cx},${mid} ${cx},${mid + r}V${cy}`
}
