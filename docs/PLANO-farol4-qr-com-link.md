# Plano: o QR de conexão do Farol 4 leva o link do site (04/12/2026)

Ideia do Eduardo: o primeiro QR (o de conexão) já levar o link. Assim, quem aponta a câmera normal do celular cai direto no Farol 4, sem abrir o site e o leitor antes.

## O que existe hoje (conferido no código)

- O QR de conexão é o texto `F4|P|<dados>` (`public/farol4/pairing.mjs`). Só o leitor do próprio Farol entende. A câmera normal do celular mostra um texto sem uso.
- O Farol já tem convite por link: o botão "copiar convite" monta `…/farol4/#url=…&code=…&mode=receive`, e a página lê esse link ao abrir, entra no modo certo e apaga o código da barra de endereço (`app.mjs`, linhas 1202 a 1232).
- O link ainda exige um clique em "Entrar na conexão" e não leva o arquivo (`file`), que o QR leva.
- Tamanho medido: o QR passa de 277 para 323 caracteres, de 65 para 69 módulos. Continua fácil de ler.

## Fluxo

| Passo | Hoje | Com o link no QR |
|---|---|---|
| 1 | Abrir o site no celular | Apontar a câmera normal para o QR |
| 2 | Escolher "Receber" | Tocar no link que aparece |
| 3 | Ligar a câmera | Permitir a câmera |
| 4 | Ler o QR de conexão | (já conectado) |

## Itens

- [x] `pairing.mjs`: `pairLink(base, dados)` monta `…/farol4/#p=<dados>` só com caracteres seguros para link; `pairFromLink(texto)` devolve o pacote `F4|P|…` ou nada. O formato antigo continua aceito por `readPair`
- [x] `scan-decode.mjs` e o leitor reserva (jsQR): o leitor do Farol aceita o QR com link e o QR antigo
- [x] `app.mjs`: o transmissor mostra o QR com o link, montado com o endereço da própria página
- [x] `app.mjs`, ao abrir com `#p=`: entra em "Receber", apaga o código da barra de endereço, conecta sozinho e tem prioridade sobre uma sala salva
- [x] Câmera: a página pede a câmera sozinha depois de conectar. Se o navegador negar, aparece o aviso "Toque em Ligar câmera e escanear"
- [x] Testes de unidade (`tests/farol4-pair-link.test.mjs`, 5 testes): ida e volta, endereço local, link inválido recusado, leitor aceita os dois formatos, QR no máximo 2 versões maior. Total do Farol 4: 73 testes passando
- [x] Teste na página, duas abas e Supabase real (04/12/2026): li o QR do transmissor com o jsQR e ele continha o link; abri o link na segunda aba; ela entrou em "Receber", conectou ("Outro aparelho conectado") e a barra ficou sem o código; com câmera simulada ligada, o transmissor começou sozinho ("Receptor reconheceu o QR. Transmissão iniciada automaticamente")
- [x] Erro achado no teste: o aviso da câmera era trocado pela mensagem de conexão, que chegava depois. Agora a página espera a sala conectar antes de pedir a câmera
- [ ] Não testado: câmera de verdade (o painel de teste bloqueia a câmera) e transferência completa por esse caminho
- [ ] Teste com celular (Eduardo): câmera normal do Android e do iPhone

## Cuidados

- **Segredo no link:** o código da sala vai depois do `#`. Essa parte não é enviada ao servidor, e a página a apaga da barra ao abrir. O risco é igual ao de hoje: quem fotografa o QR já tem o código.
- **Aplicativos de câmera:** alguns guardam histórico dos links lidos. O código vale só para aquela sala.
- **Receptor na versão antiga:** não lê o QR novo. Os dois lados precisam recarregar a página.
- **Site em outro endereço:** o link usa o endereço da própria página (funciona em produção e em teste local).
