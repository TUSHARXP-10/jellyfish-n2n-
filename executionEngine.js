const Workflow = require('../models/Workflow');
const Execution = require('../models/Execution');
const IntegrationHub = require('./integrationHub');
const EventEmitter = require('events');

class WorkflowExecutionEngine extends EventEmitter {
  constructor() {
    super();
    this.runningExecutions = new Map();
    this.integrationHub = new IntegrationHub();
  }

  // Main execution method
  async executeWorkflow(workflowId, triggerData = {}, userId = null, tenantId = null) {
    try {
      // Load workflow
      const workflow = await Workflow.findById(workflowId);
      if (!workflow) {
        throw new Error(`Workflow ${workflowId} not found`);
      }

      // Create execution record
      const execution = new Execution({
        workflowId: workflow._id,
        tenantId: workflow.tenantId,
        userId: userId || workflow.userId,
        trigger: {
          type: triggerData.type || 'manual',
          data: triggerData.data || {},
          source: triggerData.source
        },
        context: {
          initialData: triggerData.data || {},
          variables: {},
          environment: process.env.NODE_ENV || 'development'
        },
        version: workflow.version,
        priority: triggerData.priority || 0
      });

      await execution.save();

      // Start execution
      this.runningExecutions.set(execution._id.toString(), execution);
      this.emit('executionStarted', { executionId: execution._id, workflowId });

      // Execute workflow nodes
      const result = await this._executeNodes(workflow, execution);
      
      // Complete execution
      await execution.complete(result.success, result.error);
      this.runningExecutions.delete(execution._id.toString());
      
      // Update workflow stats
      await workflow.updateStats(execution.duration, result.success);

      this.emit('executionCompleted', { 
        executionId: execution._id, 
        workflowId, 
        success: result.success 
      });

      return execution;

    } catch (error) {
      console.error('Workflow execution failed:', error);
      throw error;
    }
  }

  // Execute workflow nodes in topological order
  async _executeNodes(workflow, execution) {
    const { nodes, edges } = workflow;
    
    try {
      // Build execution graph
      const graph = this._buildExecutionGraph(nodes, edges);
      
      // Find start nodes (nodes with no incoming edges)
      const startNodes = nodes.filter(node => 
        !edges.some(edge => edge.target === node.id)
      );

      if (startNodes.length === 0) {
        throw new Error('No start nodes found in workflow');
      }

      // Execute nodes starting from triggers
      const context = execution.context;
      const executedNodes = new Set();
      
      for (const startNode of startNodes) {
        await this._executeNodeTree(
          startNode, 
          graph, 
          context, 
          execution, 
          executedNodes
        );
      }

      return { success: true, error: null };

    } catch (error) {
      return { success: false, error };
    }
  }

  // Recursive node execution
  async _executeNodeTree(node, graph, context, execution, executedNodes) {
    if (executedNodes.has(node.id)) {
      return; // Already executed
    }

    // Update execution status
    execution.status = 'running';
    await execution.save();

    // Emit real-time update
    this.emit('nodeStarted', { 
      executionId: execution._id, 
      nodeId: node.id 
    });

    try {
      // Execute the node
      const nodeResult = await this._executeNode(node, context, execution);
      
      // Mark node as completed
      await execution.markNodeComplete(node.id, nodeResult.output, nodeResult.duration);
      executedNodes.add(node.id);

      // Update context with node output
      context.variables[node.id] = nodeResult.output;

      // Emit success update
      this.emit('nodeCompleted', { 
        executionId: execution._id, 
        nodeId: node.id,
        output: nodeResult.output
      });

      // Execute next nodes based on node type and result
      const nextNodes = this._getNextNodes(node, graph, nodeResult);
      
      for (const nextNode of nextNodes) {
        await this._executeNodeTree(nextNode, graph, context, execution, executedNodes);
      }

    } catch (error) {
      // Handle node execution error
      await execution.markNodeFailed(node.id, error, Date.now() - execution.startTime);
      
      this.emit('nodeError', { 
        executionId: execution._id, 
        nodeId: node.id,
        error: error.message
      });

      // Check if error is retryable
      if (this._shouldRetryNode(node, error)) {
        await this._retryNode(node, context, execution);
      } else {
        throw error; // Propagate error to stop execution
      }
    }
  }

  // Execute individual node
  async _executeNode(node, context, execution) {
    const startTime = Date.now();

    try {
      let result;

      switch (node.type) {
        case 'trigger':
          result = await this._executeTrigger(node, context);
          break;
        case 'action':
          result = await this._executeAction(node, context);
          break;
        case 'condition':
          result = await this._executeCondition(node, context);
          break;
        case 'integration':
          result = await this._executeIntegration(node, context);
          break;
        default:
          throw new Error(`Unknown node type: ${node.type}`);
      }

      const duration = Date.now() - startTime;
      
      return {
        output: result,
        duration,
        success: true
      };

    } catch (error) {
      const duration = Date.now() - startTime;
      throw Object.assign(error, { duration });
    }
  }

  // Node type implementations
  async _executeTrigger(node, context) {
    // Trigger nodes just pass through initial data
    return context.initialData || {};
  }

