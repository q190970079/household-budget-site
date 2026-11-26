// HomeLedger charts: hand-rolled SVG, no library, no network.
// Both charts take plain arrays and return SVG strings.

function escSvg(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Grouped bars: one month per group, income vs spending.
function monthlyBarChart(months) {
  var W = 880, H = 300, padL = 64, padB = 34, padT = 18;
  var maxV = 0;
  for (var i = 0; i < months.length; i++) {
    maxV = Math.max(maxV, months[i].income, months[i].spent);
  }
  maxV = Math.ceil(maxV / 1000) * 1000;
  var plotW = W - padL - 16, plotH = H - padT - padB;
  var groupW = plotW / months.length, barW = Math.min(34, groupW / 3);
  var out = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Monthly income and spending, June to November 2026">';
  for (var g = 0; g <= 4; g++) {
    var v = maxV * g / 4, y = padT + plotH - (plotH * g / 4);
    out += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - 16) + '" y2="' + y + '" stroke="#e3dcc9"/>';
    out += '<text x="' + (padL - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="12" fill="#6b7a72">$' + (v / 1000) + 'k</text>';
  }
  for (var m = 0; m < months.length; m++) {
    var cx = padL + groupW * m + groupW / 2;
    var ih = plotH * months[m].income / maxV, sh = plotH * months[m].spent / maxV;
    out += '<rect x="' + (cx - barW - 3) + '" y="' + (padT + plotH - ih) + '" width="' + barW + '" height="' + ih + '" rx="3" fill="#1f5c4d"><title>' + escSvg(months[m].month) + ' income $' + months[m].income.toLocaleString('en-US') + '</title></rect>';
    out += '<rect x="' + (cx + 3) + '" y="' + (padT + plotH - sh) + '" width="' + barW + '" height="' + sh + '" rx="3" fill="#e8a33d"><title>' + escSvg(months[m].month) + ' spending $' + months[m].spent.toLocaleString('en-US') + '</title></rect>';
    out += '<text x="' + cx + '" y="' + (H - 12) + '" text-anchor="middle" font-size="13" fill="#22312c">' + escSvg(months[m].month) + '</text>';
  }
  out += '</svg>';
  return out;
}

// Donut: share of November spending by category. Centre shows the total.
function categoryDonut(parts, total) {
  var size = 260, cx = 130, cy = 130, r = 100, inner = 62;
  var out = '<svg class="chart" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="November spending by category" style="max-width:300px;margin:0 auto">';
  var start = -Math.PI / 2;
  for (var i = 0; i < parts.length; i++) {
    if (parts[i].value <= 0) continue;
    var frac = parts[i].value / total;
    var a0 = start, a1 = start + frac * Math.PI * 2;
    var large = (a1 - a0) > Math.PI ? 1 : 0;
    var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    var xi1 = cx + inner * Math.cos(a1), yi1 = cy + inner * Math.sin(a1);
    var xi0 = cx + inner * Math.cos(a0), yi0 = cy + inner * Math.sin(a0);
    out += '<path d="M ' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' L ' + xi1.toFixed(1) + ' ' + yi1.toFixed(1) + ' A ' + inner + ' ' + inner + ' 0 ' + large + ' 0 ' + xi0.toFixed(1) + ' ' + yi0.toFixed(1) + ' Z" fill="' + parts[i].color + '"><title>' + escSvg(parts[i].label) + ': $' + parts[i].value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</title></path>';
    start = a1;
  }
  out += '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" font-size="13" fill="#6b7a72">Spent in Nov</text>';
  out += '<text x="' + cx + '" y="' + (cy + 20) + '" text-anchor="middle" font-size="19" font-weight="bold" fill="#1f3d33">$' + total.toLocaleString('en-US', { maximumFractionDigits: 0 }) + '</text>';
  out += '</svg>';
  return out;
}
