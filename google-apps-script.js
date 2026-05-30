// ============================================
// Google Apps Script — Deploy as Web App
// ============================================
// Instructions:
// 1. Open your Google Sheet
// 2. Go to Extensions > Apps Script
// 3. Paste this entire code
// 4. Click Deploy > New Deployment > Web App
// 5. Set "Execute as" = Me, "Who has access" = Anyone
// 6. Copy the deployment URL
// 7. Paste it into src/services/googleSheets.js as SHEET_API_URL
// ============================================

const SHEET_NAME_TOPICS = 'Topics';
const SHEET_NAME_TEAM = 'Team';

function doGet(e) {
  const action = e.parameter.action;
  
  switch (action) {
    case 'getTopics':
      return jsonResponse(getTopics());
    case 'getTeam':
      return jsonResponse(getTeam());
    default:
      return jsonResponse({ error: 'Invalid action' });
  }
}

function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  const action = body.action;
  
  switch (action) {
    case 'saveTopic':
      return jsonResponse(saveTopic(body.data));
    case 'updateTopic':
      return jsonResponse(updateTopic(body.id, body.data));
    case 'deleteTopic':
      return jsonResponse(deleteTopic(body.id));
    case 'saveTeamMember':
      return jsonResponse(saveTeamMember(body.data));
    case 'deleteTeamMember':
      return jsonResponse(deleteTeamMember(body.id));
    case 'syncAll':
      return jsonResponse(syncAll(body.topics, body.team));
    default:
      return jsonResponse({ error: 'Invalid action' });
  }
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

// --- TOPICS ---

function getTopics() {
  const sheet = getOrCreateSheet(SHEET_NAME_TOPICS);
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  
  const headers = data[0];
  const topics = [];
  
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row[0]) continue;
    topics.push({
      id: row[0],
      title: row[1],
      description: row[2],
      status: row[3],
      priority: row[4],
      modules: JSON.parse(row[5] || '[]'),
      assignees: JSON.parse(row[6] || '[]'),
      startDate: row[7],
      dueDate: row[8],
      progress: Number(row[9]) || 0,
      healthScore: Number(row[10]) || 0,
      todos: JSON.parse(row[11] || '[]'),
      reviews: JSON.parse(row[12] || '[]'),
      branches: JSON.parse(row[13] || '{}'),
      testCases: JSON.parse(row[14] || '{}'),
      timeline: JSON.parse(row[15] || '[]'),
      materials: JSON.parse(row[16] || '[]'),
      dependencies: JSON.parse(row[17] || '[]'),
    });
  }
  
  return topics;
}

function saveTopic(topic) {
  const sheet = getOrCreateSheet(SHEET_NAME_TOPICS);
  sheet.appendRow([
    topic.id,
    topic.title,
    topic.description,
    topic.status,
    topic.priority,
    JSON.stringify(topic.modules || []),
    JSON.stringify(topic.assignees || []),
    topic.startDate,
    topic.dueDate,
    topic.progress || 0,
    topic.healthScore || 0,
    JSON.stringify(topic.todos || []),
    JSON.stringify(topic.reviews || []),
    JSON.stringify(topic.branches || {}),
    JSON.stringify(topic.testCases || {}),
    JSON.stringify(topic.timeline || []),
    JSON.stringify(topic.materials || []),
    JSON.stringify(topic.dependencies || []),
  ]);
  return { success: true, id: topic.id };
}

