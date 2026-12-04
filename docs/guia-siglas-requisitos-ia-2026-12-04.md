# Guia das siglas da avaliação e paralelos com o trabalho do Eduardo (04/12/2026)

Explicação dos termos dos 19 requisitos que não estão claros, com o paralelo possível na experiência do Eduardo.

**Regra:** o paralelo é uma hipótese. Só entra no CV se o Eduardo confirmar que fez aquilo. Explicação baseada em conhecimento geral, sem pesquisa nova.

## 1. Viés e fairness (requisito #19)

| Termo | O que é | Paralelo possível |
|---|---|---|
| Viés (bias) | O modelo trata grupos de pessoas de forma desigual | Já está no CV: revisão manual de viés nas respostas de LLM |
| Métricas de fairness | Números que medem o viés. Exemplos: **demographic parity** (a taxa de aprovação é igual entre grupos?), **equal opportunity** (o modelo acerta igual para cada grupo?), **disparate impact** (a razão entre os grupos fica acima de 0,8, a "regra dos 80%") | BrandLovrs: o ranking favorecia criadores grandes, de um gênero ou de uma região? XP: clientes de certo perfil eram mal classificados? Só vale se houve medição com número |

## 2. Explicabilidade (requisito #19)

| Termo | O que é | Paralelo possível |
|---|---|---|
| Explicabilidade (explainability) | Mostrar por que o modelo tomou uma decisão | XP: mostrar ao negócio quais palavras levaram uma solicitação a uma categoria. BrandLovrs: explicar por que um criador foi recomendado |
| **SHAP** | Mede quanto cada variável empurrou uma previsão para cima ou para baixo | Modelos de Scikit-learn ou TensorFlow na XP e na BrandLovrs, se você gerou esse gráfico |
| **LIME** | Explica uma previsão de cada vez, com um modelo simples ao redor dela | Igual ao SHAP; menos comum |
| Feature importance | Ranking das variáveis que mais pesam no modelo (Random Forest, XGBoost) | É o "primo simples" do SHAP. Se você mostrou isso, já é explicabilidade |

## 3. Métricas de texto gerado (requisitos #9 e #13)

| Termo | O que é | Paralelo possível |
|---|---|---|
| **BLEU** | Compara uma tradução com uma tradução de referência, palavra por palavra | Sem paralelo conhecido (tradução automática) |
| **ROUGE** | Compara um resumo com um resumo de referência | Se algum eval de resumo usou referência |
| **BERTScore** | Compara o significado de dois textos com embeddings, não só as palavras | Se algum eval comparou respostas por similaridade |
| Métricas de RAG (Ragas, DeepEval) | Fidelidade ao documento, relevância da resposta, precisão da busca | **Existe no seu site:** a página `ragas-lab` compara técnicas de busca com Ragas, DeepEval e Promptfoo. É projeto pessoal, não profissional |
| LLM-as-Judge | Um LLM dá nota às respostas de outro | **Já está no CV e no LinkedIn:** evals com LLM-as-Judge versionados junto do código |
| Corpus | Conjunto grande de textos, organizado e rotulado | IBM Watson na XP e na Hooman: intents, exemplos e entidades são dados de treino rotulados. Não é linguística de corpus, mas é criação de dados rotulados |

## 4. MLOps (requisito #18)

| Termo | O que é | Paralelo possível |
|---|---|---|
| Versionamento de modelos | Guardar cada versão do modelo, com os dados e os parâmetros usados | Evals e prompts versionados junto do código (LinkedIn). Para LLM, isso se chama **LLMOps** |
| Model registry | Catálogo de modelos com versão, estado e quem aprovou. O mais comum é o **MLflow** | O MLflow já vem no **Databricks**. Se você registrou modelos no Databricks da XP, é isso |
| Drift | O modelo piora com o tempo, porque os dados reais mudam | XP: as categorias de solicitação mudaram e o modelo começou a errar? |
| Retreinamento | Treinar de novo com dados novos, de forma periódica ou quando o drift aparece | Se os modelos da XP ou da BrandLovrs eram retreinados |

## 5. Segurança de IA (requisito #16)

| Termo | O que é | Paralelo possível |
|---|---|---|
| **OWASP Top 10 for LLM Applications** | Lista dos 10 maiores riscos de aplicações com LLM. Inclui **prompt injection**, **vazamento de dados sensíveis**, **saída insegura** e **agência excessiva** (o agente com permissão demais) | **Paralelo forte:** seus testes de prompt injection, permissões de ferramentas, proteção de dados sensíveis e validação de saída são itens dessa lista. Se os testes cobriram essas categorias, dá para citar OWASP |
| Gestão de segredos | Chaves de API e senhas guardadas num cofre (Secret Manager, Key Vault), nunca no código | Deploys no Google Cloud na Contabilizei e na Deloitte, se usaram o Secret Manager |
| **MITRE ATLAS** | Catálogo de ataques a sistemas de IA, no estilo do MITRE ATT&CK | Só se você estudou |

## 6. Regulação e risco de IA (requisito #17)

| Termo | O que é | Paralelo possível |
|---|---|---|
| **EU AI Act** | Lei da União Europeia que classifica a IA por risco: proibida, alto risco, risco limitado e risco mínimo. Alto risco exige gestão de risco, governança de dados, documentação e supervisão humana. Risco limitado exige avisar que a pessoa fala com uma IA | Seus chatbots avisavam que eram robôs? Isso é a obrigação de transparência do risco limitado. Mas conhecer a lei exige estudo dela; LGPD não equivale |
| **GDPR / RGPD** | Lei europeia de proteção de dados. A LGPD foi inspirada nela | Seus levantamentos de LGPD usam os mesmos conceitos (registro de tratamento, relatório de impacto, base legal) |
| **NIST AI RMF** | Framework americano de risco de IA, em 4 funções: Govern, Map, Measure, Manage | Evals, guardrails e revisão de viés são exemplos de "Measure" e "Manage" |
| **ISO/IEC 42001** | Norma de sistema de gestão de IA, no estilo da ISO 27001 | Só se a empresa seguiu a norma |
| **ISO/IEC 27001** | Norma de segurança da informação | Só se você participou de auditoria ou controles dessa norma |

## Paralelos mais fortes, pelo que já se sabe

1. **OWASP LLM Top 10:** seus testes de prompt injection já são parte dela.
2. **LLMOps:** evals com LLM-as-Judge versionados junto do código.
3. **Dados de treino rotulados:** intents e exemplos no IBM Watson (XP e Hooman).
4. **Métricas de RAG:** a página `ragas-lab` do seu site (projeto pessoal).
5. **Feature importance:** se você mostrou o peso das variáveis nos modelos da XP ou da BrandLovrs.

## Paralelos fracos (não forçar)

- EU AI Act, ISO/IEC 42001, MITRE ATLAS: precisam de estudo ou de uso direto.
- BLEU e linguística de corpus: sem paralelo profissional conhecido.
