export type ParcelReceiptDetails = {
  orderCode: string;
  createdAt: string;
  deliveryService: string;
  senderName: string;
  recipientName: string;
  deliveryAddress: string;
  deliveryPhone: string;
  paymentStatus: "COD" | "PRE_PAID" | "FULL_PAID";
  codAmount: string;
  paidAmount: string;
  deliveryFee: string;
  amountDueOnDelivery: string;
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

function formatReceiptDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function formatPaymentStatus(value: ParcelReceiptDetails["paymentStatus"]) {
  if (value === "PRE_PAID") return "Pre-paid";
  if (value === "FULL_PAID") return "Fully paid";
  return "Cash on delivery";
}

export function createParcelReceiptHtml(receipt: ParcelReceiptDetails) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Order receipt - ${escapeHtml(receipt.orderCode)}</title>
    <style>
      :root { color-scheme: light; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #172033; background: #f3f5fa; }
      * { box-sizing: border-box; }
      body { margin: 0; padding: 32px 16px; }
      .receipt { max-width: 720px; margin: 0 auto; overflow: hidden; border: 1px solid #e3e7f0; border-radius: 20px; background: #fff; box-shadow: 0 18px 50px #1b2f5a14; }
      .header { padding: 30px 36px; color: white; background: linear-gradient(130deg, #1b2f5a, #3d51a3); }
      .brand { margin: 0; font-size: 18px; font-weight: 800; letter-spacing: .04em; overflow-wrap: anywhere; }
      .title-row { margin-top: 24px; }
      h1 { margin: 0; font-size: 27px; letter-spacing: -.03em; }
      .subtitle { margin: 6px 0 0; color: #d7def5; font-size: 13px; }
      main { padding: 30px 36px 36px; }
      .code-row { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding-bottom: 22px; border-bottom: 1px solid #e9edf4; }
      .eyebrow { margin: 0 0 6px; color: #78839a; font-size: 10px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
      .code { margin: 0; color: #1b2f5a; font-size: 20px; font-weight: 800; letter-spacing: .03em; overflow-wrap: anywhere; }
      .date { margin: 0; color: #59657b; font-size: 12px; text-align: right; }
      .section-title { margin: 24px 0 13px; color: #1b2f5a; font-size: 13px; font-weight: 800; }
      .address { min-width: 0; padding: 18px; border: 1px solid #e9edf4; border-radius: 13px; background: #fafbfe; }
      .value { margin: 0; color: #202b40; font-size: 13px; font-weight: 700; overflow-wrap: anywhere; }
      .detail { margin: 6px 0 0; color: #667187; font-size: 12px; line-height: 1.55; overflow-wrap: anywhere; }
      .delivery { display: flex; justify-content: space-between; gap: 20px; margin-top: 16px; padding: 14px 18px; border-radius: 12px; background: #f4f6fb; color: #59657b; font-size: 13px; }
      .delivery strong { color: #202b40; text-align: right; }
      .payment { margin-top: 24px; padding: 20px; border: 1px solid #e9edf4; border-radius: 13px; }
      .charge { display: flex; justify-content: space-between; gap: 20px; padding: 10px 0; color: #59657b; font-size: 13px; }
      .charge strong { color: #202b40; text-align: right; }
      .total { display: flex; justify-content: space-between; gap: 20px; margin-top: 8px; padding-top: 18px; border-top: 1px solid #e9edf4; color: #1b2f5a; font-size: 16px; font-weight: 800; }
      .footer { margin-top: 24px; padding-top: 20px; border-top: 1px dashed #dce2ed; color: #78839a; font-size: 12px; line-height: 1.6; text-align: center; }
      @media (max-width: 540px) { body { padding: 12px; } .header, main { padding: 24px 20px; } .code-row { align-items: flex-start; flex-direction: column; } .date { text-align: left; } }
      @media print { :root { background: white; } body { padding: 0; } .receipt { max-width: none; border: 0; border-radius: 0; box-shadow: none; } .header { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
      @page { size: A5 portrait; margin: 12mm; }
    </style>
  </head>
  <body>
    <article class="receipt">
      <header class="header">
        <p class="brand">${escapeHtml(receipt.senderName)}</p>
        <div class="title-row">
          <h1>Order receipt</h1>
          <p class="subtitle">Thank you for shopping with us.</p>
        </div>
      </header>
      <main>
        <div class="code-row">
          <div><p class="eyebrow">Order number</p><p class="code">${escapeHtml(receipt.orderCode)}</p></div>
          <p class="date"><span class="eyebrow">Order date</span><br>${escapeHtml(formatReceiptDate(receipt.createdAt))}</p>
        </div>
        <h2 class="section-title">Deliver to</h2>
        <section class="address">
          <p class="value">${escapeHtml(receipt.recipientName)}</p>
          <p class="detail">${escapeHtml(receipt.deliveryAddress)}<br>${escapeHtml(receipt.deliveryPhone)}</p>
        </section>
        <div class="delivery"><span>Delivery method</span><strong>${escapeHtml(receipt.deliveryService)}</strong></div>
        <section class="payment">
          <h2 class="section-title" style="margin-top:0">Payment summary</h2>
          <div class="charge"><span>Payment status</span><strong>${escapeHtml(formatPaymentStatus(receipt.paymentStatus))}</strong></div>
          <div class="charge"><span>Order amount</span><strong>${escapeHtml(receipt.codAmount)}</strong></div>
          <div class="charge"><span>Paid in advance</span><strong>${escapeHtml(receipt.paidAmount)}</strong></div>
          <div class="charge"><span>Delivery fee</span><strong>${escapeHtml(receipt.deliveryFee)}</strong></div>
          <div class="total"><span>Total due on delivery</span><span>${escapeHtml(receipt.amountDueOnDelivery)}</span></div>
        </section>
        <footer class="footer">Thank you for your order! Use your order number to look up delivery updates.</footer>
      </main>
    </article>
  </body>
</html>`;
}

type ReceiptCanvasContext = CanvasRenderingContext2D;

function wrapCanvasText(context: ReceiptCanvasContext, text: string, maxWidth: number) {
  const lines: string[] = [];

  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const candidate = line ? `${line} ${word}` : word;
      if (context.measureText(candidate).width <= maxWidth) {
        line = candidate;
        continue;
      }

      if (line) lines.push(line);
      line = "";
      for (const character of word) {
        const candidateCharacter = line + character;
        if (context.measureText(candidateCharacter).width > maxWidth && line) {
          lines.push(line);
          line = character;
        } else {
          line = candidateCharacter;
        }
      }
    }
    lines.push(line);
  }

  return lines.length ? lines : [""];
}

function drawReceiptText(
  context: ReceiptCanvasContext,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const lines = wrapCanvasText(context, text, maxWidth);
  lines.forEach((line, index) => context.fillText(line, x, y + index * lineHeight));
  return y + lines.length * lineHeight;
}

async function createParcelReceiptPng(receipt: ParcelReceiptDetails) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser could not prepare the receipt image.");

  const margin = 64;
  const contentWidth = canvas.width - margin * 2;
  context.font = "15px Arial, sans-serif";
  const storeLines = wrapCanvasText(context, receipt.senderName, contentWidth);
  const customerRows = [
    wrapCanvasText(context, receipt.recipientName, contentWidth - 40),
    wrapCanvasText(context, receipt.deliveryAddress, contentWidth - 40),
    wrapCanvasText(context, receipt.deliveryPhone, contentWidth - 40),
  ];
  const customerLineCount = customerRows.reduce((count, lines) => count + lines.length, 0);
  const customerCardHeight = 86 + customerLineCount * 30;
  const headerHeight = 300 + (storeLines.length - 1) * 32;
  const height = headerHeight + 1050 + customerLineCount * 30;

  canvas.height = height;
  context.fillStyle = "#f3f5fa";
  context.fillRect(0, 0, canvas.width, height);

  context.fillStyle = "#ffffff";
  context.strokeStyle = "#e3e7f0";
  context.lineWidth = 2;
  context.fillRect(40, 40, canvas.width - 80, height - 80);
  context.strokeRect(40, 40, canvas.width - 80, height - 80);

  const headerGradient = context.createLinearGradient(40, 40, canvas.width - 40, 320);
  headerGradient.addColorStop(0, "#1b2f5a");
  headerGradient.addColorStop(1, "#3d51a3");
  context.fillStyle = headerGradient;
  context.fillRect(40, 40, canvas.width - 80, 280);

  context.fillStyle = "#ffffff";
  context.font = "800 24px Arial, sans-serif";
  storeLines.forEach((line, index) => context.fillText(line, margin, 98 + index * 32));
  const titleY = 178 + (storeLines.length - 1) * 32;
  context.font = "700 42px Arial, sans-serif";
  context.fillText("Order receipt", margin, titleY);
  context.fillStyle = "#d7def5";
  context.font = "18px Arial, sans-serif";
  context.fillText("Thank you for shopping with us.", margin, titleY + 36);

  let y = headerHeight + 58;
  const label = (text: string, x: number, top: number, color = "#78839a") => {
    context.fillStyle = color;
    context.font = "800 13px Arial, sans-serif";
    context.fillText(text.toUpperCase(), x, top);
  };
  const paragraph = (text: string, x: number, top: number, maxWidth: number, font = "700 18px Arial, sans-serif", color = "#202b40", lineHeight = 28) => {
    context.fillStyle = color;
    context.font = font;
    return drawReceiptText(context, text, x, top, maxWidth, lineHeight);
  };

  label("Order number", margin, y);
  paragraph(receipt.orderCode, margin, y + 38, contentWidth * 0.6, "800 28px Arial, sans-serif", "#1b2f5a", 36);
  label("Order date", canvas.width - margin - 300, y);
  paragraph(formatReceiptDate(receipt.createdAt), canvas.width - margin - 300, y + 34, 300, "16px Arial, sans-serif", "#59657b", 24);
  y += 112;
  context.strokeStyle = "#e9edf4";
  context.beginPath();
  context.moveTo(margin, y);
  context.lineTo(canvas.width - margin, y);
  context.stroke();
  y += 44;

  context.fillStyle = "#1b2f5a";
  context.font = "800 20px Arial, sans-serif";
  context.fillText("Deliver to", margin, y);
  y += 24;
  context.fillStyle = "#fafbfe";
  context.strokeStyle = "#e9edf4";
  context.fillRect(margin, y, contentWidth, customerCardHeight);
  context.strokeRect(margin, y, contentWidth, customerCardHeight);
  let customerTextY = y + 42;
  customerRows.forEach((lines, index) => {
    const value = [receipt.recipientName, receipt.deliveryAddress, receipt.deliveryPhone][index];
    customerTextY = paragraph(
      value,
      margin + 22,
      customerTextY,
      contentWidth - 44,
      index === 0 ? "700 18px Arial, sans-serif" : "16px Arial, sans-serif",
      index === 0 ? "#202b40" : "#667187",
      26,
    ) + 6;
  });
  y += customerCardHeight + 36;

  context.fillStyle = "#1b2f5a";
  context.font = "800 20px Arial, sans-serif";
  context.fillText("Delivery method", margin, y);
  context.fillStyle = "#f4f6fb";
  context.fillRect(margin, y + 22, contentWidth, 82);
  paragraph(receipt.deliveryService, margin + 20, y + 70, contentWidth - 40, "700 17px Arial, sans-serif");
  y += 142;

  context.fillStyle = "#ffffff";
  context.strokeStyle = "#e9edf4";
  context.fillRect(margin, y, contentWidth, 300);
  context.strokeRect(margin, y, contentWidth, 300);
  label("Payment summary", margin + 22, y + 36);
  context.fillStyle = "#59657b";
  context.font = "16px Arial, sans-serif";
  context.fillText("Payment status", margin + 22, y + 76);
  context.fillStyle = "#202b40";
  context.font = "700 17px Arial, sans-serif";
  context.textAlign = "right";
  context.fillText(formatPaymentStatus(receipt.paymentStatus), canvas.width - margin - 22, y + 76);
  context.textAlign = "left";
  context.font = "16px Arial, sans-serif";
  context.fillStyle = "#59657b";
  context.fillText("Order amount", margin + 22, y + 116);
  context.fillText("Paid in advance", margin + 22, y + 156);
  context.fillText("Delivery fee", margin + 22, y + 196);
  context.textAlign = "right";
  context.fillStyle = "#202b40";
  context.font = "700 17px Arial, sans-serif";
  context.fillText(receipt.codAmount, canvas.width - margin - 22, y + 116);
  context.fillText(receipt.paidAmount, canvas.width - margin - 22, y + 156);
  context.fillText(receipt.deliveryFee, canvas.width - margin - 22, y + 196);
  context.strokeStyle = "#edf0f5";
  context.beginPath();
  context.moveTo(margin + 22, y + 220);
  context.lineTo(canvas.width - margin - 22, y + 220);
  context.stroke();
  context.textAlign = "left";
  context.fillStyle = "#1b2f5a";
  context.font = "800 20px Arial, sans-serif";
  context.fillText("Total due on delivery", margin + 22, y + 270);
  context.textAlign = "right";
  context.font = "800 26px Arial, sans-serif";
  context.fillText(receipt.amountDueOnDelivery, canvas.width - margin - 22, y + 270);
  context.textAlign = "left";
  y += 346;

  context.strokeStyle = "#dce2ed";
  context.beginPath();
  context.moveTo(margin, y);
  context.lineTo(canvas.width - margin, y);
  context.stroke();
  y += 42;
  context.fillStyle = "#78839a";
  context.font = "15px Arial, sans-serif";
  context.textAlign = "center";
  drawReceiptText(context, `Thank you for your order from ${receipt.senderName}!`, canvas.width / 2, y, contentWidth, 24);
  context.textAlign = "left";

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Your browser could not create the receipt PNG."));
    }, "image/png");
  });
}

export async function downloadParcelReceipt(receipt: ParcelReceiptDetails) {
  const blob = await createParcelReceiptPng(receipt);
  triggerBlobDownload(blob, `${safeFileName(receipt.orderCode)}-receipt.png`);
}

function safeFileName(value: string) {
  return value.replace(/[^a-zA-Z0-9-_]/g, "-");
}

function triggerBlobDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  link.hidden = true;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => {
      if (typeof URL.revokeObjectURL === "function") URL.revokeObjectURL(url);
    }, 1000);
  }
}

export function downloadParcelQr(qrImageDataUrl: string, orderCode: string) {
  const prefix = "data:image/png;base64,";
  if (!qrImageDataUrl.startsWith(prefix)) {
    throw new Error("The parcel QR code is not available as a PNG.");
  }

  const binary = atob(qrImageDataUrl.slice(prefix.length));
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  triggerBlobDownload(
    new Blob([buffer], { type: "image/png" }),
    `${safeFileName(orderCode)}.png`,
  );
}
