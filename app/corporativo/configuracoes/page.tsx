"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Building2, MapPin, CreditCard, Users, TrendingUp, Target, FileText, Settings } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { getCompanyData, saveCompanyData, type CompanyData } from "@/lib/corporate-storage"

export default function CorporateSettingsPage() {
  const { toast } = useToast()
  const [companyData, setCompanyData] = useState<CompanyData | null>(null)
  const [activeTab, setActiveTab] = useState("dados-cadastrais")

  useEffect(() => {
    const data = getCompanyData()
    setCompanyData(data)
  }, [])

  const handleSave = () => {
    if (companyData) {
      saveCompanyData(companyData)
      toast({
        title: "Configurações salvas",
        description: "As informações da empresa foram atualizadas com sucesso.",
      })
    }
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Configurações Empresariais</h1>
            <p className="text-muted-foreground">Gerencie todas as informações da sua empresa</p>
          </div>
          <Button onClick={handleSave} size="lg">
            Salvar Alterações
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 lg:grid-cols-8">
            <TabsTrigger value="dados-cadastrais">
              <Building2 className="h-4 w-4 mr-2" />
              Cadastro
            </TabsTrigger>
            <TabsTrigger value="endereco">
              <MapPin className="h-4 w-4 mr-2" />
              Endereço
            </TabsTrigger>
            <TabsTrigger value="financeiro">
              <CreditCard className="h-4 w-4 mr-2" />
              Financeiro
            </TabsTrigger>
            <TabsTrigger value="funcionarios">
              <Users className="h-4 w-4 mr-2" />
              Funcionários
            </TabsTrigger>
            <TabsTrigger value="departamentos">
              <TrendingUp className="h-4 w-4 mr-2" />
              Departamentos
            </TabsTrigger>
            <TabsTrigger value="impostos">
              <FileText className="h-4 w-4 mr-2" />
              Impostos
            </TabsTrigger>
            <TabsTrigger value="orcamento">
              <Target className="h-4 w-4 mr-2" />
              Orçamento
            </TabsTrigger>
            <TabsTrigger value="categorias">
              <Settings className="h-4 w-4 mr-2" />
              Categorias
            </TabsTrigger>
          </TabsList>

          {/* Dados Cadastrais */}
          <TabsContent value="dados-cadastrais" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Dados Cadastrais da Empresa</CardTitle>
                <CardDescription>Informações básicas e legais da empresa</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="razao-social">Razão Social *</Label>
                    <Input
                      id="razao-social"
                      value={companyData.razaoSocial}
                      onChange={(e) => setCompanyData({ ...companyData, razaoSocial: e.target.value })}
                      placeholder="Nome completo da empresa"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nome-fantasia">Nome Fantasia *</Label>
                    <Input
                      id="nome-fantasia"
                      value={companyData.nomeFantasia}
                      onChange={(e) => setCompanyData({ ...companyData, nomeFantasia: e.target.value })}
                      placeholder="Nome comercial"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cnpj">CNPJ *</Label>
                    <Input
                      id="cnpj"
                      value={companyData.cnpj}
                      onChange={(e) => setCompanyData({ ...companyData, cnpj: e.target.value })}
                      placeholder="00.000.000/0000-00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="inscricao-estadual">Inscrição Estadual</Label>
                    <Input
                      id="inscricao-estadual"
                      value={companyData.inscricaoEstadual || ""}
                      onChange={(e) => setCompanyData({ ...companyData, inscricaoEstadual: e.target.value })}
                      placeholder="000.000.000.000"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="inscricao-municipal">Inscrição Municipal</Label>
                    <Input
                      id="inscricao-municipal"
                      value={companyData.inscricaoMunicipal || ""}
                      onChange={(e) => setCompanyData({ ...companyData, inscricaoMunicipal: e.target.value })}
                      placeholder="000000000"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="setor">Setor de Atuação *</Label>
                    <Select
                      value={companyData.setor}
                      onValueChange={(value) => setCompanyData({ ...companyData, setor: value })}
                    >
                      <SelectTrigger id="setor">
                        <SelectValue placeholder="Selecione o setor" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="alimentacao">Alimentação</SelectItem>
                        <SelectItem value="tecnologia">Tecnologia</SelectItem>
                        <SelectItem value="comercio">Comércio</SelectItem>
                        <SelectItem value="servicos">Serviços</SelectItem>
                        <SelectItem value="industria">Indústria</SelectItem>
                        <SelectItem value="saude">Saúde</SelectItem>
                        <SelectItem value="educacao">Educação</SelectItem>
                        <SelectItem value="construcao">Construção</SelectItem>
                        <SelectItem value="outro">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="regime-tributario">Regime Tributário *</Label>
                    <Select
                      value={companyData.regimeTributario}
                      onValueChange={(value) => setCompanyData({ ...companyData, regimeTributario: value })}
                    >
                      <SelectTrigger id="regime-tributario">
                        <SelectValue placeholder="Selecione o regime" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="simples">Simples Nacional</SelectItem>
                        <SelectItem value="presumido">Lucro Presumido</SelectItem>
                        <SelectItem value="real">Lucro Real</SelectItem>
                        <SelectItem value="mei">MEI</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="porte">Porte da Empresa</Label>
                    <Select
                      value={companyData.porte}
                      onValueChange={(value) => setCompanyData({ ...companyData, porte: value })}
                    >
                      <SelectTrigger id="porte">
                        <SelectValue placeholder="Selecione o porte" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mei">MEI</SelectItem>
                        <SelectItem value="micro">Microempresa</SelectItem>
                        <SelectItem value="pequena">Pequena</SelectItem>
                        <SelectItem value="media">Média</SelectItem>
                        <SelectItem value="grande">Grande</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="telefone">Telefone *</Label>
                    <Input
                      id="telefone"
                      value={companyData.telefone}
                      onChange={(e) => setCompanyData({ ...companyData, telefone: e.target.value })}
                      placeholder="(00) 0000-0000"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">E-mail Corporativo *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={companyData.email}
                      onChange={(e) => setCompanyData({ ...companyData, email: e.target.value })}
                      placeholder="contato@empresa.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="site">Site</Label>
                    <Input
                      id="site"
                      value={companyData.site || ""}
                      onChange={(e) => setCompanyData({ ...companyData, site: e.target.value })}
                      placeholder="www.empresa.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="data-abertura">Data de Abertura</Label>
                    <Input
                      id="data-abertura"
                      type="date"
                      value={companyData.dataAbertura || ""}
                      onChange={(e) => setCompanyData({ ...companyData, dataAbertura: e.target.value })}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Endereço */}
          <TabsContent value="endereco" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Endereço Comercial</CardTitle>
                <CardDescription>Localização física da empresa</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="cep">CEP *</Label>
                    <Input
                      id="cep"
                      value={companyData.endereco.cep}
                      onChange={(e) =>
                        setCompanyData({
                          ...companyData,
                          endereco: { ...companyData.endereco, cep: e.target.value },
                        })
                      }
                      placeholder="00000-000"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="logradouro">Logradouro *</Label>
                    <Input
                      id="logradouro"
                      value={companyData.endereco.logradouro}
                      onChange={(e) =>
                        setCompanyData({
                          ...companyData,
                          endereco: { ...companyData.endereco, logradouro: e.target.value },
                        })
                      }
                      placeholder="Rua, Avenida, etc"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="numero">Número *</Label>
                    <Input
                      id="numero"
                      value={companyData.endereco.numero}
                      onChange={(e) =>
                        setCompanyData({
                          ...companyData,
                          endereco: { ...companyData.endereco, numero: e.target.value },
                        })
                      }
                      placeholder="000"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="complemento">Complemento</Label>
                    <Input
                      id="complemento"
                      value={companyData.endereco.complemento || ""}
                      onChange={(e) =>
                        setCompanyData({
                          ...companyData,
                          endereco: { ...companyData.endereco, complemento: e.target.value },
                        })
                      }
                      placeholder="Sala, Bloco, etc"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bairro">Bairro *</Label>
                    <Input
                      id="bairro"
                      value={companyData.endereco.bairro}
                      onChange={(e) =>
                        setCompanyData({
                          ...companyData,
                          endereco: { ...companyData.endereco, bairro: e.target.value },
                        })
                      }
                      placeholder="Centro"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cidade">Cidade *</Label>
                    <Input
                      id="cidade"
                      value={companyData.endereco.cidade}
                      onChange={(e) =>
                        setCompanyData({
                          ...companyData,
                          endereco: { ...companyData.endereco, cidade: e.target.value },
                        })
                      }
                      placeholder="São Paulo"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="estado">Estado *</Label>
                    <Input
                      id="estado"
                      value={companyData.endereco.estado}
                      onChange={(e) =>
                        setCompanyData({
                          ...companyData,
                          endereco: { ...companyData.endereco, estado: e.target.value },
                        })
                      }
                      placeholder="SP"
                      maxLength={2}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pais">País *</Label>
                    <Input
                      id="pais"
                      value={companyData.endereco.pais}
                      onChange={(e) =>
                        setCompanyData({
                          ...companyData,
                          endereco: { ...companyData.endereco, pais: e.target.value },
                        })
                      }
                      placeholder="Brasil"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Configurações Financeiras */}
          <TabsContent value="financeiro" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Contas Bancárias</CardTitle>
                <CardDescription>Gerencie as contas bancárias da empresa</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {companyData.contasBancarias.map((conta, index) => (
                  <Card key={index} className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Banco</Label>
                        <Input
                          value={conta.banco}
                          onChange={(e) => {
                            const newContas = [...companyData.contasBancarias]
                            newContas[index].banco = e.target.value
                            setCompanyData({ ...companyData, contasBancarias: newContas })
                          }}
                          placeholder="Nome do banco"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Agência</Label>
                        <Input
                          value={conta.agencia}
                          onChange={(e) => {
                            const newContas = [...companyData.contasBancarias]
                            newContas[index].agencia = e.target.value
                            setCompanyData({ ...companyData, contasBancarias: newContas })
                          }}
                          placeholder="0000"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Conta</Label>
                        <Input
                          value={conta.conta}
                          onChange={(e) => {
                            const newContas = [...companyData.contasBancarias]
                            newContas[index].conta = e.target.value
                            setCompanyData({ ...companyData, contasBancarias: newContas })
                          }}
                          placeholder="00000-0"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Tipo</Label>
                        <Select
                          value={conta.tipo}
                          onValueChange={(value) => {
                            const newContas = [...companyData.contasBancarias]
                            newContas[index].tipo = value
                            setCompanyData({ ...companyData, contasBancarias: newContas })
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="corrente">Corrente</SelectItem>
                            <SelectItem value="poupanca">Poupança</SelectItem>
                            <SelectItem value="investimento">Investimento</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Saldo Inicial</Label>
                        <Input
                          type="number"
                          value={conta.saldoInicial}
                          onChange={(e) => {
                            const newContas = [...companyData.contasBancarias]
                            newContas[index].saldoInicial = Number.parseFloat(e.target.value)
                            setCompanyData({ ...companyData, contasBancarias: newContas })
                          }}
                          placeholder="0.00"
                        />
                      </div>
                      <div className="flex items-end">
                        <Button
                          variant="destructive"
                          onClick={() => {
                            const newContas = companyData.contasBancarias.filter((_, i) => i !== index)
                            setCompanyData({ ...companyData, contasBancarias: newContas })
                          }}
                        >
                          Remover
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
                <Button
                  onClick={() => {
                    const newConta = {
                      banco: "",
                      agencia: "",
                      conta: "",
                      tipo: "corrente",
                      saldoInicial: 0,
                    }
                    setCompanyData({
                      ...companyData,
                      contasBancarias: [...companyData.contasBancarias, newConta],
                    })
                  }}
                >
                  Adicionar Conta Bancária
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Formas de Pagamento</CardTitle>
                <CardDescription>Configure as formas de pagamento aceitas</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {companyData.formasPagamento.map((forma, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Input
                        value={forma}
                        onChange={(e) => {
                          const newFormas = [...companyData.formasPagamento]
                          newFormas[index] = e.target.value
                          setCompanyData({ ...companyData, formasPagamento: newFormas })
                        }}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          const newFormas = companyData.formasPagamento.filter((_, i) => i !== index)
                          setCompanyData({ ...companyData, formasPagamento: newFormas })
                        }}
                      >
                        ✕
                      </Button>
                    </div>
                  ))}
                </div>
                <Button
                  onClick={() => {
                    setCompanyData({
                      ...companyData,
                      formasPagamento: [...companyData.formasPagamento, ""],
                    })
                  }}
                >
                  Adicionar Forma de Pagamento
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Funcionários */}
          <TabsContent value="funcionarios" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Gestão de Funcionários</CardTitle>
                <CardDescription>Cadastre e gerencie os colaboradores da empresa</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {companyData.funcionarios.map((func, index) => (
                  <Card key={index} className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Nome Completo</Label>
                        <Input
                          value={func.nome}
                          onChange={(e) => {
                            const newFuncs = [...companyData.funcionarios]
                            newFuncs[index].nome = e.target.value
                            setCompanyData({ ...companyData, funcionarios: newFuncs })
                          }}
                          placeholder="Nome do funcionário"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>CPF</Label>
                        <Input
                          value={func.cpf}
                          onChange={(e) => {
                            const newFuncs = [...companyData.funcionarios]
                            newFuncs[index].cpf = e.target.value
                            setCompanyData({ ...companyData, funcionarios: newFuncs })
                          }}
                          placeholder="000.000.000-00"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Cargo</Label>
                        <Input
                          value={func.cargo}
                          onChange={(e) => {
                            const newFuncs = [...companyData.funcionarios]
                            newFuncs[index].cargo = e.target.value
                            setCompanyData({ ...companyData, funcionarios: newFuncs })
                          }}
                          placeholder="Cargo do funcionário"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Departamento</Label>
                        <Select
                          value={func.departamento}
                          onValueChange={(value) => {
                            const newFuncs = [...companyData.funcionarios]
                            newFuncs[index].departamento = value
                            setCompanyData({ ...companyData, funcionarios: newFuncs })
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue />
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
                        <Label>Salário Bruto</Label>
                        <Input
                          type="number"
                          value={func.salario}
                          onChange={(e) => {
                            const newFuncs = [...companyData.funcionarios]
                            newFuncs[index].salario = Number.parseFloat(e.target.value)
                            setCompanyData({ ...companyData, funcionarios: newFuncs })
                          }}
                          placeholder="0.00"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Data de Admissão</Label>
                        <Input
                          type="date"
                          value={func.dataAdmissao}
                          onChange={(e) => {
                            const newFuncs = [...companyData.funcionarios]
                            newFuncs[index].dataAdmissao = e.target.value
                            setCompanyData({ ...companyData, funcionarios: newFuncs })
                          }}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>E-mail</Label>
                        <Input
                          type="email"
                          value={func.email}
                          onChange={(e) => {
                            const newFuncs = [...companyData.funcionarios]
                            newFuncs[index].email = e.target.value
                            setCompanyData({ ...companyData, funcionarios: newFuncs })
                          }}
                          placeholder="email@empresa.com"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Telefone</Label>
                        <Input
                          value={func.telefone}
                          onChange={(e) => {
                            const newFuncs = [...companyData.funcionarios]
                            newFuncs[index].telefone = e.target.value
                            setCompanyData({ ...companyData, funcionarios: newFuncs })
                          }}
                          placeholder="(00) 00000-0000"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Status</Label>
                        <Select
                          value={func.status}
                          onValueChange={(value) => {
                            const newFuncs = [...companyData.funcionarios]
                            newFuncs[index].status = value
                            setCompanyData({ ...companyData, funcionarios: newFuncs })
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ativo">Ativo</SelectItem>
                            <SelectItem value="ferias">Férias</SelectItem>
                            <SelectItem value="afastado">Afastado</SelectItem>
                            <SelectItem value="demitido">Demitido</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Benefícios</Label>
                        <Textarea
                          value={func.beneficios || ""}
                          onChange={(e) => {
                            const newFuncs = [...companyData.funcionarios]
                            newFuncs[index].beneficios = e.target.value
                            setCompanyData({ ...companyData, funcionarios: newFuncs })
                          }}
                          placeholder="Vale transporte, Vale alimentação, Plano de saúde..."
                        />
                      </div>
                      <div className="md:col-span-2">
                        <Button
                          variant="destructive"
                          onClick={() => {
                            const newFuncs = companyData.funcionarios.filter((_, i) => i !== index)
                            setCompanyData({ ...companyData, funcionarios: newFuncs })
                          }}
                        >
                          Remover Funcionário
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
                <Button
                  onClick={() => {
                    const newFunc = {
                      nome: "",
                      cpf: "",
                      cargo: "",
                      departamento: companyData.departamentos[0]?.nome || "",
                      salario: 0,
                      dataAdmissao: new Date().toISOString().split("T")[0],
                      email: "",
                      telefone: "",
                      status: "ativo",
                      beneficios: "",
                    }
                    setCompanyData({
                      ...companyData,
                      funcionarios: [...companyData.funcionarios, newFunc],
                    })
                  }}
                >
                  Adicionar Funcionário
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Departamentos */}
          <TabsContent value="departamentos" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Departamentos</CardTitle>
                <CardDescription>Configure os departamentos e centros de custo</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {companyData.departamentos.map((dept, index) => (
                  <Card key={index} className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Nome do Departamento</Label>
                        <Input
                          value={dept.nome}
                          onChange={(e) => {
                            const newDepts = [...companyData.departamentos]
                            newDepts[index].nome = e.target.value
                            setCompanyData({ ...companyData, departamentos: newDepts })
                          }}
                          placeholder="Ex: Marketing, Vendas, TI..."
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Orçamento Mensal</Label>
                        <Input
                          type="number"
                          value={dept.orcamento}
                          onChange={(e) => {
                            const newDepts = [...companyData.departamentos]
                            newDepts[index].orcamento = Number.parseFloat(e.target.value)
                            setCompanyData({ ...companyData, departamentos: newDepts })
                          }}
                          placeholder="0.00"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Responsável</Label>
                        <Input
                          value={dept.responsavel}
                          onChange={(e) => {
                            const newDepts = [...companyData.departamentos]
                            newDepts[index].responsavel = e.target.value
                            setCompanyData({ ...companyData, departamentos: newDepts })
                          }}
                          placeholder="Nome do gestor"
                        />
                      </div>
                      <div className="flex items-end">
                        <Button
                          variant="destructive"
                          onClick={() => {
                            const newDepts = companyData.departamentos.filter((_, i) => i !== index)
                            setCompanyData({ ...companyData, departamentos: newDepts })
                          }}
                        >
                          Remover
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
                <Button
                  onClick={() => {
                    const newDept = {
                      nome: "",
                      orcamento: 0,
                      responsavel: "",
                    }
                    setCompanyData({
                      ...companyData,
                      departamentos: [...companyData.departamentos, newDept],
                    })
                  }}
                >
                  Adicionar Departamento
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Impostos */}
          <TabsContent value="impostos" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Configuração de Impostos</CardTitle>
                <CardDescription>Gerencie os impostos e tributos da empresa</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {companyData.impostos.map((imposto, index) => (
                  <Card key={index} className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Nome do Imposto</Label>
                        <Input
                          value={imposto.nome}
                          onChange={(e) => {
                            const newImpostos = [...companyData.impostos]
                            newImpostos[index].nome = e.target.value
                            setCompanyData({ ...companyData, impostos: newImpostos })
                          }}
                          placeholder="Ex: ICMS, ISS, PIS..."
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Alíquota (%)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={imposto.aliquota}
                          onChange={(e) => {
                            const newImpostos = [...companyData.impostos]
                            newImpostos[index].aliquota = Number.parseFloat(e.target.value)
                            setCompanyData({ ...companyData, impostos: newImpostos })
                          }}
                          placeholder="0.00"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Periodicidade</Label>
                        <Select
                          value={imposto.periodicidade}
                          onValueChange={(value) => {
                            const newImpostos = [...companyData.impostos]
                            newImpostos[index].periodicidade = value
                            setCompanyData({ ...companyData, impostos: newImpostos })
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="mensal">Mensal</SelectItem>
                            <SelectItem value="trimestral">Trimestral</SelectItem>
                            <SelectItem value="anual">Anual</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="md:col-span-3">
                        <Button
                          variant="destructive"
                          onClick={() => {
                            const newImpostos = companyData.impostos.filter((_, i) => i !== index)
                            setCompanyData({ ...companyData, impostos: newImpostos })
                          }}
                        >
                          Remover
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
                <Button
                  onClick={() => {
                    const newImposto = {
                      nome: "",
                      aliquota: 0,
                      periodicidade: "mensal",
                    }
                    setCompanyData({
                      ...companyData,
                      impostos: [...companyData.impostos, newImposto],
                    })
                  }}
                >
                  Adicionar Imposto
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Orçamento */}
          <TabsContent value="orcamento" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Planejamento Orçamentário</CardTitle>
                <CardDescription>Defina metas e orçamentos para a empresa</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Receita Meta Mensal</Label>
                    <Input
                      type="number"
                      value={companyData.orcamento.receitaMeta}
                      onChange={(e) =>
                        setCompanyData({
                          ...companyData,
                          orcamento: { ...companyData.orcamento, receitaMeta: Number.parseFloat(e.target.value) },
                        })
                      }
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Despesa Máxima Mensal</Label>
                    <Input
                      type="number"
                      value={companyData.orcamento.despesaMaxima}
                      onChange={(e) =>
                        setCompanyData({
                          ...companyData,
                          orcamento: { ...companyData.orcamento, despesaMaxima: Number.parseFloat(e.target.value) },
                        })
                      }
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Lucro Meta (%)</Label>
                    <Input
                      type="number"
                      value={companyData.orcamento.lucroMeta}
                      onChange={(e) =>
                        setCompanyData({
                          ...companyData,
                          orcamento: { ...companyData.orcamento, lucroMeta: Number.parseFloat(e.target.value) },
                        })
                      }
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Reserva de Emergência</Label>
                    <Input
                      type="number"
                      value={companyData.orcamento.reservaEmergencia}
                      onChange={(e) =>
                        setCompanyData({
                          ...companyData,
                          orcamento: { ...companyData.orcamento, reservaEmergencia: Number.parseFloat(e.target.value) },
                        })
                      }
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Categorias */}
          <TabsContent value="categorias" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Categorias de Receitas</CardTitle>
                <CardDescription>Personalize as categorias de entrada de recursos</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {companyData.categoriasReceita.map((cat, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Input
                        value={cat}
                        onChange={(e) => {
                          const newCats = [...companyData.categoriasReceita]
                          newCats[index] = e.target.value
                          setCompanyData({ ...companyData, categoriasReceita: newCats })
                        }}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          const newCats = companyData.categoriasReceita.filter((_, i) => i !== index)
                          setCompanyData({ ...companyData, categoriasReceita: newCats })
                        }}
                      >
                        ✕
                      </Button>
                    </div>
                  ))}
                </div>
                <Button
                  onClick={() => {
                    setCompanyData({
                      ...companyData,
                      categoriasReceita: [...companyData.categoriasReceita, ""],
                    })
                  }}
                >
                  Adicionar Categoria de Receita
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Categorias de Despesas</CardTitle>
                <CardDescription>Personalize as categorias de saída de recursos</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {companyData.categoriasDespesa.map((cat, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Input
                        value={cat}
                        onChange={(e) => {
                          const newCats = [...companyData.categoriasDespesa]
                          newCats[index] = e.target.value
                          setCompanyData({ ...companyData, categoriasDespesa: newCats })
                        }}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          const newCats = companyData.categoriasDespesa.filter((_, i) => i !== index)
                          setCompanyData({ ...companyData, categoriasDespesa: newCats })
                        }}
                      >
                        ✕
                      </Button>
                    </div>
                  ))}
                </div>
                <Button
                  onClick={() => {
                    setCompanyData({
                      ...companyData,
                      categoriasDespesa: [...companyData.categoriasDespesa, ""],
                    })
                  }}
                >
                  Adicionar Categoria de Despesa
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
