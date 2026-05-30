// Google Sheets integration layer
// Set your Apps Script deployment URL below after deploying

let SHEET_API_URL = localStorage.getItem('sheet-api-url') || 'https://script.google.com/macros/s/AKfycbwRbPVTx89jXl8ZR31NPlHZyeOWYDden_si1rR4aGQah7ui6oST4p109fs54bqU6rUD/exec';

class GoogleSheetsService {
  constructor() {
    this.baseUrl = SHEET_API_URL;
  }

  setBaseUrl(url) {
    this.baseUrl = url;
    localStorage.setItem('sheet-api-url', url);
  }

  getBaseUrl() {
    return this.baseUrl;
  }

  isConnected() {
    return !!this.baseUrl;
  }

  async getTopics() {
    if (!this.baseUrl) return null;
    try {
      const res = await fetch(`${this.baseUrl}?action=getTopics`);
      return await res.json();
    } catch (e) {
      console.error('Failed to fetch topics from Google Sheets:', e);
      return null;
    }
  }

  async getTeam() {
    if (!this.baseUrl) return null;
    try {
      const res = await fetch(`${this.baseUrl}?action=getTeam`);
      return await res.json();
    } catch (e) {
      console.error('Failed to fetch team from Google Sheets:', e);
      return null;
    }
  }

  async saveTopic(topic) {
    if (!this.baseUrl) return null;
    try {
      const res = await fetch(this.baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ action: 'saveTopic', data: topic })
      });
      return await res.json();
    } catch (e) {
      console.error('Failed to save to Google Sheets:', e);
      return null;
    }
  }

  async updateTopic(id, updates) {
    if (!this.baseUrl) return null;
    try {
      const res = await fetch(this.baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ action: 'updateTopic', id, data: updates })
      });
      return await res.json();
    } catch (e) {
      console.error('Failed to update Google Sheets:', e);
      return null;
    }
  }

  async deleteTopic(id) {
    if (!this.baseUrl) return null;
    try {
      const res = await fetch(this.baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ action: 'deleteTopic', id })
      });
      return await res.json();
    } catch (e) {
      console.error('Failed to delete from Google Sheets:', e);
      return null;
    }
  }

  async saveTeamMember(member) {
    if (!this.baseUrl) return null;
    try {
      const res = await fetch(this.baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ action: 'saveTeamMember', data: member })
      });
      return await res.json();
    } catch (e) {
      console.error('Failed to save team member:', e);
      return null;
    }
  }

  async deleteTeamMember(id) {
    if (!this.baseUrl) return null;
    try {
      const res = await fetch(this.baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ action: 'deleteTeamMember', id })
      });
      return await res.json();
    } catch (e) {
      console.error('Failed to delete team member:', e);
      return null;
    }
  }

  async syncAll(topics, team) {
    if (!this.baseUrl) return null;
    try {
      const res = await fetch(this.baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ action: 'syncAll', topics, team })
      });
      return await res.json();
    } catch (e) {
      console.error('Failed to sync all data:', e);
      return null;
    }
  }
}

export const sheetsService = new GoogleSheetsService();
export default sheetsService;
