const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Execution = require('../models/Execution-model');

/**
 * @route   GET /api/executions
 * @desc    Get all executions for a tenant
 * @access  Private
 */
router.get('/', auth, async (req, res) => {
  try {
    const executions = await Execution.find({ 
      tenantId: req.user.tenantId 
    })
    .sort({ startTime: -1 })
    .limit(50);
    
    res.json(executions);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

/**
 * @route   GET /api/executions/workflow/:workflowId
 * @desc    Get executions for a specific workflow
 * @access  Private
 */
router.get('/workflow/:workflowId', auth, async (req, res) => {
  try {
    const executions = await Execution.find({ 
      workflowId: req.params.workflowId,
      tenantId: req.user.tenantId 
    })
    .sort({ startTime: -1 })
    .limit(20);
    
    res.json(executions);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

/**
 * @route   GET /api/executions/:id
 * @desc    Get execution by ID
 * @access  Private
 */
router.get('/:id', auth, async (req, res) => {
  try {
    const execution = await Execution.findOne({ 
      _id: req.params.id,
      tenantId: req.user.tenantId
    });
    
    if (!execution) {
      return res.status(404).json({ msg: 'Execution not found' });
    }
    
    res.json(execution);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Execution not found' });
    }
    res.status(500).send('Server Error');
  }
});

/**
 * @route   DELETE /api/executions/:id
 * @desc    Delete an execution record
 * @access  Private
 */
router.delete('/:id', auth, async (req, res) => {
  try {
    const execution = await Execution.findOne({
      _id: req.params.id,
      tenantId: req.user.tenantId
    });
    
    if (!execution) {
      return res.status(404).json({ msg: 'Execution not found' });
    }
    
    await execution.remove();
    
    res.json({ msg: 'Execution record removed' });
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Execution not found' });
    }
    res.status(500).send('Server Error');
  }
});

module.exports = router;