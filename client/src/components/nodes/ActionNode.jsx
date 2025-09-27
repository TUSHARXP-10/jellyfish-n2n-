import React from 'react';
import { Handle, Position } from 'reactflow';
import { Box, Typography, Paper, Chip } from '@mui/material';
import FlashOnIcon from '@mui/icons-material/FlashOn';

const ActionNode = ({ data, isConnectable }) => {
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
          bgcolor: '#e3f2fd',
          borderBottom: '1px solid #e0e0e0',
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}
      >
        <FlashOnIcon color="primary" />
        <Typography variant="subtitle2" fontWeight="bold">
          {data.label || 'Action'}
        </Typography>
      </Box>
      
      <Box sx={{ p: 1.5 }}>
        <Box sx={{ mb: 1 }}>
          <Typography variant="caption" color="text.secondary">Action Type</Typography>
          <Typography variant="body2">{data.actionType || 'API Request'}</Typography>
        </Box>
        
        <Box>
          <Typography variant="caption" color="text.secondary">Target</Typography>
          <Typography variant="body2">{data.target || 'https://api.example.com'}</Typography>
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

      {/* Input handle */}
      <Handle
        type="target"
        position={Position.Top}
        id="in"
        style={{ background: '#2196f3' }}
        isConnectable={isConnectable}
      />
      
      {/* Output handle */}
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

export default ActionNode;