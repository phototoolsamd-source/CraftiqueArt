/**
 * Craftique Google Drive Order Management Webhook (v2 - Photo Frame Studio)
 * Target Master Folder: https://drive.google.com/drive/folders/1rVBqrxh0YkO7I_n9mtn5tHIcQLd_soGm
 *
 * Actions supported:
 *   1. ping               -> verifies connection & access to master folder
 *   2. createOrderFolder  -> creates Orders / YYYY / MM / DD / <OrderNumber> - <CustomerName>
 *   3. uploadOrderFile    -> uploads 1 file at a time (Original full-res photo, Preview.png, Layout.json, PSD)
 *
 * Deploy as Web App:
 *   Execute as: Me
 *   Who has access: Anyone
 */

var DEFAULT_MASTER_FOLDER_ID = "1rVBqrxh0YkO7I_n9mtn5tHIcQLd_soGm";

function doGet(e) {
  return jsonOut({
    status: "ok",
    message: "Craftique Google Drive Script v2 Connected!",
    masterFolderId: DEFAULT_MASTER_FOLDER_ID
  });
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateFolder(parent, name) {
  var safeName = String(name || "Folder").trim();
  var it = parent.getFoldersByName(safeName);
  return it.hasNext() ? it.next() : parent.createFolder(safeName);
}

function getNestedFolder(rootFolder, pathStr) {
  if (!pathStr) return rootFolder;
  var parts = String(pathStr).split("/").filter(function (p) { return p && p.trim().length > 0; });
  var cur = rootFolder;
  for (var i = 0; i < parts.length; i++) {
    cur = getOrCreateFolder(cur, parts[i].trim());
  }
  return cur;
}

function getMasterFolder(requestedId) {
  var id = requestedId || DEFAULT_MASTER_FOLDER_ID;
  try {
    return DriveApp.getFolderById(id);
  } catch (err) {
    // Fallback by name if ID inaccessible
    return getOrCreateFolder(DriveApp.getRootFolder(), "Craftique Orders");
  }
}

function findOrCreateOrderFolder(masterFolder, orderNumber, customerName) {
  var now = new Date();
  var ordersRoot = getOrCreateFolder(masterFolder, "Orders");
  var fYear = getOrCreateFolder(ordersRoot, Utilities.formatDate(now, "GMT+5:30", "yyyy"));
  var fMonth = getOrCreateFolder(fYear, Utilities.formatDate(now, "GMT+5:30", "MM"));
  var fDay = getOrCreateFolder(fMonth, Utilities.formatDate(now, "GMT+5:30", "dd"));
  var folderTitle = orderNumber + " - " + (customerName || "Customer");
  return getOrCreateFolder(fDay, folderTitle);
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents || "{}");
    var action = data.action || "createOrderFolder";
    var masterFolder = getMasterFolder(data.master_folder_id);

    // 1. PING
    if (action === "ping") {
      return jsonOut({
        status: "ok",
        message: "Ping successful",
        masterFolderName: masterFolder.getName(),
        masterFolderUrl: masterFolder.getUrl()
      });
    }

    var now = new Date();
    var orderNumber = data.order_number || ("CRQ-" + Utilities.formatDate(now, "GMT+5:30", "yyyyMMdd-HHmmss"));
    var customerName = data.customer_name || "Customer";

    // 2. CREATE ORDER FOLDER (+ optional small inline photos for legacy orders)
    if (action === "createOrderFolder") {
      var orderFolder = findOrCreateOrderFolder(masterFolder, orderNumber, customerName);
      var photosFolder = getOrCreateFolder(orderFolder, "Uploaded Photos");
      getOrCreateFolder(orderFolder, "Design Proofs");
      var infoFolder = getOrCreateFolder(orderFolder, "Customer Details");

      var orderSummary =
        "Order Number: " + orderNumber + "\n" +
        "Customer Name: " + customerName + "\n" +
        "Customer Phone: " + (data.customer_phone || "N/A") + "\n" +
        "Customer Email: " + (data.customer_email || "N/A") + "\n" +
        "Total Amount: INR " + (data.grand_total || 0) + "\n" +
        "Total Items: " + (data.items_count || 1) + "\n" +
        "Date: " + Utilities.formatDate(now, "GMT+5:30", "dd/MM/yyyy HH:mm:ss");
      infoFolder.createFile("Order_Info.txt", orderSummary, "text/plain");

      if (data.photos && data.photos.length > 0) {
        for (var i = 0; i < data.photos.length; i++) {
          var p = data.photos[i];
          if (p.base64) {
            var decoded = Utilities.base64Decode(p.base64);
            var blob = Utilities.newBlob(decoded, p.mimeType || "image/jpeg", p.filename || ("Photo_" + (i + 1) + ".jpg"));
            photosFolder.createFile(blob);
          }
        }
      }

      return jsonOut({
        status: "ok",
        folderId: orderFolder.getId(),
        folderUrl: orderFolder.getUrl(),
        message: "Order folder ready in Craftique Google Drive"
      });
    }

    // 3. UPLOAD SINGLE ORDER FILE (Original full-res photo, Preview.png, Layout.json, PSD)
    if (action === "uploadOrderFile") {
      var targetOrderFolder = data.folder_id
        ? DriveApp.getFolderById(data.folder_id)
        : findOrCreateOrderFolder(masterFolder, orderNumber, customerName);

      var destFolder = getNestedFolder(targetOrderFolder, data.subfolder || "Uploaded Photos");
      if (!data.base64) {
        return jsonOut({ status: "error", error: "Missing base64 file content" });
      }
      var rawBytes = Utilities.base64Decode(data.base64);
      var fileBlob = Utilities.newBlob(
        rawBytes,
        data.mimeType || "application/octet-stream",
        data.filename || ("file_" + Date.now())
      );
      var createdFile = destFolder.createFile(fileBlob);

      return jsonOut({
        status: "ok",
        fileId: createdFile.getId(),
        fileUrl: createdFile.getUrl(),
        folderId: targetOrderFolder.getId(),
        folderUrl: targetOrderFolder.getUrl(),
        filename: createdFile.getName()
      });
    }

    return jsonOut({ status: "error", error: "Unknown action: " + action });
  } catch (err) {
    return jsonOut({ status: "error", error: err.message });
  }
}
