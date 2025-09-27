const mongoose = require('mongoose');

const executionSchema = new mongoose.Schema({
  workflowId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workflow',
    required: true,
    index: true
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
    required: true
  },
  // Execution details
  status: {
    type: String,
    enum: ['queued', 'running', 'completed', 'failed', 'cancelled'],
    default: 'queued',
    index: true
  },
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: Date,
  duration: Number, // milliseconds
  
  // Trigger information
  trigger: {
    type: {
      type: String,
      enum: ['manual', 'schedule', 'webhook', 'api', 'email'],
      required: true
    },
    data: mongoose.Schema.Types.Mixed, // Trigger payload
    source: String // IP address, user agent, etc.
  },
  
  // Node execution tracking
  nodeExecutions: [{
    nodeId: String,
    status: {
      type: String,
      enum: ['pending', 'running', 'success', 'error', 'skipped']
    },
    startTime: Date,
    endTime: Date,
    duration: Number,
    input: mongoose.Schema.Types.Mixed,
    output: mongoose.Schema.Types.Mixed,
    error: {
      message: String,
      code: String,
      stack: String
    },
    retryCount: {
      type: Number,
      default: 0
    }
  }],
  
  // Overall execution context
  context: {
    initialData: mongoose.Schema.Types.Mixed,
    variables: mongoose.Schema.Types.Mixed,
    environment: String // dev, staging, production
  },
  
  // Error handling
  error: {
    message: String,
    code: String,
    nodeId: String, // Node that caused the failure
    stack: String,
    isRetryable: Boolean
  },
  
  // Resource usage tracking (for billing/limits)
  resources: {
    apiCalls: {
      type: Number,
      default: 0
    },
    emailsSent: {
      type: Number,
      default: 0
    },
    dataProcessed: {
      type: Number,
      default: 0 // bytes
    },
    executionTime: {
      type: Number,
      default: 0 // milliseconds
    }
  },
  
  // Metadata
  version: {
    type: Number,
    required: true
  },
  priority: {
    type: Number,
    default: 0,
    min: 0,
    max: 10
  },
  tags: [String]
}, {
  timestamps: true,
  // Auto-delete executions after 30 days for free tier
  index: { createdAt: 1, expireAfterSeconds: 2592000 }
});

// Indexes for performance
executionSchema.index({ workflowId: 1, status: 1 });
executionSchema.index({ tenantId: 1, createdAt: -1 });
executionSchema.index({ userId: 1, status: 1 });
executionSchema.index({ status: 1, startTime: 1 });

// Virtual for execution duration
executionSchema.virtual('executionDuration').get(function() {
  if (this.endTime && this.startTime) {
    return this.endTime - this.startTime;
  }
  return null;
});

// Pre-save middleware to calculate duration
executionSchema.pre('save', function(next) {
  if (this.endTime && this.startTime) {
    this.duration = this.endTime - this.startTime;
  }
  next();
});

// Static methods
executionSchema.statics.getExecutionStats = function(workflowId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return this.aggregate([
    {
      $match: {
        workflowId: new mongoose.Types.ObjectId(workflowId),
        createdAt: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        avgDuration: { $avg: '$duration' },
        totalApiCalls: { $sum: '$resources.apiCalls' },
        totalEmailsSent: { $sum: '$resources.emailsSent' }
      }
    }
  ]);
};

executionSchema.statics.getTenantUsage = function(tenantId, startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        tenantId: new mongoose.Types.ObjectId(tenantId),
        createdAt: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: null,
        totalExecutions: { $sum: 1 },
        successfulExecutions: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
        },
        totalApiCalls: { $sum: '$resources.apiCalls' },
        totalEmailsSent: { $sum: '$resources.emailsSent' },
        totalExecutionTime: { $sum: '$resources.executionTime' },
        avgExecutionTime: { $avg: '$duration' }
      }
    }
  ]);
};

// Instance methods
executionSchema.methods.updateNodeExecution = function(nodeId, updates) {
  const nodeExecution = this.nodeExecutions.find(ne => ne.nodeId === nodeId);
  if (nodeExecution) {
    Object.assign(nodeExecution, updates);
  } else {
    this.nodeExecutions.push({ nodeId, ...updates });
  }
  return this.save();
};

executionSchema.methods.markNodeComplete = function(nodeId, output, duration) {
  return this.updateNodeExecution(nodeId, {
    status: 'success',
    endTime: new Date(),
    duration,
    output
  });
};

executionSchema.methods.markNodeFailed = function(nodeId, error, duration) {
  return this.updateNodeExecution(nodeId, {
    status: 'error',
    endTime: new Date(),
    duration,
    error: {
      message: error.message,
      code: error.code || 'UNKNOWN_ERROR',
      stack: error.stack
    }
  });
};

executionSchema.methods.complete = function(success = true, error = null) {
  this.status = success ? 'completed' : 'failed';
  this.endTime = new Date();
  
  if (error) {
    this.error = {
      message: error.message,
      code: error.code || 'EXECUTION_FAILED',
      nodeId: error.nodeId,
      stack: error.stack,
      isRetryable: error.isRetryable || false
    };
  }
  
  // Calculate resource usage
  this.resources.executionTime = this.duration;
  
  return this.save();
};

executionSchema.methods.cancel = function(reason) {
  this.status = 'cancelled';
  this.endTime = new Date();
  this.error = {
    message: reason || 'Execution cancelled',
    code: 'EXECUTION_CANCELLED'
  };
  return this.save();
};

// Transform output for API responses
executionSchema.methods.toJSON = function() {
  const execution = this.toObject();
  
  // Remove sensitive data from node executions
  if (execution.nodeExecutions) {
    execution.nodeExecutions = execution.nodeExecutions.map(ne => ({
      ...ne,
      input: this.sanitizeData(ne.input),
      output: this.sanitizeData(ne.output)
    }));
  }
  
  return execution;
};

executionSchema.methods.sanitizeData = function(data) {
  if (!data || typeof data !== 'object') return data;
  
  const sensitive = ['password', 'apiKey', 'secret', 'token', 'credential', 'auth'];
  const sanitized = { ...data };
  
  Object.keys(sanitized).forEach(key => {
    if (sensitive.some(s => key.toLowerCase().includes(s))) {
      sanitized[key] = '***';
    }
  });
  
  return sanitized;
};

module.exports = mongoose.model('Execution', executionSchema);