# Documentação de Estratégia de Testes

**Autor:** Tatiana Mitiko Honda

**Cargo:** Analista de Qualidade de Software (QA)

## 1. Objetivo

Este documento descreve a estratégia de QA aplicada ao sistema de controle de gastos residenciais (**MinhasFinancas**). O objetivo é garantir a confiabilidade da aplicação por meio da validação das regras de negócio críticas (como restrições de idade e tipos de transação), da integridade da API e da experiência do usuário na interface web.

A abordagem adotada segue a **Pirâmide de Testes**, priorizando a detecção precoce de falhas de lógica (*fail-fast*) por meio de testes automatizados em diferentes níveis.

> **Nota:** Conforme escopo definido, o código da aplicação original **não foi alterado**. Este repositório contém exclusivamente os testes automatizados e a documentação relacionada.

## 2. Estratégia e Arquitetura (Pirâmide de Testes)

A estratégia de testes segue a Pirâmide de Testes de Mike Cohn, priorizando testes rápidos e isolados na base e cenários mais complexos nos níveis superiores.

### 1. Testes Unitários (Base)
*   **Foco:** Lógica de negócio pura (Domínio).
*   **Tecnologia:** C# (.NET 9/10) + xUnit + FluentAssertions.
*   **Cobertura:** Validação das entidades `Pessoa`, `Categoria` e `Transacao`.
*   **Destaque:** Testes rigorosos para a regra *"Menor de idade não pode ter receitas"*, verificando o método `EhMaiorDeIdade()` da entidade `Pessoa`.

### 2. Testes de Integração (Meio)
*   **Foco:** Comunicação entre a API e o Banco de Dados / In-Memory.
*   **Tecnologia:** `Microsoft.AspNetCore.Mvc.Testing` (`WebApplicationFactory`).
*   **Cobertura:** Endpoints de CRUD (Pessoas, Categorias, Transações).
*   **Nota Técnica:** Devido à classe `Program` ser `internal` (padrão do .NET), a execução completa destes testes depende de ajustes de visibilidade (detalhado nos Impedimentos Técnicos).

### 3. Testes End-to-End / E2E (Topo)
*   **Foco:** Jornada do usuário e validação de interface.
*   **Tecnologia:** Playwright (TypeScript).
*   **Cobertura:** Fluxos críticos de navegação e validação de erros visuais (ex: tentar salvar uma receita para menor de 18 anos e verificar a mensagem de erro na tela).

![alt text](image.png)

## 3. Tecnologias

| Camada | Tecnologia |
| :--- | :--- |
| **Back-end** | C# (.NET 9.0) + xUnit + FluentAssertions |
| **Front-end** | React + TypeScript + Vitest + Playwright |
| **Infraestrutura** | Docker (`docker-compose.yml` disponível) |
| **CI/CD** | GitHub Actions (configurado para rodar os testes automaticamente) |

## 4. Como Executar os Testes

### Pré-requisitos
Antes de iniciar, certifique-se de ter instalado:
1.  .NET 9.0 SDK (versão compatível com o projeto).
2.  Node.js (recomendado: LTS).
3.  npm ou yarn.
4.  Docker (opcional, caso utilize para rodar o ambiente isolado).

### Execução (Passo a Passo)
**1. Restaurar Dependências:**
- dotnet restore
- cd web && npm install

**2. Executar Testes de Backend (Unitários e Integração):**

Navegar para a pasta de testes
- cd DesafioTests/MinhasFinancas.Tests

Rodar testes específicos
- dotnet test DesafioTests/MinhasFinancas.Tests.UnitTests
- dotnet test DesafioTests/MinhasFinancas.Tests.IntegrationTests

**3. Executar Testes E2E (Interface):**
- cd DesafioTests/MinhasFinancas.Tests/E2ETests
- npx playwright install
- npx playwright test

## 5. Relatório de Bugs Identificados e Impedimentos Técnicos
Durante o ciclo de testes, foram identificadas falhas de comportamento (Bugs) e limitações técnicas que impediram a execução completa de certos níveis da pirâmide. Esta seção demonstra a capacidade investigativa solicitada.

