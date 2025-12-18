"use client"

import { Activity, Settings as LucideSettings } from "lucide-react"
import { BloodPressureForm } from "@/components/BloodPressureForm"
import { HistoryTable } from "@/components/HistoryTable"
import { TrendChart } from "@/components/TrendChart"
import { Button } from "@/components/ui/button"

import { useState } from "react"
// ... imports
import { EmailExportModal } from "@/components/EmailExportModal"
// import { Toaster, toast } from "sonner" 

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0)
  const [isEmailModalOpen, setIsEmailModal] = useState(false)
  const [currentUser, setCurrentUser] = useState("mom")

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1)
  }

  const handleSendEmail = async (email: string) => {
    const res = await fetch("/api/send-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    })
    if (!res.ok) throw new Error("Failed to send")
    alert("寄送成功！請檢查您的信箱。")
  }

  return (
    <main className="min-h-screen bg-slate-50 pb-20">
      <EmailExportModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        onSend={handleSendEmail}
      />

      {/* Header */}
      <header className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="container max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary">
            <Activity className="h-6 w-6" />
            <h1 className="text-xl font-bold tracking-tight">VitalLog 血壓記錄</h1>
          </div>
          <Button
            variant="outline"
            onClick={() => setIsEmailModalOpen(true)}
          >
            匯出記錄 (Email)
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => window.location.href = '/settings'}
            title="設定"
          >
            <LucideSettings className="h-5 w-5 text-gray-500" />
          </Button>
        </div>
      </header>

      <div className="container max-w-5xl mx-auto px-4 py-8 space-y-8">
        <Tabs value={currentUser} onValueChange={setCurrentUser} className="w-full">
          <div className="flex justify-center mb-6">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="mom">媽媽的記錄</TabsTrigger>
              <TabsTrigger value="dad">爸爸的記錄</TabsTrigger>
            </TabsList>
          </div>
        </Tabs>

        {/* Input Section */}
        <section>
          {/* We assume the form handles its own user selection, OR we can sync it. 
              Let's sync it: pass defaultUser={currentUser} */}
          <BloodPressureForm onSuccess={handleRefresh} defaultUser={currentUser} />
        </section>

        {/* Chart Section */}
        <section className="print:break-inside-avoid">
          <TrendChart key={`chart-${refreshKey}-${currentUser}`} user={currentUser} />
        </section>

        {/* History Section */}
        <section className="print:break-inside-avoid">
          <HistoryTable key={`history-${refreshKey}-${currentUser}`} user={currentUser} />
        </section>
      </div>

      <style jsx global>{`
        @media print {
          body { background: white; }
          header { position: static; border: none; }
          header button { display: none; }
          .container { max-width: 100%; padding: 0; }
        }
      `}</style>
    </main>
  )
}
