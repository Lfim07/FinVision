"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DashboardLayout } from "@/components/dashboard-layout"
import { getFinancialData } from "@/lib/storage"
import { calculateBudget, calculateMonthlyTotal, getFinancialScore } from "@/lib/finance-utils"
import { MessageSquare, Send, Bot, User } from "lucide-react"

interface Message {
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

export default function AssistentePage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Mensagem de boas-vindas
    setMessages([
      {
        role: "assistant",
        content:
          "Olá! Sou seu assistente financeiro inteligente. Posso ajudá-lo com dúvidas sobre seus gastos, investimentos, metas e muito mais. Como posso ajudar hoje?",
        timestamp: new Date(),
      },
    ])
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const generateResponse = (question: string): string => {
    const data = getFinancialData()
    const budget = calculateBudget(data.salary)
    const expenses = calculateMonthlyTotal(data.transactions, "expense")
    const income = calculateMonthlyTotal(data.transactions, "income")
    const balance = data.salary + income - expenses
    const score = getFinancialScore(data.salary, expenses, balance)

    const lowerQuestion = question.toLowerCase()

    // Análise de padrões na pergunta
    if (lowerQuestion.includes("quanto") && (lowerQuestion.includes("gastei") || lowerQuestion.includes("gasto"))) {
      const totalExpenses = expenses.toLocaleString("pt-BR", { minimumFractionDigits: 2 })
      const percentage = ((expenses / data.salary) * 100).toFixed(1)
      return `Você gastou R$ ${totalExpenses} este mês, o que representa ${percentage}% do seu salário de R$ ${data.salary.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}. ${
        expenses > (budget.necessities + budget.wants)
          ? "Você está gastando mais do que o recomendado pelo método 50/30/20. Tente reduzir seus gastos com lazer e compras."
          : "Seus gastos estão dentro do esperado!"
      }`
    }

    if (lowerQuestion.includes("saldo") || lowerQuestion.includes("sobrou") || lowerQuestion.includes("disponível")) {
      return `Seu saldo disponível este mês é de R$ ${balance.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}. ${
        balance > budget.savings
          ? "Ótimo! Você tem dinheiro suficiente para atingir sua meta de poupança de 20%."
          : "Cuidado! Seu saldo está abaixo da meta de economia. Tente reduzir gastos não essenciais."
      }`
    }

    if (lowerQuestion.includes("investir") || lowerQuestion.includes("investimento")) {
      const canInvest = balance > budget.savings
      return `${
        canInvest
          ? `Com seu saldo atual de R$ ${balance.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}, você pode investir! Recomendo começar com o Tesouro Direto ou CDB se você é iniciante. Eles são seguros e têm boa rentabilidade.`
          : `No momento, é melhor focar em reduzir gastos e criar uma reserva de emergência antes de investir. Tente economizar ao menos 20% do seu salário primeiro.`
      }`
    }

    if (
      lowerQuestion.includes("economia") ||
      lowerQuestion.includes("economizar") ||
      lowerQuestion.includes("poupar")
    ) {
      const saved = balance
      const savingsGoal = budget.savings
      return `Sua meta de economia é de R$ ${savingsGoal.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} (20% do salário). Atualmente você tem R$ ${saved.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} disponível. ${
        saved >= savingsGoal
          ? "Parabéns! Você está atingindo sua meta!"
          : `Faltam R$ ${(savingsGoal - saved).toLocaleString("pt-BR", { minimumFractionDigits: 2 })} para atingir sua meta. Dica: Revise seus gastos com lazer e entretenimento.`
      }`
    }

    if (lowerQuestion.includes("nota") || lowerQuestion.includes("score") || lowerQuestion.includes("avaliação")) {
      return `Sua nota financeira é ${score.score}/100 - ${score.level}. ${score.message}`
    }

    if (lowerQuestion.includes("meta") || lowerQuestion.includes("objetivo")) {
      if (data.goals.length === 0) {
        return "Você ainda não criou nenhuma meta financeira. Que tal criar uma? Acesse a seção de Metas e defina seus objetivos!"
      }
      const nextGoal = data.goals[0]
      const remaining = nextGoal.target - nextGoal.current
      return `Sua próxima meta é "${nextGoal.title}" no valor de R$ ${nextGoal.target.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}. Você já tem R$ ${nextGoal.current.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} e faltam R$ ${remaining.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}. Continue assim!`
    }

    if (lowerQuestion.includes("cartão") || lowerQuestion.includes("credito") || lowerQuestion.includes("crédito")) {
      const creditTransactions = data.transactions.filter((t) => t.paymentMethod === "Crédito")
      const creditTotal = creditTransactions.reduce((sum, t) => sum + t.amount, 0)
      return `Você gastou R$ ${creditTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} no cartão de crédito este mês em ${creditTransactions.length} transações. ${
        creditTotal > budget.wants
          ? "Atenção! Seus gastos no crédito estão altos. Tente usar mais débito ou PIX para ter melhor controle."
          : "Seus gastos no cartão estão controlados!"
      }`
    }

    if (lowerQuestion.includes("categoria") && (lowerQuestion.includes("maior") || lowerQuestion.includes("mais"))) {
      const byCategory: Record<string, number> = {}
      data.transactions
        .filter((t) => t.type === "expense")
        .forEach((t) => {
          byCategory[t.category] = (byCategory[t.category] || 0) + t.amount
        })
      const topCategory = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0]
      if (topCategory) {
        return `Sua maior categoria de gastos é "${topCategory[0]}" com R$ ${topCategory[1].toLocaleString("pt-BR", { minimumFractionDigits: 2 })}. ${
          topCategory[1] > budget.wants ? "Considere reduzir gastos nesta categoria." : "Parece estar sob controle!"
        }`
      }
    }

