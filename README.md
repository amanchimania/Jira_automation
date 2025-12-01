# Jira Subtask Creator

A Node.js CLI tool to automate the creation of Jira subtasks from a parent issue.

## Features

- ✅ Create subtasks interactively
- 📋 Use predefined templates (Development, Bug Fix, Feature)
- 📝 Bulk create from a list
- 🔐 Secure authentication with API tokens
- ✨ Beautiful CLI interface

## Prerequisites

- Node.js (v14 or higher)
- A Jira account with API access
- Jira API Token

## Quick Start

1. Navigate to the jira-tool directory:
```bash
cd jira-tool
```

2. Install dependencies:
```bash
npm install
```

3. Run the setup wizard:
```bash
npm run setup
```

The setup wizard will guide you through creating your `.env` configuration file with your Jira credentials.

**Manual Setup (Alternative):**

Create a `.env` file with the following content:
```
JIRA_BASE_URL=https://yourcompany.atlassian.net
JIRA_EMAIL=your-email@example.com
JIRA_API_TOKEN=your-api-token-here
DEFAULT_PROJECT_KEY=PROJ
```

## Getting Your Jira API Token

1. Go to https://id.atlassian.com/manage-profile/security/api-tokens
2. Click "Create API token"
3. Give it a name (e.g., "Subtask Creator")
4. Copy the token and paste it in your `.env` file

⚠️ **Important**: Keep your API token secure and never commit it to version control!

## Usage

Run the tool:
```bash
npm start
```

Or:
```bash
node index.js
```

### Interactive Mode

The tool will guide you through:

1. **Enter Parent Issue ID**: Provide the Jira issue key (e.g., PROJ-123)
2. **Choose Creation Mode**:
   - **Manual**: Enter subtasks one by one with full details
   - **Template**: Choose from predefined templates
   - **Bulk**: Paste a list of subtask summaries

3. **Review and Confirm**: Review all subtasks before creation
4. **Creation**: Watch as subtasks are created in real-time

### Available Templates

#### Development Task
- Design and Architecture
- Implementation
- Unit Testing
- Code Review
- Documentation

#### Bug Fix
- Investigate and Reproduce
- Root Cause Analysis
- Fix Implementation
- Testing
- Deployment

#### Feature Development
- Requirements Analysis
- UI/UX Design
- Backend Development
- Frontend Development
- Integration Testing
- UAT Preparation

## Example Usage

```bash
$ npm start

🎯 Jira Subtask Creator

? Enter the parent Jira issue ID: PROJ-123
🔍 Fetching parent issue PROJ-123...
✅ Found: Implement user authentication
   Project: My Project
   Type: Story

? How would you like to create subtasks? Use predefined templates
? Select a template: Development Task
? This will create 5 subtasks. Continue? Yes

📋 You are about to create 5 subtask(s):
   1. Design and Architecture
   2. Implementation
   3. Unit Testing
   4. Code Review
   5. Documentation

? Proceed with creating these subtasks? Yes

🚀 Creating subtasks...

✅ Created subtask: PROJ-124 - Design and Architecture
✅ Created subtask: PROJ-125 - Implementation
✅ Created subtask: PROJ-126 - Unit Testing
✅ Created subtask: PROJ-127 - Code Review
✅ Created subtask: PROJ-128 - Documentation

✨ Done!
   ✅ Successfully created: 5
```

## Troubleshooting

### Authentication Error
- Verify your email and API token in `.env`
- Make sure you're using an API token, not your password
- Check that your Jira base URL is correct

### Permission Error
- Ensure you have permission to create issues in the project
- Verify the parent issue exists and you have access to it

### Issue Type Error
- Some Jira instances have custom subtask issue types
- The tool uses the standard "Subtask" issue type by default

## Advanced Customization

You can modify the templates in `index.js` or create your own. Look for the `templates` object in the `createSubtasksFromTemplate()` function.

## Security Notes

- ✅ API tokens are stored locally in `.env` (gitignored)
- ✅ Never share or commit your `.env` file
- ✅ Use environment-specific tokens for different environments
- ✅ Regularly rotate your API tokens

## Contributing

Feel free to customize this tool for your specific needs!

## License

ISC

