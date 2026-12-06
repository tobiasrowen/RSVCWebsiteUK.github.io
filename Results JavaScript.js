const csvPath = "../data/national-rankings.csv";
const rankingsStatus = document.querySelector("#rankings-status");
const rankingsDownload = document.querySelector("#rankings-download");
const rankingsTable = document.querySelector("#rankings-table");

function parseCsv(text) {
    const rows = [];
    let row = [];
    let field = "";
    let insideQuotes = false;
    const csv = text.replace(/^\uFEFF/, "");

    for (let index = 0; index < csv.length; index += 1) {
        const character = csv[index];

        if (insideQuotes) {
            if (character === '"' && csv[index + 1] === '"') {
                field += '"';
                index += 1;
            } else if (character === '"') {
                insideQuotes = false;
            } else {
                field += character;
            }
        } else if (character === '"' && field.length === 0) {
            insideQuotes = true;
        } else if (character === ",") {
            row.push(field);
            field = "";
        } else if (character === "\r" || character === "\n") {
            row.push(field);
            rows.push(row);
            row = [];
            field = "";
            if (character === "\r" && csv[index + 1] === "\n") {
                index += 1;
            }
        } else {
            field += character;
        }
    }

    if (insideQuotes) {
        throw new Error("The CSV contains an unterminated quoted field.");
    }
    if (field.length > 0 || row.length > 0) {
        row.push(field);
        rows.push(row);
    }

    const nonEmptyRows = rows.filter((csvRow) => csvRow.some((cell) => cell.trim() !== ""));
    if (nonEmptyRows.length === 0) {
        return { headers: [], records: [] };
    }

    const [headers, ...records] = nonEmptyRows;
    if (headers.some((header) => header.trim() === "")) {
        throw new Error("The CSV header row contains an empty column name.");
    }

    records.forEach((record, index) => {
        if (record.length !== headers.length) {
            throw new Error(`CSV row ${index + 2} has ${record.length} columns; expected ${headers.length}.`);
        }
    });

    return { headers, records };
}

function renderRankings(headers, records) {
    const table = document.createElement("table");
    table.className = "rankings-table";
    const caption = document.createElement("caption");
    caption.textContent = "National Rankings";
    table.append(caption);

    const tableHead = document.createElement("thead");
    const headerRow = document.createElement("tr");
    headers.forEach((header) => {
        const cell = document.createElement("th");
        cell.scope = "col";
        cell.textContent = header;
        headerRow.append(cell);
    });
    tableHead.append(headerRow);
    table.append(tableHead);

    const tableBody = document.createElement("tbody");
    records.forEach((record) => {
        const row = document.createElement("tr");
        record.forEach((value) => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.append(cell);
        });
        tableBody.append(row);
    });
    table.append(tableBody);
    rankingsTable.replaceChildren(table);
}

async function loadRankings() {
    try {
        const response = await fetch(csvPath, { cache: "no-cache" });
        if (!response.ok) {
            throw new Error(`The rankings CSV request returned HTTP ${response.status}.`);
        }

        const { headers, records } = parseCsv(await response.text());
        if (headers.length === 0) {
            rankingsStatus.textContent = "National rankings are not available yet; the CSV file is empty.";
            return;
        }

        renderRankings(headers, records);
        rankingsStatus.textContent = records.length === 0
            ? "The rankings CSV is available, but it contains no ranking rows yet."
            : `${records.length} national rankings loaded.`;

        const downloadLink = document.createElement("a");
        downloadLink.href = csvPath;
        downloadLink.download = "national-rankings.csv";
        downloadLink.textContent = "Download National Rankings CSV";
        rankingsDownload.replaceChildren(downloadLink);
    } catch (error) {
        console.error("Unable to load national rankings CSV.", error);
        rankingsStatus.textContent = window.location.protocol === "file:"
            ? "Serve the site over HTTP or HTTPS to load the rankings CSV."
            : `National rankings could not be loaded: ${error.message}`;
    }
}

loadRankings();
