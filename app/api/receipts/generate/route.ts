import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { saleId } = await request.json()
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get sale details
    const { data: sale, error: saleError } = await supabase
      .from("sales")
      .select(`
        *,
        sale_items (
          *,
          inventory (product_name)
        )
      `)
      .eq("id", saleId)
      .eq("user_id", user.id)
      .single()

    if (saleError || !sale) {
      return NextResponse.json({ error: "Sale not found" }, { status: 404 })
    }

    // Generate receipt number
    const receiptNumber = `RCP-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`

    // Create digital receipt
    const { data: receipt, error: receiptError } = await supabase
      .from("digital_receipts")
      .insert({
        sale_id: saleId,
        receipt_number: receiptNumber,
        customer_phone: sale.customer_phone,
      })
      .select()
      .single()

    if (receiptError) {
      return NextResponse.json({ error: "Failed to create receipt" }, { status: 500 })
    }

    return NextResponse.json({ receipt })
  } catch (error) {
    console.error("Error generating receipt:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
