import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  IconButton,
  Box
} from '@mui/material';
import { Add as AddIcon, Email, People, Assessment, Schedule } from '@mui/icons-material';

const templates = [
  {
    id: 'email-marketing',
    name: 'Email Marketing Campaign',
    category: 'Marketing',
    description: 'Automated lead nurturing sequence with personalized follow-ups',
    icon: <Email />,
    nodes: [
      { id: '1', type: 'trigger', position: { x: 100, y: 100 }, data: { type: 'webhook', source: 'lead-form' } },
      { id: '2', type: 'action', position: { x: 300, y: 100 }, data: { type: 'email', template: 'welcome-sequence' } },
      { id: '3', type: 'condition', position: { x: 500, y: 100 }, data: { condition: 'email-opened' } },
      { id: '4', type: 'action', position: { x: 700, y: 50 }, data: { type: 'crm-update', status: 'engaged' } },
      { id: '5', type: 'action', position: { x: 700, y: 150 }, data: { type: 'email', template: 'follow-up' } }
    ],
    edges: [
      { id: 'e1-2', source: '1', target: '2' },
      { id: 'e2-3', source: '2', target: '3' },
      { id: 'e3-4', source: '3', target: '4', label: 'opened' },
      { id: 'e3-5', source: '3', target: '5', label: 'not opened' }
    ]
  },
  {
    id: 'lead-processing',
    name: 'Lead Processing Automation',
    category: 'Sales',
    description: 'Automated lead qualification and CRM integration',
    icon: <People />,
    nodes: [
      { id: '1', type: 'trigger', position: { x: 100, y: 100 }, data: { type: 'webhook', source: 'website-form' } },
      { id: '2', type: 'condition', position: { x: 300, y: 100 }, data: { condition: 'budget > 5000' } },
      { id: '3', type: 'action', position: { x: 500, y: 50 }, data: { type: 'crm-create', priority: 'high' } },
      { id: '4', type: 'action', position: { x: 500, y: 150 }, data: { type: 'email', template: 'low-budget' } }
    ],
    edges: [
      { id: 'e1-2', source: '1', target: '2' },
      { id: 'e2-3', source: '2', target: '3', label: 'qualified' },
      { id: 'e2-4', source: '2', target: '4', label: 'not qualified' }
    ]
  },
  {
    id: 'performance-tracking',
    name: 'Performance Analytics Pipeline',
    category: 'Analytics',
    description: 'Automated data collection and reporting workflow',
    icon: <Assessment />,
    nodes: [
      { id: '1', type: 'trigger', position: { x: 100, y: 100 }, data: { type: 'schedule', cron: '0 9 * * *' } },
      { id: '2', type: 'action', position: { x: 300, y: 100 }, data: { type: 'api-call', endpoint: 'analytics-data' } },
      { id: '3', type: 'action', position: { x: 500, y: 100 }, data: { type: 'google-sheets', operation: 'update' } },
      { id: '4', type: 'action', position: { x: 700, y: 100 }, data: { type: 'email', template: 'daily-report' } }
    ],
    edges: [
      { id: 'e1-2', source: '1', target: '2' },
      { id: 'e2-3', source: '2', target: '3' },
      { id: 'e3-4', source: '3', target: '4' }
    ]
  },
  {
    id: 'customer-onboarding',
    name: 'Customer Onboarding Sequence',
    category: 'Customer Success',
    description: 'Automated welcome sequence for new customers',
    icon: <Schedule />,
    nodes: [
      { id: '1', type: 'trigger', position: { x: 100, y: 100 }, data: { type: 'webhook', source: 'purchase-complete' } },
      { id: '2', type: 'action', position: { x: 300, y: 100 }, data: { type: 'email', template: 'welcome-customer' } },
      { id: '3', type: 'condition', position: { x: 500, y: 100 }, data: { condition: 'subscription-tier === premium' } },
      { id: '4', type: 'action', position: { x: 700, y: 50 }, data: { type: 'email', template: 'premium-onboarding' } },
      { id: '5', type: 'action', position: { x: 700, y: 150 }, data: { type: 'email', template: 'standard-onboarding' } }
    ],
    edges: [
      { id: 'e1-2', source: '1', target: '2' },
      { id: 'e2-3', source: '2', target: '3' },
      { id: 'e3-4', source: '3', target: '4', label: 'premium' },
      { id: 'e3-5', source: '3', target: '5', label: 'standard' }
    ]
  }
];

const TemplateLibrary = ({ open, onClose, onSelectTemplate }) => {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Marketing', 'Sales', 'Analytics', 'Customer Success'];
  
  const filteredTemplates = selectedCategory === 'All' 
    ? templates 
    : templates.filter(template => template.category === selectedCategory);

  const getCategoryColor = (category) => {
    const colors = {
      'Marketing': '#FF6B6B',
      'Sales': '#4ECDC4',
      'Analytics': '#45B7D1',
      'Customer Success': '#96CEB4'
    };
    return colors[category] || '#6C5CE7';
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Typography variant="h6">Workflow Templates</Typography>
          <Box>
            {categories.map(category => (
              <Button
                key={category}
                size="small"
                onClick={() => setSelectedCategory(category)}
                variant={selectedCategory === category ? 'contained' : 'outlined'}
                sx={{ ml: 1 }}
              >
                {category}
              </Button>
            ))}
          </Box>
        </Box>
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={3} sx={{ mt: 1 }}>
          {filteredTemplates.map(template => (
            <Grid item xs={12} md={6} key={template.id}>
              <Card 
                sx={{ 
                  cursor: 'pointer',
                  '&:hover': { 
                    transform: 'translateY(-2px)',
                    boxShadow: 4 
                  },
                  transition: 'all 0.3s ease'
                }}
                onClick={() => {
                  onSelectTemplate(template);
                  onClose();
                }}
              >
                <CardContent>
                  <Box display="flex" alignItems="center" mb={2}>
                    <Box sx={{ color: getCategoryColor(template.category), mr: 2 }}>
                      {template.icon}
                    </Box>
                    <Box flexGrow={1}>
                      <Typography variant="h6" component="h3">
                        {template.name}
                      </Typography>
                      <Chip 
                        label={template.category} 
                        size="small"
                        sx={{ 
                          backgroundColor: getCategoryColor(template.category),
                          color: 'white',
                          fontWeight: 'bold'
                        }}
                      />
                    </Box>
                    <IconButton color="primary">
                      <AddIcon />
                    </IconButton>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {template.description}
                  </Typography>
                  <Box mt={2}>
                    <Typography variant="caption" color="text.secondary">
                      {template.nodes.length} nodes • {template.edges.length} connections
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
      </DialogActions>
    </Dialog>
  );
};

export default TemplateLibrary;