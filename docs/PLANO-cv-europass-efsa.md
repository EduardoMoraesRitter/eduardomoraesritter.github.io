# Plano: Europass (inglês) no padrão do modelo EFSA (27/11/2026)

Pedido do Eduardo: mudar o Europass em inglês
(https://eduardomoraesritter.github.io/cv-files/Eduardo-Ritter-Europass-EN.pdf) para seguir o padrão de
`Downloads\EFSA Recommended CV Template.pdf`, tirar print e comparar.

Nota: uma tentativa anterior, no mesmo dia, usou outro PDF como modelo (um "ebook", não um currículo). Ela foi
desfeita e o commit dela (`2c23815`) saiu da branch sem ir para o `main`.

## O que o modelo usa (medido com PyMuPDF e nos prints)

| Item | Modelo EFSA | Europass antes |
|---|---|---|
| Fonte | Arial (Regular, Bold, Italic) | Segoe UI |
| Cabeçalho | Faixa azul-clara `#f4f9fc` com logo Europass à direita; nome em cinza `#565656`, 16 pt; linha azul; dados pessoais em linha com separador | Sem faixa; nome preto 22 pt; dados em lista de duas colunas |
| Título de seção | Ponto azul à esquerda, maiúsculas, negrito, 11 pt, linha `#519ccb` embaixo | Coluna própria à esquerda, azul `#003399` |
| Ordem | Position, About me, Education, Work experience, Language skills, Certifications | Personal info, Work, Education, Personal skills |
| About me | Parágrafo em terceira pessoa, justificado | Não tinha |
| Educação e certificados | Linha pequena cinza (datas, lugar) + nome em negrito + instituição, separados por linha azul | Data em coluna à esquerda |
| Trabalho | `CARGO – EMPRESA – datas`; subprojetos `[datas] papel / projeto / cliente` em negrito; marcadores | Data em coluna à esquerda |
| Idiomas | Tabela CEFR (compreensão, fala, escrita), primeira linha com fundo claro | Texto corrido |
| Rodapé | Número da página à direita | Sem número |

## Itens

- [x] Renderizar o modelo e o Europass atual em imagem e medir fontes, cores e posições
- [x] Reescrever `src/pages/cv/europass.astro` no padrão EFSA, sem inventar dados (sem data de nascimento, gênero, cidade da Deloitte nem datas por projeto). Novo: "About me" em terceira pessoa, montado só com fatos que já estavam no currículo; BrandLovrs e XP agrupados como no modelo (`[datas] cargo`); "Honours and awards" no estilo de "Certifications"
- [x] Gerar o PDF novo em `public/cv-files/Eduardo-Ritter-Europass-EN.pdf`: 3 páginas (antes 4), fontes ArialMT e Arial-BoldMT, número da página no rodapé
- [x] Comparar os prints lado a lado: [`p1`](europass-efsa-comparacao-p1-2026-11-27.png) e [`p2-p3`](europass-efsa-comparacao-p2-p3-2026-11-27.png). Medido: mesmo recuo do texto do modelo (39 pt), mesmas fontes e tamanhos (nome 16 pt, título 11 pt, texto 10 pt, datas 9 pt). Corrigido: o nome ficava 14 pt mais baixo que no modelo
- [x] Commitar, subir e conferir o PDF no ar: commit `2ef07de`; o PDF baixado do site é idêntico ao gerado (27/11/2026)
- [x] Níveis CEFR do inglês (respostas do Eduardo, 27/11/2026): compreensão (Listening, Reading) B2; fala (Spoken production, Spoken interaction) e escrita B1
- [x] Segunda comparação, página por página ([`todas as páginas`](europass-efsa-comparacao-todas-2026-11-27.png)). Corrigido: páginas 2 e 3 começavam em 40 pt e o modelo começa perto de 12 pt (margem de cima 14 mm → 7 mm); faltava a linha azul abaixo de "Listening / Reading" na tabela de idiomas
- [x] Logo "europass" removido do topo (27/11/2026). O Eduardo achou amador e pediu pesquisa: o logo não é obrigatório, o editor oficial deixa tirar. Pesquisa em [`pesquisa-logo-europass-2026-11-27.md`](pesquisa-logo-europass-2026-11-27.md); antes e depois em [`europass-sem-logo-2026-11-27.png`](europass-sem-logo-2026-11-27.png)

## Ajustes de habilidades confirmados pelo Eduardo (04/12/2026)

Fonte: respostas do Eduardo no chat e o LinkedIn dele (lido em 04/12/2026). O LinkedIn fica como está, com a Contabilizei; o Europass mantém a Deloitte como emprego atual.

- [x] Vertex AI na linha de ferramentas do Google Cloud (o LinkedIn liga o Vertex AI à Contabilizei)
- [x] Medição de embeddings para o casamento entre criadores e marcas (BrandLovrs)
- [x] LGPD desde a XP Inc. e testes de prompt injection em agentes desde a Contabilizei
- [x] Ágil: Scrum e Kanban desde 2014 (o LinkedIn cita Scrum e Kanban na Grupo Abril, em 2014)
- [ ] Fica de fora até confirmação: Vertex AI na BrandLovrs, EU AI Act, fairness, SHAP, LIME, MLOps (drift, registry, retreino), tradução automática e BLEU

## PDF editado pelo Eduardo vira a fonte única (04/12/2026)

Arquivo do Eduardo: `Downloads\Eduardo-Ritter-Europass-EN-Portugal-AI-ML-LGPD-Updated.pdf` (feito a partir da versão do site de 27/11 e editado num editor de PDF). O site passa a ser a fonte única: o conteúdo do PDF foi levado para `src/pages/cv/europass.astro`.

- [x] Contato: telefone +351 934 622 059, e-mail eritter@deloitte.pt, endereço Portugal
- [x] "About me" com o texto do Eduardo
- [x] Linha de abertura da Deloitte: agentes em produção com Vertex AI e Databricks; dados de clientes alinhados à LGPD
- [x] Digital skills com o texto do Eduardo (LoRA marcado como "test projects"; Databricks na lista de ferramentas)
- [x] Mantidos os itens confirmados hoje, que o PDF do Eduardo não tinha por ser anterior: medição de embeddings (BrandLovrs), LGPD desde a XP, Scrum e Kanban desde 2014
- [x] Conferido: cada frase do "About me" do PDF está na página; 3 páginas

## CVs em inglês e português alinhados ao Europass (04/12/2026)

Pedido do Eduardo: "agora vamos ajustar o que falta". O Europass é a fonte única; os dois CVs recebem o que só estava nele.

- [x] Contato: Portugal, +351 934 622 059, eritter@deloitte.pt (no lugar do telefone e e-mail do Brasil)
- [x] Deloitte: frase dos agentes em produção com Vertex AI e Databricks e dos dados de clientes alinhados à LGPD
- [x] Habilidades: LoRA marcado como projeto de teste, como no Europass
- [x] Habilidades: linha nova de segurança de IA e privacidade (salvaguardas contra prompt injection, revisão de viés, LGPD desde a XP, testes de prompt injection desde a Contabilizei, medição de embeddings na BrandLovrs) e de forma de trabalho (Scrum e Kanban desde 2014)
- [x] O resumo em primeira pessoa de cada CV fica como está (é o texto do Eduardo, em outro estilo)
- [x] Os dois CVs passaram de 2 para 3 páginas (cerca de 4 cm na página 3). Testei apertar margem, entrelinha e letra no `src/styles/cv.css`; não mudou o número de páginas, então desfiz e ficou com 3 páginas

## Cursos e certificados nos dois; espanhol sai (04/12/2026)

Pedido do Eduardo: cursos e certificados no LinkedIn e no Europass; Stanford nos dois; o espanhol sai. Fonte dos dados: LinkedIn (Formação e Certificações), lido em 04/12/2026.

- [x] Europass, formação: DaVinci3, especialização em Data Science (2019–2020)
- [x] Europass, formação: conteúdo do curso de Stanford (LlamaIndex, LangChain, RAG, fine-tuning, agentes ReAct, LLM safety e benchmarking, LLMs multimodais)
- [x] Europass, seção nova "Courses and certifications": Claude 101 (Anthropic, 07/2026), NVIDIA Certified Associate (01–05/2024), Alura (2019–2020), Udacity (2017), Coursera (2016–2017)
- [x] LinkedIn: o LinkedIn já tem todos esses cursos e certificados; tirar o espanhol da seção Idiomas
- [x] Europass: não tem espanhol; nada a tirar
- [x] Seção "Courses and certifications" ficou perto do fim, antes de "Honours and awards", como "Certifications" no modelo EFSA. O Europass passou de 3 para 4 páginas
- [x] Espanhol excluído do LinkedIn em 04/12/2026, pelo Chrome do Eduardo; a seção Idiomas mostra só Inglês (nível avançado)
