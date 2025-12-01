# Quick Start Guide

## 1. Install Dependencies
```bash
cd jira-tool
npm install
```

## 2. Setup Configuration
```bash
npm run setup
```

Follow the prompts to enter:
- Your Jira URL (e.g., `https://yourcompany.atlassian.net`)
- Your Jira email
- Your API token (get it from: https://id.atlassian.com/manage-profile/security/api-tokens)
- (Optional) Default project key

## 3. Run the Tool
```bash
npm start
```

## Example Flow

```
🎯 Jira Subtask Creator

? Enter the parent Jira issue ID: PROJ-123
✅ Found: Implement user authentication

? How would you like to create subtasks?
  ❯ Enter manually (one by one)
    Use predefined templates
    Bulk create from list

[Follow the prompts...]

✨ Done!
   ✅ Successfully created: 5
```

## Templates Available

- **Development Task**: Design, Implementation, Testing, Code Review, Documentation
- **Bug Fix**: Investigate, Root Cause Analysis, Fix, Testing, Deployment  
- **Feature Development**: Requirements, Design, Backend, Frontend, Testing, UAT

## Tips

- Use templates for common workflows
- Use bulk mode to paste a list of subtasks
- All subtasks are created under the parent issue you specify
- You'll see confirmation before any subtasks are created

## Need Help?

See the full README.md for detailed documentation.

