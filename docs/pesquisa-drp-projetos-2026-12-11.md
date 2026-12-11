# Delivery Readiness Portal (DRP): o que são os projetos e o que eu pesquisei

Consulta: 11/12/2026. Perfil DELERSPL0 (eritter@deloitte.pt).

Fonte principal: FAQ oficial do portal, menu "Help" → "FAQs" dentro de https://partnerdri.com/app/
("Partner Services COE – Frequently Asked Questions for DRP Partner Admins", atualizado em outubro de 2024).
Contato do suporte citado no FAQ: support-drp@google.com.

## 1. Quem cria os projetos

O **administrador da Deloitte no portal** (Partner Admin). O FAQ diz que os projetos de cliente
"can be provided by the Partner Admin" e que "it is up to the partner to decide which projects they want to provide".
O admin pode subir em lote, com uma planilha modelo ("bulk project template").

O funcionário não cria projeto. Ele só escolhe, na lista, um projeto que o admin já subiu.

## 2. O que são

São entregas reais de Google Cloud que a Deloitte fez para clientes. Cada linha tem código
(JO-… ou ID longo), cliente, setor, produto Google (por exemplo GECX, Gemini Enterprise) e datas.
Só o Google e a Deloitte veem essa lista.

## 3. O que fazer com eles

1. Escolher os projetos em que **você trabalhou de verdade**.
2. Na segunda etapa ("Selection Of Product"), marcar os produtos Google que usou.
3. Isso soma pontos em "Delivery Experience", que vale até 55 dos 100 pontos de cada produto.

O FAQ recomenda atualizar o perfil pelo menos a cada trimestre com os projetos novos.

## 4. Por que serve

Os pontos contam para a Deloitte manter as especializações no Google:
- Especialização: engenheiros certificados precisam ter 50+ pontos (Tier 1) na área.
- Expertise: pessoal certificado com 35+ pontos (Tier 2).

## 5. Achado importante sobre os badges

O FAQ diz que o portal se liga ao Skills Boost (Google Skills) e ao Credly/CertMetrics, e que é
"very important" usar **o mesmo e-mail corporativo** nos dois lados.
Hoje a conta do Google Skills usa o e-mail pessoal. O portal tem o campo "Personal Email"
(verificado hoje), mas o FAQ é de 2024 e não cita esse campo. Se o Sync continuar em 0,
o caminho do FAQ é pôr eritter@deloitte.pt na conta do Google Skills.

## 6. Todas as buscas que eu fiz no "Add Project" (campo "Search Customers or Project IDs")

| Termo | Resultado |
|---|---|
| EDP | 10 projetos: Tech EDP EDM C360 2026, EDP Platform Hypercare Extension, Data Pillar CXT EDP Design Squad, Data Pillar CXT EDP Delivery Release5.1, Data Pillar EDP Data Delivery for SFMC Uplift P2 Design, EDP Team H2/25 Extension, Data Pillar EDP Data Elaboration for SFMC Uplift, EDP Team H1/2026, AXP Tech EDP 2026, Data Pillar – EDP Data Delivery (SFMC Uplift Phase 1). Todos de dados; nenhum de redes sociais e comentários. Aqui "EDP" parece ser "Enterprise Data Platform", não a empresa de energia |
| Sonai | Nada |
| Sonae | Nada |
| NOS | 1 projeto da Lendlease (migração de banco "Kronos DB"). Não é a NOS |
| Gemini | Projetos de outros países: CI Intake Agent POC, Gemini Enterprise Enablement, HealthPrism (CDC, EUA), Humana, B. Braun, New York State, Great British Energy, Chanakya University e outros |
| Agent | AgentSpace Enablement, ITV Studios (agente texto→SQL), Google Agentspace Pilot, Pharmacy Contact Center, PayPal, Indra Support Agentic AI e outros |
| social | Nada |
| comment | Nada |
| CCAI | Nada |
| GECX | Wells Fargo, American Express, Humana, Coupa, Cardinal Health, Kroger |
| Portugal, Energias, NOS Comunica, Sonae MC, Ritter, Lisbon, telecom, Databricks | Inconclusivo: a tabela não atualizou e repetiu o resultado de "GECX" |

Como buscar: digitar e apertar **Enter**. Antes de outra busca, apagar o texto. Quando não acha nada,
a tabela às vezes fica com o resultado antigo.

Busca feita pelo Eduardo: um projeto da Apple Inc. (ID a6y4M0000004QtPQAU_0034M00001p7VIeQAM,
Manufacturing, 29/08/2021 a 01/10/2025, sem produto). Não é dele.