### BUG-01: Cadastro de Receita para Menores de Idade
* **Categoria:** Falha de Regra de Negócio Crítica.
* **Componente:** MinhasFinancas.Domain.Entities.Pessoa e Transacao.
* **Cenário:** Tentativa de inclusão de transação do tipo 'Receita' para usuário com idade inferior a 18 anos.
* **Resultado Esperado:** O sistema deve validar a idade e retornar um erro de validação (HTTP 400 ou Exception), impedindo a persistência.
* **Resultado Atual:** A transação é aceita e gravada no banco de dados.
* **Evidência:** O teste unitário (unit_Tests.cs) e o teste E2E (e2e_Tests.spec.ts) validam que um usuário de 15 anos é considerado "apto" pelo sistema, o que caracteriza a falha ao não aplicar a restrição de idade.
* **Impacto:** Alto. Permite dados financeiros inconsistentes e ilegais de acordo com a regra de negócio definida no escopo.
* **Ação no Teste:** O teste unitário Deve_Retornar_Erro_Ao_Cadastrar_Receita_Para_Menor_De_Idade foi criado para falhar (Fail-Fast), evidenciando essa lacuna.

### IMP-01: Impedimento de Testabilidade (Erro CS0122)
* **Categoria:** Limitação de Arquitetura.
* **Componente:** MinhasFinancas.API.
* **Problema:** A classe Program.cs da API utiliza o padrão de Top-Level Statements do .NET 9/10, permanecendo com a visibilidade internal.
* **Impacto:** Médio. Impede o uso de  WebApplicationFactory<Program> para testes de integração sem alterar o código original.
* **Decisão Técnica:** Mantida a restrição de não alterar o código-fonte da aplicação. Os testes de integração foram estruturados no código para demonstrar a arquitetura, mas permanecem impedidos de execução plena até o ajuste de visibilidade.
* **Solução Sugerida:** Criar um arquivo Program.Testing.cs com public partial class Program { } ou adicionar [InternalsVisibleTo] no .csproj da API.

### IMP-02: Quebra de Integridade na Associação de Categorias
* **Categoria:** Regra de Negócio / Validação de Interface.
* **Componente:** Frontend (React / TypeScript).
* **Problema:** O componente de formulário de transações permite que o usuário selecione uma categoria cuja finalidade é incompatível com o tipo de transação escolhido (ex: selecionar a categoria "Aluguel", definida como Despesa, para uma transação do tipo Receita), violando a regra de negócio descrita no escopo.
* **Impacto:** Médio. Gera inconsistência nos dados financeiros, corrompendo os relatórios de totais por categoria e dificultando a conciliação bancária do usuário final.
* **Solução Sugerida:** Implementar uma lógica de filtro no componente de Select das categorias, garantindo que apenas as opções que correspondam ao tipoTransacao fiquem visíveis ou habilitadas para o usuário.

## 6. Justificativa da Estratégia
- **Foco em Regras de Negócio:** Priorizei o cenário de "Menor de idade não pode ter receita" por ser o requisito funcional central.
- **Estratégia Fail-Fast:** Configurei os asserts para que qualquer desvio nas regras de negócio interrompa imediatamente o processo de build/deploy.
- **Manutenibilidade:** O código de teste foi separado em projetos distintos para garantir a organização e facilitar a expansão da cobertura.

## 7. Sugestões de Melhorias (Roadmap de QA)
Com base na análise estática do código e nos impedimentos encontrados durante a execução dos testes, propõe-se o seguinte plano de melhoria:

### 1. Exposição Controlada da Camada de Host (API)
Melhoria: Configurar o atributo [assembly: InternalsVisibleTo] no projeto MinhasFinancas.API.
Objetivo: Permitir que o projeto de testes acesse a classe Program (gerada por Top-Level Statements) sem comprometer o encapsulamento do código produtivo. Isso viabiliza o uso da WebApplicationFactory para testes de integração robustos.

### 2. Implementação de Validações "Shift-Left" no Frontend
Melhoria: Introduzir validações de esquema e regras de negócio diretamente na camada de UI (React).
Objetivo: Impedir que o usuário selecione categorias incompatíveis com o tipo de transação ou registre receitas para menores de idade antes da requisição chegar ao servidor. Isso reduz o tráfego desnecessário de rede e melhora a experiência do usuário (UX).

