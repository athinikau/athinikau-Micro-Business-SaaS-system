export interface ReceiptData {
  receiptNumber: string
  businessName: string
  businessPhone?: string
  businessLocation?: string
  customerName?: string
  customerPhone?: string
  items: Array<{
    name: string
    quantity: number
    unitPrice: number
    total: number
  }>
  subtotal: number
  tax?: number
  total: number
  paymentMethod: string
  date: string
}

export function generateReceiptText(data: ReceiptData): string {
  const lines = []

  // Header
  lines.push("=" * 40)
  lines.push(data.businessName.toUpperCase().padStart((40 + data.businessName.length) / 2))
  if (data.businessLocation) {
    lines.push(data.businessLocation.padStart((40 + data.businessLocation.length) / 2))
  }
  if (data.businessPhone) {
    lines.push(data.businessPhone.padStart((40 + data.businessPhone.length) / 2))
  }
  lines.push("=" * 40)

  // Receipt info
  lines.push(`Receipt #: ${data.receiptNumber}`)
  lines.push(`Date: ${data.date}`)
  if (data.customerName) {
    lines.push(`Customer: ${data.customerName}`)
  }
  if (data.customerPhone) {
    lines.push(`Phone: ${data.customerPhone}`)
  }
  lines.push("-" * 40)

  // Items
  lines.push("Item".padEnd(20) + "Qty".padEnd(5) + "Price".padEnd(8) + "Total".padStart(7))
  lines.push("-" * 40)

  data.items.forEach((item) => {
    const name = item.name.length > 18 ? item.name.substring(0, 18) + ".." : item.name
    const qty = item.quantity.toString()
    const price = `R${item.unitPrice.toFixed(2)}`
    const total = `R${item.total.toFixed(2)}`

    lines.push(name.padEnd(20) + qty.padEnd(5) + price.padEnd(8) + total.padStart(7))
  })

  lines.push("-" * 40)

  // Totals
  lines.push("Subtotal:".padEnd(33) + `R${data.subtotal.toFixed(2)}`.padStart(7))
  if (data.tax && data.tax > 0) {
    lines.push("Tax:".padEnd(33) + `R${data.tax.toFixed(2)}`.padStart(7))
  }
  lines.push("=" * 40)
  lines.push("TOTAL:".padEnd(33) + `R${data.total.toFixed(2)}`.padStart(7))
  lines.push("=" * 40)

  // Payment method
  lines.push(`Payment: ${data.paymentMethod.toUpperCase()}`)
  lines.push("")

  // Footer
  lines.push("Thank you for your business!")
  lines.push("Powered by Township Business Manager")

  return lines.join("\n")
}

export function generateReceiptHTML(data: ReceiptData): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Receipt ${data.receiptNumber}</title>
      <style>
        body { font-family: 'Courier New', monospace; max-width: 300px; margin: 0 auto; padding: 20px; }
        .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 10px; }
        .business-name { font-size: 18px; font-weight: bold; }
        .receipt-info { margin-bottom: 10px; }
        .items-table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
        .items-table th, .items-table td { text-align: left; padding: 2px 0; }
        .items-table th { border-bottom: 1px solid #000; }
        .total-section { border-top: 2px solid #000; padding-top: 5px; }
        .total-line { display: flex; justify-content: space-between; }
        .grand-total { font-weight: bold; border-top: 1px solid #000; padding-top: 5px; }
        .footer { text-align: center; margin-top: 20px; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="business-name">${data.businessName}</div>
        ${data.businessLocation ? `<div>${data.businessLocation}</div>` : ""}
        ${data.businessPhone ? `<div>${data.businessPhone}</div>` : ""}
      </div>
      
      <div class="receipt-info">
        <div>Receipt #: ${data.receiptNumber}</div>
        <div>Date: ${data.date}</div>
        ${data.customerName ? `<div>Customer: ${data.customerName}</div>` : ""}
        ${data.customerPhone ? `<div>Phone: ${data.customerPhone}</div>` : ""}
      </div>
      
      <table class="items-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>Price</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          ${data.items
            .map(
              (item) => `
            <tr>
              <td>${item.name}</td>
              <td>${item.quantity}</td>
              <td>R${item.unitPrice.toFixed(2)}</td>
              <td>R${item.total.toFixed(2)}</td>
            </tr>
          `,
            )
            .join("")}
        </tbody>
      </table>
      
      <div class="total-section">
        <div class="total-line">
          <span>Subtotal:</span>
          <span>R${data.subtotal.toFixed(2)}</span>
        </div>
        ${
          data.tax && data.tax > 0
            ? `
        <div class="total-line">
          <span>Tax:</span>
          <span>R${data.tax.toFixed(2)}</span>
        </div>
        `
            : ""
        }
        <div class="total-line grand-total">
          <span>TOTAL:</span>
          <span>R${data.total.toFixed(2)}</span>
        </div>
      </div>
      
      <div style="margin-top: 10px;">
        Payment: ${data.paymentMethod.toUpperCase()}
      </div>
      
      <div class="footer">
        <div>Thank you for your business!</div>
        <div>Powered by Township Business Manager</div>
      </div>
    </body>
    </html>
  `
}
