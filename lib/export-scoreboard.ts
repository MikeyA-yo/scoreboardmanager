import { rankTeams } from "@/types/models";
import { downloadFileName, formatEventTitle, type ExportEvent } from "@/lib/scoreboard";

const INK = "16130F";
const TEAL = "1F4E5A";
const PAPER = "F6F4EE";
const GOLD = "C9A227";
const ACCENT = "C45C26";
const MUTED = "6D665A";
const LINE = "E4DCCB";
const LEADER = "F8EBC4";

function tableRows(event: ExportEvent) {
  const ranked = rankTeams(event);
  const head = ["Rank", "Team", "Total", ...event.sessions.map((session) => session.name)];
  const body = ranked.map((row) => [
    String(row.rank),
    row.team,
    String(row.total),
    ...row.scores.map((score) => String(score)),
  ]);
  return { ranked, head, body };
}

export async function downloadScoreboardPdf(event: ExportEvent) {
  const [{ jsPDF }, autoTableModule] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const autoTable = autoTableModule.default;
  const landscape = event.sessions.length > 4;
  const doc = new jsPDF({
    orientation: landscape ? "landscape" : "portrait",
    unit: "pt",
    format: "letter",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const title = formatEventTitle(event.name);
  const { ranked, head, body } = tableRows(event);
  const generated = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date());

  doc.setFillColor(31, 78, 90);
  doc.rect(0, 0, pageWidth, 86, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text(title, 40, 40);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("Live scoreboard", 40, 60);

  if (event.description) {
    doc.setTextColor(22, 19, 15);
    doc.setFontSize(10);
    doc.text(event.description, 40, 108, { maxWidth: pageWidth - 80 });
  }

  const startY = event.description ? 128 : 108;
  autoTable(doc, {
    startY,
    head: [head],
    body,
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 7,
      textColor: [22, 19, 15],
      lineColor: [228, 220, 203],
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: [31, 78, 90],
      textColor: 255,
      fontStyle: "bold",
      halign: "center",
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 42, fontStyle: "bold" },
      1: { halign: "left", cellWidth: 120, fontStyle: "bold" },
      2: { halign: "right", fontStyle: "bold" },
    },
    didParseCell: (data) => {
      if (data.section === "body" && data.column.index > 1) {
        data.cell.styles.halign = "right";
      }
      if (data.section === "body" && ranked[data.row.index]?.rank === 1) {
        data.cell.styles.fillColor = [248, 235, 196];
      }
    },
    margin: { left: 40, right: 40 },
  });

  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? startY;
  doc.setFontSize(9);
  doc.setTextColor(109, 102, 90);
  doc.text(
    `Generated ${generated}  ·  ${event.teams.length} teams  ·  ${event.sessions.length} rounds`,
    40,
    Math.min(finalY + 24, doc.internal.pageSize.getHeight() - 28)
  );

  doc.save(downloadFileName(event.name, "pdf"));
}

