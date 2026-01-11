"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DashboardLayout } from "@/components/dashboard-layout"
import { getFinancialData, updateSalary, updateSettings, exportData, importData } from "@/lib/storage"
import { useToast } from "@/hooks/use-toast"
import { Settings, DollarSign, Sliders, Download, Upload, Moon, Sun } from "lucide-react"

export default function ConfiguracoesPage() {
  const { toast } = useToast()
  const [darkMode, setDarkMode] = useState(false)
  const [formData, setFormData] = useState({
    salary: "",
    necessities: "50",
    wants: "30",
    savings: "20",
  })

  useEffect(() => {
    const data = getFinancialData()
    setFormData({
      salary: data.salary.toString(),
      necessities: data.settings.necessities.toString(),
      wants: data.settings.wants.toString(),
      savings: data.settings.savings.toString(),
    })

    const isDark = localStorage.getItem("darkMode") === "true"
    setDarkMode(isDark)
  }, [])

  const handleSaveSalary = () => {
    const amount = Number.parseFloat(formData.salary)
    if (amount > 0) {
      updateSalary(amount)
      toast({
        title: "Salário atualizado!",
        description: `Novo salário: R$ ${amount.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
      })
    }
  }

  const handleSaveSettings = () => {
    const total =
      Number.parseInt(formData.necessities) + Number.parseInt(formData.wants) + Number.parseInt(formData.savings)

    if (total !== 100) {
      toast({
        title: "Erro",
        description: "A soma das porcentagens deve ser 100%",
        variant: "destructive",
      })
      return
    }

    updateSettings({
      necessities: Number.parseInt(formData.necessities),
      wants: Number.parseInt(formData.wants),
      savings: Number.parseInt(formData.savings),
    })

    toast({
      title: "Configurações salvas!",
      description: "Suas preferências foram atualizadas",
    })
  }

  const handleExport = () => {
    const data = exportData()
    const blob = new Blob([data], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `finvision-backup-${new Date().toISOString().split("T")[0]}.json`
    a.click()
    URL.revokeObjectURL(url)

    toast({
      title: "Backup realizado!",
      description: "Seus dados foram exportados com sucesso",
    })
  }

  const handleImport = () => {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = "application/json"
    input.onchange = (e: any) => {
      const file = e.target.files[0]
      const reader = new FileReader()
      reader.onload = (event: any) => {
        const success = importData(event.target.result)
        if (success) {
          toast({
            title: "Dados importados!",
            description: "Seus dados foram restaurados com sucesso",
          })
          window.location.reload()
        } else {
          toast({
            title: "Erro",
            description: "Não foi possível importar os dados",
            variant: "destructive",
          })
        }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  const toggleDarkMode = () => {
    const newMode = !darkMode
    setDarkMode(newMode)
    localStorage.setItem("darkMode", String(newMode))
    if (newMode) {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }

    toast({
      title: `Modo ${newMode ? "Escuro" : "Claro"} ativado`,
      description: "O tema foi alterado com sucesso",
    })
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Configurações</h1>
          <p className="text-muted-foreground">Personalize sua experiência no FinVision</p>
        </div>

        {/* Salary Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-primary" />
              Renda Mensal
            </CardTitle>
            <CardDescription>Atualize seu salário ou renda mensal</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="salary">Valor (R$)</Label>
              <Input
                id="salary"
                type="number"
                step="0.01"
                value={formData.salary}
                onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
              />
            </div>
            <Button onClick={handleSaveSalary}>Salvar Salário</Button>
          </CardContent>
        </Card>

        {/* Budget Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-primary" />
              Método de Distribuição
            </CardTitle>
            <CardDescription>Personalize as porcentagens do seu orçamento (padrão: 50/30/20)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="necessities">Necessidades (%)</Label>
                <Input
                  id="necessities"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.necessities}
                  onChange={(e) => setFormData({ ...formData, necessities: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">Moradia, alimentação, transporte</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="wants">Desejos (%)</Label>
                <Input
                  id="wants"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.wants}
                  onChange={(e) => setFormData({ ...formData, wants: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">Lazer, entretenimento, compras</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="savings">Poupança (%)</Label>
                <Input
                  id="savings"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.savings}
                  onChange={(e) => setFormData({ ...formData, savings: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">Investimentos e reservas</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <span className="text-sm">Total:</span>
              <span
                className={`text-lg font-bold ${
                  Number.parseInt(formData.necessities) +
                    Number.parseInt(formData.wants) +
                    Number.parseInt(formData.savings) ===
                  100
                    ? "text-primary"
                    : "text-destructive"
                }`}
              >
                {Number.parseInt(formData.necessities) +
                  Number.parseInt(formData.wants) +
                  Number.parseInt(formData.savings)}
                %
              </span>
            </div>

            <Button onClick={handleSaveSettings}>Salvar Configurações</Button>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {darkMode ? <Moon className="w-5 h-5 text-primary" /> : <Sun className="w-5 h-5 text-primary" />}
              Aparência
            </CardTitle>
            <CardDescription>Personalize o tema da aplicação</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Modo Escuro</p>
                <p className="text-sm text-muted-foreground">{darkMode ? "Desativar" : "Ativar"} tema escuro</p>
              </div>
              <Button onClick={toggleDarkMode} variant="outline">
                {darkMode ? (
                  <>
                    <Sun className="w-4 h-4 mr-2" />
                    Modo Claro
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 mr-2" />
                    Modo Escuro
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-primary" />
              Gerenciamento de Dados
            </CardTitle>
            <CardDescription>Faça backup ou restaure seus dados</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <Button onClick={handleExport} variant="outline" className="flex-1 gap-2 bg-transparent">
                <Download className="w-4 h-4" />
                Exportar Dados
              </Button>
              <Button onClick={handleImport} variant="outline" className="flex-1 gap-2 bg-transparent">
                <Upload className="w-4 h-4" />
                Importar Dados
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Todos os seus dados são armazenados localmente no seu navegador. Faça backups regulares para não perder
              suas informações.
            </p>
          </CardContent>
        </Card>

        {/* Privacy */}
        <Card>
          <CardHeader>
            <CardTitle>Privacidade e Segurança</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-muted-foreground">
              O FinVision leva sua privacidade a sério. Seus dados financeiros são armazenados localmente no seu
              dispositivo e não são compartilhados com terceiros.
            </p>
            <div className="space-y-2">
              <Button variant="link" className="h-auto p-0 text-primary">
                Política de Privacidade
              </Button>
              <br />
              <Button variant="link" className="h-auto p-0 text-primary">
                Termos de Uso
              </Button>
              <br />
              <Button variant="link" className="h-auto p-0 text-primary">
                Informações LGPD
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
