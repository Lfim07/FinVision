"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Building2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function CadastroEmpresaPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    companyName: "",
    cnpj: "",
    industry: "",
    employeeCount: "",
    adminName: "",
    adminEmail: "",
    adminPassword: "",
    confirmPassword: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    if (formData.adminPassword !== formData.confirmPassword) {
      toast({
        title: "Erro",
        description: "As senhas não coincidem",
        variant: "destructive",
      })
      setLoading(false)
      return
    }

    // Salvar dados da empresa
    const companyData = {
      id: Date.now().toString(),
      companyName: formData.companyName,
      cnpj: formData.cnpj,
      industry: formData.industry,
      employeeCount: Number.parseInt(formData.employeeCount),
      createdAt: new Date().toISOString(),
      employees: [],
      departments: [],
      transactions: [],
      balance: 0,
    }

    const userData = {
      email: formData.adminEmail,
      name: formData.adminName,
      plan: "corp",
      companyId: companyData.id,
      role: "admin",
      createdAt: new Date().toISOString(),
    }

    localStorage.setItem("finvision_company", JSON.stringify(companyData))
    localStorage.setItem("finvision_user", JSON.stringify(userData))

    setTimeout(() => {
      toast({
        title: "Empresa cadastrada!",
        description: "Bem-vindo ao FinVision Corporativo",
      })
      router.push("/corporativo")
    }, 1000)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background to-muted">
      <div className="w-full max-w-4xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para home
        </Link>

        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                <Building2 className="w-6 h-6 text-primary-foreground" />
              </div>
            </div>
            <CardTitle className="text-2xl">Cadastro Corporativo</CardTitle>
            <CardDescription>Configure sua empresa no FinVision</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Dados da Empresa */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg border-b pb-2">Dados da Empresa</h3>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Nome da Empresa *</Label>
                    <Input
                      id="companyName"
                      placeholder="Gelatteria & Co"
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cnpj">CNPJ *</Label>
                    <Input
                      id="cnpj"
                      placeholder="00.000.000/0000-00"
                      value={formData.cnpj}
                      onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="industry">Setor/Indústria *</Label>
                    <Input
                      id="industry"
                      placeholder="Alimentação"
                      value={formData.industry}
                      onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="employeeCount">Número de Funcionários *</Label>
                    <Input
                      id="employeeCount"
                      type="number"
                      placeholder="10"
                      value={formData.employeeCount}
                      onChange={(e) => setFormData({ ...formData, employeeCount: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Dados do Administrador */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg border-b pb-2">Administrador do Sistema</h3>

                <div className="space-y-2">
                  <Label htmlFor="adminName">Nome Completo *</Label>
                  <Input
                    id="adminName"
                    placeholder="João Silva"
                    value={formData.adminName}
                    onChange={(e) => setFormData({ ...formData, adminName: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="adminEmail">E-mail Corporativo *</Label>
                  <Input
                    id="adminEmail"
                    type="email"
                    placeholder="joao@gelatteria.com"
                    value={formData.adminEmail}
                    onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })}
                    required
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="adminPassword">Senha *</Label>
                    <Input
                      id="adminPassword"
                      type="password"
                      value={formData.adminPassword}
                      onChange={(e) => setFormData({ ...formData, adminPassword: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirmar Senha *</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Criando empresa..." : "Criar Conta Corporativa"}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                Já tem uma conta?{" "}
                <Link href="/login" className="text-primary hover:underline">
                  Fazer login
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
