// npm install reactflow @dagrejs/dagre
import { useState, useEffect, useCallback, useMemo } from "react";
import ReactFlow, {
  Controls,
  MiniMap,
  Background,
  useNodesState,
  useEdgesState,
  MarkerType,
  Handle,
  Position,
} from "reactflow";
import "reactflow/dist/style.css";
import dagre from "@dagrejs/dagre";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import {
  FaHeart,
  FaEye,
  FaUser,
  FaCodeBranch,
  FaTimes,
  FaArrowRight,
} from "react-icons/fa";
import "./StoryBranchTree.css";

/* ── Dagre layout helper ──────────────────────────── */
const NODE_WIDTH = 210;
const NODE_HEIGHT = 88;

const getLayoutedElements = (nodes, edges) => {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: "TB", ranksep: 80, nodesep: 40 });

  nodes.forEach((node) =>
    g.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT }),
  );
  edges.forEach((edge) => g.setEdge(edge.source, edge.target));

  dagre.layout(g);

  const layoutedNodes = nodes.map((node) => {
    const pos = g.node(node.id);
    return {
      ...node,
      position: { x: pos.x - NODE_WIDTH / 2, y: pos.y - NODE_HEIGHT / 2 },
    };
  });

  return { nodes: layoutedNodes, edges };
};

/* ── Heat-map color helper ────────────────────────── */
const getHeatColor = (likes, isDark) => {
  if (likes > 50) return isDark ? "#5c2626" : "#FECACA";
  if (likes > 20) return isDark ? "#5c3a1a" : "#FED7AA";
  if (likes > 5) return isDark ? "#4a3a10" : "#FEF3C7";
  return isDark ? "#1e2a3e" : "#EEF2FF";
};

/* ── Custom node component ────────────────────────── */
function BranchNode({ data }) {
  const { title, authorName, authorAvatar, likes, views, isOwn, isRoot } = data;

  return (
    <div
      className={`branch-tree-node ${isOwn ? "own-node" : ""} ${isRoot ? "root-node" : ""}`}
      style={{ background: data.heatColor }}
    >
      <Handle type="target" position={Position.Top} className="tree-handle" />
      <div className="node-header">
        <div className="node-avatar">
          {authorAvatar ? <img src={authorAvatar} alt="" /> : <FaUser />}
        </div>
        <span className="node-title" title={title}>
          {title.length > 25 ? title.slice(0, 25) + "…" : title}
        </span>
      </div>
      <div className="node-stats">
        <span className="node-stat">
          <FaHeart /> {likes}
        </span>
        <span className="node-stat">
          <FaEye /> {views}
        </span>
        {isRoot && <span className="node-badge-root">ROOT</span>}
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="tree-handle"
      />
    </div>
  );
}

const nodeTypes = { branchNode: BranchNode };

