'use client';

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import ReactFlow, {
  Controls,
  type Edge,
  type Node,
  type NodeProps,
  MarkerType,
  Handle,
  Position,
} from "reactflow";
import "reactflow/dist/style.css";
import { decodePlanState, encodePlanState } from "@/lib/planEncoding";
import { createPlan } from "@/lib/planner";
import { getItemById } from "@/lib/gameData";
import { GiPotionBall, GiHerbsBundle } from "react-icons/gi";
import {
  FiSettings,
  FiArrowLeft,
  FiPackage,
  FiZap,
  FiShare2,
  FiEyeOff,
  FiEye,
} from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";

interface PlanPageClientProps {
  encoded: string;
}

type PlanNodeRole = "input" | "result" | "intermediate" | "potion";

interface PlanNodeData {
  label: string;
  kind: "item" | "process";
  role: PlanNodeRole;
  quantity?: number;
  crafts?: number;
  xp?: number;
}

type PlanFlowNode = Node<PlanNodeData>;
type PlanFlowEdge = Edge;

function PlanGraphNode({ data }: NodeProps<PlanNodeData>) {
  const roleConfig: Record<
    PlanNodeRole,
    {
      label: string;
      badgeClass: string;
      borderClass: string;
      Icon: React.ComponentType<{ className?: string }>;
    }
  > = {
    input: {
      label: "Input",
      badgeClass: "bg-sky-500/95 text-sky-50",
      borderClass: "border-sky-400/70",
      Icon: GiHerbsBundle,
    },
    result: {
      label: "Result",
      badgeClass: "bg-violet-500/95 text-violet-50",
      borderClass: "border-violet-400/70",
      Icon: GiPotionBall,
    },
    intermediate: {
      label: "Intermediate",
      badgeClass: "bg-amber-500/95 text-amber-50",
      borderClass: "border-amber-400/70",
      Icon: FiPackage,
    },
    potion: {
      label: "Potion",
      badgeClass: "bg-violet-500/95 text-violet-50",
      borderClass: "border-violet-400/70",
      Icon: GiPotionBall,
    },
  };

  const cfg = roleConfig[data.role] ?? roleConfig.intermediate;

  return (
    <div className="relative min-w-[160px] max-w-xs">
      <Handle
        type="target"
        position={Position.Left}
        style={{
          width: 8,
          height: 8,
          borderRadius: 999,
          background: "rgba(148, 163, 184, 0.9)",
        }}
      />
      <Handle
        type="source"
        position={Position.Right}
        style={{
          width: 8,
          height: 8,
          borderRadius: 999,
          background: "rgba(148, 163, 184, 0.9)",
        }}
      />
      <div
        className={`rounded-2xl border bg-background/90 px-3 py-2 text-[10px] shadow-md shadow-foreground/20 ${cfg.borderClass}`}
      >
        <div className="mb-1 flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-medium ${cfg.badgeClass}`}
          >
            <cfg.Icon className="h-3 w-3" />
            {cfg.label}
          </span>
        </div>
        <div className="text-[11px] font-semibold leading-snug text-foreground">
          {data.label}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] text-foreground/70">
          {typeof data.quantity === "number" && (
            <span className="inline-flex items-center gap-1">
              <FiPackage className="h-3 w-3" />
              {data.quantity.toLocaleString("en-US")}
            </span>
          )}
          {typeof data.xp === "number" && data.xp > 0 && (
            <span className="inline-flex items-center gap-1">
              <FiZap className="h-3 w-3" />
              {data.xp.toLocaleString("en-US")} XP
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

const nodeTypes = {
  planNode: PlanGraphNode,
};

export function PlanPageClient({ encoded }: PlanPageClientProps) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarToggleVisible, setSidebarToggleVisible] = useState(false);
  const [shareTick, setShareTick] = useState(0);
  const [shareToastVisible, setShareToastVisible] = useState(false);

  const state = useMemo(() => decodePlanState(encoded), [encoded]);

  const [quantityInput, setQuantityInput] = useState<number>(() => state?.quantity ?? 1);
  const [debouncedQuantity, setDebouncedQuantity] = useState<number>(quantityInput);

  // Keep local quantity in sync if the encoded state changes (e.g. via URL).
  useEffect(() => {
    if (!state) return;
    setQuantityInput(state.quantity);
    setDebouncedQuantity(state.quantity);
  }, [state?.itemId, state?.quantity]);

  // Debounce quantity changes before recomputing the plan / updating URL.
  useEffect(() => {
    const handle = window.setTimeout(() => {
      setDebouncedQuantity(quantityInput);
    }, 400);
    return () => window.clearTimeout(handle);
  }, [quantityInput]);

  const plan = useMemo(() => {
    if (!state) return null;
    return createPlan({ itemId: state.itemId, quantity: debouncedQuantity });
  }, [state, debouncedQuantity]);

  const decodeError = !state
    ? "This plan link is invalid or has expired."
    : null;

  function handleChangePotion() {
    router.push("/");
  }

  function handleQuantityChange(value: string) {
    const num = Number(value.replace(/[^0-9]/g, ""));
    const nextQuantity = !Number.isFinite(num) || num <= 0 ? 1 : num;
    setQuantityInput(nextQuantity);
  }

  function handleCopyLink() {
    if (typeof window === "undefined") return;
    const url = window.location.href;
    window.navigator.clipboard?.writeText(url).catch(() => {
      // Best-effort; no UI error handling here.
    });
    setShareTick((t) => t + 1);
    setShareToastVisible(true);
  }

  const { nodes, edges } = useMemo(() => {
    if (!plan) {
      return { nodes: [] as PlanFlowNode[], edges: [] as PlanFlowEdge[] };
    }

    // Aggregate total quantities for items used/produced in the plan.
    const itemTotals = new Map<string, number>();
    for (const ing of plan.allIngredients) {
      itemTotals.set(ing.item.id, ing.totalQty);
    }
    itemTotals.set(plan.target.id, plan.quantity);

    // Depth information for item nodes only, taken from the planner graph.
    const itemDepth = new Map<string, number>(); // nodeId -> depth
    let maxDepth = 0;

    for (const node of plan.graph.nodes) {
      if (node.kind === "item") {
        itemDepth.set(node.id, node.depth);
        if (node.depth > maxDepth) {
          maxDepth = node.depth;
        }
      }
    }

    // Per-item XP totals (only for crafted outputs).
    const itemXp = new Map<string, number>();
    for (const step of plan.steps) {
      const outItemId = step.recipe.output.itemId;
      const prevXp = itemXp.get(outItemId) ?? 0;
      itemXp.set(outItemId, prevXp + step.stepXp);
    }

    // Build item-only adjacency and edges from plan steps:
    // ingredient item -> crafted output item.
    const incomingByTarget = new Map<string, string[]>();
    const outgoingBySource = new Map<string, string[]>();
    const edgeKeys = new Set<string>();
    const itemEdges: PlanFlowEdge[] = [];

    const edgeColor = "rgba(148, 163, 184, 0.85)";

    for (const step of plan.steps) {
      const outItemId = step.recipe.output.itemId;
      const to = `item-${outItemId}`;

      for (const ing of step.ingredients) {
        const fromItemId = ing.item.id;
        const from = `item-${fromItemId}`;
        const key = `${from}->${to}`;
        if (!edgeKeys.has(key)) {
          edgeKeys.add(key);

          const incoming = incomingByTarget.get(to) ?? [];
          incoming.push(from);
          incomingByTarget.set(to, incoming);

          const outgoing = outgoingBySource.get(from) ?? [];
          outgoing.push(to);
          outgoingBySource.set(from, outgoing);

          itemEdges.push({
            id: key,
            source: from,
            target: to,
            type: "smoothstep",
            animated: false,
            style: {
              stroke: edgeColor,
              strokeWidth: 1.4,
            },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: edgeColor,
              width: 18,
              height: 18,
            },
          });
        }
      }
    }

    // Row index (vertical lane) per item node.
    const nodeRowIndex = new Map<string, number>();
    let nextBaseRow = 0;

    // Base inputs: no incoming edges.
    for (const [nodeId] of itemDepth.entries()) {
      const hasIncoming = incomingByTarget.has(nodeId);
      if (!hasIncoming) {
        nodeRowIndex.set(nodeId, nextBaseRow++);
      }
    }

    // Process remaining nodes left-to-right so rows flow from inputs to result.
    const nodesByColumn = [...itemDepth.entries()].sort(([idA, depthA], [idB, depthB]) => {
      const colA = maxDepth - depthA;
      const colB = maxDepth - depthB;
      if (colA !== colB) return colA - colB;
      return idA.localeCompare(idB);
    });

    for (const [nodeId] of nodesByColumn) {
      if (nodeRowIndex.has(nodeId)) continue;
      const incoming = incomingByTarget.get(nodeId) ?? [];
      const rows = incoming
        .map((id) => nodeRowIndex.get(id))
        .filter((v): v is number => typeof v === "number");

      if (rows.length > 0) {
        const avg = rows.reduce((sum, value) => sum + value, 0) / rows.length;
        const snapped = Math.round(avg);
        nodeRowIndex.set(nodeId, snapped);
      } else {
        nodeRowIndex.set(nodeId, nextBaseRow++);
      }
    }

    const nodes: PlanFlowNode[] = [];

    // Base spacing between columns/rows. Keep rows fairly tight,
    // but widen columns so nodes never overlap horizontally.
    const columnWidth = 220;
    const rowHeight = 100;
    const resultExtraOffset = columnWidth * 0.6;

    for (const [nodeId, depth] of itemDepth.entries()) {
      const rowIndex = nodeRowIndex.get(nodeId) ?? 0;
      // Lay out graph from left (inputs) to right (result):
      // deeper nodes (base ingredients) get smaller X, target/result largest X.
      let x = (maxDepth - depth) * columnWidth;
      const y = rowIndex * rowHeight;

      let role: PlanNodeRole = "intermediate";
      let quantity: number | undefined;
      let crafts: number | undefined;
      let xp: number | undefined;

      const itemId = nodeId.replace(/^item-/, "");
      const totalQty = itemTotals.get(itemId);
      if (typeof totalQty === "number") {
        quantity = totalQty;
      }
      const totalXp = itemXp.get(itemId);
      if (typeof totalXp === "number" && totalXp > 0) {
        xp = totalXp;
      }

      const incoming = incomingByTarget.get(nodeId) ?? [];
      const outgoing = outgoingBySource.get(nodeId) ?? [];
      const hasIncoming = incoming.length > 0;
      const hasOutgoing = outgoing.length > 0;

      const item = getItemById(itemId);
      const isPotionItem = item?.type === "potion";
      const isIntermediate = hasIncoming && hasOutgoing;

      if (isPotionItem) {
        role = "potion";
      } else if (itemId === plan.target.id) {
        role = "result";
      } else if (isIntermediate) {
        role = "intermediate";
      } else {
        role = "input";
      }

      // Nudge the final result/potion a bit further to the right
      // so it stands apart visually.
      if (itemId === plan.target.id) {
        x += resultExtraOffset;
      }

      nodes.push({
        id: nodeId,
        position: { x, y },
        data: {
          label: item?.name ?? itemId,
          kind: "item",
          role,
          quantity,
          crafts,
          xp,
        },
        style: {
          borderRadius: 16,
          padding: 0,
          border: "none",
          background: "transparent",
        },
        type: "planNode",
      });
    }

    return { nodes, edges: itemEdges };
  }, [plan]);

  const quantity = quantityInput;

  // Keep the shareable URL in sync without triggering a full route transition.
  useEffect(() => {
    if (!state) return;
    if (typeof window === "undefined") return;
    const nextEncoded = encodePlanState({ itemId: state.itemId, quantity: debouncedQuantity });
    const nextPath = `/plan/${nextEncoded}`;
    if (window.location.pathname !== nextPath) {
      window.history.replaceState(null, "", nextPath);
    }
  }, [state, debouncedQuantity]);

  // Auto-hide the "link copied" toast after a short delay.
  useEffect(() => {
    if (!shareToastVisible) return;
    const timer = window.setTimeout(() => {
      setShareToastVisible(false);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [shareToastVisible]);

  return (
    <div className="relative h-[calc(100vh-4rem)]">
      {/* Graph background */}
      <div className="absolute inset-0">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
        >
        </ReactFlow>
      </div>

      {/* Overlay panel */}
      <div className="pointer-events-none absolute inset-0 flex items-start justify-end overflow-hidden">
        <AnimatePresence
          initial={false}
          onExitComplete={() => {
            if (!sidebarOpen) {
              setSidebarToggleVisible(true);
            }
          }}
        >
          {sidebarOpen && (
            <motion.aside
              className="glass-panel pointer-events-auto m-4 flex max-h-[calc(100vh-5rem)] w-full max-w-xl flex-col gap-6 overflow-y-auto p-4 text-[0.95rem] sm:p-6"
              key="plan-sidebar"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              <div className="sticky top-0 z-10 flex  items-center justify-between gap-3 border-b border-foreground/10 pb-3 flex-col sm:flex-row">
            <button
              type="button"
              onClick={handleChangePotion}
              className="cursor-pointer inline-flex items-center gap-1 rounded-full border border-foreground/20 bg-background/80 px-3 py-1.5 text-xs font-medium text-foreground/80 shadow-sm transition hover:bg-background"
            >
              <FiArrowLeft className="text-[0.8rem]" />
              Change potion
            </button>
            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                onClick={handleCopyLink}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-foreground/20 bg-background/80 px-3.5 py-1.5 text-xs font-medium text-foreground/80 shadow-sm transition hover:bg-background"
                whileTap={{ scale: 0.94 }}
              >
                <motion.span
                  key={shareTick}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="inline-flex items-center gap-1.5"
                >
                  <FiShare2 className="text-[0.85rem]" />
                  <span>Share plan</span>
                </motion.span>
              </motion.button>
              <button
                type="button"
                onClick={() => {
                  setSidebarToggleVisible(false);
                  setSidebarOpen(false);
                }}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-foreground/20 bg-background/80 px-3.5 py-1.5 text-xs font-medium text-foreground/80 shadow-sm transition hover:bg-background"
              >
                <FiEyeOff className="text-[0.85rem]" />
                <span>Hide plan details</span>
              </button>
            </div>
          </div>

          {decodeError && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-100">
              {decodeError}
            </div>
          )}

          {plan && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0f46e1] text-lg text-white shadow-md shadow-blue-600/40">
                    <GiPotionBall />
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[0.75rem] uppercase tracking-wide text-foreground/50">
                      Potion plan
                    </span>
                    <span className="text-base font-semibold leading-tight">
                      {plan.target.name}
                    </span>
                  </div>
                </div>
                <label className="flex flex-col gap-1.5 text-[0.8rem] text-foreground/70">
                  <span className="text-[0.75rem] uppercase tracking-wide">
                    Quantity
                  </span>
                  <input
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => handleQuantityChange(e.target.value)}
                    className="w-full rounded-full bg-background px-4 py-1.5 text-right text-sm font-medium outline-none ring-2 ring-[#0f46e1]/70 focus:ring-[#0f46e1]"
                  />
                </label>
              </div>

              <div className="plan-sidebar-summary grid grid-cols-1 gap-3 text-sm">
                <div className="rounded-xl border border-foreground/10 bg-background/70 p-3">
                  <div className="flex items-center gap-1 text-[0.7rem] uppercase tracking-wide text-foreground/50">
                    <FiSettings className="text-[0.75rem]" />
                    Total XP
                  </div>
                  <div className="mt-1 text-lg font-semibold">
                    {plan.totalXp.toLocaleString("en-US")}
                  </div>
                </div>
                <div className="rounded-xl border border-foreground/10 bg-background/70 p-3">
                  <div className="flex items-center gap-1 text-[0.7rem] uppercase tracking-wide text-foreground/50">
                    <GiHerbsBundle className="text-[0.75rem]" />
                    Base ingredients
                  </div>
                  <div className="mt-1 text-sm">
                    {plan.baseIngredients.length === 0
                      ? "None"
                      : plan.baseIngredients
                          .slice(0, 3)
                          .map((ing) => `${ing.totalQty}x ${ing.item.name}`)
                          .join(", ")}
                    {plan.baseIngredients.length > 3 && "…"}
                  </div>
                </div>
              </div>

              <div className="max-h-52 space-y-2 overflow-auto rounded-xl border border-foreground/10 bg-background/70 p-3 text-sm">
                <div className="mb-1 text-[0.7rem] uppercase tracking-wide text-foreground/50">
                  Base ingredients
                </div>
                {plan.baseIngredients.map((ing) => (
                  <div key={ing.item.id} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-foreground/10 text-[0.6rem] text-foreground/70">
                        {ing.item.type === "herb" && <GiHerbsBundle />}
                        {ing.item.type === "material" && <FiPackage />}
                        {ing.item.type === "unf" && <FiSettings />}
                        {ing.item.type === "potion" && <GiPotionBall />}
                      </span>
                      <span>{ing.item.name}</span>
                    </span>
                    <span className="tabular-nums text-foreground/70">
                      {ing.totalQty.toLocaleString("en-US")}
                    </span>
                  </div>
                ))}
                {plan.baseIngredients.length === 0 && (
                  <p className="text-foreground/60">No base ingredients found for this plan.</p>
                )}
              </div>

                <div className="max-h-56 space-y-2 overflow-auto rounded-xl border border-foreground/10 bg-background/70 p-3 text-sm">
                  <div className="mb-1 text-[0.7rem] uppercase tracking-wide text-foreground/50">
                    Steps and XP
                  </div>
                  {plan.steps.map((step) => {
                    const totalOutput = step.crafts * step.recipe.output.qty;

                    return (
                      <div
                        key={step.recipe.id}
                        className="rounded-lg border border-foreground/10 bg-background/80 p-3"
                      >
                        {/* Step name */}
                        <div className="text-sm font-medium text-foreground">
                          {step.recipe.name ?? step.recipe.id}
                        </div>

                        {/* Totals row: items + XP */}
                        <div className="mt-0.5 flex items-center justify-between gap-2 text-[0.7rem] text-foreground/60">
                          <span className="inline-flex items-center gap-1">
                            <FiPackage className="h-3 w-3" />
                            <span className="tabular-nums">
                              {totalOutput.toLocaleString("en-US")}
                            </span>
                          </span>
                          <span className="tabular-nums text-foreground/70">
                            {step.stepXp.toLocaleString("en-US")} XP
                          </span>
                        </div>

                        {/* Ingredients list */}
                        <div className="mt-2 space-y-1.5 text-[0.7rem] text-foreground/70">
                          {step.ingredients.map((ing) => (
                            <div
                              key={ing.item.id}
                              className="flex items-center justify-between gap-2"
                            >
                              <span>{ing.item.name}</span>
                              <span className="tabular-nums">
                                {ing.totalQty.toLocaleString("en-US")}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
            </div>
          )}
        </motion.aside>
        )}
        </AnimatePresence>

        {sidebarToggleVisible && !sidebarOpen && (
          <motion.button
            type="button"
            onClick={() => {
              setSidebarOpen(true);
              setSidebarToggleVisible(false);
            }}
            className="pointer-events-auto m-4 inline-flex items-center gap-1.5 rounded-full border border-foreground/20 bg-background/90 px-3.5 py-1.5 text-xs font-medium text-foreground/80 shadow-sm backdrop-blur-md hover:bg-background cursor-pointer mt-10"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
          >
            <FiEye className="text-[0.85rem]" />
            <span>Show plan details</span>
          </motion.button>
        )}
      </div>

      {/* Share toast */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center pt-4">
        <AnimatePresence>
          {shareToastVisible && (
            <motion.div
              key="share-toast"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-foreground/20 bg-[#0f46e1] px-3.5 py-1.5 text-xs text-white font-medium shadow-md backdrop-blur-md"
            >
              <FiShare2 className="h-3 w-3" />
              <span>Link copied to clipboard</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
