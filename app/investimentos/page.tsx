"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DashboardLayout } from "@/components/dashboard-layout"
import { calculateCompoundInterest } from "@/lib/finance-utils"
import { DollarSign, Calendar, Percent, BarChart3 } from "lucide-react"

export default function InvestimentosPage() {
  const [level, setLevel] = useState<"iniciante" | "intermediario" | "avancado">("iniciante")
  const [simulation, setSimulation] = useState({
    principal: "",
    monthly: "",
    rate: "",
    years: "",
  })
  const [result, setResult] = useState<any>(null)

  const handleSimulate = () => {
    const data = calculateCompoundInterest(
      Number.parseFloat(simulation.principal) || 0,
      Number.parseFloat(simulation.monthly) || 0,
      Number.parseFloat(simulation.rate) || 0,
      Number.parseInt(simulation.years) || 1,
    )
    setResult(data)
  }

  const investmentLevels = {
    iniciante: {
      title: "Iniciante",
      description: "Começando a investir",
      options: [
        {
          name: "Tesouro Direto",
          description: "Investimento mais seguro. Ideal para começar.",
          return: "100% CDI (~13% ao ano)",
          risk: "Muito Baixo",
          minimum: "R$ 30",
        },
        {
          name: "CDB",
          description: "Certificado de Depósito Bancário protegido pelo FGC.",
          return: "100-120% CDI",
          risk: "Baixo",
          minimum: "R$ 1.000",
        },
        {
          name: "Poupança",
          description: "Mais tradicional, mas com retorno menor.",
          return: "~7% ao ano",
          risk: "Muito Baixo",
          minimum: "Qualquer valor",
        },
      ],
    },
    intermediario: {
      title: "Intermediário",
      description: "Já tem experiência e quer diversificar",
      options: [
        {
          name: "Fundos Imobiliários",
          description: "Receba aluguel mensal de imóveis.",
          return: "8-12% ao ano + valorização",
          risk: "Médio",
          minimum: "R$ 100-500",
        },
        {
          name: "Ações",
          description: "Invista em empresas e participe dos lucros.",
          return: "Variável (10-20% ao ano)",
          risk: "Alto",
          minimum: "R$ 100",
        },
        {
          name: "LCI / LCA",
          description: "Isento de IR, ligado a imóveis ou agronegócio.",
          return: "85-95% CDI",
          risk: "Baixo",
          minimum: "R$ 5.000",
        },
      ],
    },
    avancado: {
      title: "Avançado",
      description: "Busca maximizar retornos",
      options: [
        {
          name: "Day Trade",
          description: "Operações de compra e venda no mesmo dia.",
          return: "Variável (alto risco)",
          risk: "Muito Alto",
          minimum: "R$ 1.000+",
        },
        {
          name: "Opções",
          description: "Contratos de direito de compra/venda.",
          return: "Variável",
          risk: "Muito Alto",
          minimum: "R$ 500",
        },
        {
          name: "Criptomoedas",
          description: "Investimento em moedas digitais.",
          return: "Altamente variável",
          risk: "Muito Alto",
          minimum: "R$ 50",
        },
      ],
    },
  }

  const currentLevel = investmentLevels[level]

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Investimentos</h1>
          <p className="text-muted-foreground">Aprenda a fazer seu dinheiro trabalhar por você</p>
        </div>

        {/* Level Selector */}
        <div className="grid grid-cols-3 gap-4">
          {Object.entries(investmentLevels).map(([key, data]) => (
            <Card
              key={key}
              className={`cursor-pointer transition-all ${
                level === key ? "border-primary bg-primary/5" : "hover:border-primary/50"
              }`}
              onClick={() => setLevel(key as any)}
            >
              <CardContent className="pt-6 text-center">
                <h3 className="font-semibold mb-1">{data.title}</h3>
                <p className="text-sm text-muted-foreground">{data.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Investment Options */}
        <div>
          <h2 className="text-2xl font-bold mb-4">Opções para {currentLevel.title}</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {currentLevel.options.map((option) => (
              <Card key={option.name}>
                <CardHeader>
                  <CardTitle className="text-lg">{option.name}</CardTitle>
                  <CardDescription>{option.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Retorno esperado:</span>
                    <span className="font-semibold text-primary">{option.return}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Risco:</span>
                    <span
                      className={`font-semibold ${
                        option.risk.includes("Muito Alto")
                          ? "text-red-500"
                          : option.risk.includes("Alto")
                            ? "text-orange-500"
                            : option.risk.includes("Médio")
                              ? "text-yellow-500"
                              : "text-green-500"
                      }`}
                    >
                      {option.risk}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Investimento mínimo:</span>
                    <span className="font-semibold">{option.minimum}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Simulator */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              Simulador de Juros Compostos
            </CardTitle>
            <CardDescription>Veja quanto seu dinheiro pode crescer ao longo do tempo</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <Label htmlFor="principal">Valor Inicial (R$)</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="principal"
                    type="number"
                    placeholder="0"
                    value={simulation.principal}
                    onChange={(e) => setSimulation({ ...simulation, principal: e.target.value })}
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="monthly">Aporte Mensal (R$)</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="monthly"
                    type="number"
                    placeholder="0"
                    value={simulation.monthly}
                    onChange={(e) => setSimulation({ ...simulation, monthly: e.target.value })}
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="rate">Taxa Anual (%)</Label>
                <div className="relative">
                  <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="rate"
                    type="number"
                    step="0.1"
                    placeholder="0"
                    value={simulation.rate}
                    onChange={(e) => setSimulation({ ...simulation, rate: e.target.value })}
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="years">Anos</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="years"
                    type="number"
                    placeholder="0"
                    value={simulation.years}
                    onChange={(e) => setSimulation({ ...simulation, years: e.target.value })}
                    className="pl-9"
                  />
                </div>
              </div>
            </div>

            <Button onClick={handleSimulate} size="lg" className="w-full">
              Simular Investimento
            </Button>

            {result && (
              <div className="grid gap-4 md:grid-cols-3 p-4 bg-primary/5 rounded-lg border border-primary/20">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Valor Final</p>
                  <p className="text-2xl font-bold text-primary">
                    R$ {result.finalValue.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Investido</p>
                  <p className="text-2xl font-bold">
                    R$ {result.totalInvested.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Rendimento</p>
                  <p className="text-2xl font-bold text-green-500">
                    R$ {result.totalInterest.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Educational Content */}
        <Card>
          <CardHeader>
            <CardTitle>Dicas para Investir com Segurança</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-2">1. Crie uma Reserva de Emergência</h4>
                <p className="text-sm text-muted-foreground">
                  Antes de investir, tenha 6 meses de despesas guardados em aplicações de liquidez diária.
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-2">2. Diversifique</h4>
                <p className="text-sm text-muted-foreground">
                  Não coloque todos os ovos na mesma cesta. Diversifique entre diferentes tipos de investimentos.
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-2">3. Pense no Longo Prazo</h4>
                <p className="text-sm text-muted-foreground">
                  Os melhores retornos vêm com o tempo. Evite resgatar seus investimentos cedo demais.
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-2">4. Estude Sempre</h4>
                <p className="text-sm text-muted-foreground">
                  Educação financeira é essencial. Quanto mais você aprende, melhores decisões toma.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