    // Respostas gerais
    const responses = [
      "Essa é uma ótima pergunta! Baseado nos seus dados, recomendo que você foque em manter seus gastos dentro do método 50/30/20: 50% necessidades, 30% desejos, 20% poupança.",
      "Para te ajudar melhor, posso analisar suas transações, calcular sua saúde financeira e sugerir investimentos adequados ao seu perfil. O que você gostaria de saber especificamente?",
      'Posso te ajudar com informações sobre seus gastos, saldo disponível, metas financeiras, investimentos e muito mais. Faça perguntas específicas como "Quanto gastei este mês?" ou "Como posso economizar mais?"',
      `Com base na sua situação financeira atual (nota ${score.score}/100), sugiro que você ${
        score.score < 60
          ? "revise seus gastos urgentemente e tente cortar despesas desnecessárias"
          : score.score < 80
            ? "mantenha o bom trabalho e tente economizar um pouco mais"
            : "continue assim e considere aumentar seus investimentos"
      }.`,
    ]

    return responses[Math.floor(Math.random() * responses.length)]
  }

  const handleSend = () => {
    if (!input.trim()) return

    const userMessage: Message = {
      role: "user",
      content: input,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setLoading(true)

    // Simular delay de processamento
    setTimeout(() => {
      const response = generateResponse(input)
      const assistantMessage: Message = {
        role: "assistant",
        content: response,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, assistantMessage])
      setLoading(false)
    }, 1000)
  }

  const suggestions = [
    "Quanto gastei este mês?",
    "Qual meu saldo disponível?",
    "Como posso economizar mais?",
    "Devo investir agora?",
    "Qual minha nota financeira?",
    "Quanto gastei no cartão?",
  ]

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Assistente Financeiro IA</h1>
          <p className="text-muted-foreground">Tire suas dúvidas sobre suas finanças</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Chat Area */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-primary" />
                Chat com IA
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Messages */}
                <div className="h-[500px] overflow-y-auto space-y-4 p-4 bg-muted/30 rounded-lg">
                  {messages.map((message, index) => (
                    <div
                      key={index}
                      className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : "flex-row"}`}
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                          message.role === "user" ? "bg-primary" : "bg-secondary"
                        }`}
                      >
                        {message.role === "user" ? (
                          <User className="w-5 h-5 text-primary-foreground" />
                        ) : (
                          <Bot className="w-5 h-5" />
                        )}
                      </div>
                      <div className={`max-w-[80%] ${message.role === "user" ? "text-right" : "text-left"}`}>
                        <div
                          className={`inline-block p-3 rounded-lg ${
                            message.role === "user" ? "bg-primary text-primary-foreground" : "bg-background border"
                          }`}
                        >
                          <p className="text-sm leading-relaxed">{message.content}</p>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {message.timestamp.toLocaleTimeString("pt-BR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                  {loading && (
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                        <Bot className="w-5 h-5" />
                      </div>
                      <div className="bg-background border p-3 rounded-lg">
                        <div className="flex gap-1">
                          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
                          <div
                            className="w-2 h-2 bg-primary rounded-full animate-bounce"
                            style={{ animationDelay: "0.1s" }}
                          />
                          <div
                            className="w-2 h-2 bg-primary rounded-full animate-bounce"
                            style={{ animationDelay: "0.2s" }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="flex gap-2">
                  <Input
                    placeholder="Digite sua pergunta..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSend()}
                    disabled={loading}
                  />
                  <Button onClick={handleSend} disabled={loading || !input.trim()}>
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Suggestions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Perguntas Sugeridas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {suggestions.map((suggestion, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="w-full justify-start text-left h-auto py-3 bg-transparent"
                  onClick={() => setInput(suggestion)}
                >
                  {suggestion}
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
