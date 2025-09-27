import React from 'react';
import { Handle, Position } from 'reactflow';
import { Box, Typography, Paper, Chip } from '@mui/material';
import CallSplitIcon from '@mui/icons-material/CallSplit';

const ConditionNode = ({ data, isConnectable }) => {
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
          bgcolor: '#fff8e1',
          borderBottom: '1px solid #e0e0e0',
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}
      >
        <CallSplitIcon color="warning" />
        <Typography variant="subtitle2" fontWeight="bold">
          {data.label || 'Condition'}
        </Typography>
      </Box>
      
      <Box sx={{ p: 1.5 }}>
        <Box sx={{ mb: 1 }}>
          <Typography variant="caption" color="text.secondary">Condition</Typography>
          <Typography variant="body2">{data.condition || 'value > 100'}</Typography>
        </Box>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="caption" color="text.secondary">True</Typography>
            <Typography variant="body2" color="success.main">Continue</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">False</Typography>
            <Typography variant="body2" color="error.main">Skip</Typography>
          </Box>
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
      
      {/* True output handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="true"
        style={{ background: '#4caf50', left: '30%' }}
        isConnectable={isConnectable}
      />
      
      {/* False output handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="false"
        style={{ background: '#f44336', left: '70%' }}
        isConnectable={isConnectable}
      />
    </Paper>
  );
};

export default ConditionNode;