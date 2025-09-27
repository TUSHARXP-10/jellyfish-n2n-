import React from 'react';
import { Box, Paper, Typography, List, ListItem, ListItemIcon, ListItemText, Divider } from '@mui/material';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import FlashOnIcon from '@mui/icons-material/FlashOn';
import CallSplitIcon from '@mui/icons-material/CallSplit';
import IntegrationInstructionsIcon from '@mui/icons-material/IntegrationInstructions';

const NodePanel = ({ addNode }) => {
  // Handle drag start for node creation
  const onDragStart = (event, nodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };
  
  // Handle node addition on click
  const handleAddNode = (nodeType) => {
    // Calculate a position that's visible in the viewport
    const position = {
      x: Math.random() * 300 + 50,
      y: Math.random() * 300 + 50
    };
    
    addNode(nodeType, position);
  };

  return (
    <Paper 
      sx={{ 
        width: 250, 
        height: '100%', 
        borderRadius: 0,
        borderRight: '1px solid #e0e0e0',
        overflow: 'auto'
      }}
    >
      <Box sx={{ p: 2, bgcolor: '#f5f5f5', borderBottom: '1px solid #e0e0e0' }}>
        <Typography variant="h6">Workflow Nodes</Typography>
        <Typography variant="body2" color="text.secondary" component="span">
          Drag & drop or click to add
        </Typography>
      </Box>
      
      <List>
        <ListItem 
          button
          draggable
          onDragStart={(event) => onDragStart(event, 'trigger')}
          onClick={() => handleAddNode('trigger')}
          sx={{ 
            '&:hover': { 
              bgcolor: '#f0f7ff' 
            }
          }}
        >
          <ListItemIcon>
            <PlayCircleOutlineIcon color="primary" />
          </ListItemIcon>
          <ListItemText 
            primary="Trigger" 
            secondary="Start your workflow" 
          />
        </ListItem>
        
        <ListItem 
          button
          draggable
          onDragStart={(event) => onDragStart(event, 'action')}
          onClick={() => handleAddNode('action')}
          sx={{ 
            '&:hover': { 
              bgcolor: '#f0f7ff' 
            }
          }}
        >
          <ListItemIcon>
            <FlashOnIcon color="primary" />
          </ListItemIcon>
          <ListItemText 
            primary="Action" 
            secondary="Perform a task" 
          />
        </ListItem>
        
        <ListItem 
          button
          draggable
          onDragStart={(event) => onDragStart(event, 'condition')}
          onClick={() => handleAddNode('condition')}
          sx={{ 
            '&:hover': { 
              bgcolor: '#f0f7ff' 
            }
          }}
        >
          <ListItemIcon>
            <CallSplitIcon color="warning" />
          </ListItemIcon>
          <ListItemText 
            primary="Condition" 
            secondary="Add branching logic" 
          />
        </ListItem>
        
        <Divider sx={{ my: 1 }} />
        
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="subtitle2" color="text.secondary">
            Integrations
          </Typography>
        </Box>
        
        <ListItem 
          button
          draggable
          onDragStart={(event) => onDragStart(event, 'api')}
          onClick={() => handleAddNode('api')}
          sx={{ 
            '&:hover': { 
              bgcolor: '#f0f7ff' 
            }
          }}
        >
          <ListItemIcon>
            <IntegrationInstructionsIcon color="info" />
          </ListItemIcon>
          <ListItemText 
            primary="API" 
            secondary="External API calls" 
          />
        </ListItem>
        
        <ListItem 
          button
          draggable
          onDragStart={(event) => onDragStart(event, 'database')}
          onClick={() => handleAddNode('database')}
          sx={{ 
            '&:hover': { 
              bgcolor: '#f0f7ff' 
            }
          }}
        >
          <ListItemIcon>
            <IntegrationInstructionsIcon color="info" />
          </ListItemIcon>
          <ListItemText 
            primary="Database" 
            secondary="Database operations" 
          />
        </ListItem>
        
        <ListItem 
          button
          draggable
          onDragStart={(event) => onDragStart(event, 'email')}
          onClick={() => handleAddNode('email')}
          sx={{ 
            '&:hover': { 
              bgcolor: '#f0f7ff' 
            }
          }}
        >
          <ListItemIcon>
            <IntegrationInstructionsIcon color="info" />
          </ListItemIcon>
          <ListItemText 
            primary="Email" 
            secondary="Send email notifications" 
          />
        </ListItem>
      </List>
    </Paper>
  );
};

export default NodePanel;