export async function downloadScoreboardPptx(event: ExportEvent) {
  const PptxGenJS = (await import("pptxgenjs")).default;
  const pres = new PptxGenJS();
  pres.layout = "LAYOUT_WIDE";
  pres.title = `${formatEventTitle(event.name)} Scoreboard`;
  pres.author = "Scoreboard";
  pres.subject = "Event standings";

  const title = formatEventTitle(event.name);
  const { ranked, head, body } = tableRows(event);
  const generated = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date());

  const titleSlide = pres.addSlide();
  titleSlide.background = { color: TEAL };
  titleSlide.addText("LIVE SCOREBOARD", {
    x: 0.7,
    y: 1.4,
    w: 12,
    h: 0.4,
    fontFace: "Calibri",
    fontSize: 14,
    bold: true,
    color: GOLD,
    margin: 0,
    charSpacing: 3,
  });
  titleSlide.addText(title, {
    x: 0.7,
    y: 1.9,
    w: 12,
    h: 1.1,
    fontFace: "Georgia",
    fontSize: 44,
    bold: true,
    color: "FFFFFF",
    margin: 0,
  });
  titleSlide.addText(
    event.description || `${event.teams.length} teams  ·  ${event.sessions.length} rounds`,
    {
      x: 0.7,
      y: 3.15,
      w: 11,
      h: 0.5,
      fontFace: "Calibri",
      fontSize: 16,
      color: "D7E6EA",
      margin: 0,
    }
  );
  titleSlide.addText(generated, {
    x: 0.7,
    y: 6.7,
    w: 12,
    h: 0.3,
    fontFace: "Calibri",
    fontSize: 12,
    color: "A9C7CE",
    margin: 0,
  });

  if (ranked.length > 0) {
    const podiumSlide = pres.addSlide();
    podiumSlide.background = { color: PAPER };
    podiumSlide.addText("Current standings", {
      x: 0.6,
      y: 0.35,
      w: 12,
      h: 0.5,
      fontFace: "Georgia",
      fontSize: 28,
      color: INK,
      margin: 0,
    });

    const podium = [
      { row: ranked.find((item) => item.rank === 2), x: 0.7, label: "2nd", color: "8D929B" },
      { row: ranked.find((item) => item.rank === 1), x: 4.7, label: "1st", color: GOLD },
      { row: ranked.find((item) => item.rank === 3), x: 8.7, label: "3rd", color: "B56D32" },
    ];

    for (const place of podium) {
      podiumSlide.addShape(pres.ShapeType.roundRect, {
        x: place.x,
        y: 1.2,
        w: 3.9,
        h: 4.4,
        fill: { color: "FFFFFF" },
        line: { color: LINE, width: 1 },
        rectRadius: 0.12,
        shadow: { type: "outer", color: "000000", blur: 8, offset: 3, angle: 135, opacity: 0.08 },
      });
      podiumSlide.addText(place.label, {
        x: place.x + 0.25,
        y: 1.45,
        w: 3.4,
        h: 0.35,
        fontFace: "Calibri",
        fontSize: 13,
        bold: true,
        color: place.color,
        margin: 0,
      });
      podiumSlide.addText(place.row?.team ?? "—", {
        x: place.x + 0.25,
        y: 2.1,
        w: 3.4,
        h: 1.1,
        fontFace: "Georgia",
        fontSize: 24,
        bold: true,
        color: INK,
        margin: 0,
      });
      podiumSlide.addText(String(place.row?.total ?? 0), {
        x: place.x + 0.25,
        y: 3.4,
        w: 3.4,
        h: 1.1,
        fontFace: "Calibri",
        fontSize: 54,
        bold: true,
        color: TEAL,
        margin: 0,
      });
      podiumSlide.addText("total points", {
        x: place.x + 0.25,
        y: 4.6,
        w: 3.4,
        h: 0.3,
        fontFace: "Calibri",
        fontSize: 13,
        color: MUTED,
        margin: 0,
      });
    }
  }

  const tableSlide = pres.addSlide();
  tableSlide.background = { color: PAPER };
  tableSlide.addText(`${title} — full board`, {
    x: 0.5,
    y: 0.28,
    w: 12.3,
    h: 0.45,
    fontFace: "Georgia",
    fontSize: 24,
    color: INK,
    margin: 0,
  });

  const tableData = [
    head.map((cell) => ({
      text: cell,
      options: { fill: { color: TEAL }, color: "FFFFFF", bold: true, align: "center" as const },
    })),
    ...body.map((row, index) =>
      row.map((cell, cellIndex) => ({
        text: cell,
        options: {
          fill: { color: ranked[index]?.rank === 1 ? LEADER : index % 2 === 0 ? "FFFFFF" : "F3EFE4" },
          color: INK,
          bold: cellIndex <= 2,
          align: cellIndex === 1 ? ("left" as const) : ("right" as const),
        },
      }))
    ),
  ];

  const colCount = Math.max(head.length, 1);
  const colW = Array.from({ length: colCount }, (_, index) => {
    if (index === 0) return 0.8;
    if (index === 1) return 2.4;
    return Math.max(1.1, (12.2 - 3.2) / Math.max(colCount - 2, 1));
  });

  tableSlide.addTable(tableData, {
    x: 0.5,
    y: 0.9,
    w: 12.3,
    colW,
    border: { pt: 0.5, color: LINE },
    fontFace: "Calibri",
    fontSize: colCount > 8 ? 10 : 12,
    valign: "middle",
  });

  if (ranked.some((row) => row.total !== 0)) {
    const chartSlide = pres.addSlide();
    chartSlide.background = { color: PAPER };
    chartSlide.addText("Totals by team", {
      x: 0.6,
      y: 0.3,
      w: 12,
      h: 0.45,
      fontFace: "Georgia",
      fontSize: 26,
      color: INK,
      margin: 0,
    });
    chartSlide.addChart(pres.ChartType.bar, [
      {
        name: "Total",
        labels: ranked.map((row) => row.team),
        values: ranked.map((row) => row.total),
      },
    ], {
      x: 0.5,
      y: 0.95,
      w: 12.3,
      h: 5.8,
      barDir: "bar",
      chartColors: [ACCENT],
      chartArea: { fill: { color: "FFFFFF" } },
      catAxisLabelColor: MUTED,
      valAxisLabelColor: MUTED,
      valGridLine: { color: LINE, size: 0.5 },
      catGridLine: { style: "none" },
      showValue: true,
      dataLabelPosition: "outEnd",
      dataLabelColor: INK,
      showLegend: false,
    });
  }

  await pres.writeFile({ fileName: downloadFileName(event.name, "pptx") });
}
