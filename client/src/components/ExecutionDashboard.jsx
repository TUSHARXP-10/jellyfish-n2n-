import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Grid,
  LinearProgress,
  Chip,
  Box,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  List,
  ListItem,
  ListItemText,
  ListItemIcon
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Stop as StopIcon,
  Refresh as RefreshIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  Schedule as PendingIcon
} from '@mui/icons-material';

const ExecutionDashboard = ({ workflowId, open, onClose }) => {
  const [executionData, setExecutionData] = useState({
    status: 'running',
    progress: 65,
    startTime: new Date(Date.now() - 5 * 60 * 1000),
    estimatedCompletion: new Date(Date.now() + 3 * 60 * 1000),
    nodes: [
      { id: '1', name: 'Webhook Trigger', status: 'completed', duration: '0.5s', timestamp: new Date(Date.now() - 5 * 60 * 1000) },
      { id: '2', name: 'Send Welcome Email', status: 'completed', duration: '1.2s', timestamp: new Date(Date.now() - 4.5 * 60 * 1000) },
      { id: '3', name: 'Check Email Opened', status: 'running', duration: '3.1s', timestamp: new Date(Date.now() - 3 * 60 * 1000) },
      { id: '4', name: 'Update CRM Status', status: 'pending', duration: '0s', timestamp: null },
      { id: '5', name: 'Send Follow-up Email', status: 'pending', duration: '0s', timestamp: null }
    ],
    metrics: {
      totalNodes: 5,
      completedNodes: 2,
      failedNodes: 0,
      avgExecutionTime: '2.3s',
      successRate: 100
    }
  });

  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      setExecutionData(prev => {
        const newProgress = Math.min(prev.progress + Math.random() * 5, 100);
        const updatedNodes = prev.nodes.map(node => {
          if (node.status === 'running' && Math.random() > 0.7) {
            return { ...node, status: 'completed', duration: `${(Math.random() * 2 + 1).toFixed(1)}s`, timestamp: new Date() };
          }
          if (node.status === 'pending' && prev.nodes.find(n => n.id === (parseInt(node.id) - 1).toString())?.status === 'completed') {
            return { ...node, status: 'running', timestamp: new Date() };
          }
          return node;
        });

        const completedCount = updatedNodes.filter(n => n.status === 'completed').length;
        
        return {
          ...prev,
          progress: newProgress,
          status: newProgress >= 100 ? 'completed' : 'running',
          nodes: updatedNodes,
          metrics: {
            ...prev.metrics,
            completedNodes: completedCount,
            successRate: completedCount > 0 ? Math.round((completedCount / prev.metrics.totalNodes) * 100) : 100
          }
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [autoRefresh]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'running': return 'warning';
      case 'failed': return 'error';
      case 'pending': return 'default';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <SuccessIcon color="success" />;
      case 'running': return <PendingIcon color="warning" />;
      case 'failed': return <ErrorIcon color="error" />;
      case 'pending': return <Box sx={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#ccc' }} />;
      default: return null;
    }
  };

  // eslint-disable-next-line no-unused-vars
  const formatDuration = (ms) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const formatTime = (date) => {
    if (!date) return 'Pending...';
    return date.toLocaleTimeString();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Typography variant="h6">Execution Dashboard</Typography>
          <Box>
            <IconButton onClick={() => setAutoRefresh(!autoRefresh)} color={autoRefresh ? "primary" : "default"}>
              <RefreshIcon />
            </IconButton>
            <IconButton>
              <PlayIcon color="success" />
            </IconButton>
            <IconButton>
              <StopIcon color="error" />
            </IconButton>
          </Box>
        </Box>
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={3}>
          {/* Progress Overview */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                  <Typography variant="h6">Overall Progress</Typography>
                  <Chip 
                    label={executionData.status.toUpperCase()} 
                    color={getStatusColor(executionData.status)}
                    sx={{ fontWeight: 'bold' }}
                  />
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={executionData.progress} 
                  sx={{ height: 8, borderRadius: 4, mb: 2 }}
                />
                <Box display="flex" justifyContent="space-between">
                  <Typography variant="body2" color="text.secondary">
                    Started: {formatTime(executionData.startTime)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Estimated completion: {formatTime(executionData.estimatedCompletion)}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Execution Metrics */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Execution Metrics</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Total Nodes</Typography>
                    <Typography variant="h4">{executionData.metrics.totalNodes}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Completed</Typography>
                    <Typography variant="h4" color="success.main">{executionData.metrics.completedNodes}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Success Rate</Typography>
                    <Typography variant="h4" color="success.main">{executionData.metrics.successRate}%</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Avg Duration</Typography>
                    <Typography variant="h4">{executionData.metrics.avgExecutionTime}</Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Real-time Node Status */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Node Execution Status</Typography>
                <List dense>
                  {executionData.nodes.map((node) => (
                    <ListItem key={node.id}>
                      <ListItemIcon>
                        {getStatusIcon(node.status)}
                      </ListItemIcon>
                      <ListItemText
                        primary={node.name}
                        secondary={
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              {node.status === 'completed' ? `Completed in ${node.duration}` : node.status}
                            </Typography>
                            <br />
                            <Typography variant="caption" color="text.secondary">
                              {formatTime(node.timestamp)}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </DialogContent>
    </Dialog>
  );
};

export default ExecutionDashboard;