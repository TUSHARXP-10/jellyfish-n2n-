import React, { useCallback, useState, useEffect } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  ConnectionLineType,
  Panel,
} from '@xyflow/react';
import { Box, Typography, IconButton, Tooltip } from '@mui/material';
import { Play as PlayIcon, Save as SaveIcon, Share as ShareIcon } from '@mui/icons-material';
import NodeLibrary from './NodeLibrary';
import CustomNodes from './CustomNodes';
import { useWorkflow } from '../../hooks/useWorkflow';
import { useRealtime } from '../../hooks/useRealtime';
import '@xyflow/react/dist/style.css';

const nodeTypes = {
  trigger: CustomNodes.TriggerNode,
  action: CustomNodes.ActionNode,
  condition: CustomNodes.ConditionNode,
  integration: CustomNodes.IntegrationNode,
};

const WorkflowCanvas = ({ workflowId, tenantId }) => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [isExecuting, setIsExecuting] = useState(false);
  const [selectedNode, setSelectedNode] = useState(null);

  const { 
    workflow, 
    saveWorkflow, 
    executeWorkflow, 
    isLoading,
    updateNode 
  } = useWorkflow(workflowId, tenantId);

  const { executionStatus, nodeStatus } = useRealtime(workflowId);

  // Load workflow data
  useEffect(() => {
    if (workflow) {
      setNodes(workflow.nodes || []);
      setEdges(workflow.edges || []);
    }
  }, [workflow, setNodes, setEdges]);

  // Update node status from real-time updates
  useEffect(() => {
    if (nodeStatus) {
      setNodes(nodes => 
        nodes.map(node => ({
          ...node,
          data: {
            ...node.data,
            status: nodeStatus[node.id] || 'idle'
          }
        }))
      );
    }
  }, [nodeStatus, setNodes]);

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({
      ...params,
      type: 'smoothstep',
      animated: true,
    }, eds)),
    [setEdges]
  );

  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
  }, []);

  const handleNodeUpdate = useCallback((nodeId, newData) => {
    setNodes(nodes => 
      nodes.map(node => 
        node.id === nodeId 
          ? { ...node, data: { ...node.data, ...newData } }
          : node
      )
    );
    updateNode(nodeId, newData);
  }, [setNodes, updateNode]);

  const handleSave = async () => {
    try {
      await saveWorkflow({ nodes, edges });
    } catch (error) {
      console.error('Failed to save workflow:', error);
    }
  };

  const handleExecute = async () => {
    if (isExecuting) return;
    
    setIsExecuting(true);
    try {
      await executeWorkflow({ nodes, edges });
    } catch (error) {
      console.error('Failed to execute workflow:', error);
    } finally {
      setIsExecuting(false);
    }
  };

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      const reactFlowBounds = event.currentTarget.getBoundingClientRect();
      const type = event.dataTransfer.getData('application/reactflow');
      const nodeData = JSON.parse(event.dataTransfer.getData('application/nodedata') || '{}');

      if (typeof type === 'undefined' || !type) {
        return;
      }

      const position = {
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      };

      const newNode = {
        id: `${type}-${Date.now()}`,
        type,
        position,
        data: {
          label: nodeData.label || `${type} node`,
          config: nodeData.config || {},
          status: 'idle',
          ...nodeData,
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [setNodes]
  );

  return (
    <Box sx={{ height: '100vh', display: 'flex' }}>
      {/* Node Library Sidebar */}
      <NodeLibrary onNodeSelect={(nodeType, nodeData) => {
        // Handle node selection from library
      }} />

      {/* Main Canvas */}
      <Box sx={{ flex: 1, position: 'relative' }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onDrop={onDrop}
          onDragOver={onDragOver}
          nodeTypes={nodeTypes}
          connectionLineType={ConnectionLineType.SmoothStep}
          fitView
          fitViewOptions={{ padding: 0.2 }}
        >
          <Background variant="dots" gap={20} size={1} />
          <Controls />
          <MiniMap />
          
          {/* Top Panel with Actions */}
          <Panel position="top-right">
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', p: 1 }}>
              <Typography variant="h6" sx={{ mr: 2 }}>
                {workflow?.name || 'Untitled Workflow'}
              </Typography>
              
              <Tooltip title="Save Workflow">
                <IconButton 
                  onClick={handleSave}
                  disabled={isLoading}
                  color="primary"
                >
                  <SaveIcon />
                </IconButton>
              </Tooltip>

              <Tooltip title="Execute Workflow">
                <IconButton 
                  onClick={handleExecute}
                  disabled={isLoading || isExecuting || nodes.length === 0}
                  color="success"
                >
                  <PlayIcon />
                </IconButton>
              </Tooltip>

              <Tooltip title="Share Workflow">
                <IconButton color="secondary">
                  <ShareIcon />
                </IconButton>
              </Tooltip>
            </Box>
          </Panel>

          {/* Execution Status Panel */}
          {isExecuting && (
            <Panel position="bottom-center">
              <Box sx={{ 
                bgcolor: 'background.paper', 
                p: 2, 
                borderRadius: 1,
                boxShadow: 2
              }}>
                <Typography variant="body2">
                  Executing workflow... {executionStatus?.currentStep || ''}
                </Typography>
              </Box>
            </Panel>
          )}
        </ReactFlow>
      </Box>

      {/* Node Configuration Panel */}
      {selectedNode && (
        <Box sx={{ 
          width: 350, 
          borderLeft: 1, 
          borderColor: 'divider',
          p: 2,
          bgcolor: 'background.paper'
        }}>
          <Typography variant="h6" gutterBottom>
            Configure {selectedNode.data.label}
          </Typography>
          {/* Dynamic configuration form based on node type */}
          <CustomNodes.ConfigPanel 
            node={selectedNode}
            onUpdate={(data) => handleNodeUpdate(selectedNode.id, data)}
          />
        </Box>
      )}
    </Box>
  );
};

export default WorkflowCanvas;