"use client";

import { useMemo, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Course } from "@/types/course";
import { cn } from "@/lib/utils";
import { X, Info } from "lucide-react";

interface DependencyGraphProps {
  courses: Course[];
}

interface Node {
  id: string;
  label: string;
  status: "completed" | "registered" | "locked" | "available";
  difficulty: string;
  hours: number;
  level: number;
  x: number;
  y: number;
}

interface Edge {
  from: string;
  to: string;
}

function getNodeStatus(course: Course): Node["status"] {
  if (course.status === "Completed") return "completed";
  if (course.status === "Registered") return "registered";
  if (course.status === "Failed") return "available";
  
  // Check prerequisites status
  return "available"; // Default, will be calculated
}

function buildGraph(courses: Course[]): { nodes: Node[]; edges: Edge[] } {
  const edges: Edge[] = [];
  const nodeMap = new Map<string, Course>();
  
  courses.forEach((c) => nodeMap.set(c.code, c));
  
  // Build edges from prerequisites
  courses.forEach((course) => {
    course.prerequisites.forEach((preq) => {
      if (nodeMap.has(preq)) {
        edges.push({ from: preq, to: course.code });
      }
    });
  });

  // Calculate node levels (longest path from root)
  const levels = new Map<string, number>();
  const inDegree = new Map<string, number>();
  
  courses.forEach((c) => {
    inDegree.set(c.code, c.prerequisites.filter((p) => nodeMap.has(p)).length);
    levels.set(c.code, 0);
  });

  // Topological sort to assign levels
  let changed = true;
  while (changed) {
    changed = false;
    edges.forEach((e) => {
      const fromLevel = levels.get(e.from) || 0;
      const toLevel = levels.get(e.to) || 0;
      if (toLevel <= fromLevel) {
        levels.set(e.to, fromLevel + 1);
        changed = true;
      }
    });
  }

  // Group by level
  const levelGroups = new Map<number, Course[]>();
  courses.forEach((c) => {
    const level = levels.get(c.code) || 0;
    const group = levelGroups.get(level) || [];
    group.push(c);
    levelGroups.set(level, group);
  });

  // Assign positions
  const nodes: Node[] = [];
  const NODE_WIDTH = 120;
  const NODE_HEIGHT = 50;
  const H_GAP = 20;
  const V_GAP = 80;
  const PADDING = 40;

  const maxNodesInLevel = Math.max(
    ...Array.from(levelGroups.values()).map((g) => g.length),
    1
  );
  const totalWidth = maxNodesInLevel * (NODE_WIDTH + H_GAP) - H_GAP + PADDING * 2;
  const totalHeight = levelGroups.size * (NODE_HEIGHT + V_GAP) - V_GAP + PADDING * 2;

  levelGroups.forEach((group, level) => {
    const groupWidth = group.length * (NODE_WIDTH + H_GAP) - H_GAP;
    const startX = (totalWidth - groupWidth) / 2;

    group.forEach((course, index) => {
      nodes.push({
        id: course.code,
        label: course.code,
        status: getNodeStatus(course),
        difficulty: course.difficulty,
        hours: course.hours,
        level,
        x: startX + index * (NODE_WIDTH + H_GAP),
        y: PADDING + level * (NODE_HEIGHT + V_GAP),
      });
    });
  });

  return { nodes, edges };
}

const STATUS_COLORS = {
  completed: {
    bg: "bg-emerald-500",
    border: "border-emerald-400",
    text: "text-white",
    glow: "shadow-emerald-500/40",
  },
  registered: {
    bg: "bg-blue-500",
    border: "border-blue-400",
    text: "text-white",
    glow: "shadow-blue-500/40",
  },
  locked: {
    bg: "bg-gray-400 dark:bg-gray-600",
    border: "border-gray-300 dark:border-gray-500",
    text: "text-white",
    glow: "",
  },
  available: {
    bg: "bg-white dark:bg-gray-700",
    border: "border-gray-300 dark:border-gray-500",
    text: "text-gray-700 dark:text-gray-300",
    glow: "",
  },
};

