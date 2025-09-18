import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Receipt, Send, MessageSquare, Mail } from "lucide-react"

interface ReceiptStatsProps {
  receipts: Array<{
    sent_via: string | null
    sent_at: string | null
  }>
}

export function ReceiptStats({ receipts }: ReceiptStatsProps) {
  const totalReceipts = receipts.length
  const sentReceipts = receipts.filter((r) => r.sent_at).length
  const whatsappReceipts = receipts.filter((r) => r.sent_via === "whatsapp").length
  const smsReceipts = receipts.filter((r) => r.sent_via === "sms").length
  const emailReceipts = receipts.filter((r) => r.sent_via === "email").length

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Receipts</CardTitle>
          <Receipt className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalReceipts}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Sent Receipts</CardTitle>
          <Send className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{sentReceipts}</div>
          <p className="text-xs text-muted-foreground">
            {totalReceipts > 0 ? Math.round((sentReceipts / totalReceipts) * 100) : 0}% delivery rate
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">WhatsApp</CardTitle>
          <MessageSquare className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{whatsappReceipts}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">SMS + Email</CardTitle>
          <Mail className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{smsReceipts + emailReceipts}</div>
        </CardContent>
      </Card>
    </div>
  )
}