/* ── Main component ───────────────────────────────── */
const StoryBranchTree = ({ storyId, storyTitle, onClose }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [treeData, setTreeData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  /* Detect dark mode */
  const isDark = useMemo(() => {
    return document.documentElement.getAttribute("data-theme") === "dark";
  }, []);

  /* Fetch tree data */
  useEffect(() => {
    const fetchTree = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get(`/branches/${storyId}/tree`);
        setTreeData(res.data);
      } catch (err) {
        console.error("Failed to load branch tree:", err);
        setError("Failed to load the story tree.");
      } finally {
        setLoading(false);
      }
    };
    fetchTree();
  }, [storyId]);

  /* Build React Flow nodes & edges when data arrives */
  useEffect(() => {
    if (!treeData || treeData.length === 0) return;

    const flowNodes = treeData.map((item) => ({
      id: item.id,
      type: "branchNode",
      data: {
        ...item,
        heatColor: getHeatColor(item.likes, isDark),
        isOwn: user?.id === item.authorId,
        isRoot: item.parentId === null,
      },
      position: { x: 0, y: 0 },
    }));

    const idSet = new Set(treeData.map((n) => n.id));
    const flowEdges = treeData
      .filter((item) => item.parentId && idSet.has(item.parentId))
      .map((item) => ({
        id: `e-${item.parentId}-${item.id}`,
        source: item.parentId,
        target: item.id,
        type: "smoothstep",
        animated: true,
        style: { stroke: isDark ? "#4a5568" : "#CBD5E1", strokeWidth: 2 },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: isDark ? "#4a5568" : "#CBD5E1",
          width: 16,
          height: 16,
        },
      }));

    const { nodes: layouted, edges: layoutedEdges } = getLayoutedElements(
      flowNodes,
      flowEdges,
    );

    setNodes(layouted);
    setEdges(layoutedEdges);
  }, [treeData, isDark, user]);

  /* Node click handler */
  const onNodeClick = useCallback(
    (_event, node) => {
      const item = treeData.find((n) => n.id === node.id);
      if (item) setSelectedNode(item);
    },
    [treeData],
  );

  /* Close side panel */
  const closePanel = () => setSelectedNode(null);

  /* Navigate to story */
  const goToStory = (id) => {
    onClose();
    navigate(`/story/${id}`);
  };

  /* Navigate to branch creation */
  const goToBranch = (id) => {
    onClose();
    navigate(`/branch/${id}`);
  };

  /* Close on ESC */
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  /* Minimap node color */
  const minimapNodeColor = useCallback(
    (node) => {
      if (node.data?.isRoot) return isDark ? "#d4b85a" : "#c9a84c";
      if (node.data?.isOwn) return "#6366F1";
      return isDark ? "#2a3448" : "#CBD5E1";
    },
    [isDark],
  );

  return (
    <div className="branch-tree-overlay" onClick={onClose}>
      <div className="branch-tree-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="branch-tree-header">
          <div className="branch-tree-title">
            <FaCodeBranch />
            <span>Story Map — {storyTitle}</span>
          </div>
          <button
            className="branch-tree-close"
            onClick={onClose}
            title="Close (ESC)"
          >
            <FaTimes />
          </button>
        </div>

        {/* Body */}
        <div className="branch-tree-body">
          {loading && (
            <div className="branch-tree-loading">
              <div className="tree-skeleton">
                <div className="skeleton-node pulse" />
                <div className="skeleton-edge" />
                <div className="skeleton-row">
                  <div className="skeleton-node pulse" />
                  <div className="skeleton-node pulse" />
                </div>
              </div>
              <p>Loading story tree…</p>
            </div>
          )}

          {error && (
            <div className="branch-tree-error">
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && treeData.length === 0 && (
            <div className="branch-tree-empty">
              <FaCodeBranch className="empty-icon" />
              <p>This story has no branches yet. Be the first to branch it!</p>
            </div>
          )}

          {!loading && !error && treeData.length > 0 && (
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onNodeClick={onNodeClick}
              nodeTypes={nodeTypes}
              fitView
              fitViewOptions={{ padding: 0.3 }}
              minZoom={0.15}
              maxZoom={2}
              proOptions={{ hideAttribution: true }}
            >
              <Controls showInteractive={false} className="tree-controls" />
              <MiniMap
                nodeColor={minimapNodeColor}
                maskColor={
                  isDark ? "rgba(10, 15, 26, 0.7)" : "rgba(245, 239, 224, 0.7)"
                }
                className="tree-minimap"
                pannable
                zoomable
              />
              <Background
                color={isDark ? "#1e2a3e" : "#d4cbb3"}
                gap={24}
                size={1}
              />
            </ReactFlow>
          )}

          {/* Legend */}
          {!loading && !error && treeData.length > 0 && (
            <div className="branch-tree-legend">
              <span className="legend-item">
                <span
                  className="legend-dot"
                  style={{ background: isDark ? "#d4b85a" : "#c9a84c" }}
                />{" "}
                Root
              </span>
              <span className="legend-item">
                <span
                  className="legend-dot"
                  style={{ background: "#6366F1" }}
                />{" "}
                Your Branch
              </span>
              <span className="legend-item">
                <span
                  className="legend-dot"
                  style={{ background: isDark ? "#5c2626" : "#FECACA" }}
                />{" "}
                Viral (50+)
              </span>
              <span className="legend-item">
                <span
                  className="legend-dot"
                  style={{ background: isDark ? "#4a3a10" : "#FEF3C7" }}
                />{" "}
                Warm (6-20)
              </span>
              <span className="legend-item">
                <span
                  className="legend-dot"
                  style={{ background: isDark ? "#1e2a3e" : "#EEF2FF" }}
                />{" "}
                Cool (0-5)
              </span>
            </div>
          )}
        </div>

        {/* Side panel */}
        {selectedNode && (
          <div className="branch-tree-panel">
            <div className="panel-header">
              <h3>{selectedNode.title}</h3>
              <button className="panel-close" onClick={closePanel}>
                <FaTimes />
              </button>
            </div>

            <div className="panel-author">
              <div className="panel-avatar">
                {selectedNode.authorAvatar ? (
                  <img src={selectedNode.authorAvatar} alt="" />
                ) : (
                  <FaUser />
                )}
              </div>
              <div>
                <strong>{selectedNode.authorName}</strong>
                <span className="panel-date">
                  {new Date(selectedNode.createdAt).toLocaleDateString(
                    "en-US",
                    {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    },
                  )}
                </span>
              </div>
            </div>

            <div className="panel-stats">
              <span>
                <FaHeart /> {selectedNode.likes} Likes
              </span>
              <span>
                <FaEye /> {selectedNode.views} Views
              </span>
              {selectedNode.genre && (
                <span className="badge">{selectedNode.genre}</span>
              )}
            </div>

            <div className="panel-preview">
              <p>
                {selectedNode.contentPreview
                  ? selectedNode.contentPreview +
                    (selectedNode.contentPreview.length >= 200 ? "…" : "")
                  : "No preview available."}
              </p>
            </div>

            <div className="panel-actions">
              <button
                className="btn btn-primary"
                onClick={() => goToStory(selectedNode.id)}
              >
                <FaArrowRight /> Read Full Branch
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => goToBranch(selectedNode.id)}
              >
                <FaCodeBranch /> Branch from This
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StoryBranchTree;
