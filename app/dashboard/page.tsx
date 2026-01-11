"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, Wallet, Target, AlertCircle, TrendingDown, DollarSign, BarChart3, Loader2 } from "lucide-react"
import { getFinancialData } from "@/lib/storage"
import { calculateBudget, calculateMonthlyTotal, generateAIInsight, getFinancialScore } from "@/lib/finance-utils"
import { DashboardLayout } from "@/components/dashboard-layout"
import { ExpenseChart } from "@/components/expense-chart"
import { QuickAddTransaction } from "@/components/quick-add-transaction"
import { SalarySetup } from "@/components/salary-setup"
import { InstallPWA } from "@/components/install-pwa"
import { CalendarWidget } from "@/components/calendar-widget"

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [financialData, setFinancialData] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    console.log("[v0] Dashboard useEffect triggered")

    const userData = localStorage.getItem("finvision_user")
    console.log("[v0] User data from localStorage:", userData)

    if (!userData) {
      console.log("[v0] No user found, redirecting to login")
      router.push("/login")
      return
    }

    const parsedUser = JSON.parse(userData)
    console.log("[v0] User authenticated:", parsedUser)
    setUser(parsedUser)

    const data = getFinancialData()
    console.log("[v0] Financial data loaded:", data)
    setFinancialData(data)

    setIsLoading(false)
  }, [router])

  const loadFinancialData = () => {
    console.log("[v0] Reloading financial data...")
    const data = getFinancialData()
    setFinancialData(data)
  }

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Carregando seu dashboard...</p>
        </div>
      </div>
    )
  }

  // If not authenticated, show nothing (will redirect)
  if (!user || !financialData) {
    return null
  }

  // Show salary setup if needed
  if (financialData.salary === 0) {
    return (
      <DashboardLayout>
        <SalarySetup onComplete={loadFinancialData} />
      </DashboardLayout>
    )
  }

  const budget = calculateBudget(financialData.salary)
  const totalExpenses = calculateMonthlyTotal(financialData.transactions, "expense")
  const totalIncome = calculateMonthlyTotal(financialData.transactions, "income")
  const currentBalance = financialData.salary + totalIncome - totalExpenses
  const aiInsight = generateAIInsight(financialData)
  const financialScore = getFinancialScore(financialData.salary, totalExpenses, currentBalance)

  const necessitiesSpent = financialData.transactions
    .filter((t: any) => t.type === "expense" && ["Moradia", "Alimentação", "Transporte", "Saúde"].includes(t.category))
    .reduce((sum: number, t: any) => sum + t.amount, 0)

  const wantsSpent = financialData.transactions
    .filter(
      (t: any) => t.type === "expense" && ["Lazer", "Entretenimento", "Compras", "Restaurantes"].includes(t.category),
    )
    .reduce((sum: number, t: any) => sum + t.amount, 0)

  const savingsSpent = financialData.transactions
    .filter((t: any) => t.type === "expense" && ["Investimentos", "Poupança", "Reserva"].includes(t.category))
    .reduce((sum: number, t: any) => sum + t.amount, 0)

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Olá, {user.name}!</h1>
            <p className="text-muted-foreground">Aqui está sua visão financeira do mês</p>
          </div>
          <QuickAddTransaction onAdd={loadFinancialData} />
        </div>

        {/* Financial Score Card */}
        <Card className="border-primary bg-gradient-to-br from-primary/10 to-transparent">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Sua Nota Financeira</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold">{financialScore.score}</span>
                  <span className="text-2xl text-muted-foreground">/100</span>
                </div>
                <p className="text-sm font-medium text-primary mt-1">{financialScore.level}</p>
              </div>
              <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
                <TrendingUp className="w-10 h-10 text-primary" />
              </div>
            </div>
            <p className="text-sm">{financialScore.message}</p>
          </CardContent>
        </Card>

        {/* Main Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Salário</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                R$ {financialData.salary.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Renda mensal</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Gastos Totais</CardTitle>
              <TrendingDown className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                R$ {totalExpenses.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {((totalExpenses / financialData.salary) * 100).toFixed(1)}% do salário
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Saldo Atual</CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                R$ {currentBalance.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Disponível este mês</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Meta Economia</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                R$ {budget.savings.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground mt-1">20% do salário</p>
            </CardContent>
          </Card>
        </div>

        {/* 50/30/20 Budget Breakdown */}
        <div className="grid gap-4 md:grid-cols-3">
          {/* Necessidades - 50% */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Necessidades (50%)</CardTitle>
              <p className="text-sm text-muted-foreground">Moradia, alimentação, transporte</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Gasto</span>
                <span className="font-semibold">
                  R$ {necessitiesSpent.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </span>
              </div>
              <Progress value={(necessitiesSpent / budget.necessities) * 100} className="h-2" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Meta: R$ {budget.necessities.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
                <span>{((necessitiesSpent / budget.necessities) * 100).toFixed(0)}%</span>
              </div>
            </CardContent>
          </Card>

          {/* Desejos - 30% */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Desejos (30%)</CardTitle>
              <p className="text-sm text-muted-foreground">Lazer, entretenimento, compras</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Gasto</span>
                <span className="font-semibold">
                  R$ {wantsSpent.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </span>
              </div>
              <Progress value={(wantsSpent / budget.wants) * 100} className="h-2" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Meta: R$ {budget.wants.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
                <span>{((wantsSpent / budget.wants) * 100).toFixed(0)}%</span>
              </div>
            </CardContent>
          </Card>

          {/* Poupança - 20% */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Poupança (20%)</CardTitle>
              <p className="text-sm text-muted-foreground">Investimentos e reservas</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Economizado</span>
                <span className="font-semibold">
                  R$ {savingsSpent.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </span>
              </div>
              <Progress value={(savingsSpent / budget.savings) * 100} className="h-2" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Meta: R$ {budget.savings.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
                <span>{((savingsSpent / budget.savings) * 100).toFixed(0)}%</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Insight */}
        <Card className="border-primary/50 bg-primary/5">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-primary-foreground" />
              </div>
              <CardTitle>Insight Inteligente</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed">{aiInsight}</p>
          </CardContent>
        </Card>

        {/* Charts */}
        <div className="grid gap-4 md:grid-cols-2">
          <ExpenseChart transactions={financialData.transactions} />

          <CalendarWidget />
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/transacoes">
              <Button variant="outline" className="w-full justify-start bg-transparent" size="lg">
                <BarChart3 className="w-4 h-4 mr-2" />
                Ver Histórico
              </Button>
            </Link>
            <Link href="/metas">
              <Button variant="outline" className="w-full justify-start bg-transparent" size="lg">
                <Target className="w-4 h-4 mr-2" />
                Metas
              </Button>
            </Link>
            <Link href="/investimentos">
              <Button variant="outline" className="w-full justify-start bg-transparent" size="lg">
                <TrendingUp className="w-4 h-4 mr-2" />
                Investimentos
              </Button>
            </Link>
            <Link href="/assistente">
              <Button variant="outline" className="w-full justify-start bg-transparent" size="lg">
                <AlertCircle className="w-4 h-4 mr-2" />
                Assistente IA
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Últimas Transações</CardTitle>
              <Link href="/transacoes">
                <Button variant="ghost" size="sm">
                  Ver todas
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {financialData.transactions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>Nenhuma transação ainda</p>
                <p className="text-sm mt-2">Clique no botão + para adicionar sua primeira transação</p>
              </div>
            ) : (
              <div className="space-y-3">
                {financialData.transactions.slice(0, 5).map((transaction: any) => (
                  <div key={transaction.id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          transaction.type === "income" ? "bg-primary/10" : "bg-destructive/10"
                        }`}
                      >
                        {transaction.type === "income" ? (
                          <TrendingUp className="w-5 h-5 text-primary" />
                        ) : (
                          <TrendingDown className="w-5 h-5 text-destructive" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{transaction.description}</p>
                        <p className="text-sm text-muted-foreground">
                          {transaction.category} • {new Date(transaction.date).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-semibold ${transaction.type === "income" ? "text-primary" : "text-destructive"}`}
                    >
                      {transaction.type === "income" ? "+" : "-"}R${" "}
                      {transaction.amount.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <InstallPWA />
    </DashboardLayout>
  )
}
