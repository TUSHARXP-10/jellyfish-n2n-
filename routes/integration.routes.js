const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

/**
 * @route   GET /api/integrations
 * @desc    Get all available integrations
 * @access  Private
 */
router.get('/', auth, async (req, res) => {
  try {
    // In a real implementation, these would be fetched from a database
    const integrations = [
      {
        id: 'email',
        name: 'Email',
        description: 'Send emails via SMTP',
        icon: 'email',
        category: 'communication',
        actions: ['send'],
        triggers: ['received']
      },
      {
        id: 'google-sheets',
        name: 'Google Sheets',
        description: 'Read and write to Google Sheets',
        icon: 'table_chart',
        category: 'productivity',
        actions: ['append_row', 'read_range', 'update_cell'],
        triggers: ['row_added']
      },
      {
        id: 'webhook',
        name: 'Webhook',
        description: 'Send and receive HTTP requests',
        icon: 'http',
        category: 'development',
        actions: ['post', 'get', 'put', 'delete'],
        triggers: ['received']
      },
      {
        id: 'crm',
        name: 'CRM',
        description: 'Manage customer relationships',
        icon: 'people',
        category: 'business',
        actions: ['create_contact', 'update_contact', 'create_deal'],
        triggers: ['contact_created', 'deal_updated']
      }
    ];
    
    res.json(integrations);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

/**
 * @route   GET /api/integrations/:id/actions
 * @desc    Get available actions for an integration
 * @access  Private
 */
router.get('/:id/actions', auth, async (req, res) => {
  try {
    // Example actions for email integration
    if (req.params.id === 'email') {
      return res.json([
        {
          id: 'send',
          name: 'Send Email',
          description: 'Send an email to recipients',
          inputs: [
            { name: 'to', type: 'string', required: true, description: 'Recipient email address' },
            { name: 'subject', type: 'string', required: true, description: 'Email subject' },
            { name: 'body', type: 'text', required: true, description: 'Email body content' },
            { name: 'cc', type: 'string', required: false, description: 'CC recipients' },
            { name: 'bcc', type: 'string', required: false, description: 'BCC recipients' }
          ],
          outputs: [
            { name: 'success', type: 'boolean', description: 'Whether the email was sent successfully' },
            { name: 'messageId', type: 'string', description: 'The message ID if successful' }
          ]
        }
      ]);
    }
    
    // Example actions for Google Sheets integration
    if (req.params.id === 'google-sheets') {
      return res.json([
        {
          id: 'append_row',
          name: 'Append Row',
          description: 'Add a new row to a Google Sheet',
          inputs: [
            { name: 'spreadsheetId', type: 'string', required: true, description: 'Google Sheet ID' },
            { name: 'sheetName', type: 'string', required: true, description: 'Sheet name' },
            { name: 'values', type: 'array', required: true, description: 'Array of values to append' }
          ],
          outputs: [
            { name: 'success', type: 'boolean', description: 'Whether the operation was successful' },
            { name: 'updatedRange', type: 'string', description: 'The range that was updated' }
          ]
        },
        {
          id: 'read_range',
          name: 'Read Range',
          description: 'Read data from a range in a Google Sheet',
          inputs: [
            { name: 'spreadsheetId', type: 'string', required: true, description: 'Google Sheet ID' },
            { name: 'range', type: 'string', required: true, description: 'Range to read (e.g., "Sheet1!A1:D10")' }
          ],
          outputs: [
            { name: 'values', type: 'array', description: 'The values read from the sheet' }
          ]
        }
      ]);
    }
    
    // Default response for unknown integration
    res.status(404).json({ msg: 'Integration not found' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

/**
 * @route   POST /api/integrations/:id/auth
 * @desc    Authenticate with an integration
 * @access  Private
 */
router.post('/:id/auth', auth, async (req, res) => {
  try {
    // In a real implementation, this would store OAuth tokens or API keys
    // For demo purposes, we'll just return success
    res.json({ 
      success: true, 
      message: `Successfully authenticated with ${req.params.id}`,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;