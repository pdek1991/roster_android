function doGet(e) {
  var action = e.parameter.action;
  if (action == 'getRoster') {
    return getRosterData();
  }
  return ContentService.createTextOutput("Invalid action").setMimeType(ContentService.MimeType.TEXT);
}

function doPost(e) {
  var action = e.parameter.action;
  var body = JSON.parse(e.postData.contents);
  if (action == 'updateRoster') {
    return updateRosterEntry(body);
  }
  return ContentService.createTextOutput("Invalid action").setMimeType(ContentService.MimeType.TEXT);
}

function getRosterData() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Roster");
  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  var result = [];
  
  for (var i = 1; i < data.length; i++) {
    var entry = {};
    for (var j = 0; j < headers.length; j++) {
      entry[headers[j]] = data[i][j];
    }
    result.push(entry);
  }
  
  return ContentService.createTextOutput(JSON.stringify({
    status: "success",
    data: result
  })).setMimeType(ContentService.MimeType.JSON);
}

function updateRosterEntry(entry) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Roster");
  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  
  var dateCol = headers.indexOf("Date");
  var found = false;
  
  for (var i = 1; i < data.length; i++) {
    if (data[i][dateCol] == entry.Date) {
      // Update row
      for (var j = 0; j < headers.length; j++) {
        sheet.getRange(i + 1, j + 1).setValue(entry[headers[j]]);
      }
      found = true;
      break;
    }
  }
  
  if (!found) {
    // Append new row
    var row = headers.map(h => entry[h] || "");
    sheet.appendRow(row);
  }
  
  return ContentService.createTextOutput(JSON.stringify({
    status: "success",
    message: "Roster updated successfully"
  })).setMimeType(ContentService.MimeType.JSON);
}