  async _executeAction(node, context) {
    const { config } = node.data;
    
    switch (config.actionType) {
      case 'email':
        return await this._executeEmailAction(config, context);
      case 'sheets':
        return await this._executeSheetsAction(config, context);
      case 'crm':
        return await this._executeCRMAction(config, context);
      case 'webhook':
        return await this._executeWebhookAction(config, context);
      case 'delay':
        return await this._executeDelayAction(config);
      default:
        throw new Error(`Unknown action type: ${config.actionType}`);
    }
  }

  async _executeCondition(node, context) {
    const { condition } = node.data;
    
    // Simple condition evaluation
    // In production, you'd want a more robust expression evaluator
    const result = this._evaluateCondition(condition, context);
    
    return {
      result: Boolean(result),
      condition,
      context: context.variables
    };
  }

  async _executeIntegration(node, context) {
    const { service, endpoint, config } = node.data;
    
    return await this.integrationHub.executeIntegration(service, {
      endpoint,
      method: config.method || 'GET',
      data: this._replaceVariables(config.data, context),
      headers: config.headers || {}
    });
  }

  // Action implementations
  async _executeEmailAction(config, context) {
    const emailService = this.integrationHub.getService('email');
    
    const emailData = {
      to: this._replaceVariables(config.recipients, context),
      subject: this._replaceVariables(config.subject, context),
      html: this._replaceVariables(config.template, context)
    };

    return await emailService.sendEmail(emailData);
  }

  async _executeSheetsAction(config, context) {
    const sheetsService = this.integrationHub.getService('googleSheets');
    
    const data = this._replaceVariables(config.data, context);
    
    return await sheetsService.updateSheet({
      spreadsheetId: config.spreadsheetId,
      sheetName: config.sheetName,
      operation: config.operation,
      data
    });
  }

  async _executeWebhookAction(config, context) {
    const axios = require('axios');
    
    const payload = this._replaceVariables(config.payload, context);
    
    const response = await axios({
      method: config.method || 'POST',
      url: config.url,
      data: payload,
      headers: config.headers || {},
      timeout: 30000
    });

    return {
      status: response.status,
      data: response.data,
      headers: response.headers
    };
  }

  async _executeDelayAction(config) {
    const delay = config.duration || 5000;
    await new Promise(resolve => setTimeout(resolve, delay));
    return { delayed: delay };
  }

  // Utility methods
  _buildExecutionGraph(nodes, edges) {
    const graph = new Map();
    
    // Initialize nodes
    nodes.forEach(node => {
      graph.set(node.id, {
        node,
        incoming: [],
        outgoing: []
      });
    });

    // Build edges
    edges.forEach(edge => {
      const source = graph.get(edge.source);
      const target = graph.get(edge.target);
      
      if (source && target) {
        source.outgoing.push({ edge, target: target.node });
        target.incoming.push({ edge, source: source.node });
      }
    });

    return graph;
  }

  _getNextNodes(currentNode, graph, nodeResult) {
    const graphNode = graph.get(currentNode.id);
    if (!graphNode) return [];

    // For condition nodes, choose path based on result
    if (currentNode.type === 'condition') {
      const conditionResult = nodeResult.result;
      return graphNode.outgoing
        .filter(({ edge }) => {
          return edge.sourceHandle === (conditionResult ? 'true' : 'false');
        })
        .map(({ target }) => target);
    }

    // For other nodes, return all outgoing nodes
    return graphNode.outgoing.map(({ target }) => target);
  }

  _evaluateCondition(condition, context) {
    // Simple condition evaluator
    // Replace variables in condition
    const evaluatedCondition = this._replaceVariables(condition, context);
    
    try {
      // WARNING: eval is dangerous in production - use a proper expression evaluator
      return eval(evaluatedCondition);
    } catch (error) {
      console.error('Condition evaluation error:', error);
      return false;
    }
  }

  _replaceVariables(text, context) {
    if (typeof text !== 'string') return text;
    
    return text.replace(/\{\{([^}]+)\}\}/g, (match, variable) => {
      const keys = variable.trim().split('.');
      let value = context;
      
      for (const key of keys) {
        value = value && value[key];
      }
      
      return value !== undefined ? String(value) : match;
    });
  }

  _shouldRetryNode(node, error) {
    const retryableErrors = ['NETWORK_ERROR', 'TIMEOUT', 'RATE_LIMITED'];
    return retryableErrors.includes(error.code) && node.data.retryCount < 3;
  }

  async _retryNode(node, context, execution) {
    node.data.retryCount = (node.data.retryCount || 0) + 1;
    
    // Exponential backoff
    const delay = Math.pow(2, node.data.retryCount) * 1000;
    await new Promise(resolve => setTimeout(resolve, delay));
    
    // Retry execution
    return this._executeNode(node, context, execution);
  }

  // Stop execution
  async stopExecution(executionId) {
    const execution = this.runningExecutions.get(executionId);
    if (execution) {
      await execution.cancel('Manually stopped');
      this.runningExecutions.delete(executionId);
      this.emit('executionStopped', { executionId });
      return true;
    }
    return false;
  }

  // Get running executions
  getRunningExecutions() {
    return Array.from(this.runningExecutions.values());
  }
}

module.exports = WorkflowExecutionEngine;