"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Download, Filter } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import {
  getCompanyData,
  filtrarReceitas,
  filtrarDespesas,
  type FiltrosRelatorio,
  type CompanyData,
} from "@/lib/corporate-storage"
import { gerarRelatorioPDF, prepararRelatorio } from "@/lib/pdf-exporter"

export default function RelatoriosPage() {
  const { toast } = useToast()
  const [companyData, setCompanyData] = useState<CompanyData | null>(null)
  const [filtros, setFiltros] = useState<FiltrosRelatorio>({
    dataInicio: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0],
    dataFim: new Date().toISOString().split("T")[0],
    categoria: "",
    departamento: "",
    valorMin: undefined,
    valorMax: undefined,
  })
  const [receitasFiltradas, setReceitasFiltradas] = useState<any[]>([])
  const [despesasFiltradas, setDespesasFiltradas] = useState<any[]>([])

  useEffect(() => {
    const data = getCompanyData()
    setCompanyData(data)
    aplicarFiltros()
  }, [])

  const aplicarFiltros = () => {
    const receitas = filtrarReceitas(filtros)
    const despesas = filtrarDespesas(filtros)
    setReceitasFiltradas(receitas)
    setDespesasFiltradas(despesas)
  }

  const exportarPDF = () => {
    if (!companyData || !filtros.dataInicio || !filtros.dataFim) {
      toast({
        title: "Erro",
        description: "Selecione o período para gerar o relatório",
        variant: "destructive",
      })
      return
    }

    const relatorio = prepararRelatorio(companyData, filtros.dataInicio, filtros.dataFim)
    gerarRelatorioPDF(relatorio)

    toast({
      title: "Relatório gerado",
      description: "O relatório PDF foi gerado e está pronto para impressão",
    })
  }

  const limparFiltros = () => {
    const novosFiltros = {
      dataInicio: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0],
      dataFim: new Date().toISOString().split("T")[0],
      categoria: "",
      departamento: "",
      valorMin: undefined,
      valorMax: undefined,
    }
    setFiltros(novosFiltros)
    setTimeout(aplicarFiltros, 100)
  }

  if (!companyData) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen">
          <p>Carregando...</p>
        </div>
      </DashboardLayout>
    )
  }

  const totalReceitas = receitasFiltradas.reduce((sum, r) => sum + r.valor, 0)
  const totalDespesas = despesasFiltradas.reduce((sum, d) => sum + d.valor, 0)
  const resultado = totalReceitas - totalDespesas

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Relatórios e Exportações</h1>
            <p className="text-muted-foreground">Gere relatórios detalhados para contabilidade</p>
          </div>
          <Button onClick={exportarPDF} size="lg">
            <Download className="w-4 h-4 mr-2" />
            Exportar PDF para Contador
          </Button>
        </div>

        {/* Filtros Avançados */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filtros de Busca
            </CardTitle>
            <CardDescription>Filtre as transações para análise detalhada</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>Data Início</Label>
                <Input
                  type="date"
                  value={filtros.dataInicio || ""}
                  onChange={(e) => setFiltros({ ...filtros, dataInicio: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Data Fim</Label>
                <Input
                  type="date"
                  value={filtros.dataFim || ""}
                  onChange={(e) => setFiltros({ ...filtros, dataFim: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Categoria</Label>
                <Select
                  value={filtros.categoria || "all"}
                  onValueChange={(v) => setFiltros({ ...filtros, categoria: v === "all" ? "" : v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Todas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    {[...companyData.categoriasReceita, ...companyData.categoriasDespesa].map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Departamento</Label>
                <Select
                  value={filtros.departamento || "all"}
                  onValueChange={(v) => setFiltros({ ...filtros, departamento: v === "all" ? "" : v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {companyData.departamentos.map((dept) => (
                      <SelectItem key={dept.nome} value={dept.nome}>
                        {dept.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Valor Mínimo</Label>
                <Input
                  type="number"
                  placeholder="R$ 0,00"
                  value={filtros.valorMin || ""}
                  onChange={(e) => setFiltros({ ...filtros, valorMin: Number.parseFloat(e.target.value) || undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label>Valor Máximo</Label>
                <Input
                  type="number"
                  placeholder="R$ 0,00"
                  value={filtros.valorMax || ""}
                  onChange={(e) => setFiltros({ ...filtros, valorMax: Number.parseFloat(e.target.value) || undefined })}
                />
              </div>
              <div className="space-y-2 flex items-end gap-2 md:col-span-2">
                <Button onClick={aplicarFiltros} className="flex-1">
                  Aplicar Filtros
                </Button>
                <Button variant="outline" onClick={limparFiltros}>
                  Limpar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Resumo dos Resultados */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total de Receitas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                R$ {totalReceitas.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground">{receitasFiltradas.length} transações</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total de Despesas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                R$ {totalDespesas.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground">{despesasFiltradas.length} transações</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Resultado do Período</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${resultado >= 0 ? "text-green-600" : "text-red-600"}`}>
                R$ {resultado.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground">{resultado >= 0 ? "Lucro" : "Prejuízo"}</p>
            </CardContent>
          </Card>
        </div>

        {/* Lista de Receitas Filtradas */}
        <Card>
          <CardHeader>
            <CardTitle>Receitas Encontradas ({receitasFiltradas.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {receitasFiltradas.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  Nenhuma receita encontrada com os filtros aplicados
                </p>
              ) : (
                receitasFiltradas.map((receita) => (
                  <div key={receita.id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex-1">
                      <p className="font-medium">{receita.descricao}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(receita.data).toLocaleDateString("pt-BR")} • {receita.categoria}
                        {receita.departamento && ` • ${receita.departamento}`}
                        {receita.notaFiscal && ` • NF: ${receita.notaFiscal}`}
                      </p>
                    </div>
                    <span className="font-bold text-green-600">
                      R$ {receita.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Lista de Despesas Filtradas */}
        <Card>
          <CardHeader>
            <CardTitle>Despesas Encontradas ({despesasFiltradas.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {despesasFiltradas.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  Nenhuma despesa encontrada com os filtros aplicados
                </p>
              ) : (
                despesasFiltradas.map((despesa) => (
                  <div key={despesa.id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex-1">
                      <p className="font-medium">{despesa.descricao}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(despesa.data).toLocaleDateString("pt-BR")} • {despesa.categoria}
                        {despesa.departamento && ` • ${despesa.departamento}`}
                        {despesa.notaFiscal && ` • NF: ${despesa.notaFiscal}`}
                      </p>
                    </div>
                    <span className="font-bold text-red-600">
                      R$ {despesa.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
