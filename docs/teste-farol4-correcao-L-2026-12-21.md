# Farol 4 · nível de correção L contra M (21/12/2026)

Pergunta do Eduardo: um QR maior manda mais dados?

## Resposta curta

- QR desenhado maior na tela: não. Só fica mais fácil de ler.
- QR com mais quadradinhos (versão maior): sim, mas cada quadradinho fica menor para a câmera. A pesquisa de 13/11 já mostrou que o QR de 177 × 177 falha num monitor lido à distância de um braço.
- Trocar o nível de correção de erro de **M** (o atual) para **L**, no mesmo QR de 113 × 113: **+29% de dados por QR** (1.156 contra 896 bytes de arquivo). No teste com imagem suja, L só ficou pior que M quando as cores se misturam muito.

## Capacidade medida (QR de 113 × 113, formato binário, 15 bytes de cabeçalho)

| Nível | Bytes no QR | Bytes de arquivo por QR | Hoje o Farol usa |
|---|---|---|---|
| M | 911 | 896 | 880 |
| L | 1.171 | 1.156 | — |

A estimativa de "cerca de 1.250 bytes" que dei antes do teste estava alta: com 1.265 bytes o QR passa para 117 × 117.

## Teste de leitura com imagem suja

Método: quadros RGB montados como o app monta (3 QR, um por cor, 6 px por quadradinho). Cada quadro foi posto numa imagem de câmera de 1100 × 1100 e sujo com mistura de cores (cada canal recebe uma parte dos outros dois), desfoque, ruído e QR menor na imagem. Cada canal foi lido com o mesmo leitor do app (zxing-wasm, `tryHarder`). Conta como lido só o QR que devolveu o tamanho exato. 8 quadros × 3 cores = 24 leituras por linha. Página local no Chrome do notebook.

| Condição (base: QR 70% da imagem, desfoque 1 px, ruído 10) | M | L |
|---|---|---|
| Mistura de cores 16% a 20% | 24/24 | 24/24 |
| Mistura de cores 21% | 24/24 | **4/24** |
| Desfoque 1,2 / 1,4 / 1,6 px (mistura 12%) | 24/24 | 24/24 |
| Ruído 20 / 30 / 40 (mistura 12%) | 24/24 | 24/24 |
| QR ocupando 35% / 30% / 26% da imagem | 24/24 | 24/24 |
| Mistura 22%, desfoque 1,4 px, ruído 14 (primeira rodada) | 0/36 | 0/36 |

Leitura: a única diferença apareceu na mistura de cores. Entre 20% e 21% de mistura, L quebra e M ainda lê. É o risco que a pesquisa de 13/11 já apontava para o Farol, porque as três cores se misturam na câmera.

## Limites

- A imagem suja é sintética. Não tem tremor, obturador rolante, moiré da tela, reflexo nem exposição automática. Quanto a mistura de cores de um celular real chega perto de 20% não foi medido.
- A decisão só sai de um teste com dois aparelhos reais.

## Proposta

1. [x] Pôr o L como opção nos ajustes, sem virar padrão. Feito em 21/12/2026: "Bytes por bloco" ganhou a opção "1.156 · teste · correção L". Teste no Chrome: arquivo de 40 KB, QR de 113 × 113, 35 blocos lidos pelo leitor do app, hash conferido, arquivo idêntico.
2. [ ] Testar M e L com os dois celulares, no mesmo lugar, e comparar os blocos novos por segundo.
3. [ ] Se o L ler igual, virar padrão: +29% na teoria.
4. [ ] De graça, sem risco: o M cabe 896 bytes no mesmo QR, e hoje o Farol usa 880 (+1,8%).
