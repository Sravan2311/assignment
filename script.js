let pages = [];
let customStyle = { jitter: 2, spacing: 2 };

function getFont(style) {
    if (style === "hand1") return "26px 'Patrick Hand'";
    if (style === "hand2") return "26px 'Indie Flower'";
    if (style === "hand3") return "26px 'Dancing Script'";
}

// AI GENERATION
async function generateAI() {
    let topic = document.getElementById("topic").value;

    document.getElementById("text").value = "Generating...";

    let res = await fetch("/.netlify/functions/generate", {
        method: "POST",
        body: JSON.stringify({ topic })
    });

    let data = await res.json();
    document.getElementById("text").value = data.text;
}

// HANDWRITING MIMIC (approx)
document.getElementById("upload").addEventListener("change", function () {
    customStyle.jitter = 3 + Math.random() * 2;
    customStyle.spacing = 3 + Math.random() * 2;
});

// PREVIEW
function preview() {
    const text = document.getElementById("text").value;
    const style = document.getElementById("style").value;

    const canvas = document.getElementById("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = 794;
    canvas.height = 1123;

    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawHeader(ctx, 1);

    // ruled lines
    for (let i = 120; i < canvas.height; i += 35) {
        ctx.beginPath();
        ctx.moveTo(80, i);
        ctx.lineTo(canvas.width - 50, i);
        ctx.strokeStyle = "#ddd";
        ctx.stroke();
    }

    drawText(ctx, text, style);
}

// HEADER
function drawHeader(ctx, pageNum) {
    ctx.fillStyle = "#000";
    ctx.font = "18px Arial";

    ctx.fillText("Name: ____________", 50, 40);
    ctx.fillText("Date: ____________", 500, 40);
    ctx.fillText("Page: " + pageNum, 350, 1100);
}

// TEXT DRAWING
function drawText(ctx, text, style) {
    let x = 80;
    let y = 120;
    let lineHeight = 35;

    ctx.font = getFont(style);

    let words = text.split(" ");

    words.forEach(word => {
        let width = ctx.measureText(word).width;

        if (x + width > 700) {
            x = 80;
            y += lineHeight;
        }

        let jitterX = Math.random() * customStyle.jitter;
        let jitterY = Math.random() * customStyle.jitter;

        ctx.fillText(word, x + jitterX, y + jitterY);

        x += width + customStyle.spacing;
    });
}

// MULTI-PAGE PDF
function downloadPDF() {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF("p", "pt", "a4");

    const text = document.getElementById("text").value;
    const style = document.getElementById("style").value;

    let words = text.split(" ");
    let pageText = "";
    let pageList = [];

    words.forEach(word => {
        pageText += word + " ";
        if (pageText.length > 800) {
            pageList.push(pageText);
            pageText = "";
        }
    });

    pageList.push(pageText);

    pageList.forEach((content, i) => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        canvas.width = 794;
        canvas.height = 1123;

        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        drawHeader(ctx, i + 1);

        for (let j = 120; j < canvas.height; j += 35) {
            ctx.beginPath();
            ctx.moveTo(80, j);
            ctx.lineTo(canvas.width - 50, j);
            ctx.strokeStyle = "#ddd";
            ctx.stroke();
        }

        drawText(ctx, content, style);

        const img = canvas.toDataURL("image/png");

        if (i > 0) pdf.addPage();
        pdf.addImage(img, "PNG", 0, 0, 595, 842);
    });

    pdf.save("assignment.pdf");
}