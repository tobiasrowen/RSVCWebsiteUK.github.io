const csvPath = "../data/national-rankings.csv";
const rankingsStatus = document.querySelector("#rankings-status");
const rankingsDownload = document.querySelector("#rankings-download");
const rankingsTable = document.querySelector("#rankings-table");
const supabaseConfig = window.RSVC_SUPABASE_CONFIG;
let rankingsDownloadUrl;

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

function setDownloadLink(href, filename, text) {
    if (rankingsDownloadUrl && rankingsDownloadUrl !== href) {
        URL.revokeObjectURL(rankingsDownloadUrl);
    }
    rankingsDownloadUrl = href.startsWith("blob:") ? href : undefined;
    const downloadLink = document.createElement("a");
    downloadLink.href = href;
    downloadLink.download = filename;
    downloadLink.textContent = text;
    rankingsDownload.replaceChildren(downloadLink);
}

function validateRankingsDocument(document) {
    if (
        !document ||
        document.schemaVersion !== 1 ||
        !Array.isArray(document.events) ||
        document.events.length === 0 ||
        document.eventCount !== document.events.length ||
        !Array.isArray(document.rankings) ||
        document.rankings.length === 0
    ) {
        throw new Error("The published rankings JSON has an unsupported structure.");
    }
    if (document.events.some((event) => (
        !event ||
        typeof event.name !== "string" ||
        typeof event.grade !== "string"
    ))) {
        throw new Error("The published rankings JSON contains an invalid event.");
    }
    if (document.rankings.some((ranking) => (
        !ranking ||
        !Number.isInteger(ranking.rank) ||
        typeof ranking.crew !== "string" ||
        !Number.isInteger(ranking.points) ||
        !Array.isArray(ranking.eventResults) ||
        ranking.eventResults.length !== document.events.length
    ))) {
        throw new Error("The published rankings JSON contains an invalid crew ranking.");
    }
}

function renderPublishedRankings(rankingsDocument, updatedAt) {
    validateRankingsDocument(rankingsDocument);
    const table = document.createElement("table");
    table.className = "rankings-table";
    const caption = document.createElement("caption");
    caption.textContent = "National Rankings";
    table.append(caption);

    const tableHead = document.createElement("thead");
    const headerRow = document.createElement("tr");
    ["Rank", "Crew", "Total points", "Event", "Result"].forEach((header) => {
        const cell = document.createElement("th");
        cell.scope = "col";
        cell.textContent = header;
        headerRow.append(cell);
    });
    tableHead.append(headerRow);
    table.append(tableHead);

    const tableBody = document.createElement("tbody");
    rankingsDocument.rankings.forEach((ranking) => {
        const row = document.createElement("tr");
        [ranking.rank, ranking.crew, ranking.points].forEach((value) => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.append(cell);
        });

        const eventCell = document.createElement("td");
        const eventSelect = document.createElement("select");
        eventSelect.className = "rankings-event-select";
        eventSelect.setAttribute("aria-label", `Choose event for ${ranking.crew}`);
        rankingsDocument.events.forEach((event, index) => {
            const option = document.createElement("option");
            option.value = String(index);
            option.textContent = `${event.name} (${event.grade})`;
            eventSelect.append(option);
        });
        eventCell.append(eventSelect);
        row.append(eventCell);

        const resultCell = document.createElement("td");
        const updateResult = () => {
            const result = ranking.eventResults[Number(eventSelect.value)];
            resultCell.textContent = result
                ? `Position ${result.position}; ${result.points} points`
                : "No result";
        };
        eventSelect.addEventListener("change", updateResult);
        updateResult();
        row.append(resultCell);
        tableBody.append(row);
    });
    table.append(tableBody);
    rankingsTable.replaceChildren(table);
    const recordCount = rankingsDocument.rankings.length;
    rankingsStatus.textContent =
        `${recordCount} national rankings loaded. Last updated ${new Date(updatedAt).toLocaleString()}.`;

    const downloadUrl = URL.createObjectURL(new Blob(
        [JSON.stringify(rankingsDocument, null, 2)],
        { type: "application/json" },
    ));
    setDownloadLink(downloadUrl, "national-rankings.json", "Download National Rankings JSON");
}

async function loadPublishedRankings() {
    if (!supabaseConfig?.url || !supabaseConfig?.anonKey) {
        return null;
    }

    const query = new URLSearchParams({
        select: "document,updated_at",
        id: "eq.1",
    });
    const response = await fetch(
        `${supabaseConfig.url.replace(/\/+$/, "")}/rest/v1/national_rankings?${query}`,
        {
            headers: {
                apikey: supabaseConfig.anonKey,
                Accept: "application/json",
            },
            cache: "no-cache",
        },
    );
    if (!response.ok) {
        throw new Error(`The published rankings request returned HTTP ${response.status}.`);
    }
    const [publication] = await response.json();
    return publication ?? null;
}

async function loadCsvRankings() {
    const response = await fetch(csvPath, { cache: "no-cache" });
    if (!response.ok) {
        throw new Error(`The rankings CSV request returned HTTP ${response.status}.`);
    }

    const { headers, records } = parseCsv(await response.text());
    if (headers.length === 0) {
        rankingsStatus.textContent = "Ranking unavailable, please inform the webmaster.";
        return;
    }

    renderRankings(headers, records);
    rankingsStatus.textContent = records.length === 0
        ? "Ranking unavailable, please inform the webmaster."
        : `${records.length} national rankings loaded.`;
    setDownloadLink(csvPath, "national-rankings.csv", "Download National Rankings CSV");
}

async function loadRankings() {
    try {
        const publication = await loadPublishedRankings();
        if (publication) {
            renderPublishedRankings(publication.document, publication.updated_at);
            return;
        }
        await loadCsvRankings();
    } catch (error) {
        console.error("Unable to load national rankings.", error);
        rankingsStatus.textContent = "Ranking unavailable, please inform the webmaster.";
    }
}

loadRankings();
