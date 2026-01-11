"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { DashboardLayout } from "@/components/dashboard-layout"
import { getFinancialData, addGoal, updateGoal, deleteGoal } from "@/lib/storage"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Target, Plus, Trash2, TrendingUp, Calendar, DollarSign } from "lucide-react"
import type { Goal } from "@/lib/finance-utils"
import { useToast } from "@/hooks/use-toast"

export default function MetasPage() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [open, setOpen] = useState(false)
  const { toast } = useToast()
  const [formData, setFormData] = useState({
    title: "",
    target: "",
    current: "",
    deadline: "",
    category: "Viagem",
  })

  useEffect(() => {
    loadGoals()
  }, [])

  const loadGoals = () => {
    const data = getFinancialData()
    setGoals(data.goals)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    addGoal({
      title: formData.title,
      target: Number.parseFloat(formData.target),
      current: Number.parseFloat(formData.current) || 0,
      deadline: formData.deadline,
      category: formData.category,
    })

    toast({
      title: "Meta criada!",
      description: `Meta "${formData.title}" adicionada com sucesso`,
    })

    setFormData({
      title: "",
      target: "",
      current: "",
      deadline: "",
      category: "Viagem",
    })

    setOpen(false)
    loadGoals()
  }

  const handleAddValue = (id: string, amount: number) => {
    const goal = goals.find((g) => g.id === id)
    if (goal) {
      const newCurrent = goal.current + amount
      updateGoal(id, { current: Math.min(newCurrent, goal.target) })
      loadGoals()
      toast({
        title: "Progresso atualizado!",
        description: `R$ ${amount.toFixed(2)} adicionado à meta`,
      })
    }
  }

  const handleDelete = (id: string) => {
    if (confirm("Tem certeza que deseja excluir esta meta?")) {
      deleteGoal(id)
      loadGoals()
      toast({
        title: "Meta excluída",
        description: "A meta foi removida com sucesso",
      })
    }
  }

  const calculateMonthsRemaining = (deadline: string) => {
    const today = new Date()
    const target = new Date(deadline)
    const months = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24 * 30))
    return Math.max(0, months)
  }

  const calculateMonthlySavings = (goal: Goal) => {
    const remaining = goal.target - goal.current
    const months = calculateMonthsRemaining(goal.deadline)
    return months > 0 ? remaining / months : remaining
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Metas Financeiras</h1>
            <p className="text-muted-foreground">Defina e acompanhe seus objetivos</p>
          </div>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="gap-2">
                <Plus className="w-5 h-5" />
                Nova Meta
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Criar Nova Meta</DialogTitle>
                <DialogDescription>Defina um objetivo financeiro e acompanhe seu progresso</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Nome da Meta</Label>
                  <Input
                    id="title"
                    placeholder="Ex: Viagem para Europa"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="target">Valor Total (R$)</Label>
                    <Input
                      id="target"
                      type="number"
                      step="0.01"
                      placeholder="0,00"
                      value={formData.target}
                      onChange={(e) => setFormData({ ...formData, target: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="current">Valor Atual (R$)</Label>
                    <Input
                      id="current"
                      type="number"
                      step="0.01"
                      placeholder="0,00"
                      value={formData.current}
                      onChange={(e) => setFormData({ ...formData, current: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="deadline">Data Limite</Label>
                  <Input
                    id="deadline"
                    type="date"
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Categoria</Label>
                  <select
                    id="category"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background"
                  >
                    <option value="Viagem">Viagem</option>
                    <option value="Compra">Compra</option>
                    <option value="Educação">Educação</option>
                    <option value="Casa">Casa</option>
                    <option value="Veículo">Veículo</option>
                    <option value="Outros">Outros</option>
                  </select>
                </div>

                <Button type="submit" className="w-full">
                  Criar Meta
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Goals Grid */}
        {goals.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Target className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-medium mb-2">Nenhuma meta criada ainda</p>
              <p className="text-sm text-muted-foreground mb-4">
                Crie sua primeira meta financeira para começar a economizar
              </p>
              <Button onClick={() => setOpen(true)}>Criar Primeira Meta</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {goals.map((goal) => {
              const progress = (goal.current / goal.target) * 100
              const monthsRemaining = calculateMonthsRemaining(goal.deadline)
              const monthlySavings = calculateMonthlySavings(goal)
              const isCompleted = goal.current >= goal.target

              return (
                <Card key={goal.id} className={isCompleted ? "border-primary bg-primary/5" : ""}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Target className="w-5 h-5 text-primary" />
                          <span className="text-xs font-medium text-muted-foreground">{goal.category}</span>
                        </div>
                        <CardTitle className="text-xl">{goal.title}</CardTitle>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(goal.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-muted-foreground">Progresso</span>
                        <span className="font-semibold">{progress.toFixed(0)}%</span>
                      </div>
                      <Progress value={progress} className="h-3" />
                      <div className="flex justify-between text-xs text-muted-foreground mt-1">
                        <span>R$ {goal.current.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
                        <span>R$ {goal.target.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
                      </div>
                    </div>

                    {!isCompleted && (
                      <>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            <div>
                              <p className="text-xs text-muted-foreground">Faltam</p>
                              <p className="font-semibold">
                                {monthsRemaining} {monthsRemaining === 1 ? "mês" : "meses"}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4 text-muted-foreground" />
                            <div>
                              <p className="text-xs text-muted-foreground">Por mês</p>
                              <p className="font-semibold">R$ {monthlySavings.toFixed(0)}</p>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAddValue(goal.id, 50)}
                            className="flex-1"
                          >
                            +R$ 50
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAddValue(goal.id, 100)}
                            className="flex-1"
                          >
                            +R$ 100
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const value = prompt("Digite o valor a adicionar:")
                              if (value) handleAddValue(goal.id, Number.parseFloat(value))
                            }}
                            className="flex-1"
                          >
                            Outro
                          </Button>
                        </div>
                      </>
                    )}

                    {isCompleted && (
                      <div className="bg-primary/10 text-primary p-3 rounded-lg text-center">
                        <TrendingUp className="w-5 h-5 mx-auto mb-1" />
                        <p className="text-sm font-semibold">Meta Concluída!</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
