import React, { useState, useCallback } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Box, Typography, Paper } from '@mui/material';
import TemplateLibrary from './TemplateLibrary';
import ExecutionDashboard from './ExecutionDashboard';
import TriggerNode from './nodes/TriggerNode';
import ActionNode from './nodes/ActionNode';
import ConditionNode from './nodes/ConditionNode';
import NodePanel from './NodePanel';
import WorkflowHeader from './WorkflowHeader';

// Custom node types
const nodeTypes = {
  triggerNode: TriggerNode,
  actionNode: ActionNode,
  conditionNode: ConditionNode
};

const WorkflowBuilder = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [workflowName, setWorkflowName] = useState('New Workflow');
  const [isSaving, setIsSaving] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [templateLibraryOpen, setTemplateLibraryOpen] = useState(false);
  const [executionDashboardOpen, setExecutionDashboardOpen] = useState(false);

  // Handle connections between nodes
  const onConnect = useCallback((params) => {
    setEdges((eds) => addEdge(params, eds));
  }, [setEdges]);

  // Handle node selection
  const onNodeClick = useCallback((_, node) => {
    setSelectedNode(node);
  }, []);

  // Add a new node to the canvas
  const addNode = useCallback((nodeType, position) => {
    const newNode = {
      id: `${nodeType}-${Date.now()}`,
      type: `${nodeType}Node`,
      position,
      data: { 
        label: `New ${nodeType.charAt(0).toUpperCase() + nodeType.slice(1)}`,
        status: 'idle'
      }
    };
    
    setNodes((nds) => [...nds, newNode]);
  }, [setNodes]);

  // Save workflow
  const saveWorkflow = useCallback(async () => {
    setIsSaving(true);
    try {
      // API call would go here
      console.log('Saving workflow:', { name: workflowName, nodes, edges });
      setTimeout(() => {
        setIsSaving(false);
      }, 1000);
    } catch (error) {
      console.error('Error saving workflow:', error);
      setIsSaving(false);
    }
  }, [workflowName, nodes, edges]);

  // Execute workflow
  const executeWorkflow = useCallback(async () => {
    setIsExecuting(true);
    try {
      const workflowData = {
        name: workflowName,
        nodes: nodes.map(node => ({
          id: node.id,
          type: node.type,
          position: node.position,
          data: node.data
        })),
        edges: edges.map(edge => ({
          id: edge.id,
          source: edge.source,
          target: edge.target,
          label: edge.label
        }))
      };

      console.log('Executing workflow:', workflowData);
      
      // Open execution dashboard
      setExecutionDashboardOpen(true);
      
      // Simulate execution
      setTimeout(() => {
        setIsExecuting(false);
      }, 2000);
      
    } catch (error) {
      console.error('Execution error:', error);
      alert('Failed to execute workflow');
      setIsExecuting(false);
    }
  }, [workflowName, nodes, edges]);

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <WorkflowHeader 
        workflowName={workflowName}
        setWorkflowName={setWorkflowName}
        onSave={saveWorkflow}
        onExecute={executeWorkflow}
        onTemplateLibrary={() => setTemplateLibraryOpen(true)}
        onExecutionDashboard={() => setExecutionDashboardOpen(true)}
        isSaving={isSaving}
        isExecuting={isExecuting}
      />
      
      <Box sx={{ display: 'flex', flexGrow: 1 }}>
        <NodePanel addNode={addNode} />
        
        <Box sx={{ flexGrow: 1, height: '100%' }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
          >
            <Background />
            <Controls />
            <MiniMap />
          </ReactFlow>
        </Box>
        
        {selectedNode && (
          <Paper sx={{ width: 300, p: 2, overflowY: 'auto' }}>
            <Typography variant="h6">Node Properties</Typography>
            <pre>{JSON.stringify(selectedNode, null, 2)}</pre>
          </Paper>
        )}
      </Box>
      
      <TemplateLibrary 
        open={templateLibraryOpen}
        onClose={() => setTemplateLibraryOpen(false)}
        onSelectTemplate={(template) => {
          // handle template selection logic here
          console.log('Selected template:', template);
        }}
      />
      
      <ExecutionDashboard 
        workflowId={workflowName}
        open={executionDashboardOpen}
        onClose={() => setExecutionDashboardOpen(false)}
      />
    </Box>
  );
};

export default WorkflowBuilder;