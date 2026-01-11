"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Target, Plus, Trash2, TrendingUp } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface MetaCorporativa {
  id: string
  titulo: string
  valorAlvo: number
  valorAtual: number
  prazo: string
  categoria: string
  departamento: string
}

export default function MetasCorporativasPage() {
  const { toast } = useToast()
  const [metas, setMetas] = useState<MetaCorporativa[]>([])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    titulo: "",
    valorAlvo: "",
    prazo: "",
    categoria: "receita",
    departamento: "Geral",
  })

  useEffect(() => {
    loadMetas()
  }, [])

  const loadMetas = () => {
    if (typeof window === "undefined") return
    const stored = localStorage.getItem("finvision_corporate_metas")
    if (stored) {
      setMetas(JSON.parse(stored))
    }
  }

  const saveMetas = (novasMetas: MetaCorporativa[]) => {
    if (typeof window === "undefined") return
    localStorage.setItem("finvision_corporate_metas", JSON.stringify(novasMetas))
    setMetas(novasMetas)
  }

  const handleAddMeta = () => {
    if (!formData.titulo || !formData.valorAlvo || !formData.prazo) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha todos os campos obrigatórios",
        variant: "destructive",
      })
      return
    }

    const novaMeta: MetaCorporativa = {
      id: Date.now().toString(),
      titulo: formData.titulo,
      valorAlvo: Number.parseFloat(formData.valorAlvo),
      valorAtual: 0,
      prazo: formData.prazo,
      categoria: formData.categoria,
      departamento: formData.departamento,
    }

    const novasMetas = [...metas, novaMeta]
    saveMetas(novasMetas)

    toast({
      title: "Meta criada",
      description: "Meta corporativa adicionada com sucesso",
    })

    setFormData({ titulo: "", valorAlvo: "", prazo: "", categoria: "receita", departamento: "Geral" })
    setShowForm(false)
  }

  const handleAddValor = (metaId: string, valor: number) => {
    const novasMetas = metas.map((meta) => {
      if (meta.id === metaId) {
        return { ...meta, valorAtual: meta.valorAtual + valor }
      }
      return meta
    })
    saveMetas(novasMetas)
  }

  const handleDeleteMeta = (metaId: string) => {
    const novasMetas = metas.filter((meta) => meta.id !== metaId)
    saveMetas(novasMetas)
    toast({
      title: "Meta removida",
      description: "Meta corporativa removida com sucesso",
    })
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Metas Corporativas</h1>
            <p className="text-muted-foreground">Defina e acompanhe as metas da empresa</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="mr-2 h-4 w-4" />
            Nova Meta
          </Button>
        </div>

        {showForm && (
          <Card>
            <CardHeader>
              <CardTitle>Criar Nova Meta</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="titulo">Título da Meta</Label>
                  <Input
                    id="titulo"
                    placeholder="Ex: Aumentar faturamento em 20%"
                    value={formData.titulo}
                    onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="valorAlvo">Valor Alvo (R$)</Label>
                  <Input
                    id="valorAlvo"
                    type="number"
                    placeholder="50000"
                    value={formData.valorAlvo}
                    onChange={(e) => setFormData({ ...formData, valorAlvo: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="prazo">Prazo</Label>
                  <Input
                    id="prazo"
                    type="date"
                    value={formData.prazo}
                    onChange={(e) => setFormData({ ...formData, prazo: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="departamento">Departamento</Label>
                  <Input
                    id="departamento"
                    placeholder="Geral"
                    value={formData.departamento}
                    onChange={(e) => setFormData({ ...formData, departamento: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleAddMeta}>Criar Meta</Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>
                  Cancelar
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {metas.map((meta) => {
            const progresso = (meta.valorAtual / meta.valorAlvo) * 100
            const diasRestantes = Math.ceil(
              (new Date(meta.prazo).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
            )

            return (
              <Card key={meta.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-primary" />
                      <CardTitle className="text-lg">{meta.titulo}</CardTitle>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteMeta(meta.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <CardDescription>
                    {meta.departamento} • Prazo: {new Date(meta.prazo).toLocaleDateString("pt-BR")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Progresso</span>
                      <span className="font-bold">{progresso.toFixed(1)}%</span>
                    </div>
                    <Progress value={progresso} className="h-2" />
                    <div className="flex justify-between text-sm">
                      <span>R$ {meta.valorAtual.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
                      <span className="text-muted-foreground">
                        de R$ {meta.valorAlvo.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      {diasRestantes > 0 ? `${diasRestantes} dias restantes` : "Prazo expirado"}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleAddValor(meta.id, 1000)}>
                      +R$ 1.000
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleAddValor(meta.id, 5000)}>
                      +R$ 5.000
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const valor = prompt("Digite o valor a adicionar:")
                        if (valor) handleAddValor(meta.id, Number.parseFloat(valor))
                      }}
                    >
                      Custom
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {metas.length === 0 && !showForm && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Target className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground text-center">
                Nenhuma meta corporativa cadastrada ainda.
                <br />
                Clique em "Nova Meta" para começar.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}
