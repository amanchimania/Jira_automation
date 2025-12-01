require('dotenv').config();

const config = {
  jira: {
    baseUrl: process.env.JIRA_BASE_URL,
    email: process.env.JIRA_EMAIL,
    apiToken: process.env.JIRA_API_TOKEN,
    defaultProjectKey: process.env.DEFAULT_PROJECT_KEY || ''
  }
};

// Validate configuration
function validateConfig() {
  const errors = [];
  
  if (!config.jira.baseUrl) {
    errors.push('JIRA_BASE_URL is not set in .env file');
  }
  if (!config.jira.email) {
    errors.push('JIRA_EMAIL is not set in .env file');
  }
  if (!config.jira.apiToken) {
    errors.push('JIRA_API_TOKEN is not set in .env file');
  }
  
  if (errors.length > 0) {
    console.error('\n❌ Configuration Error:');
    errors.forEach(error => console.error(`  - ${error}`));
    console.error('\nPlease create a .env file based on .env.example\n');
    process.exit(1);
  }
}

module.exports = { config, validateConfig };

