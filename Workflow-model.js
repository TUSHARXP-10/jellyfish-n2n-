const mongoose = require('mongoose');

// Multi-tenant Workflow Schema
const workflowSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxLength: 100
  },
  description: {
    type: String,
    maxLength: 500
  },
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  // React Flow nodes and edges
  nodes: [{
    id: String,
    type: String,
    position: {
      x: Number,
      y: Number
    },
    data: {
      label: String,
      description: String,
      config: mongoose.Schema.Types.Mixed,
      status: {
        type: String,
        enum: ['idle', 'running', 'success', 'error'],
        default: 'idle'
      }
    }
  }],
  edges: [{
    id: String,
    source: String,
    target: String,
    sourceHandle: String,
    targetHandle: String,
    type: String
  }],
  // Workflow metadata
  category: {
    type: String,
    enum: ['email_marketing', 'lead_nurturing', 'data_processing', 'notifications', 'custom'],
    default: 'custom'
  },
  tags: [String],
  isActive: {
    type: Boolean,
    default: true
  },
  isTemplate: {
    type: Boolean,
    default: false
  },
  // Execution settings
  settings: {
    timeout: {
      type: Number,
      default: 300000, // 5 minutes
      max: 1800000 // 30 minutes for free tier
    },
    retryAttempts: {
      type: Number,
      default: 3,
      max: 5
    },
    retryDelay: {
      type: Number,
      default: 5000 // 5 seconds
    },
    concurrentExecutions: {
      type: Number,
      default: 1,
      max: 3 // Free tier limit
    }
  },
  // Performance tracking
  stats: {
    totalExecutions: {
      type: Number,
      default: 0
    },
    successfulExecutions: {
      type: Number,
      default: 0
    },
    failedExecutions: {
      type: Number,
      default: 0
    },
    averageExecutionTime: {
      type: Number,
      default: 0
    },
    lastExecuted: Date
  },
  // Version control
  version: {
    type: Number,
    default: 1
  },
  changelog: [{
    version: Number,
    changes: String,
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true,
  // TTL index for free tier - workflows expire after 90 days of inactivity
  index: { updatedAt: 1, expireAfterSeconds: 7776000 }
});

// Indexes for performance (critical for free tier)
workflowSchema.index({ tenantId: 1, userId: 1 });
workflowSchema.index({ tenantId: 1, category: 1 });
workflowSchema.index({ tenantId: 1, isActive: 1 });
workflowSchema.index({ isTemplate: 1, category: 1 });
workflowSchema.index({ 'stats.totalExecutions': -1 }); // Popular workflows

// Virtual for success rate
workflowSchema.virtual('successRate').get(function() {
  if (this.stats.totalExecutions === 0) return 0;
  return (this.stats.successfulExecutions / this.stats.totalExecutions * 100).toFixed(2);
});

// Pre-save middleware
workflowSchema.pre('save', function(next) {
  // Update version on changes to nodes/edges
  if (this.isModified('nodes') || this.isModified('edges')) {
    this.version += 1;
  }
  next();
});

// Static methods for multi-tenant operations
workflowSchema.statics.findByTenant = function(tenantId, options = {}) {
  return this.find({ tenantId, ...options });
};

workflowSchema.statics.getTemplates = function(category = null) {
  const filter = { isTemplate: true };
  if (category) filter.category = category;
  return this.find(filter).select('-tenantId -userId');
};

// Instance methods
workflowSchema.methods.updateStats = function(executionTime, success = true) {
  this.stats.totalExecutions += 1;
  if (success) {
    this.stats.successfulExecutions += 1;
  } else {
    this.stats.failedExecutions += 1;
  }
  
  // Update average execution time
  const currentAvg = this.stats.averageExecutionTime || 0;
  const total = this.stats.totalExecutions;
  this.stats.averageExecutionTime = ((currentAvg * (total - 1)) + executionTime) / total;
  
  this.stats.lastExecuted = new Date();
  return this.save();
};

workflowSchema.methods.createVersion = function(changes, userId) {
  this.changelog.push({
    version: this.version,
    changes,
    updatedBy: userId,
    updatedAt: new Date()
  });
  
  // Keep only last 10 versions to save space
  if (this.changelog.length > 10) {
    this.changelog = this.changelog.slice(-10);
  }
  
  return this.save();
};

workflowSchema.methods.duplicate = function(newName, userId) {
  const duplicate = new this.constructor({
    name: newName || `${this.name} (Copy)`,
    description: this.description,
    tenantId: this.tenantId,
    userId: userId || this.userId,
    nodes: this.nodes,
    edges: this.edges,
    category: this.category,
    tags: [...this.tags],
    settings: { ...this.settings }
  });
  
  return duplicate.save();
};

// Transform output to remove sensitive data
workflowSchema.methods.toJSON = function() {
  const workflow = this.toObject();
  
  // Remove sensitive config data for client
  if (workflow.nodes) {
    workflow.nodes = workflow.nodes.map(node => ({
      ...node,
      data: {
        ...node.data,
        config: this.sanitizeConfig(node.data.config)
      }
    }));
  }
  
  return workflow;
};

workflowSchema.methods.sanitizeConfig = function(config) {
  if (!config) return config;
  
  // Remove sensitive fields
  const sensitive = ['password', 'apiKey', 'secret', 'token', 'credential'];
  const sanitized = { ...config };
  
  Object.keys(sanitized).forEach(key => {
    if (sensitive.some(s => key.toLowerCase().includes(s))) {
      sanitized[key] = '***';
    }
  });
  
  return sanitized;
};

module.exports = mongoose.model('Workflow', workflowSchema);