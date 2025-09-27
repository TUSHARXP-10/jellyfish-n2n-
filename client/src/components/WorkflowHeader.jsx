import React from 'react';
import { AppBar, Toolbar, Typography, Button, TextField, Box, IconButton, Tooltip } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StopIcon from '@mui/icons-material/Stop';
import CloudIcon from '@mui/icons-material/Cloud';
import DashboardIcon from '@mui/icons-material/Dashboard';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';

const WorkflowHeader = ({ 
  workflowName, 
  onWorkflowNameChange, 
  onSave, 
  onExecute,
  onTemplateLibrary,
  onExecutionDashboard,
  isSaving,
  isExecuting 
}) => {
  return (
    <AppBar position="static" elevation={0} sx={{ bgcolor: '#1976d2' }}>
      <Toolbar>
        <CloudIcon sx={{ mr: 2 }} />
        
        <Typography variant="h6" component="div" sx={{ flexGrow: 0.1 }}>
          Workflow Builder
        </Typography>
        
        <TextField
          value={workflowName}
          onChange={(e) => onWorkflowNameChange(e.target.value)}
          placeholder="Workflow Name"
          variant="outlined"
          size="small"
          sx={{ 
            mr: 3,
            bgcolor: 'white',
            borderRadius: 1,
            '& .MuiOutlinedInput-root': {
              '& fieldset': {
                border: 'none'
              }
            }
          }}
        />
        
        <Box sx={{ flexGrow: 1 }} />
        
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <Tooltip title="Template Library">
            <IconButton onClick={onTemplateLibrary} color="primary">
              <LibraryBooksIcon />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Execution Dashboard">
            <IconButton onClick={onExecutionDashboard} color="primary">
              <DashboardIcon />
            </IconButton>
          </Tooltip>
          
          <Button
            variant="outlined"
            onClick={onSave}
            disabled={isSaving}
            startIcon={<SaveIcon />}
          >
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
          <Button
            variant="contained"
            onClick={onExecute}
            disabled={isExecuting}
            startIcon={isExecuting ? <StopIcon /> : <PlayArrowIcon />}
          >
            {isExecuting ? 'Running...' : 'Execute'}
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default WorkflowHeader;