export function DependencyGraph({ courses }: DependencyGraphProps) {
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [showGraph, setShowGraph] = useState(false);

  const { nodes, edges } = useMemo(() => buildGraph(courses), [courses]);

  const getConnectedNodes = useCallback(
    (nodeId: string): string[] => {
      const connected = new Set<string>();
      edges.forEach((e) => {
        if (e.from === nodeId) connected.add(e.to);
        if (e.to === nodeId) connected.add(e.from);
      });
      return Array.from(connected);
    },
    [edges]
  );

  if (courses.length === 0) return null;

  return (
    <div className="space-y-4">
      <button
        onClick={() => setShowGraph(!showGraph)}
        className="flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
      >
        <Info className="h-4 w-4" />
        {showGraph ? "Hide Dependency Graph" : "Show Prerequisite Graph"}
      </button>

      <AnimatePresence>
        {showGraph && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="relative rounded-2xl border border-gray-200/50 dark:border-gray-700/50 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm p-4 shadow-lg">
              {/* Legend */}
              <div className="flex flex-wrap gap-4 mb-4 text-xs text-gray-500 dark:text-gray-400">
                <span className="flex items-center gap-1">
                  <span className="h-3 w-3 rounded-full bg-emerald-500" /> Completed
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-3 w-3 rounded-full bg-blue-500" /> Registered
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-3 w-3 rounded-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-500" /> Available
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-3 w-3 rounded-full bg-gray-400 dark:bg-gray-600" /> Locked
                </span>
              </div>

              {/* Graph container */}
              <div className="relative overflow-auto" style={{ minHeight: "400px" }}>
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  style={{ minWidth: "800px", minHeight: "500px" }}
                >
                  {/* Draw edges */}
                  {edges.map((edge, i) => {
                    const fromNode = nodes.find((n) => n.id === edge.from);
                    const toNode = nodes.find((n) => n.id === edge.to);
                    if (!fromNode || !toNode) return null;

                    const fromX = fromNode.x + 60;
                    const fromY = fromNode.y + 50;
                    const toX = toNode.x + 60;
                    const toY = toNode.y;

                    return (
                      <g key={`edge-${i}`}>
                        <path
                          d={`M ${fromX} ${fromY} C ${fromX} ${fromY + 20}, ${toX} ${toY - 20}, ${toX} ${toY}`}
                          fill="none"
                          stroke={fromNode.status === "completed" ? "#10b981" : "#9ca3af"}
                          strokeWidth={1.5}
                          strokeOpacity={0.5}
                          markerEnd="url(#arrowhead)"
                        />
                      </g>
                    );
                  })}
                  <defs>
                    <marker
                      id="arrowhead"
                      markerWidth="8"
                      markerHeight="6"
                      refX="8"
                      refY="3"
                      orient="auto"
                    >
                      <polygon points="0 0, 8 3, 0 6" fill="#9ca3af" />
                    </marker>
                  </defs>

                  {/* Draw nodes */}
                  {nodes.map((node) => {
                    const isSelected = selectedNode?.id === node.id;
                    const isConnected = selectedNode
                      ? getConnectedNodes(selectedNode.id).includes(node.id) ||
                        node.id === selectedNode.id
                      : true;
                    const colors = STATUS_COLORS[node.status];

                    return (
                      <g key={node.id}>
                        <foreignObject
                          x={node.x}
                          y={node.y}
                          width={120}
                          height={50}
                        >
                          <div
                            onClick={() =>
                              setSelectedNode(isSelected ? null : node)
                            }
                            className={cn(
                              "flex items-center justify-center w-full h-full rounded-xl border-2 text-xs font-semibold cursor-pointer transition-all duration-200",
                              colors.bg,
                              colors.text,
                              isSelected ? "ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-gray-800 scale-105" : "",
                              colors.glow,
                              !isConnected && !isSelected
                                ? "opacity-30"
                                : "shadow-md",
                              "hover:shadow-lg hover:-translate-y-0.5"
                            )}
                          >
                            {node.label}
                          </div>
                        </foreignObject>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Selected node details */}
              {selectedNode && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 relative"
                >
                  <button
                    onClick={() => setSelectedNode(null)}
                    className="absolute top-2 right-2 p-1 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                  >
                    <X className="h-3.5 w-3.5 text-gray-400" />
                  </button>
                  <h4 className="font-semibold text-sm text-gray-900 dark:text-white mb-1">
                    {selectedNode.label}
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Difficulty: {selectedNode.difficulty} | {selectedNode.hours} hrs
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 capitalize mt-0.5">
                    Status: {selectedNode.status}
                  </p>
                  {(() => {
                    const connected = getConnectedNodes(selectedNode.id);
                    const edgesForNode = edges.filter(
                      (e) => e.from === selectedNode.id || e.to === selectedNode.id
                    );
                    if (edgesForNode.length > 0) {
                      const prereqs = edgesForNode
                        .filter((e) => e.to === selectedNode.id)
                        .map((e) => e.from);
                      const dependents = edgesForNode
                        .filter((e) => e.from === selectedNode.id)
                        .map((e) => e.to);
                      return (
                        <div className="mt-2 space-y-1">
                          {prereqs.length > 0 && (
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Prerequisites: {prereqs.join(", ")}
                            </p>
                          )}
                          {dependents.length > 0 && (
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Unlocks: {dependents.join(", ")}
                            </p>
                          )}
                        </div>
                      );
                    }
                    return null;
                  })()}
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

