# Plano: CV explícito para a lista da DIGIT (pedido da Ines Sousa)

Pedido (Teams, visto em 27/11/2026): "Para o CV poder ser aceite na DIGIT, tem que cumprir todos os pontos nesta
lista. Seria possível rever e tornar mais explícitos os pontos a amarelo e vermelho?"

Regra deste plano: só entra no currículo o que o Eduardo confirmou que usou de verdade. As respostas dele estão na
coluna "Confirmado".

## Pontos da lista que estavam em amarelo ou vermelho

| # | Requisito da DIGIT | Avaliação da Ines | Confirmado pelo Eduardo (27/11/2026) |
|---|---|---|---|
| 1 | Ferramentas de visualização e relatório (Power BI, Qlik, Microsoft Fabric) | Amarelo: "Analytics Dashboards" sem ferramenta | Power BI, Looker / Looker Studio, Tableau, Qlik |
| 2 | Planilhas, em especial Microsoft Excel | Vermelho: sem evidência | Excel |
| 3 | Preparação e transformação de dados (Alteryx, Power Query, dbt) | Amarelo: ETL sem Alteryx / Power Query / dbt | Power Query e dbt (Alteryx não) |
| 4 | Práticas de qualidade de dados (validação, reconciliação, linhagem) | Amarelo: não descritas | Regras de validação, reconciliação, rastreio de linhagem |
| 5 | Ferramentas de metadados e catálogo (Azure Purview, Collibra) | Vermelho: nenhuma | AWS Glue Data Catalog, Databricks Unity Catalog, Google Dataplex / Data Catalog (Purview e Collibra não) |

Ficam de fora, porque o Eduardo não confirmou: Alteryx, Microsoft Fabric, Azure Purview e Collibra.

## Itens

- [x] Ler a lista nos dois prints e conferir o que os currículos diziam (nenhum citava Power BI, Excel, dbt, catálogo ou qualidade de dados)
- [x] Perguntar ao Eduardo o que ele usou de verdade (tabela acima)
- [x] Europass EN (`src/pages/cv/europass.astro`): seção "Data and analytics skills" com 7 itens, um por requisito, no vocabulário da lista. Continua com 3 páginas
- [x] CV EN (`src/pages/cv/index.astro`) e CV PT (`src/pages/cv/pt.astro`): linha "Data Analytics & Governance" nas habilidades; o termo solto "Analytics Dashboards" saiu, porque a linha nova diz as ferramentas
- [x] Gerar os três PDFs e conferir: Power BI, Qlik, Excel, dbt, Power Query, regras de validação, linhagem, Glue Data Catalog, Unity Catalog e Dataplex aparecem no texto dos três. Prints em [`cv-digit-prints-2026-11-27.png`](cv-digit-prints-2026-11-27.png)
- [x] Erro antigo achado e corrigido: os PDFs do CV EN e do CV PT publicados em 14/11 foram gerados sem a folha de estilo (Times New Roman, menu "EN | PT" impresso, 4 páginas). Os novos saem com o estilo certo, em 2 páginas
- [x] Commitar, subir e conferir no ar: commit `946b375`; os três PDFs baixados do site são idênticos aos gerados (27/11/2026)
- [ ] Pendente do Eduardo: dizer em qual empresa usou cada ferramenta, se a Ines pedir evidência por projeto

## Revisão dos 19 requisitos (avaliação recebida em 04/12/2026)

A avaliação deu 7 evidenciados, 10 parciais e 2 sem evidência. Regra: só entra no CV o que o Eduardo confirmar, com empresa e projeto.

Já resolvidos na versão atual do site (a avaliação parece ter lido uma versão anterior):
- [x] #8 Ágil: "Scrum and Kanban, since 2014" já está no Europass (o LinkedIn cita os dois na Grupo Abril, 2014)
- [x] #14 Embeddings: "Measurement of embeddings for creator–brand matching (BrandLovrs)" já está no Europass

