# Limpeza da pasta MeuSite (29/11/2026)

Pedido do Eduardo: apagar `.venv-airllm`, `tmp` e `work` da pasta `MeuSite`, e documentar tudo.

## Resumo

| Item | Valor |
|---|---|
| Tamanho da pasta antes | 7,37 GB |
| Pastas apagadas | `.venv-airllm` (4,50 GB), `tmp` (1,70 GB), `work` (0,79 GB) |
| Arquivos apagados | 103.411 |
| Como | Movidas para a Lixeira do Windows (dá para restaurar) |
| Backup do que só existia aqui | `Projetos\_backups\MeuSite-limpeza-2026-11-29.zip` (9,6 MB, fora deste repositório) |

## Antes de apagar: o que foi conferido

1. Cada repositório git dentro das pastas: remote, branch, último commit, arquivos alterados e commits que não estão em nenhum remote.
2. O que é trabalho do Eduardo e não existe em outro lugar foi para o backup. O que pode ser baixado de novo (clones do GitHub, `node_modules`, ambiente Python) não foi, só ficou listado.
3. O zip foi testado (`testzip` sem erro) e o bundle do git foi conferido com `git bundle verify`.

## `.venv-airllm` (4,50 GB)

Ambiente Python 3.13.3 de um teste com AirLLM, de 15/09/2026. Tem 41 pacotes.

- Para recriar: `python -m venv .venv-airllm` e `pip install -r .venv-airllm-requirements.txt` (a lista está no zip).

## `tmp` (1,70 GB)

| Subpasta | Tamanho | O que era | No backup |
|---|---|---|---|
| `recovery-audit-benchmarks` | 1.710 MB, 28.883 arquivos | Catálogo de benchmarks públicos para auditoria de recuperação (Ciru, FinBalance, FinRCA, Bankstatemently, FreightAuditPro). `sources/` tem os clones; `inputs/`, `answer-keys/` e `scenario-bundles/` são cópias recortadas deles | `README.md`, `input-manifest.csv`, `organize_scenario_bundles.ps1` e `s3-export/`. Clones e cópias ficam de fora |
| `papel-browser` | 18 MB | `node_modules` e `package.json` de um teste de navegador | Só `package.json` e `package-lock.json` |
| `airllm-hf`, `airllm-hf2` | 11 MB | Cache do Hugging Face do teste com AirLLM | Sim |
| `gecx-roadmap-01a08811-…` | 378 MB com `node_modules` | Script `build-roadmap.mjs` e 4 imagens do roadmap GECX | Sim, sem `node_modules` |
| `pdfs` | 1 MB | `create_helpdesk_kb.py` e páginas renderizadas | Sim |
| `gecx-helpdesk-poc-share.tar.gz` | < 1 MB | Pacote do POC de helpdesk GECX | Sim |

Clones apagados (todos limpos, sem commit fora do remote; para recuperar, clonar de novo):

| Clone | Remote | Último commit |
|---|---|---|
| `bank-statement-benchmark` | https://github.com/bankstatemently/bank-statement-parsing-benchmark | `bae55c4` 2026-10-04 |
| `ciru-invoice-sandbox` | https://github.com/ciru-ai/invoice-sandbox-benchmark | `b8cb58f` 2026-06-10 |
| `finbalance` | https://github.com/Devansh1105/finbalance | `a1062b7b` 2026-08-31 |
| `finrca-bench` | https://github.com/PratikGhawate/FinRCA-AI-Bench | `76c93ec` 2026-08-17 |
| `freight-auditpro` | https://github.com/hackfest-dev/HF26-48 | `c1e2b84` 2026-04-19 |

## `work` (0,79 GB)

| Subpasta | Tamanho | O que era | Situação no git | No backup |
|---|---|---|---|---|
| `laya` | 673 MB | Clone de https://github.com/NandhaKishorM/laya (projeto de outra pessoa), com testes locais do Eduardo | Limpo no remote; 8 arquivos novos do Eduardo, nunca commitados | Os 8 arquivos: `TESTE-LOCAL.md`, `teste_pt.py`, `flappy_server.py`, `requirements-local.txt`, `resultado-pt.json` e 3 logs |
| `github-eduardo-pages` | 137 MB | Clone antigo deste site (`eduardomoraesritter.github.io`), parado em `4fcc669` de 05/10/2026 | Sem commit fora do remote; a pasta `outputs/` nunca foi commitada | `outputs/` |
| `gecx-helpdesk-poc-share` | < 1 MB | POC público do widget GECX Helpdesk | **Sem remote. 1 commit (`421902f`, 11/09/2026) que só existia aqui** | Repositório inteiro como `gecx-helpdesk-poc-share.bundle`, mais os arquivos |
| `solar-poc` | 2 MB | POC solar: `PLANO.md`, `poc.py`, `server.py`, `solar.py`, `gemini.py`, `web/`, `output/`. Tem um clone de https://github.com/RevAlign/revalign-overhead (limpo) | — | Tudo, menos o clone e o `__pycache__` |
| `social-graph` | < 1 MB | `llm-check.json` | — | Sim |

## Como recuperar

1. **Pela Lixeira:** abrir a Lixeira do Windows e restaurar `.venv-airllm`, `tmp` ou `work`. Se a pasta estava sincronizada com o OneDrive, a lixeira do OneDrive na web também guarda os arquivos por um tempo.
2. **Pelo backup:** abrir `Projetos\_backups\MeuSite-limpeza-2026-11-29.zip`. O arquivo `lista-completa-de-arquivos.tsv` dentro dele lista os 103.411 arquivos apagados, com tamanho e caminho.
3. **POC GECX com histórico:** `git clone gecx-helpdesk-poc-share.bundle gecx-helpdesk-poc-share`.
4. **Clones:** clonar de novo pelos links das tabelas acima.

## Resultado (29/11/2026)

| Item | Valor |
|---|---|
| Tamanho da pasta `MeuSite` depois | 0,38 GB (antes 7,37 GB) |
| `.venv-airllm`, `tmp`, `work` | Não existem mais na pasta |
| Espaço livre no disco C: | 76,9 GB. Quase não mudou, porque os 7 GB estão na Lixeira |

Para liberar os 7 GB no disco, esvazie a Lixeira. Isso apaga de vez; depois disso, só o backup em zip recupera os arquivos.

### Problema no caminho

- `tmp` e `work` não foram para a Lixeira de uma vez: o Windows respondeu "operação não autorizada".
- Primeiro tirei a marca de somente leitura dos 210 arquivos internos do git. Não resolveu.
- Funcionou mover por partes. As duas pastas que travavam (`tmp\recovery-audit-benchmarks` e `work\solar-poc`) têm clones git dentro de uma pasta comum; movendo cada clone separado, todos foram.
- No fim sobraram 3 pastas vazias (`tmp`, `tmp\recovery-audit-benchmarks`, `work\solar-poc` e as pastas-mãe). Conferi que tinham 0 arquivos e removi direto.
