import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { 
  Box, 
  Typography, 
  Chip, 
  Avatar,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Switch,
  FormControlLabel,
  Button
} from '@mui/material';
import {
  Schedule as TriggerIcon,
  PlayArrow as ActionIcon,
  DeviceHub as ConditionIcon,
  Api as IntegrationIcon,
  Email as EmailIcon,
  TableChart as SheetsIcon,
  Person as CRMIcon,
} from '@mui/icons-material';

// Base Node Component
const BaseNode = ({ data, icon, color, children }) => {
  const statusColors = {
    idle: '#grey',
    running: '#ff9800',
    success: '#4caf50',
    error: '#f44336'
  };

  return (
    <Box sx={{
      bgcolor: 'background.paper',
      border: 2,
      borderColor: data.selected ? 'primary.main' : 'divider',
      borderRadius: 2,
      p: 2,
      minWidth: 200,
      boxShadow: 2,
      position: 'relative'
    }}>
      {/* Status Indicator */}
      <Box sx={{
        position: 'absolute',
        top: -8,
        right: -8,
        width: 16,
        height: 16,
        borderRadius: '50%',
        bgcolor: statusColors[data.status || 'idle'],
        border: 2,
        borderColor: 'background.paper'
      }} />

      {/* Node Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <Avatar sx={{ bgcolor: color, width: 32, height: 32, mr: 1 }}>
          {icon}
        </Avatar>
        <Box>
          <Typography variant="subtitle2" fontWeight="bold">
            {data.label}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {data.description}
          </Typography>
        </Box>
      </Box>

      {children}

      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </Box>
  );
};

// Trigger Node - Workflow starters
const TriggerNode = ({ data }) => (
  <BaseNode data={data} icon={<TriggerIcon />} color="#2196f3">
    <Box sx={{ mt: 1 }}>
      <Chip 
        label={data.triggerType || 'Manual'} 
        size="small" 
        color="primary" 
        variant="outlined"
      />
      {data.schedule && (
        <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
          {data.schedule}
        </Typography>
      )}
    </Box>
    <Handle type="source" position={Position.Right} />
  </BaseNode>
);

// Action Node - Workflow actions
const ActionNode = ({ data }) => {
  const getActionIcon = () => {
    switch (data.actionType) {
      case 'email': return <EmailIcon />;
      case 'sheets': return <SheetsIcon />;
      case 'crm': return <CRMIcon />;
      default: return <ActionIcon />;
    }
  };

  return (
    <BaseNode data={data} icon={getActionIcon()} color="#4caf50">
      <Box sx={{ mt: 1 }}>
        <Typography variant="body2">
          {data.config?.subject || data.config?.operation || 'Configure action'}
        </Typography>
        {data.config?.recipients && (
          <Typography variant="caption" color="text.secondary">
            To: {data.config.recipients}
          </Typography>
        )}
      </Box>
    </BaseNode>
  );
};

// Condition Node - Decision logic
const ConditionNode = ({ data }) => (
  <BaseNode data={data} icon={<ConditionIcon />} color="#ff9800">
    <Box sx={{ mt: 1 }}>
      <Typography variant="body2">
        {data.condition || 'Set condition'}
      </Typography>
    </Box>
    <Handle type="target" position={Position.Left} />
    <Handle type="source" position={Position.Right} id="true" />
    <Handle type="source" position={Position.Bottom} id="false" />
  </BaseNode>
);

// Integration Node - API connections
const IntegrationNode = ({ data }) => (
  <BaseNode data={data} icon={<IntegrationIcon />} color="#9c27b0">
    <Box sx={{ mt: 1 }}>
      <Chip 
        label={data.service || 'API'} 
        size="small" 
        color="secondary" 
        variant="outlined"
      />
      <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
        {data.endpoint || 'Configure endpoint'}
      </Typography>
    </Box>
  </BaseNode>
);

// Configuration Panel Component
const ConfigPanel = ({ node, onUpdate }) => {
  const handleChange = (field, value) => {
    onUpdate({
      ...node.data,
      config: {
        ...node.data.config,
        [field]: value
      }
    });
  };

  const renderTriggerConfig = () => (
    <Box>
      <FormControl fullWidth margin="normal">
        <InputLabel>Trigger Type</InputLabel>
        <Select
          value={node.data.triggerType || 'manual'}
          onChange={(e) => onUpdate({ triggerType: e.target.value })}
        >
          <MenuItem value="manual">Manual</MenuItem>
          <MenuItem value="schedule">Schedule</MenuItem>
          <MenuItem value="webhook">Webhook</MenuItem>
          <MenuItem value="email">Email Received</MenuItem>
        </Select>
      </FormControl>

      {node.data.triggerType === 'schedule' && (
        <TextField
          fullWidth
          margin="normal"
          label="Cron Schedule"
          placeholder="0 9 * * 1-5"
          value={node.data.schedule || ''}
          onChange={(e) => onUpdate({ schedule: e.target.value })}
        />
      )}
    </Box>
  );

  const renderActionConfig = () => (
    <Box>
      <FormControl fullWidth margin="normal">
        <InputLabel>Action Type</InputLabel>
        <Select
          value={node.data.actionType || 'email'}
          onChange={(e) => onUpdate({ actionType: e.target.value })}
        >
          <MenuItem value="email">Send Email</MenuItem>
          <MenuItem value="sheets">Update Sheet</MenuItem>
          <MenuItem value="crm">Update CRM</MenuItem>
          <MenuItem value="webhook">Call Webhook</MenuItem>
        </Select>
      </FormControl>

      {node.data.actionType === 'email' && (
        <>
          <TextField
            fullWidth
            margin="normal"
            label="Recipients"
            value={node.data.config?.recipients || ''}
            onChange={(e) => handleChange('recipients', e.target.value)}
          />
          <TextField
            fullWidth
            margin="normal"
            label="Subject"
            value={node.data.config?.subject || ''}
            onChange={(e) => handleChange('subject', e.target.value)}
          />
          <TextField
            fullWidth
            margin="normal"
            label="Email Template"
            multiline
            rows={4}
            value={node.data.config?.template || ''}
            onChange={(e) => handleChange('template', e.target.value)}
          />
        </>
      )}

      {node.data.actionType === 'sheets' && (
        <>
          <TextField
            fullWidth
            margin="normal"
            label="Spreadsheet ID"
            value={node.data.config?.spreadsheetId || ''}
            onChange={(e) => handleChange('spreadsheetId', e.target.value)}
          />
          <TextField
            fullWidth
            margin="normal"
            label="Sheet Name"
            value={node.data.config?.sheetName || ''}
            onChange={(e) => handleChange('sheetName', e.target.value)}
          />
          <TextField
            fullWidth
            margin="normal"
            label="Operation"
            select
            value={node.data.config?.operation || 'append'}
            onChange={(e) => handleChange('operation', e.target.value)}
          >
            <MenuItem value="append">Append Row</MenuItem>
            <MenuItem value="update">Update Row</MenuItem>
            <MenuItem value="read">Read Data</MenuItem>
          </TextField>
        </>
      )}
    </Box>
  );

  const renderConditionConfig = () => (
    <Box>
      <TextField
        fullWidth
        margin="normal"
        label="Condition"
        placeholder="data.email contains '@gmail.com'"
        value={node.data.condition || ''}
        onChange={(e) => onUpdate({ condition: e.target.value })}
      />
      <FormControlLabel
        control={
          <Switch
            checked={node.data.config?.caseSensitive || false}
            onChange={(e) => handleChange('caseSensitive', e.target.checked)}
          />
        }
        label="Case Sensitive"
      />
    </Box>
  );

  const renderIntegrationConfig = () => (
    <Box>
      <TextField
        fullWidth
        margin="normal"
        label="Service"
        value={node.data.service || ''}
        onChange={(e) => onUpdate({ service: e.target.value })}
      />
      <TextField
        fullWidth
        margin="normal"
        label="API Endpoint"
        value={node.data.endpoint || ''}
        onChange={(e) => onUpdate({ endpoint: e.target.value })}
      />
      <FormControl fullWidth margin="normal">
        <InputLabel>Method</InputLabel>
        <Select
          value={node.data.config?.method || 'GET'}
          onChange={(e) => handleChange('method', e.target.value)}
        >
          <MenuItem value="GET">GET</MenuItem>
          <MenuItem value="POST">POST</MenuItem>
          <MenuItem value="PUT">PUT</MenuItem>
          <MenuItem value="DELETE">DELETE</MenuItem>
        </Select>
      </FormControl>
    </Box>
  );

  return (
    <Box>
      <TextField
        fullWidth
        margin="normal"
        label="Node Name"
        value={node.data.label || ''}
        onChange={(e) => onUpdate({ label: e.target.value })}
      />
      
      <TextField
        fullWidth
        margin="normal"
        label="Description"
        value={node.data.description || ''}
        onChange={(e) => onUpdate({ description: e.target.value })}
      />

      {node.type === 'trigger' && renderTriggerConfig()}
      {node.type === 'action' && renderActionConfig()}
      {node.type === 'condition' && renderConditionConfig()}
      {node.type === 'integration' && renderIntegrationConfig()}

      <Button
        fullWidth
        variant="outlined"
        sx={{ mt: 2 }}
        onClick={() => console.log('Test node configuration')}
      >
        Test Configuration
      </Button>
    </Box>
  );
};

const CustomNodes = {
  TriggerNode,
  ActionNode,
  ConditionNode,
  IntegrationNode,
  ConfigPanel,
};

export default CustomNodes;