## 7. Seção "Skills" e o que conta ponto (Attribute Mapping, consulta de 11/12/2026)

Fonte: menu lateral "Attribute Mapping" do portal (https://partnerdri.com/app/profiles/gcp-projects/manage-dri-attribute).

- "Skills" não tem campo para digitar. Cada skill badge do Google Skills traz uma lista de "delivery skills" (aba "Delivery Skills", 2.120 linhas). Quando o badge sincroniza, as skills entram sozinhas.
- Valores: certificado principal 10 pontos (teto 15); cada curso técnico 5 (teto 15); cada skill badge ou lab 5 (teto 15); projetos até 55.

### Certificados que contam (aba "Primary Certificates")

| Produto | Certificados |
|---|---|
| Gemini Enterprise Agent Platform | Professional Machine Learning Engineer; Associate Data Practitioner; Gemini Enterprise Deployment; Gemini Enterprise Agent Development |
| Gemini Enterprise | Professional Machine Learning Engineer; Gemini Enterprise Agent Development; Gemini Enterprise Deployment |
| GECX - CX Agent Studio | Professional Machine Learning Engineer |
| Cloud Run | Professional Cloud Developer; Associate Cloud Engineer |

### Skill badges (aba "Skill Badges")

- Gemini Enterprise: Build a Multi-Agent Campaign System with ADK and Agent Engine
- GECX - CX Agent Studio: Deploy, monitor and evaluate production-ready CX Agents; Build agents with CX Agent Studio; Configure AI Applications to optimize search results

### Cursos técnicos (aba "Technical Training"), seleção ligada ao trabalho dele

- GECX - CX Agent Studio: Customer Experience Agent Studio: Fundamentals; Build and Deploy Customer Experience Agents; Introduction to Gemini Enterprise for Customer Experience and Conversational Agents; Architecting Solutions with Gemini Enterprise for CX; Build Code-First Enterprise Agents with CX Agent Studio
- Gemini Enterprise Agent Platform: Build Agents with the Agent Development Kit; Deploy Multi-Agent Systems with ADK and Agent Engine; Coordinate Multiple Agents; Evaluate Agents on Gemini Enterprise Agent Platform; Implement RAG with Agent Platform; Secure Enterprise AI Agents; Agentic Engineering: Build and Ship (e mais ~50 itens na mesma aba)
- Gemini Enterprise: Add an ADK Agent to Gemini Enterprise; Add Agent Guardrails with Callbacks; Model Armor: Securing AI Deployments; Deploy the Gemini Enterprise app to Transform Enterprises

Ressalva: nada disso aparece no portal enquanto o Sync não ler a conta do Google Skills.

## 8. Quais dos 23 badges do Eduardo contam no portal (11/12/2026)

Comparei os 23 nomes do perfil público do Google Skills com as abas "Technical Training", "Skill Badges" e "Labs" do Attribute Mapping (nome igual, sem pontuação).

| Badge dele | Conta? | Onde | Pontos |
|---|---|---|---|
| Add Agent Capabilities With Tools | Sim | Technical Training, Gemini Enterprise Agent Platform | 5 |
| Develop Serverless Applications on Cloud Run | Sim | Skill Badge, Cloud Run | 5 |
| Os outros 21 (9 "Gemini in …" do Workspace, Agent Fundamentals, Enterprise Agents and Use Cases, ADK introdutórios, Responsible AI, Intro to GenAI/LLMs, Antigravity e outros) | Não | Não estão na lista | 0 |

- Nota hoje no portal: 0 em todos os produtos (Skills e Certifications ainda vazios depois do Sync).
- Nota esperada se o Sync ler a conta: Gemini Enterprise Agent Platform 5, Cloud Run 5.
- Os 5.807 pontos e a Silver League são do Google Skills. Não são a nota do portal.
- Decisão: não trocar o e-mail agora. Ganho máximo da troca: 10 pontos. Se o Sync não trouxer esses 2 itens em alguns dias, abrir chamado em "Support Tickets".

## 9. Certificação "Associate Google Workspace Administrator" (11/12/2026)

O Eduardo viu o cartão em Enablement Center > Learning > Certifications (https://partnerdri.com/app/profiles/learninganddevelopment/certification) e disse que já fez no perfil pessoal.

O que conferi no Chrome logado:

| Onde | Resultado |
|---|---|
| Google Skills pessoal, Credentials > Certifications (https://www.skills.google/profile/badges) | "Certifications (0)". Nenhuma certificação. |
| Google Skills pessoal, Completions | 23 itens. Nenhum é "Workspace Administrator". Os de Workspace são os 9 "Gemini in …" e o "Gemini in Google Workspace: Foundations". |
| Google Skills pessoal, Activities (em andamento) | Nada de Workspace Administrator. Em andamento: Google Cloud Fundamentals: Core Infrastructure 97%, Vector Search and Embeddings 37%, Prompt Design in Agent Platform 25%, Apigee 17% e 16%. |
| Google Skills for Partners (perfil público) | Nada de Workspace Administrator. |
| Credly (https://www.credly.com/earner/earned) | Não está logado no Chrome. Não conferi. |

Conclusão:
- O cartão do portal é uma sugestão de estudo ("Start Learning"). Ele não mostra o que o Eduardo já fez.
- Certificação ("Professional/Associate Certification") é prova paga, feita pela CM Connect / Webassessor. Ela gera um badge no Credly. Os badges "Gemini in …" não são essa certificação.
- Se o Eduardo passou na prova com o e-mail pessoal, o caminho é: adicionar o e-mail da Deloitte à conta do Credly (o Credly aceita mais de um e-mail) ou abrir chamado em "Support Tickets" com o link do badge.
- Não conferi se "Associate Google Workspace Administrator" vale ponto em algum produto do Attribute Mapping.

### 9.1 Confirmação no CertMetrics e preço da prova (11/12/2026)

O Eduardo confirmou: "acho que eu fiz só os cursos".

| Onde | Resultado |
|---|---|
| CertMetrics, Exam History (https://cp.certmetrics.com/google/en/history/exams) | 0 provas feitas. Conta GGLE01699879. |
| CertMetrics, Benefits (https://cp.certmetrics.com/google/en/benefits/program) | Nenhum voucher. |
| Página oficial (https://cloud.google.com/learn/certification/associate-google-workspace-administrator?hl=pt-br) | Prova de 2 h, US$ 125 mais impostos, 50 a 60 perguntas de múltipla escolha, inglês ou japonês, on-line supervisionada ou em centro de testes, sem pré-requisito, validade de 3 anos. Recomenda 6 meses como superadministrador do Workspace. Renovação pode ser feita com cursos do Google Skills. |

Os 23 itens concluídos no Google Skills pessoal (Credentials > Completions):

| Data | Itens |
|---|---|
| 27/09/2024 | Introduction to Generative AI; Introduction to Large Language Models |
| 11/10/2024 | Responsible AI: Applying AI Principles with Google Cloud; [DEPRECATED] Introduction to Responsible AI |
| 17/07/2026 | Develop Serverless Applications on Cloud Run; Gemini in Google Workspace: Foundations of Your AI Workflow; Gemini in Gmail; Gemini in Google Docs; Liftoff with Google Antigravity: Build a Video Game with AI |
| 20/07/2026 | Gemini in Google Slides; Gemini in Google Sheets; Gemini in Google Meet; Gemini in Google Chat; Gemini in Google Drive; Gemini in Google Vids; Build Your First Agent with ADK; Engineer AI Agents with ADK; Optimize Agent Behavior |
| 21/07/2026 | Manage Agent Memory and State; Add Agent Capabilities With Tools; Agent Fundamentals; Enterprise Agents and Use Cases; Create Your First Gemini Application |

Em andamento: Google Cloud Fundamentals: Core Infrastructure 97%, Vector Search and Embeddings 37%, Prompt Design in Agent Platform 25%, Architecting and Installing the Apigee Hybrid API Platform 17%, Develop and Secure APIs with Apigee X 16%.

### 9.2 Nota no portal depois do Sync (11/12/2026, Delivery Readiness Score)

- Os 27 produtos continuam com "Get started". Conferidos um a um: Workspace 0/100, Cloud Run 0/100, Gemini Enterprise Agent Platform 0/100.
- Os 2 itens que deveriam contar (Add Agent Capabilities With Tools e Develop Serverless Applications on Cloud Run) ainda não entraram.
- Sugestões do próprio portal ("Raise your score"):
  - Workspace: Develop Google Workspace Productivity Tools +5; Professional Google Workspace Administrator +10; AppSheet Team Hierarchy +5. O portal ainda usa o nome "Professional"; a prova atual se chama "Associate". Não conferi se a Associate conta.
  - Cloud Run: Migrate and Modernize Applications with Google Cloud +5; Professional Cloud Developer +10; Developing Applications With Cloud Run Functions on Google Cloud +5.
  - Agent Platform: Analyze and Reason on Multimodal Data with Gemini +5; Professional Machine Learning Engineer +10; Implement RAG with Agent Platform +5.

Conclusão: nenhum desses itens é a certificação. Para ela contar, é preciso fazer a prova paga. Perguntar à Deloitte se há voucher de parceiro antes de pagar (não conferi se existe).
