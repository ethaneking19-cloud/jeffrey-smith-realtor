/**
 * Jeffrey Smith Realtor — Lead Pipeline API
 * Google Apps Script Web App
 * 
 * Deploy as: Execute as "Me", Access "Anyone, even anonymous"
 * 
 * Endpoints:
 *   GET  ?action=leads       → return all leads as JSON
 *   POST ?action=add          → add a new lead      { name, email, phone, source, interest }
 *   POST ?action=advance      → advance lead stage  { id, stage, note }
 *   POST ?action=delete       → delete a lead       { id }
 *   GET  ?action=stats        → return pipeline stats
 */

const SHEET_NAME = 'Leads';  // Sheet tab name
const COLUMNS = {
    id: 0,          // A — unique lead ID
    name: 1,        // B — full name
    email: 2,       // C — email
    phone: 3,       // D — phone
    source: 4,      // E — where did the lead come from
    interest: 5,    // F — what are they interested in
    stage: 6,       // G — captured/contacted/appointment/agreement/closed
    notes: 7,       // H — notes
    createdAt: 8,   // I — ISO timestamp
    updatedAt: 9    // J — ISO timestamp
};

// ── Initialize sheet if missing ────────────────────────────────────
function getOrCreateSheet() {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
        sheet = ss.insertSheet(SHEET_NAME);
        sheet.appendRow(['ID', 'Name', 'Email', 'Phone', 'Source', 'Interest', 'Stage', 'Notes', 'Created At', 'Updated At']);
        // Freeze header row
        sheet.setFrozenRows(1);
        // Bold header
        sheet.getRange(1, 1, 1, 10).setFontWeight('bold');
    }
    return sheet;
}

// ── Read all leads ─────────────────────────────────────────────────
function getAllLeads(sheet) {
    const data = sheet.getDataRange().getValues();
    if (data.length <= 1) return [];  // Only header row

    return data.slice(1).map((row, index) => ({
        id: row[COLUMNS.id] || '',
        name: row[COLUMNS.name] || '',
        email: row[COLUMNS.email] || '',
        phone: row[COLUMNS.phone] || '',
        source: row[COLUMNS.source] || '',
        interest: row[COLUMNS.interest] || '',
        stage: row[COLUMNS.stage] || 'captured',
        notes: row[COLUMNS.notes] || '',
        createdAt: row[COLUMNS.createdAt] || '',
        updatedAt: row[COLUMNS.updatedAt] || ''
    }));
}

// ── Find lead by ID ────────────────────────────────────────────────
function findLeadRow(sheet, leadId) {
    const data = sheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
        if (data[i][COLUMNS.id] === leadId) return i + 1; // 1-based row number
    }
    return -1;
}

// ── Add a new lead ─────────────────────────────────────────────────
function addLead(sheet, leadData) {
    const now = new Date().toISOString();
    const id = 'lead_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);

    sheet.appendRow([
        id,
        leadData.name || 'Unknown',
        leadData.email || '',
        leadData.phone || '',
        leadData.source || 'Website',
        leadData.interest || '',
        'captured',  // stage
        leadData.notes || '',
        now,
        now
    ]);

    return {
        id: id,
        name: leadData.name || 'Unknown',
        email: leadData.email || '',
        phone: leadData.phone || '',
        source: leadData.source || 'Website',
        interest: leadData.interest || '',
        stage: 'captured',
        notes: leadData.notes || '',
        createdAt: now,
        updatedAt: now
    };
}

// ── Advance lead stage ─────────────────────────────────────────────
function advanceLead(sheet, leadId, newStage, note) {
    const rowNum = findLeadRow(sheet, leadId);
    if (rowNum === -1) return { success: false, error: 'Lead not found' };

    const now = new Date().toISOString();
    const range = sheet.getRange(rowNum, COLUMNS.stage + 1);
    range.setValue(newStage);

    const updatedRange = sheet.getRange(rowNum, COLUMNS.updatedAt + 1);
    updatedRange.setValue(now);

    if (note) {
        const notesRange = sheet.getRange(rowNum, COLUMNS.notes + 1);
        const existingNote = notesRange.getValue() || '';
        notesRange.setValue(existingNote ? existingNote + ' | ' + note : note);
    }

    return { success: true, stage: newStage, updatedAt: now };
}

// ── Delete a lead ──────────────────────────────────────────────────
function deleteLead(sheet, leadId) {
    const rowNum = findLeadRow(sheet, leadId);
    if (rowNum === -1) return { success: false, error: 'Lead not found' };
    sheet.deleteRow(rowNum);
    return { success: true };
}

// ── Get pipeline stats ─────────────────────────────────────────────
function getStats(sheet) {
    const leads = getAllLeads(sheet);
    const stages = {
        captured: leads.filter(l => l.stage === 'captured').length,
        contacted: leads.filter(l => l.stage === 'contacted').length,
        appointment: leads.filter(l => l.stage === 'appointment').length,
        agreement: leads.filter(l => l.stage === 'agreement').length,
        closed: leads.filter(l => l.stage === 'closed').length
    };

    const conversionRate = leads.length > 0
        ? Math.round((stages.closed / leads.length) * 100)
        : 0;

    // Source breakdown
    const sources = {};
    leads.forEach(l => {
        const s = l.source || 'Unknown';
        sources[s] = (sources[s] || 0) + 1;
    });

    return {
        total: leads.length,
        pipeline: stages,
        conversionRate: conversionRate,
        sources: sources,
        lastUpdated: new Date().toISOString()
    };
}

// ── MAIN: Handle HTTP requests ─────────────────────────────────────
function doGet(e) {
    const sheet = getOrCreateSheet();
    const action = (e && e.parameter && e.parameter.action) || 'leads';

    let result;
    switch (action) {
        case 'leads':
            result = getAllLeads(sheet);
            break;
        case 'stats':
            result = getStats(sheet);
            break;
        default:
            result = { error: 'Unknown action: ' + action };
    }

    return ContentService.createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
    const sheet = getOrCreateSheet();

    let body;
    try {
        body = JSON.parse(e.postData.contents);
    } catch (err) {
        return ContentService.createTextOutput(JSON.stringify({ success: false, error: 'Invalid JSON' }))
            .setMimeType(ContentService.MimeType.JSON);
    }

    const action = (e && e.parameter && e.parameter.action) || body.action || 'add';
    let result;

    switch (action) {
        case 'add':
            result = addLead(sheet, body);
            break;
        case 'advance':
            result = advanceLead(sheet, body.id, body.stage, body.note || '');
            break;
        case 'delete':
            result = deleteLead(sheet, body.id);
            break;
        default:
            result = { success: false, error: 'Unknown action: ' + action };
    }

    return ContentService.createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
}

// ── Log setup info on first run ────────────────────────────────────
function onOpen() {
    getOrCreateSheet();
    Logger.log('Lead Pipeline sheet initialized.');
}
