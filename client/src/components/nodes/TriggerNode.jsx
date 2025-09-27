import React from 'react';
import { Handle, Position } from 'reactflow';
import { Box, Typography, Paper, Chip } from '@mui/material';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';

const TriggerNode = ({ data, isConnectable }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'running': return '#2196f3';
      case 'completed': return '#4caf50';
      case 'error': return '#f44336';
      default: return '#9e9e9e';
    }
  };

  return (
    <Paper 
      elevation={3}
      sx={{ 
        minWidth: 200,
        border: `2px solid ${getStatusColor(data.status)}`,
        borderRadius: '8px',
        overflow: 'hidden'
      }}
    >
      <Box 
        sx={{ 
          p: 1, 
          bgcolor: '#f5f5f5',
          borderBottom: '1px solid #e0e0e0',
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}
      >
        <PlayCircleOutlineIcon color="primary" />
        <Typography variant="subtitle2" fontWeight="bold">
          {data.label || 'Trigger'}
        </Typography>
      </Box>
      
      <Box sx={{ p: 1.5 }}>
        <Box sx={{ mb: 1 }}>
          <Typography variant="caption" color="text.secondary">Type</Typography>
          <Typography variant="body2">{data.triggerType || 'Schedule'}</Typography>
        </Box>
        
        <Box>
          <Typography variant="caption" color="text.secondary">Schedule</Typography>
          <Typography variant="body2">{data.schedule || 'Every 5 minutes'}</Typography>
        </Box>
        
        <Chip 
          label={data.status || 'idle'} 
          size="small" 
          sx={{ 
            mt: 1.5,
            bgcolor: getStatusColor(data.status),
            color: 'white',
            textTransform: 'capitalize'
          }} 
        />
      </Box>

      {/* Only output handle for trigger nodes */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="out"
        style={{ background: '#4caf50' }}
        isConnectable={isConnectable}
      />
    </Paper>
  );
};

export default TriggerNode;