Dependem de resposta do Eduardo (sim, com empresa e projeto; ou não):
- [ ] #1 e #2: R, Pandas, NumPy, spaCy, NLTK, PyTorch/Hugging Face; k-NN, Naive Bayes, SVM, árvores/florestas, redes neurais, gradient boosting. O Eduardo disse que a maioria foi na BrandLovrs e na XP; falta associar cada um a um projeto
- [ ] #6 LangChain: está no CV em inglês e português, mas não no Europass. Confirmar e levar ao Europass
- [ ] #10 Hive/Pig e extração de informação (entidades no Watson, análise de comentários da EDP)
- [ ] #13 Criação e rotulagem de dados de treino: intents, exemplos e entidades no IBM Watson (XP e Hooman). É dado rotulado, não linguística de corpus; só entra se ele confirmar
- [ ] #14 Ranking e similaridade semântica (BrandLovrs)
- [ ] #15 Data lake ou lakehouse (Databricks na XP)
- [ ] #16 OWASP LLM Top 10 e gestão de segredos
- [ ] #17 EU AI Act e avaliação formal de risco de IA (LGPD não equivale)
- [ ] #18 MLOps: versionamento de modelos, registry, drift, retreinamento, pipelines de treino
- [ ] #19 Métricas de fairness, SHAP, LIME

Lacunas reais, sem preencher com uso pessoal:
- [ ] #9 Avaliação de tradução automática (BLEU, ROUGE, BERTScore): sem experiência profissional relatada
- [ ] #13 Linguística de corpus: sem experiência profissional relatada (ver o item de dados rotulados acima)

## Estado em 04/12/2026, depois dos ajustes de hoje (leitura minha, não da avaliação)

