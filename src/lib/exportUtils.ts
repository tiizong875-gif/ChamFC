import { Player, Match, TrainingSession, ClubSettings } from '../types';

/**
 * Triggers a download of CSV content with UTF-8 BOM so Excel opens Khmer text cleanly
 */
export function downloadCSV(filename: string, csvContent: string) {
  // UTF-8 BOM byte order mark \uFEFF
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Export Players list to Excel / CSV format
 */
export function exportPlayersToCSV(players: Player[], settings: ClubSettings) {
  const isKm = settings.language === 'km';
  const headers = isKm
    ? ['លេខអាវ', 'ឈ្មោះកីឡាករ', 'ឈ្មោះជាភាសាអង់គ្លេស', 'តំណែង', 'ឈុតដណ្តើម', 'អាយុ', 'កម្ពស់ (cm)', 'ទម្ងន់ (kg)', 'ជើងស្ទាត់', 'ស្ថានភាព', 'តម្លៃខ្លួន ($)', 'ប្រាក់ខែ ($)', 'ការប្រកួត', 'គ្រាប់បាល់', 'បញ្ជូន', 'កាតលឿង', 'កាតក្រហម', 'ពិន្ទុវាយតម្លៃ']
    : ['Jersey #', 'Name (KM)', 'Name (EN)', 'Position', 'Squad', 'Age', 'Height (cm)', 'Weight (kg)', 'Preferred Foot', 'Status', 'Market Value ($)', 'Monthly Salary ($)', 'Played', 'Goals', 'Assists', 'Yellow Cards', 'Red Cards', 'Rating'];

  const rows = players.map(p => [
    p.jerseyNumber,
    `"${p.nameKm || p.name}"`,
    `"${p.name}"`,
    p.position,
    `"${p.squadType || 'First Team'}"`,
    p.age,
    p.heightCm,
    p.weightKg,
    `"${p.preferredFoot}"`,
    `"${p.status}"`,
    p.marketValue || 0,
    p.salaryMonthly || 0,
    p.matchesPlayed || 0,
    p.goals || 0,
    p.assists || 0,
    p.yellowCards || 0,
    p.redCards || 0,
    p.rating || 0
  ]);

  const csvString = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const dateStr = new Date().toISOString().slice(0, 10);
  downloadCSV(`Players_List_${settings.clubName.replace(/\s+/g, '_')}_${dateStr}.csv`, csvString);
}

/**
 * Export Attendance Records to Excel / CSV
 */
export function exportAttendanceToCSV(sessions: TrainingSession[], settings: ClubSettings) {
  const isKm = settings.language === 'km';
  const headers = isKm
    ? ['កាលបរិច្ឆេទ', 'ម៉ោង', 'ចំណងជើងវគ្គហ្វឹកហាត់', 'ទីតាំង', 'ឈ្មោះកីឡាករ', 'វត្តមាន', 'មូលហេតុអវត្តមាន/យឺតយ៉ាវ']
    : ['Date', 'Time', 'Training Session', 'Location', 'Player Name', 'Attendance Status', 'Reason / Notes'];

  const rows: string[][] = [];

  sessions.forEach(s => {
    s.attendance.forEach(a => {
      rows.push([
        s.sessionDate,
        s.sessionTime,
        `"${isKm ? s.titleKm || s.title : s.title}"`,
        `"${isKm ? s.locationKm || s.location : s.location}"`,
        `"${isKm ? a.playerNameKm || a.playerName : a.playerName}"`,
        `"${a.status}"`,
        `"${a.reason || ''}"`
      ]);
    });
  });

  const csvString = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const dateStr = new Date().toISOString().slice(0, 10);
  downloadCSV(`Training_Attendance_${dateStr}.csv`, csvString);
}

/**
 * Print formatted PDF report
 */
export function printFormattedReport(
  title: string,
  subtitle: string,
  tableHeaders: string[],
  tableRows: (string | number)[][],
  settings: ClubSettings
) {
  const isKm = settings.language === 'km';
  const clubName = isKm ? settings.clubNameKm : settings.clubName;
  const managerName = isKm ? settings.managerNameKm : settings.managerName;
  const printWindow = window.open('', '_blank', 'width=900,height=700');

  if (!printWindow) {
    alert(isKm ? 'សូមអនុញ្ញាត Popup Window ដើម្បីបោះពុម្ភរបាយការណ៍' : 'Please allow popups to print report.');
    return;
  }

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title} - ${clubName}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Kantumruy+Pro:wght@400;600;700&display=swap');
          body {
            font-family: 'Kantumruy Pro', system-ui, sans-serif;
            padding: 30px;
            color: #0f172a;
            background: #ffffff;
          }
          .header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-bottom: 3px solid #10b981;
            padding-bottom: 16px;
            margin-bottom: 24px;
          }
          .club-info {
            display: flex;
            align-items: center;
            gap: 16px;
          }
          .crest {
            width: 60px;
            height: 60px;
            border-radius: 12px;
            object-fit: cover;
          }
          h1 {
            margin: 0;
            font-size: 22px;
            color: #0f172a;
          }
          .subtitle {
            margin: 4px 0 0 0;
            font-size: 13px;
            color: #64748b;
          }
          .meta-box {
            text-align: right;
            font-size: 12px;
            color: #475569;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 16px;
            font-size: 12px;
          }
          th {
            background-color: #0f172a;
            color: #ffffff;
            text-align: left;
            padding: 10px 12px;
            font-weight: 700;
          }
          td {
            padding: 10px 12px;
            border-bottom: 1px solid #e2e8f0;
          }
          tr:nth-child(even) {
            background-color: #f8fafc;
          }
          .footer {
            margin-top: 40px;
            padding-top: 16px;
            border-top: 1px solid #cbd5e1;
            display: flex;
            justify-content: space-between;
            font-size: 11px;
            color: #64748b;
          }
          @media print {
            body { padding: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="no-print" style="margin-bottom: 20px; text-align: right;">
          <button onclick="window.print()" style="background: #10b981; color: white; border: none; padding: 10px 20px; border-radius: 8px; font-weight: bold; cursor: pointer;">
            🖨️ ${isKm ? 'បោះពុម្ភរបាយការណ៍ (Print / Save as PDF)' : 'Print / Save PDF'}
          </button>
        </div>

        <div class="header">
          <div class="club-info">
            <img src="${settings.crestUrl}" class="crest" alt="Crest" />
            <div>
              <h1>${clubName}</h1>
              <p class="subtitle">${subtitle}</p>
            </div>
          </div>
          <div class="meta-box">
            <p><strong>${isKm ? 'រដូវកាល' : 'Season'}:</strong> ${settings.season}</p>
            <p><strong>${isKm ? 'គ្រូបង្វឹក' : 'Manager'}:</strong> ${managerName}</p>
            <p><strong>${isKm ? 'កាលបរិច្ឆេទ' : 'Date'}:</strong> ${new Date().toLocaleDateString('km-KH')}</p>
          </div>
        </div>

        <h2>${title}</h2>

        <table>
          <thead>
            <tr>
              ${tableHeaders.map(h => `<th>${h}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${tableRows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>

        <div class="footer">
          <span>${isKm ? 'ប្រព័ន្ធគ្រប់គ្រងក្លឹបបាល់ទាត់ផ្លូវការ' : 'Official Football Management System'}</span>
          <span>${isKm ? 'ហត្ថលេខាគ្រូបង្វឹក៖ ________________' : 'Manager Signature: ________________'}</span>
        </div>
      </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
}