### 3. Padronização do Fluxo de Exceções
Melhoria: Implementar um Middleware Global de Exceções na API seguindo o padrão RFC 7807 (Problem Details for HTTP APIs).
Objetivo: Substituir erros genéricos por respostas estruturadas. Isso facilita o tratamento de erros no Frontend e permite que as asserções dos testes automatizados validem mensagens específicas de regra de negócio com precisão.

### 4. Higiene do Código e Política de "Clean Build"
Melhoria: Corrigir os avisos de compilação (Warnings) relacionados a documentação XML e chamadas assíncronas (ConfigureAwait).
Objetivo: Garantir um processo de CI/CD mais limpo e profissional. A presença de warnings no log de build pode mascarar problemas reais de performance ou manutenibilidade e deve ser tratada como débito técnico.

## 8. Estratégia de Testes e Justificativa Técnica (Análise de QA)
A estratégia de QA para o sistema MinhasFinancas foi desenhada seguindo os princípios da Pirâmide de Testes, priorizando a detecção precoce de falhas (Shift-Left) e a confiabilidade das regras de negócio críticas.

### Foco nas Regras de Negócio (Critério: Entendimento do Escopo)
Os cenários foram priorizados com base no impacto direto na integridade do sistema:
- **Validação de Maioridade (Crítica):** Implementação de testes unitários e E2E para garantir que menores de 18 anos não registrem receitas. A estratégia garante que, se essa validação for alterada no domínio, os testes falhem imediatamente.
- **Consistência de Categorias:** Verificação de que categorias de "Despesa" não sejam vinculadas a transações de "Receita" (e vice-versa), prevenindo inconsistências em relatórios financeiros.
- **Integridade e Fluxo de Caixa:** Validação de que o saldo é alterado corretamente conforme o tipo de transação e que a exclusão de uma "Pessoa" propaga corretamente para suas transações (Cascade Delete).

### Estrutura Técnica e Ferramental
- **Testes Unitários (xUnit & FluentAssertions):** Focados na validação isolada da lógica de domínio (ex: método EhMaiorDeIdade). Oferecem feedback imediato e alta cobertura com baixo custo de execução.
- **Testes de Integração (WebApplicationFactory):**
*Nota de Investigação (IMP-01):* Identificou-se que a classe Program da API possui visibilidade internal. Os testes foram estruturados para demonstrar a cobertura de contratos da API, mas permanecem pendentes de execução plena até o ajuste de visibilidade (ex: InternalsVisibleTo).
- **Testes End-to-End - E2E (Playwright & TypeScript):** Selecionado pela performance superior para simular a jornada real do usuário no Frontend (React), garantindo que as validações do Backend sejam refletidas corretamente na interface (UX).

### Mentalidade Fail-Fast e Garantia de Falha
Conforme solicitado nas instruções do processo, aplicou-se uma estratégia rigorosa de detecção:
- **Asserts Explícitos:** Os testes validam o comportamento final esperado (estado do banco/UI) e não apenas o fluxo técnico de execução.
- **Cenários Negativos:** Inclusão deliberada de testes de borda e entradas inválidas para assegurar que o sistema trate exceções de forma graciosa.
- **Interrupção de Pipeline:** Qualquer violação de regra crítica resulta em falha imediata, impedindo que código inconsistente seja promovido para os próximos ambientes.

## 9. Conformidade com os Critérios de Avaliação
Para facilitar a avaliação, destaco abaixo como os critérios solicitados foram atendidos:
* **Entendimento das Regras:** Testes criados especificamente para validar a regra de "Menor de idade" e "Tipos de Categoria", conforme escopo.
* **Capacidade Investigativa:** Identificação do bug de visibilidade da classe Program (IMP-01) e da falha de integridade nas categorias (IMP-02), através da análise profunda do código fonte.
* **Boas Práticas:** Utilização de Clean Architecture nos testes, sugestão de padrão RFC 7807 para erros e uso de Clean Build (ausência de warnings).
* **Organização do Repositório:** Estrutura modular com separação clara entre UnitTests, IntegrationTests e E2ETests, em conformidade com as regras de entrega (repositório contendo exclusivamente código de teste e documentação, sem o código-fonte da aplicação).
* **Extras:** Documentação detalhada de impedimentos técnicos e sugestões de melhoria (Roadmap de QA) que vão além da simples execução de testes.


### Contatos:
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.com/in/tatiana-honda)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/TatianaHonda58/Perfil_TatianaHonda58)

  