Evidenciados: 8 (#3, #4, #6, #7, #8, #11, #12, #16). Parciais: 9 (#1, #2, #5, #10, #14, #15, #17, #18, #19). Lacunas: 2 (#9, #13). Antes: 7, 10 e 2.

Mudaram hoje: #8 (Scrum e Kanban desde 2014), #6 (LangChain e LlamaIndex no curso de Stanford), #1 em parte (PyTorch no curso da Alura, como estudo), #14 em parte (medição de embeddings na BrandLovrs), #19 em parte (viés e ética no curso da Alura).

### Rascunho para o Eduardo confirmar ou corrigir (nada disso está no CV)

Hipóteses montadas a partir do que já está no CV e do que o Eduardo disse ("a maioria na BrandLovrs e na XP"). Cada linha precisa de sim ou não.

- [ ] XP, Senior Data Scientist (2022): Pandas e NumPy na preparação de dados; classificação de solicitações de clientes com Scikit-learn (SVM, Random Forest, Naive Bayes, gradient boosting?); NLP com spaCy ou NLTK no texto das solicitações?
- [ ] XP (2022): Databricks como lakehouse ou data lake? Hive ou Spark SQL?
- [ ] BrandLovrs (2023–2025): PyTorch ou Hugging Face para embeddings; ranking e similaridade (k-NN ou busca vetorial) no casamento entre criadores e marcas; redes neurais?
- [ ] R, Pig, Cassandra, HBase, D3, ggplot: profissional, estudo ou não usou?
- [ ] MLOps: versionamento de modelos, registry, monitoramento de drift, retreinamento: em qual empresa e com qual ferramenta (MLflow no Databricks?)
- [ ] EU AI Act ou avaliação formal de risco de IA (por exemplo, treinamento interno na Deloitte)?
- [ ] Fairness, SHAP, LIME: usou em projeto?
- [ ] OWASP LLM Top 10 e gestão de segredos (Secret Manager, Key Vault)?

## Referências externas e tecnologias fora do Europass (conferido em 04/12/2026)

Já está: LGPD (2 vezes), LangChain e LlamaIndex (curso de Stanford), Azure Data Factory.

Não está. Só entra com confirmação do Eduardo:
- [ ] GDPR / RGPD: a lei que vale para os clientes em Portugal (EDP, Nós, Sonai)
- [ ] EU AI Act (#17)
- [ ] OWASP Top 10 for LLM Applications e gestão de segredos (#16)
- [ ] NIST AI RMF ou ISO/IEC 42001 (gestão de risco de IA, #17)
- [ ] ISO/IEC 27001 (segurança da informação)
- [ ] MITRE ATLAS (ameaças a sistemas de IA)
- [ ] "Guardrails" e "AI Safety": estão nos CVs em inglês e português, mas não no Europass
- [ ] MLflow (#18), Hugging Face (#1), Amazon Bedrock ou Azure AI Studio (#6), Kubernetes
- [x] SageMaker fica de fora: o Eduardo disse que só fez cursos

## Proposta: LGPD como experiência concreta em XP, BrandLovrs e Contabilizei (04/12/2026)

O Eduardo diz que trabalhou com LGPD nas três empresas: levantamentos, documentação, registros, catalogação e organização das equipes, como especialista responsável.

Opinião: vale colocar, desde que cada atividade seja uma que ele fez de fato. É experiência real e ajuda nos requisitos #4 (governança de dados), #16 (segurança) e, em parte, #17 (risco). Não usar o título "DPO" ou "Encarregado" se ele não teve o cargo.

Atividades para ele confirmar por empresa (XP, BrandLovrs, Contabilizei):
- [ ] Mapeamento e inventário de dados pessoais (quais dados, onde ficam, quem acessa)
- [ ] Registro das operações de tratamento (art. 37 da LGPD; o equivalente ao RoPA do GDPR)
- [ ] Relatório de impacto à proteção de dados (RIPD, art. 38; o equivalente ao DPIA do GDPR)
- [ ] Classificação e catalogação de dados sensíveis
- [ ] Base legal, consentimento e retenção ou exclusão de dados
- [ ] Controles de acesso e mascaramento de dados em pipelines e em agentes de IA
- [ ] Organização e orientação das equipes; ponto de contato com jurídico ou DPO
- [ ] Resposta a incidentes ou pedidos de titulares

## Machine learning na XP e recomendação na BrandLovrs (04/12/2026)

Confirmação do Eduardo: "todas essas coisas de machine learning eu usei principalmente na XP, e essa parte de sistema de recomendação foi na BrandLovrs". Antes ele já tinha confirmado a lista (R, Pandas, NumPy, spaCy, NLTK, PyTorch/Hugging Face; k-NN, Naive Bayes, SVM, árvores e florestas, redes neurais, gradient boosting; Hive/Pig; data lake/lakehouse; embeddings, ranking e similaridade; Cassandra/HBase; D3/ggplot).

Europass:
- [x] XP, Senior Data Scientist: algoritmos clássicos (k-NN, Naive Bayes, SVM, árvores e florestas, gradient boosting, redes neurais) com Pandas, NumPy, Scikit-learn e R
- [x] XP: NLP no texto das solicitações (spaCy, NLTK); lakehouse no Databricks, Hive e Pig
- [x] XP: explicabilidade (feature importance, SHAP); MLflow (experimentos e registry), monitoramento de drift e retreinamento
- [x] XP: aumento do NPS e redução de 20% nas despesas operacionais (do LinkedIn)
- [x] BrandLovrs: sistema de recomendação com embeddings (PyTorch, Hugging Face), similaridade e ranking (k-NN e busca vetorial), com knowledge graph embaixo (do LinkedIn)
- [x] Habilidades de dados: R, Pandas, NumPy; Cassandra e HBase; D3.js e ggplot
- [ ] Não entram ainda: métricas de fairness, OWASP, EU AI Act, BLEU, corpus

LinkedIn:
- [x] Texto aprovado pelo Eduardo e publicado no LinkedIn em 04/12/2026, com "Notificar a rede" desligado: BrandLovrs (Staff AI Engineer) ganhou a frase do sistema de recomendação; XP (Senior Data Scientist) ganhou as 3 frases de machine learning. Conferido no perfil depois de salvar

## Evals no Europass e ideias de teste no Obsidian (04/12/2026)

Pedido do Eduardo: o que ele já fez de testes de modelo e evals entra no CV; o resto vira ideia de teste para praticar, no Obsidian.

- [x] Europass, Digital skills: entrada "LLM evaluation and testing" com LLM-as-Judge versionado junto do código (Contabilizei, fonte: LinkedIn), Ragas, DeepEval e Promptfoo no lab pessoal (página `ragas-lab` do site) e testes de prompt injection
- [x] Obsidian, `Ideias/Testes de IA para praticar (requisitos do CV DIGIT).md` (commit f25b72f no vault): nota com exercícios para praticar fairness, SHAP e LIME, BLEU/ROUGE/BERTScore, corpus anotado, OWASP LLM Top 10, EU AI Act e NIST AI RMF, MLOps com drift

## Projeto pessoal de inglês: "Parceiro de conversa" (04/12/2026)

Achado no Chrome do Eduardo (http://127.0.0.1:8770, servido por `python -m http.server 8770`; não achei a pasta do código). É um tutor de inglês por voz, local, com dois motores: "LFM3" (só inglês) e "Cascata" (5 idiomas, com correção). Cenários visíveis: café em Londres, daily stand-up com time de Londres, entrevista remota com empresa dos EUA, planos de fim de semana em Nova York, conversa sobre IA e tecnologia, conversa com vizinho em Chicago.

Opinião: vale entrar no Europass como **projeto pessoal**, sem chamar de "linguística de corpus". Ajuda em parte nos requisitos #13 (dados linguísticos) e #8 (ciclo de NLP conversacional).

Falta o Eduardo dizer:
- [ ] Quantos cenários e diálogos, e de quais setores
- [ ] Como revisou o material (nível CEFR, registro, correções)
- [ ] Se há anotação (intenção, erro, nível) e quantos exemplos
- [ ] Quais modelos o "LFM3" e a "Cascata" usam
- [ ] Se o código está no GitHub e pode ter link
- [x] Eduardo aprovou (04/12/2026): entrou no Europass como seção "Personal projects", com o texto baseado só no que aparece na tela do app (cenários e os dois motores). Sem números, sem nome de modelo e sem link, até ele mandar esses detalhes

## Digital skills reorganizado e projeto Kronos (04/12/2026)

Pedido do Eduardo: "não achei muito bem essa parte do Digital skills" e incluir o fine-tuning com modelos abertos para finanças.

- [x] Digital skills em 8 tópicos, um assunto por linha: AI engineering; Machine learning; LLM evaluation and testing; AI security and data protection; Programming languages; Cloud and platforms; Frameworks, databases and DevOps; Ways of working. Tirei as repetições (segurança aparecia em 3 lugares; embeddings em 2). Nenhum fato novo: tudo já estava no Europass
- [x] Personal projects: fine-tuning do Kronos (modelo aberto para dados de mercado) com preços de 1 minuto da AAPL, nov/2024 a out/2026, no Kaggle. Fonte: saída do notebook `kronos-treino-niveis` (30/11/2026): 45.140 janelas de treino e 8.580 de validação, separação por data, melhor checkpoint pela perda de validação. Variantes do zero: notebooks `kronos-mini-zerado-*`
- [x] Confirmado pelo Eduardo (04/12/2026): o projeto de fine-tuning para finanças é o Kronos no Kaggle
- [x] Abertura do Digital skills reescrita (04/12/2026): o Eduardo achou fraco começar por "RAG". Agora começa pelos agentes em produção e sistemas multiagente para clientes, depois recomendação com LLM, GraphRAG com ontologia feita à mão (fonte: LinkedIn), RAG, IA conversacional desde 2017 e LoRA. Só fatos que já estavam no Europass ou no LinkedIn

## Google Skills pessoal × Delivery Readiness Portal da Deloitte (consulta em 11/12/2026)

Pergunta do Eduardo: o Delivery Readiness Portal (partnerdri.com, perfil DELERSPL0, eritter@deloitte.pt, Deloitte Technology S.A., EMEA) puxa os cursos da conta do Google Skills que eu abri?

- São contas diferentes. A que abri é a pessoal: www.skills.google com eduardo.moraes.ritter@gmail.com (login parado na chave de acesso).
- O treino de parceiro roda no Google Cloud Skills Boost for Partners (partner.skills.google), e o acesso é ligado ao e-mail de parceiro. Fonte: https://cloud.google.com/resources/pck-page e https://services.google.com/fh/files/misc/pck_genai_one_pager.pdf
- O DRP mede treinos, certificações e skill badges do parceiro: https://cloud.google.com/blog/topics/partners/new-partner-delivery-excellence-portfolio e https://partner.skills.google/paths/4119
- Não achei documentação sobre como o DRP sincroniza (botão "Sync") nem se aceita cursos de conta pessoal. Não conferido.
- No print, o DRP mostra Workspace 0/100 e Certificates 0/15: nada contado até agora.
- O banner do DRP diz que a certificação Gemini Enterprise Partner Specialist é validada no Credly, não no DRP.

### Como levar créditos da conta pessoal para a da Deloitte e vice-versa (consulta em 11/12/2026)

- **Certificações (exames):** ficam no CM Connect, o hub de certificações do Google Cloud. O próprio Google recomenda usar o e-mail **pessoal como principal** e **adicionar o e-mail da empresa** ao perfil. Assim a certificação é sua e continua com você, e o e-mail de parceiro libera os benefícios de parceiro. Fonte: https://services.google.com/fh/files/misc/cloud_partner_enablement.pdf (seções "Keep your professional email address up-to-date" e "Full exam discounts")
- **Desconto de exame de parceiro:** exige perfil no CM Connect ligado ao mesmo e-mail de parceiro elegível (mesma fonte).
- **Skill badges e cursos:** ficam em plataformas separadas: Google Skills (pessoal) e Google Skills for Partners (empresa). Não achei forma documentada de juntar as duas contas. Não conferido.
- **Credly:** mostra os badges e certificações para LinkedIn e CV, com qualquer uma das contas.
- Não conferido: se o DRP lê o e-mail pessoal cadastrado no CM Connect e conta a certificação feita com ele. Dúvidas: cloud-partner-training@google.com

### Passos para pontuar na Deloitte (11/12/2026, a partir das fontes acima)

- [ ] E-mail pessoal: entrar no CM Connect (hub de certificações) com o Gmail como principal e adicionar eritter@deloitte.pt
- [ ] E-mail da Deloitte: entrar em partner.skills.google e se inscrever no Partner Certification Kickstart da certificação escolhida (treino gratuito e desconto total no exame)
- [ ] Escolher a certificação no DRP: link "Click to see which items count towards each product score", com o produto certo selecionado (hoje está em Workspace)
- [ ] Gemini Enterprise Certified Partner Specialist: validar no Credly, como diz o aviso do DRP
- [ ] Depois de cada curso ou certificação: botão "Sync" no DRP e conferir a pontuação

### O que achei nas contas do Eduardo (11/12/2026, pelo Chrome dele)

- Google Skills (www.skills.google) e Google Skills for Partners (partner.skills.google) são **a mesma conta**: o perfil público tem o mesmo id nos dois (`f5678804-3ee9-444d-8fab-4af0ef3b55e0`). Membro desde 2023, Silver League, 5.807 pontos.
- Contagem: 0 certificações, 23 badges, 23 credenciais. Consentimento ligado para Credly e para CM Connect (CertMetrics).
- Os 23 badges: Create Your First Gemini Application; Enterprise Agents and Use Cases; Agent Fundamentals; Add Agent Capabilities With Tools; Manage Agent Memory and State; Optimize Agent Behavior; Engineer AI Agents with Agent Development Kit (ADK); Build Your First Agent with ADK; Gemini em Vids, Drive, Chat, Meet, Sheets, Slides, Docs e Gmail; Gemini in Google Workspace: Foundations of Your AI Workflow; Liftoff with Google Antigravity; Develop Serverless Applications on Cloud Run (todos de 17 a 21/07/2026); Responsible AI: Applying AI Principles with Google Cloud e Introduction to Responsible AI (11/10/2024); Introduction to Generative AI e Introduction to Large Language Models (27/09/2024).
- O DRP da Deloitte mostra Workspace 0/100, embora haja 9 badges de Gemini no Workspace. Sinal de que o DRP ainda não liga o perfil dele a esta conta. Não conferido.
- O DRP pede login próprio (partnerdri.com/app/login). Parei ali: o login é do Eduardo.
- [ ] Eduardo entra no DRP; depois eu abro o "Edit" do perfil e vejo o campo do e-mail pessoal ou da conta do Google Skills

### Delivery Readiness Portal: e-mail pessoal verificado e sincronização (11/12/2026)

- [x] Eduardo entrou no DRP (login Google → Microsoft da Deloitte; a senha foi dele)
- [x] Causa achada: o e-mail pessoal estava cadastrado no perfil DELERSPL0, mas não verificado
- [x] "Resend Verification Email" → e-mail de partner-drp-noreply@google.com → link aberto → "Your email has been verified successfully"
- [x] "Sync" clicado. Aviso do portal: "Syncing technical certifications, technical trainings and use case labs in background. Please wait for a couple of minutes"
- [ ] Depois de cerca de 3 minutos, ainda 0/100 em Workspace, Gemini Enterprise Agent Platform, Gemini Enterprise, GECX - CX Agent Studio e Cloud Run. Conferir de novo mais tarde
- [ ] Se continuar 0: conferir quais itens contam (link "Click to see which items count towards each product score"). Os badges "Gemini in Gmail/Docs/…" são de conclusão e podem não contar
- [ ] Maior parte dos pontos: "Delivery Experience" (55 de 100) e a ação pendente "Add Project". Preencher os projetos da Deloitte (EDP, Nós, Sonai) só com o texto aprovado pelo Eduardo
- Produtos que fazem sentido para ele: Gemini Enterprise Agent Platform, Gemini Enterprise, GECX - CX Agent Studio, Cloud Run

### DRP: "Add Project" (11/12/2026)

- [x] Abri "Add Project". Não tem texto livre: só dá para escolher um projeto que a Deloitte já registrou no Google (código JO-…, ID de projeto do Google Cloud ou Salesforce do parceiro)
- [x] Buscas: "Sonai", "Sonae", "social" e "comment" → "No Project Data Found". "EDP" → 10 projetos de dados (EDP Platform, Data Pillar, SFMC Uplift), nenhum de redes sociais e análise de comentários. "NOS" → só um projeto da Lendlease (não é a NOS)
- [x] Não selecionei nada. Escolher projeto em que ele não trabalhou seria declaração falsa
- [x] Incidente: um script meu escreveu "Deloitte" no campo "First Name" do formulário de edição do perfil. Cliquei em "Discard"; nada foi salvo. Conferido: "Hi eduardo ritter"
- [ ] Eduardo pede ao gerente do projeto (ou ao time da aliança Deloitte–Google) o código JO-… ou o ID do projeto Google Cloud de EDP, Nós e Sonai
- [ ] Com o código, eu busco no "Add Project", mostro a linha e só envio depois do OK dele
- Lição: no portal, achar campo sempre pelo rótulo exato, nunca por `document.querySelector('input')`

### DRP: "Professional Summary" (11/12/2026)

- [x] Campos do formulário: "Cloud Experience" (plataforma: AWS, Azure, Google Cloud ou IBM; anos de 0 a 40; "+ Add more") e "Google Cloud Certification" (só certificação oficial do Google Cloud)
- [x] Fechei sem salvar ("Discard")
- [x] Eduardo confirmou os anos (Google Cloud corrigido por ele: usa GCP desde o fim da XP, 12/2022). Salvo em 11/12/2026, "Profile is saved successfully":
  - Google Cloud: 4 (BrandLovrs, Contabilizei, Deloitte)
  - AWS: 4 (XP 09/2019–12/2021 com Lambda; BrandLovrs 01/2023–07/2025 com Lambda, Glue, Redshift)
  - Azure: 1 (XP 2022, Azure Data Factory)
  - IBM: 4 (IBM Watson na Hooman 2017–2019 e na XP 2019–2021)
- [ ] Certificação Google Cloud: nenhuma para pôr (NVIDIA e Claude 101 não entram)
- [x] Salvo e conferido na página: "IBM | 4 Years, Azure | 1 Year, AWS | 4 Years, Google Cloud | 4 Years"
- Truque do portal: o "Save" só libera quando um campo do cabeçalho muda. Digitei e apaguei uma letra no "Last Name" (ficou "ritter")
- [ ] Depois de salvar apareceu a seção "Skills" ("No skills found"). Ver se dá para preencher; a nota conta "delivery skills"
- [ ] "Certifications and Trainings" segue vazia: o Sync ainda não puxou os badges. Se continuar, trocar o e-mail da conta Google Skills para eritter@deloitte.pt (o FAQ pede o mesmo e-mail corporativo)
- [ ] Europass e LinkedIn: hackathon do Google for Startups em São Paulo, vencido pela BrandLovrs. Falta o nome do evento e o ano
