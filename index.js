#!/usr/bin/env node

const inquirer = require('inquirer');
const { validateConfig } = require('./config');
const JiraService = require('./jiraService');

// Validate configuration on startup
validateConfig();

const jiraService = new JiraService();

async function main() {
  console.log('\n🎯 Jira Subtask Creator\n');

  try {
    // Get parent issue key
    const { parentKey } = await inquirer.prompt([
      {
        type: 'input',
        name: 'parentKey',
        message: 'Enter the parent Jira issue ID (e.g., PROJ-123):',
        validate: (input) => {
          if (!input.trim()) {
            return 'Issue ID is required';
          }
          if (!/^[A-Z]+-\d+$/.test(input.trim())) {
            return 'Invalid format. Expected format: PROJ-123';
          }
          return true;
        }
      }
    ]);

    // Verify parent issue exists
    console.log(`\n🔍 Fetching parent issue ${parentKey}...`);
    const parentIssue = await jiraService.getIssue(parentKey.trim());
    console.log(`✅ Found: ${parentIssue.fields.summary}`);
    console.log(`   Project: ${parentIssue.fields.project.name}`);
    console.log(`   Type: ${parentIssue.fields.issuetype.name}\n`);

    // Ask how to create subtasks
    const { creationMode } = await inquirer.prompt([
      {
        type: 'list',
        name: 'creationMode',
        message: 'How would you like to create subtasks?',
        choices: [
          { name: 'Enter manually (one by one)', value: 'manual' },
          { name: 'Use predefined templates', value: 'template' },
          { name: 'Bulk create from list', value: 'bulk' }
        ]
      }
    ]);

    let subtasks = [];

    if (creationMode === 'manual') {
      subtasks = await createSubtasksManually();
    } else if (creationMode === 'template') {
      subtasks = await createSubtasksFromTemplate();
    } else if (creationMode === 'bulk') {
      subtasks = await createSubtasksBulk();
    }

    if (subtasks.length === 0) {
      console.log('\n⚠️  No subtasks to create. Exiting.');
      return;
    }

    // Confirm before creating
    console.log(`\n📋 You are about to create ${subtasks.length} subtask(s):`);
    subtasks.forEach((st, index) => {
      console.log(`   ${index + 1}. ${st.summary}`);
    });

    const { confirmCreate } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'confirmCreate',
        message: 'Proceed with creating these subtasks?',
        default: true
      }
    ]);

    if (!confirmCreate) {
      console.log('\n❌ Cancelled by user.');
      return;
    }

    // Create subtasks
    console.log('\n🚀 Creating subtasks...\n');
    const results = await jiraService.createMultipleSubtasks(
      parentKey.trim(),
      subtasks
    );

    // Summary
    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;
    
    console.log(`\n✨ Done!`);
    console.log(`   ✅ Successfully created: ${successful}`);
    if (failed > 0) {
      console.log(`   ❌ Failed: ${failed}`);
    }
    console.log();

  } catch (error) {
    console.error(`\n❌ Error: ${error.message}\n`);
    process.exit(1);
  }
}

async function createSubtasksManually() {
  const subtasks = [];
  let addMore = true;

  while (addMore) {
    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'summary',
        message: `Enter subtask ${subtasks.length + 1} summary:`,
        validate: (input) => input.trim() ? true : 'Summary is required'
      },
      {
        type: 'input',
        name: 'description',
        message: 'Enter description (optional):',
      },
      {
        type: 'list',
        name: 'priority',
        message: 'Select priority:',
        choices: ['Highest', 'High', 'Medium', 'Low', 'Lowest'],
        default: 'Medium'
      }
    ]);

    subtasks.push({
      summary: answers.summary.trim(),
      description: answers.description.trim(),
      priority: answers.priority
    });

    const { continueAdding } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'continueAdding',
        message: 'Add another subtask?',
        default: true
      }
    ]);

    addMore = continueAdding;
  }

  return subtasks;
}

async function createSubtasksFromTemplate() {
  const templates = {
    'Development Task': [
      { summary: 'Design and Architecture', description: 'Create technical design and architecture' },
      { summary: 'Implementation', description: 'Code implementation' },
      { summary: 'Unit Testing', description: 'Write and execute unit tests' },
      { summary: 'Code Review', description: 'Peer code review' },
      { summary: 'Documentation', description: 'Update technical documentation' }
    ],
    'Bug Fix': [
      { summary: 'Investigate and Reproduce', description: 'Investigate the bug and reproduce it' },
      { summary: 'Root Cause Analysis', description: 'Identify the root cause' },
      { summary: 'Fix Implementation', description: 'Implement the fix' },
      { summary: 'Testing', description: 'Test the fix thoroughly' },
      { summary: 'Deployment', description: 'Deploy to production' }
    ],
    'Feature Development': [
      { summary: 'Requirements Analysis', description: 'Analyze and document requirements' },
      { summary: 'UI/UX Design', description: 'Design user interface and experience' },
      { summary: 'Backend Development', description: 'Develop backend functionality' },
      { summary: 'Frontend Development', description: 'Develop frontend components' },
      { summary: 'Integration Testing', description: 'Test integration between components' },
      { summary: 'UAT Preparation', description: 'Prepare for user acceptance testing' }
    ],
    'Custom': []
  };

  const { templateChoice } = await inquirer.prompt([
    {
      type: 'list',
      name: 'templateChoice',
      message: 'Select a template:',
      choices: Object.keys(templates)
    }
  ]);

  if (templateChoice === 'Custom') {
    return await createSubtasksManually();
  }

  const selectedTemplate = templates[templateChoice];
  
  const { confirmTemplate } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'confirmTemplate',
      message: `This will create ${selectedTemplate.length} subtasks. Continue?`,
      default: true
    }
  ]);

  if (!confirmTemplate) {
    return [];
  }

  return selectedTemplate.map(st => ({
    ...st,
    priority: 'Medium'
  }));
}

async function createSubtasksBulk() {
  console.log('\n📝 Enter subtask summaries (one per line, press Enter twice when done):\n');
  
  const { bulkInput } = await inquirer.prompt([
    {
      type: 'editor',
      name: 'bulkInput',
      message: 'Enter subtasks (opens your default editor):'
    }
  ]);

  const lines = bulkInput
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);

  return lines.map(line => ({
    summary: line,
    description: '',
    priority: 'Medium'
  }));
}

// Run the main function
if (require.main === module) {
  main().catch(error => {
    console.error('Unexpected error:', error);
    process.exit(1);
  });
}

module.exports = { main };

