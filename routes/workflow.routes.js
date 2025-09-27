const express = require('express');
const router = express.Router();
const { check, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const Workflow = require('../models/Workflow-model');

/**
 * @route   GET /api/workflows
 * @desc    Get all workflows for a tenant
 * @access  Private
 */
router.get('/', auth, async (req, res) => {
  try {
    const workflows = await Workflow.find({ 
      tenantId: req.user.tenantId 
    }).sort({ updatedAt: -1 });
    
    res.json(workflows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

/**
 * @route   GET /api/workflows/:id
 * @desc    Get workflow by ID
 * @access  Private
 */
router.get('/:id', auth, async (req, res) => {
  try {
    const workflow = await Workflow.findOne({ 
      _id: req.params.id,
      tenantId: req.user.tenantId
    });
    
    if (!workflow) {
      return res.status(404).json({ msg: 'Workflow not found' });
    }
    
    res.json(workflow);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Workflow not found' });
    }
    res.status(500).send('Server Error');
  }
});

/**
 * @route   POST /api/workflows
 * @desc    Create a workflow
 * @access  Private
 */
router.post('/', [
  auth,
  [
    check('name', 'Name is required').not().isEmpty(),
  ]
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  try {
    const { name, description, nodes, edges } = req.body;
    
    const newWorkflow = new Workflow({
      name,
      description,
      nodes: nodes || [],
      edges: edges || [],
      tenantId: req.user.tenantId,
      createdBy: req.user.id
    });
    
    const workflow = await newWorkflow.save();
    
    res.json(workflow);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

/**
 * @route   PUT /api/workflows/:id
 * @desc    Update a workflow
 * @access  Private
 */
router.put('/:id', auth, async (req, res) => {
  try {
    let workflow = await Workflow.findOne({
      _id: req.params.id,
      tenantId: req.user.tenantId
    });
    
    if (!workflow) {
      return res.status(404).json({ msg: 'Workflow not found' });
    }
    
    const { name, description, nodes, edges, isActive } = req.body;
    
    // Build workflow object
    const workflowFields = {};
    if (name) workflowFields.name = name;
    if (description !== undefined) workflowFields.description = description;
    if (nodes) workflowFields.nodes = nodes;
    if (edges) workflowFields.edges = edges;
    if (isActive !== undefined) workflowFields.isActive = isActive;
    
    workflowFields.updatedAt = Date.now();
    
    // Update
    workflow = await Workflow.findByIdAndUpdate(
      req.params.id,
      { $set: workflowFields },
      { new: true }
    );
    
    res.json(workflow);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Workflow not found' });
    }
    res.status(500).send('Server Error');
  }
});

/**
 * @route   DELETE /api/workflows/:id
 * @desc    Delete a workflow
 * @access  Private
 */
router.delete('/:id', auth, async (req, res) => {
  try {
    const workflow = await Workflow.findOne({
      _id: req.params.id,
      tenantId: req.user.tenantId
    });
    
    if (!workflow) {
      return res.status(404).json({ msg: 'Workflow not found' });
    }
    
    await workflow.remove();
    
    res.json({ msg: 'Workflow removed' });
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Workflow not found' });
    }
    res.status(500).send('Server Error');
  }
});

/**
 * @route   POST /api/workflows/:id/execute
 * @desc    Execute a workflow
 * @access  Private
 */
router.post('/:id/execute', auth, async (req, res) => {
  try {
    const workflow = await Workflow.findOne({
      _id: req.params.id,
      tenantId: req.user.tenantId
    });
    
    if (!workflow) {
      return res.status(404).json({ msg: 'Workflow not found' });
    }
    
    // Create a new execution record
    const execution = new Execution({
      workflowId: workflow._id,
      tenantId: req.user.tenantId,
      userId: req.user.id,
      status: 'queued',
      input: req.body.input || {}
    });
    
    await execution.save();
    
    // Emit socket event for real-time updates
    req.io.to(`workflow:${workflow._id}`).emit('execution-started', {
      executionId: execution._id,
      workflowId: workflow._id
    });
    
    // Queue the workflow execution
    // This would typically be handled by a job queue like Bull
    // For simplicity, we're executing it directly here
    const workflowEngine = require('../executionEngine');
    workflowEngine.executeWorkflow(execution._id, req.io);
    
    res.json({ 
      executionId: execution._id,
      status: 'queued'
    });
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Workflow not found' });
    }
    res.status(500).send('Server Error');
  }
});

module.exports = router;