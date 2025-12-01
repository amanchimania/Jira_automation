const axios = require('axios');
const { config } = require('./config');

class JiraService {
  constructor() {
    this.baseUrl = config.jira.baseUrl;
    this.authHeader = this.createAuthHeader();
  }

  createAuthHeader() {
    const auth = Buffer.from(
      `${config.jira.apiToken}`
    ).toString('base64');
    return `${auth}`;
  }

  async getIssue(issueKey) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/${issueKey}`,
        {
          headers: {
            'Authorization': this.authHeader,
            'Accept': 'application/json'
          }
        }
      );
      console.log(response.data);
      
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch issue ${issueKey}: ${error.message}`);
    }
  }

  async createSubtask(parentKey, subtaskData) {
    try {
      const parent = await this.getIssue(parentKey);
      
      const payload = {
        fields: {
          project: {
            key: parent.fields.project.key
          },
          parent: {
            key: parentKey
          },
          summary: subtaskData.summary,
          description: {
            type: 'doc',
            version: 1,
            content: [
              {
                type: 'paragraph',
                content: [
                  {
                    type: 'text',
                    text: subtaskData.description || ''
                  }
                ]
              }
            ]
          },
          issuetype: {
            name: 'Subtask'
          }
        }
      };

      // Add optional fields
      if (subtaskData.assignee) {
        payload.fields.assignee = {
          id: subtaskData.assignee
        };
      }

      if (subtaskData.priority) {
        payload.fields.priority = {
          name: subtaskData.priority
        };
      }

      if (subtaskData.labels && subtaskData.labels.length > 0) {
        payload.fields.labels = subtaskData.labels;
      }

      const response = await axios.post(
        `${this.baseUrl}/rest/api/3/issue`,
        payload,
        {
          headers: {
            'Authorization': this.authHeader,
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data;
    } catch (error) {
      if (error.response) {
        throw new Error(
          `Failed to create subtask: ${JSON.stringify(error.response.data, null, 2)}`
        );
      }
      throw new Error(`Failed to create subtask: ${error.message}`);
    }
  }

  async createMultipleSubtasks(parentKey, subtasks) {
    const results = [];
    
    for (const subtask of subtasks) {
      try {
        const result = await this.createSubtask(parentKey, subtask);
        results.push({
          success: true,
          key: result.key,
          summary: subtask.summary
        });
        console.log(`✅ Created subtask: ${result.key} - ${subtask.summary}`);
      } catch (error) {
        results.push({
          success: false,
          summary: subtask.summary,
          error: error.message
        });
        console.error(`❌ Failed to create: ${subtask.summary}`);
        console.error(`   Error: ${error.message}`);
      }
    }
    
    return results;
  }

  async getProjectUsers(projectKey) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/rest/api/3/user/assignable/search`,
        {
          params: {
            project: projectKey,
            maxResults: 50
          },
          headers: {
            'Authorization': this.authHeader,
            'Accept': 'application/json'
          }
        }
      );
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch project users: ${error.message}`);
    }
  }
}

module.exports = JiraService;

