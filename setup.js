#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function setup() {
  console.log('\n🔧 Jira Tool Setup\n');
  console.log('This will help you create your .env configuration file.\n');
  
  const envPath = path.join(__dirname, '.env');
  
  if (fs.existsSync(envPath)) {
    const overwrite = await question('⚠️  .env file already exists. Overwrite? (y/N): ');
    if (overwrite.toLowerCase() !== 'y') {
      console.log('\n✅ Setup cancelled. Your existing .env file is unchanged.\n');
      rl.close();
      return;
    }
  }
  
  console.log('\nPlease provide your Jira configuration:\n');
  
  const jiraUrl = await question('Jira Base URL (e.g., https://yourcompany.atlassian.net): ');
  const jiraEmail = await question('Your Jira Email: ');
  
  console.log('\n📌 To get your API token:');
  console.log('   1. Visit: https://id.atlassian.com/manage-profile/security/api-tokens');
  console.log('   2. Click "Create API token"');
  console.log('   3. Copy the token\n');
  
  const jiraToken = await question('Your Jira API Token: ');
  const defaultProject = await question('Default Project Key (optional, e.g., PROJ): ');
  
  const envContent = `# Jira Configuration
JIRA_BASE_URL=${jiraUrl.trim()}
JIRA_EMAIL=${jiraEmail.trim()}
JIRA_API_TOKEN=${jiraToken.trim()}

# Optional: Default project key
DEFAULT_PROJECT_KEY=${defaultProject.trim()}
`;

  fs.writeFileSync(envPath, envContent);
  
  console.log('\n✅ .env file created successfully!');
  console.log('\n🚀 You can now run the tool with: npm start\n');
  
  rl.close();
}

setup().catch(error => {
  console.error('Error during setup:', error);
  rl.close();
  process.exit(1);
});

