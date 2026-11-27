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
