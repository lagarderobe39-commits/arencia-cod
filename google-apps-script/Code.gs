/**
 * Google Apps Script Web App for Arencia COD Libya
 * Deploy as Web App: Execute as "Me", Who has access: "Anyone"
 * Handles both GET (?type=order|abandon&...) and POST JSON payloads.
 */
function doGet(e) {
  return handleRequest((e && e.parameter) || {});
}

function doPost(e) {
  var params = {};
  try {
    if (e && e.postData && e.postData.contents) {
      params = JSON.parse(e.postData.contents);
    }
  } catch (err) {
    params = (e && e.parameter) || {};
  }
  return handleRequest(params);
}

function handleRequest(p) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var type = String(p.type || "order").toLowerCase();
  var sheetName = type === "abandon" ? "AbandonedCarts" : "Orders";
  var sheet = ss.getSheetByName(sheetName);

  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    sheet.appendRow([
      "Timestamp", "Type", "OrderID", "Name", "Phone", "City",
      "Product", "Quantity", "OrderBump", "Total_LYD",
      "Source", "Campaign", "Ad", "AdSet", "Placement",
      "Session", "FBP", "FBC", "URL", "UserAgent",
      "FunnelName", "ProductName",
      "ClientCode", "Wilaya", "WilayaCode", "Commune", "Address", "NawrisSKU", "Note", "NawrisReady"
    ]);
  }

  sheet.appendRow([
    new Date(),
    type,
    p.id || "",
    p.name || p.nom || "",
    p.phone || p.telephone || "",
    p.city || p.ville || p.wilaya || "",
    p.product || p.produit || "Arencia Skincare",
    p.quantity || p.quantite || 1,
    p.order_bump || (p.orderBump ? "yes" : "no"),
    p.total || p.price || 0,
    p.source || "direct",
    p.campaign || p.campagne || "",
    p.ad || "",
    p.adset || "",
    p.placement || "",
    p.session || p.sid || "",
    p.fbp || "",
    p.fbc || "",
    p.url || "",
    p.ua || "",
    p.funnel_name || p.funnel || "",
    p.product_name || p.product || p.produit || "",
    p.client_code || "",
    p.wilaya || p.city || "",
    p.wilaya_code || "",
    p.commune || "",
    p.address || "",
    p.nawris_sku || "",
    p.note || "",
    p.nawris_ready || "no"
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, type: type, id: p.id || "" }))
    .setMimeType(ContentService.MimeType.JSON);
}
