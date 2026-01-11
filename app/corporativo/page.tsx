"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { CalendarWidget } from "@/components/calendar-widget"
import { FileText } from "lucide-react"
import {
  Building2,
  TrendingUp,
  TrendingDown,
  DollarSign,
  AlertCircle,
  CheckCircle2,
  Plus,
  Trash2,
  Settings,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import {
  getCompanyData,
  addReceita,
  addDespesa,
  deleteReceita,
  deleteDespesa,
  getSaldoCorporativo,
  checkAndResetMonthly,
  type CompanyData,
} from "@/lib/corporate-storage"

export default function CorporativoPage() {
  const { toast } = useToast()
  const router = useRouter()
  const [companyData, setCompanyData] = useState<CompanyData | null>(null)
  const [showReceitaForm, setShowReceitaForm] = useState(false)
  const [showDespesaForm, setShowDespesaForm] = useState(false)

  const [novaReceita, setNovaReceita] = useState({
    descricao: "",
    valor: "",
    categoria: "",
    data: new Date().toISOString().split("T")[0],
    conta: "",
    departamento: "",
    cliente: "",
    notaFiscal: "",
  })

  const [novaDespesa, setNovaDespesa] = useState({
    descricao: "",
    valor: "",
    categoria: "",
    data: new Date().toISOString().split("T")[0],
    conta: "",
    departamento: "",
    fornecedor: "",
    notaFiscal: "",
  })

  useEffect(() => {
    checkAndResetMonthly()
    const data = getCompanyData()
    setCompanyData(data)
  }, [])

  const handleAddReceita = () => {
    if (!novaReceita.descricao || !novaReceita.valor || !novaReceita.categoria) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos obrigatórios",
        variant: "destructive",
      })
      return
    }

    addReceita({
      descricao: novaReceita.descricao,
      valor: Number.parseFloat(novaReceita.valor),
      categoria: novaReceita.categoria,
      data: novaReceita.data,
      conta: novaReceita.conta,
      departamento: novaReceita.departamento,
      cliente: novaReceita.cliente,
      notaFiscal: novaReceita.notaFiscal,
    })

    toast({
      title: "Receita adicionada",
      description: "A receita foi registrada com sucesso",
    })

    setNovaReceita({
      descricao: "",
      valor: "",
      categoria: "",
      data: new Date().toISOString().split("T")[0],
      conta: "",
      departamento: "",
      cliente: "",
      notaFiscal: "",
    })
    setShowReceitaForm(false)
    setCompanyData(getCompanyData())
  }

  const handleAddDespesa = () => {
    if (!novaDespesa.descricao || !novaDespesa.valor || !novaDespesa.categoria) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos obrigatórios",
        variant: "destructive",
      })
      return
    }

    addDespesa({
      descricao: novaDespesa.descricao,
      valor: Number.parseFloat(novaDespesa.valor),
      categoria: novaDespesa.categoria,
      data: novaDespesa.data,
      conta: novaDespesa.conta,
      departamento: novaDespesa.departamento,
      fornecedor: novaDespesa.fornecedor,
      notaFiscal: novaDespesa.notaFiscal,
    })

    toast({
      title: "Despesa adicionada",
      description: "A despesa foi registrada com sucesso",
    })

    setNovaDespesa({
      descricao: "",
      valor: "",
      categoria: "",
      data: new Date().toISOString().split("T")[0],
      conta: "",
      departamento: "",
      fornecedor: "",
      notaFiscal: "",
    })
    setShowDespesaForm(false)
    setCompanyData(getCompanyData())
  }

  const handleDeleteReceita = (id: string) => {
    deleteReceita(id)
    toast({
      title: "Receita removida",
      description: "A receita foi excluída com sucesso",
    })
    setCompanyData(getCompanyData())
  }

  const handleDeleteDespesa = (id: string) => {
    deleteDespesa(id)
    toast({
      title: "Despesa removida",
      description: "A despesa foi excluída com sucesso",
    })
    setCompanyData(getCompanyData())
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

  // Verificar se a empresa está configurada
  if (!companyData.razaoSocial || !companyData.cnpj) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen">
          <Card className="max-w-md w-full">
            <CardHeader className="text-center">
              <Building2 className="w-12 h-12 mx-auto mb-4 text-primary" />
              <CardTitle>Configure sua Empresa</CardTitle>
              <CardDescription>
                Você precisa configurar os dados da sua empresa antes de usar o painel corporativo
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" onClick={() => router.push("/corporativo/configuracoes")}>
                <Settings className="w-4 h-4 mr-2" />
                Configurar Empresa
              </Button>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    )
  }

  const saldo = getSaldoCorporativo()
  const totalReceitas = companyData.receitas.reduce((sum, r) => sum + r.valor, 0)
  const totalDespesas = companyData.despesas.reduce((sum, d) => sum + d.valor, 0)
  const lucro = totalReceitas - totalDespesas
  const margemLucro = totalReceitas > 0 ? (lucro / totalReceitas) * 100 : 0

  // Calcular estatísticas por departamento
  const estatisticasPorDepartamento = companyData.departamentos.map((dept) => {
    const receitasDept = companyData.receitas
      .filter((r) => r.departamento === dept.nome)
      .reduce((sum, r) => sum + r.valor, 0)
    const despesasDept = companyData.despesas
      .filter((d) => d.departamento === dept.nome)
      .reduce((sum, d) => sum + d.valor, 0)
    const utilizacaoOrcamento = dept.orcamento > 0 ? (despesasDept / dept.orcamento) * 100 : 0

    return {
      nome: dept.nome,
      receitas: receitasDept,
      despesas: despesasDept,
      orcamento: dept.orcamento,
      utilizacao: utilizacaoOrcamento,
      status: utilizacaoOrcamento > 100 ? "danger" : utilizacaoOrcamento > 80 ? "warning" : "ok",
    }
  })

  // Alertas automáticos
  const alertas = []
  if (margemLucro < 10) {
    alertas.push({
      tipo: "warning",
      mensagem: "Margem de lucro abaixo do ideal (< 10%)",
    })
  }
  if (saldo < companyData.orcamento.reservaEmergencia) {
    alertas.push({
      tipo: "danger",
      mensagem: "Saldo abaixo da reserva de emergência",
    })
  }
  estatisticasPorDepartamento.forEach((dept) => {
    if (dept.status === "danger") {
      alertas.push({
        tipo: "danger",
        mensagem: `Departamento ${dept.nome} excedeu o orçamento`,
      })
    }
  })

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">{companyData.nomeFantasia || "Painel Corporativo"}</h1>
            <p className="text-muted-foreground">{companyData.razaoSocial}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.push("/corporativo/relatorios")}>
              <FileText className="w-4 h-4 mr-2" />
              Relatórios
            </Button>
            <Button onClick={() => router.push("/corporativo/configuracoes")}>
              <Settings className="w-4 h-4 mr-2" />
              Configurações
            </Button>
          </div>
        </div>

        {/* Resumo Financeiro */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Saldo Total</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">R$ {saldo.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</div>
              <p className="text-xs text-muted-foreground">Caixa + Contas Bancárias</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Receitas</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                R$ {totalReceitas.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground">{companyData.receitas.length} transações</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Despesas</CardTitle>
              <TrendingDown className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                R$ {totalDespesas.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground">{companyData.despesas.length} transações</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Margem de Lucro</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${margemLucro > 0 ? "text-green-600" : "text-red-600"}`}>
                {margemLucro.toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground">
                Lucro: R$ {lucro.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {/* Alertas */}
            {alertas.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-orange-500" />
                    Alertas
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {alertas.map((alerta, index) => (
                    <div
                      key={index}
                      className={`p-3 rounded-lg ${
                        alerta.tipo === "danger" ? "bg-red-50 dark:bg-red-950" : "bg-orange-50 dark:bg-orange-950"
                      }`}
                    >
                      <p
                        className={`text-sm ${
                          alerta.tipo === "danger"
                            ? "text-red-700 dark:text-red-300"
                            : "text-orange-700 dark:text-orange-300"
                        }`}
                      >
                        {alerta.mensagem}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Análise por Departamento */}
            <Card>
              <CardHeader>
                <CardTitle>Análise por Departamento</CardTitle>
                <CardDescription>Utilização de orçamento e desempenho</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {estatisticasPorDepartamento.map((dept) => (
                  <div key={dept.nome} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{dept.nome}</p>
                        <p className="text-sm text-muted-foreground">
                          R$ {dept.despesas.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} de R${" "}
                          {dept.orcamento.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                      <div className="text-right">
                        <p
                          className={`font-bold ${
                            dept.status === "danger"
                              ? "text-red-600"
                              : dept.status === "warning"
                                ? "text-orange-600"
                                : "text-green-600"
                          }`}
                        >
                          {dept.utilizacao.toFixed(0)}%
                        </p>
                      </div>
                    </div>
                    <Progress
                      value={Math.min(dept.utilizacao, 100)}
                      className={
                        dept.status === "danger"
                          ? "[&>div]:bg-red-600"
                          : dept.status === "warning"
                            ? "[&>div]:bg-orange-600"
                            : "[&>div]:bg-green-600"
                      }
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Receitas */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Receitas</CardTitle>
                    <CardDescription>Entradas de recursos da empresa</CardDescription>
                  </div>
                  <Button onClick={() => setShowReceitaForm(!showReceitaForm)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Nova Receita
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {showReceitaForm && (
                  <Card className="p-4 bg-accent">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Descrição *</Label>
                        <Input
                          value={novaReceita.descricao}
                          onChange={(e) => setNovaReceita({ ...novaReceita, descricao: e.target.value })}
                          placeholder="Ex: Venda de produtos"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Valor *</Label>
                        <Input
                          type="number"
                          value={novaReceita.valor}
                          onChange={(e) => setNovaReceita({ ...novaReceita, valor: e.target.value })}
                          placeholder="0.00"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Categoria *</Label>
                        <Select
                          value={novaReceita.categoria}
                          onValueChange={(v) => setNovaReceita({ ...novaReceita, categoria: v })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent>
                            {companyData.categoriasReceita.map((cat) => (
                              <SelectItem key={cat} value={cat}>
                                {cat}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Data</Label>
                        <Input
                          type="date"
                          value={novaReceita.data}
                          onChange={(e) => setNovaReceita({ ...novaReceita, data: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Departamento</Label>
                        <Select
                          value={novaReceita.departamento}
                          onValueChange={(v) => setNovaReceita({ ...novaReceita, departamento: v })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent>
                            {companyData.departamentos.map((dept) => (
                              <SelectItem key={dept.nome} value={dept.nome}>
                                {dept.nome}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Cliente</Label>
                        <Input
                          value={novaReceita.cliente}
                          onChange={(e) => setNovaReceita({ ...novaReceita, cliente: e.target.value })}
                          placeholder="Nome do cliente"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <div className="flex gap-2">
                          <Button onClick={handleAddReceita} className="flex-1">
                            Adicionar Receita
                          </Button>
                          <Button variant="outline" onClick={() => setShowReceitaForm(false)}>
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                )}

                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {companyData.receitas.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">Nenhuma receita registrada</p>
                  ) : (
                    companyData.receitas.slice(0, 10).map((receita) => (
                      <div key={receita.id} className="flex items-center justify-between p-3 rounded-lg border">
                        <div className="flex-1">
                          <p className="font-medium">{receita.descricao}</p>
                          <p className="text-sm text-muted-foreground">
                            {receita.categoria} • {new Date(receita.data).toLocaleDateString("pt-BR")}
                            {receita.departamento && ` • ${receita.departamento}`}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-green-600">
                            R$ {receita.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                          </span>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteReceita(receita.id)}>
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Despesas */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Despesas</CardTitle>
                    <CardDescription>Saídas de recursos da empresa</CardDescription>
                  </div>
                  <Button variant="outline" onClick={() => setShowDespesaForm(!showDespesaForm)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Nova Despesa
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {showDespesaForm && (
                  <Card className="p-4 bg-accent">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Descrição *</Label>
                        <Input
                          value={novaDespesa.descricao}
                          onChange={(e) => setNovaDespesa({ ...novaDespesa, descricao: e.target.value })}
                          placeholder="Ex: Compra de material"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Valor *</Label>
                        <Input
                          type="number"
                          value={novaDespesa.valor}
                          onChange={(e) => setNovaDespesa({ ...novaDespesa, valor: e.target.value })}
                          placeholder="0.00"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Categoria *</Label>
                        <Select
                          value={novaDespesa.categoria}
                          onValueChange={(v) => setNovaDespesa({ ...novaDespesa, categoria: v })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent>
                            {companyData.categoriasDespesa.map((cat) => (
                              <SelectItem key={cat} value={cat}>
                                {cat}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Data</Label>
                        <Input
                          type="date"
                          value={novaDespesa.data}
                          onChange={(e) => setNovaDespesa({ ...novaDespesa, data: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Departamento</Label>
                        <Select
                          value={novaDespesa.departamento}
                          onValueChange={(v) => setNovaDespesa({ ...novaDespesa, departamento: v })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent>
                            {companyData.departamentos.map((dept) => (
                              <SelectItem key={dept.nome} value={dept.nome}>
                                {dept.nome}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Fornecedor</Label>
                        <Input
                          value={novaDespesa.fornecedor}
                          onChange={(e) => setNovaDespesa({ ...novaDespesa, fornecedor: e.target.value })}
                          placeholder="Nome do fornecedor"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <div className="flex gap-2">
                          <Button onClick={handleAddDespesa} className="flex-1">
                            Adicionar Despesa
                          </Button>
                          <Button variant="outline" onClick={() => setShowDespesaForm(false)}>
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                )}

                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {companyData.despesas.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">Nenhuma despesa registrada</p>
                  ) : (
                    companyData.despesas.slice(0, 10).map((despesa) => (
                      <div key={despesa.id} className="flex items-center justify-between p-3 rounded-lg border">
                        <div className="flex-1">
                          <p className="font-medium">{despesa.descricao}</p>
                          <p className="text-sm text-muted-foreground">
                            {despesa.categoria} • {new Date(despesa.data).toLocaleDateString("pt-BR")}
                            {despesa.departamento && ` • ${despesa.departamento}`}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-red-600">
                            R$ {despesa.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                          </span>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteDespesa(despesa.id)}>
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar direita */}
          <div className="space-y-6">
            {/* Calendário */}
            <CalendarWidget />

            {/* Informações da Empresa */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  Informações
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div>
                  <p className="text-muted-foreground">CNPJ</p>
                  <p className="font-medium">{companyData.cnpj}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Setor</p>
                  <p className="font-medium">{companyData.setor}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Regime Tributário</p>
                  <p className="font-medium">{companyData.regimeTributario}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Funcionários</p>
                  <p className="font-medium">{companyData.funcionarios.length}</p>
                </div>
              </CardContent>
            </Card>

            {/* Saúde Financeira */}
            <Card>
              <CardHeader>
                <CardTitle>Saúde Financeira</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Liquidez</span>
                  {saldo > totalDespesas ? (
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-600" />
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Margem de Lucro</span>
                  {margemLucro > 10 ? (
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-orange-600" />
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Reserva de Emergência</span>
                  {saldo >= companyData.orcamento.reservaEmergencia ? (
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-600" />
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