function updateTopic(id, data) {
  const sheet = getOrCreateSheet(SHEET_NAME_TOPICS);
  const allData = sheet.getDataRange().getValues();
  
  for (let i = 1; i < allData.length; i++) {
    if (allData[i][0] === id) {
      const row = i + 1;
      sheet.getRange(row, 1, 1, 18).setValues([[
        data.id || id,
        data.title || allData[i][1],
        data.description || allData[i][2],
        data.status || allData[i][3],
        data.priority || allData[i][4],
        JSON.stringify(data.modules || JSON.parse(allData[i][5] || '[]')),
        JSON.stringify(data.assignees || JSON.parse(allData[i][6] || '[]')),
        data.startDate || allData[i][7],
        data.dueDate || allData[i][8],
        data.progress !== undefined ? data.progress : allData[i][9],
        data.healthScore !== undefined ? data.healthScore : allData[i][10],
        JSON.stringify(data.todos || JSON.parse(allData[i][11] || '[]')),
        JSON.stringify(data.reviews || JSON.parse(allData[i][12] || '[]')),
        JSON.stringify(data.branches || JSON.parse(allData[i][13] || '{}')),
        JSON.stringify(data.testCases || JSON.parse(allData[i][14] || '{}')),
        JSON.stringify(data.timeline || JSON.parse(allData[i][15] || '[]')),
        JSON.stringify(data.materials || JSON.parse(allData[i][16] || '[]')),
        JSON.stringify(data.dependencies || JSON.parse(allData[i][17] || '[]')),
      ]]);
      return { success: true };
    }
  }
  
  // If not found, create it
  return saveTopic(data);
}

function deleteTopic(id) {
  const sheet = getOrCreateSheet(SHEET_NAME_TOPICS);
  const allData = sheet.getDataRange().getValues();
  
  for (let i = 1; i < allData.length; i++) {
    if (allData[i][0] === id) {
      sheet.deleteRow(i + 1);
      return { success: true };
    }
  }
  return { success: false, error: 'Not found' };
}

// --- TEAM ---

function getTeam() {
  const sheet = getOrCreateSheet(SHEET_NAME_TEAM);
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  
  const team = [];
  for (let i = 1; i < data.length; i++) {
    if (!data[i][0]) continue;
    team.push({
      id: data[i][0],
      name: data[i][1],
      role: data[i][2],
      avatar: data[i][3],
    });
  }
  return team;
}

function saveTeamMember(member) {
  const sheet = getOrCreateSheet(SHEET_NAME_TEAM);
  sheet.appendRow([member.id, member.name, member.role, member.avatar]);
  return { success: true };
}

function deleteTeamMember(id) {
  const sheet = getOrCreateSheet(SHEET_NAME_TEAM);
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === id) {
      sheet.deleteRow(i + 1);
      return { success: true };
    }
  }
  return { success: false };
}

// --- SYNC ALL (bulk write) ---

function syncAll(topics, team) {
  // Sync topics
  const topicSheet = getOrCreateSheet(SHEET_NAME_TOPICS);
  topicSheet.clear();
  topicSheet.appendRow(['id','title','description','status','priority','modules','assignees','startDate','dueDate','progress','healthScore','todos','reviews','branches','testCases','timeline','materials','dependencies']);
  
  if (topics && topics.length > 0) {
    const rows = topics.map(t => [
      t.id, t.title, t.description, t.status, t.priority,
      JSON.stringify(t.modules || []), JSON.stringify(t.assignees || []),
      t.startDate, t.dueDate, t.progress || 0, t.healthScore || 0,
      JSON.stringify(t.todos || []), JSON.stringify(t.reviews || []),
      JSON.stringify(t.branches || {}), JSON.stringify(t.testCases || {}),
      JSON.stringify(t.timeline || []), JSON.stringify(t.materials || []),
      JSON.stringify(t.dependencies || []),
    ]);
    topicSheet.getRange(2, 1, rows.length, 18).setValues(rows);
  }
  
  // Sync team
  const teamSheet = getOrCreateSheet(SHEET_NAME_TEAM);
  teamSheet.clear();
  teamSheet.appendRow(['id', 'name', 'role', 'avatar']);
  
  if (team && team.length > 0) {
    const rows = team.map(m => [m.id, m.name, m.role, m.avatar]);
    teamSheet.getRange(2, 1, rows.length, 4).setValues(rows);
  }
  
  return { success: true };
}

// --- HELPERS ---

function getOrCreateSheet(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    if (name === SHEET_NAME_TOPICS) {
      sheet.appendRow(['id','title','description','status','priority','modules','assignees','startDate','dueDate','progress','healthScore','todos','reviews','branches','testCases','timeline','materials','dependencies']);
    } else if (name === SHEET_NAME_TEAM) {
      sheet.appendRow(['id', 'name', 'role', 'avatar']);
    }
  }
  return sheet;
}
