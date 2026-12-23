# Farol 4 — RGB com recuperação direcionada

O arquivo é transmitido por QR RGB, com até três blocos numerados por quadro.
O receptor mostra o que falta e, opcionalmente, pede esses blocos pelo Supabase
Realtime. O transmissor os prioriza e para quando recebe a confirmação de
integridade. Farol 1, 2 e 3 permanecem separados.

## Usar

1. Abra `/farol4/` nos dois aparelhos. No celular, o modo receptor é selecionado automaticamente; você ainda pode trocar para enviar.
2. No transmissor, escolha um arquivo. Ele sempre cria uma nova sala e mostra o QR de conexão. O receptor lê esse QR e entra na sala do transmissor. A opção automática controla apenas o início do envio; desmarcá-la não impede o pareamento. **Criar conexão** continua disponível no transmissor para criar outra sala manualmente.
3. No receptor, toque em **Ligar câmera e escanear**, permita a câmera e aponte para esse QR.
4. O receptor conecta ao Supabase e confirma que está pronto. O transmissor inicia automaticamente, se a opção correspondente estiver marcada. Uma pausa manual é respeitada; use **Transmitir** para continuar.
5. Para parear novamente, use **Mostrar QR de conexão**. O convite por link e a entrada manual do código continuam disponíveis.
6. O receptor solicita lotes de até 512 faltantes a cada três segundos. Pedidos repetidos compensam desconexões e mensagens perdidas.
7. Após receber todos os blocos, verifica o SHA-256 e libera **Salvar arquivo verificado**. A confirmação via internet para o transmissor automaticamente.

Se a leitura ficar 25 segundos sem blocos novos, os aparelhos fazem uma pausa automática. Após 5 segundos, o receptor reenvia a lista de faltantes e tenta continuar, preservando o que já recebeu. Isso exige câmera ligada, página visível, conexão ativa e confirmação recente do transmissor. **Manter pausado** cancela essa tentativa. Pausas manuais, câmera parada e falhas de armazenamento não são retomadas automaticamente.

## Status da sala

A faixa no topo separa **Supabase conectado** de **outro aparelho confirmado**. O ID curto da sala deve ser igual nos dois aparelhos; ele é derivado do tópico, não é o segredo de pareamento. Uma confirmação exige mensagens autenticadas entre aparelhos em modos opostos. Após 12 segundos sem resposta, a faixa informa a ausência de confirmação recente. **Reconectar** usa o mesmo código de sala. Desconectar manualmente impede que a câmera reconecte sozinha ao mesmo QR.

O primeiro QR carrega o projeto, o segredo aleatório da sala e a identificação do arquivo. A chave pública já vem da configuração do site, tornando o QR menor. Depois da confirmação, chegam os metadados completos e os blocos RGB. O receptor aceita também o formato anterior do QR. Atualize a página nos dois aparelhos para usar este fluxo.

O teste `tests/farol4-pairing-browser.js` verifica pareamento antes dos metadados, IDs iguais, confirmação nos dois sentidos e reconexão à mesma sala, com o Supabase real e câmera sintética.

## Câmera e uso no celular

A câmera mantém a proporção da imagem, sem barras sobrepostas. No desktop, os controles ficam ao lado; no celular em pé, ficam abaixo da imagem, com ações principais fixas no rodapé. **Ajustar visão automaticamente** é ativado a cada abertura. Zoom manual e orientação de luz ficam em **Zoom e qualidade**. Sem zoom digital, a prévia usa a imagem inteira. `tests/farol4-camera-layout.js` verifica proporção, controles acessíveis e reabertura em retrato e paisagem.

O progresso e a estimativa ficam abaixo da câmera no celular. A velocidade útil conta apenas bytes novos; o tempo restante usa aproximadamente 20 segundos recentes, após pelo menos 3 segundos de amostragem. Após 8 segundos sem novos blocos, indica interrupção. Pausar mostra **Pausado** e reinicia a amostragem para a retomada. Ajustes e recuperação manual ficam recolhidos; salvar aparece após verificar a integridade.

## Pausa compartilhada

**Pausar** no transmissor e **Pausar recepção** no receptor enviam o estado pelo canal Supabase da sala. Ambos interrompem o processamento de blocos; a câmera permanece ligada. **Transmitir** ou **Continuar recepção** retoma os dois. A interface diferencia pausa local aguardando confirmação de pausa confirmada pelo outro aparelho. Sem rede, a sincronização não é imediata.

Mensagens autenticadas incluem identificação do arquivo e revisão crescente. Repetições não alternam o estado; mensagens antigas são ignoradas. Em ações simultâneas da mesma revisão, a pausa prevalece. Reconectar à mesma sala reapresenta o estado atual. Isso cobre reconexão de rede; recarregar restaura a sala salva neste navegador; o transmissor ainda precisa selecionar o mesmo arquivo e o receptor precisa ligar a câmera.

Ao concluir, o receptor tenta gravar imediatamente o estado completo no IndexedDB antes da confirmação ao transmissor. O teste de sessão inclui download e restauração logo após concluir. Armazenamento indisponível ainda é informado pela interface; a garantia depende do navegador permitir persistência.

O layout foi testado em navegador com telas de 320×568, 360×640, 390×844, 430×932 e 844×390, incluindo controles fixos durante a rolagem. Execute `tests/farol4-mobile.js` com o mesmo comando `playwright-cli run-code --filename` usado abaixo para repetir esses testes.

O controle de zoom usa a câmera quando o navegador oferece esse recurso; caso contrário, usa aproximação digital de até 3×, aplicada também à leitura. O zoom digital não recupera detalhes fora de foco. Mexer no controle desativa o ajuste automático; a caixa permite reativá-lo.

O ajuste automático faz pequenos passos após reconhecer um QR centralizado. Os avisos estimam luminosidade, contraste e enquadramento; não são uma medição calibrada nem garantem foco. Foco, exposição e balanço de branco contínuos são solicitados somente quando suportados pela câmera. A permissão para ligar a câmera ainda exige uma ação no aparelho.

Só a conexão de retorno precisa de internet durante a transferência. As páginas
e bibliotecas precisam estar carregadas; esta versão não instala um service worker
nem promete abrir novamente o site sem rede.

## Recuperação manual

Sem Realtime, a transmissão percorre os blocos em ciclos. O receptor mostra
os faltantes, por exemplo `12, 45, 800-820`. Copie o lote e cole em **Recuperação
manual** no transmissor. Clique em **Priorizar estes blocos**. A numeração visível
começa em 1. Se pausado, clique em Transmitir.

O ponto **Começar no bloco** permite retomar uma posição. Para restaurar uma
recepção parcial, use exatamente o mesmo arquivo e tamanho de bloco. O IndexedDB
salva periodicamente os blocos recebidos; fechar abruptamente pode perder os
últimos segundos. O transmissor precisa selecionar o mesmo arquivo novamente após
recarregar. A identificação e o tamanho de bloco são conferidos antes de retomar; um arquivo diferente é rejeitado enquanto houver sala salva. A sala é salva separadamente para transmissor e receptor, por até 7 dias. O segredo fica no armazenamento local do navegador; não é enviado a uma tabela. **Esquecer sala salva neste navegador**, em Conexão e ajustes, remove essa lembrança sem apagar os blocos. **Descartar recepção** remove os blocos e a sala do receptor.

## Protocolo

- `F4|P|<base64(JSON)>`: configuração pública, segredo de pareamento e ID do arquivo. O receptor só conecta automaticamente ao projeto configurado.
- `F4|M|<base64(JSON)>`: versão, nome, tamanho, tamanho de bloco, total,
  SHA-256 do arquivo e ID derivado de hash + tamanho de bloco.
- `F4|B|<ID>|<índice zero-based>|<CRC32>|<base64(bytes)>`: bloco direto.
- A cada 12 quadros, um quadro monocromático repete os metadados.
- Cada outro quadro usa R, G e B para até três pacotes.
- CRC32 rejeita blocos danificados; SHA-256 confere o arquivo completo antes
  de salvar ou confirmar a conclusão.
- O receptor ignora pacotes de outro arquivo, índices inválidos e duplicatas.
- O receptor só troca de arquivo após descartar a recepção atual.
- Se a verificação final falhar, a recepção reinicia e solicita os blocos novamente.

Os fountain codes das versões 2/3 foram substituídos por blocos diretos nesta
versão. Isso permite solicitar partes exatas e simplifica recuperação,
deduplicação e validação. Os protocolos não são compatíveis entre versões.
Sem conexão de retorno, ciclos completos podem ser menos eficientes que fountain
codes sob perdas aleatórias. O objetivo da v4 é o reenvio direcionado.

## Supabase

Projeto dedicado: `farol4` (`wkqxhzgckxlqmwbtlyeh`), organização `influo.me`, região
West EU (Ireland). Usado também pelo Farol 3 e pelo Papel. Em 23/12/2026 substituiu
o projeto `jabjrarpaukcmouhqqrz`, bloqueado com erro 402 (`exceed_egress_quota`).
O arquivo `config.json` contém apenas URL e chave pública. Não há tabela de
arquivos, upload do conteúdo nem chave secret/service_role no frontend.

Esta versão usa **Realtime Broadcast público como transporte**, protegido na
aplicação por mensagens AES-256-GCM com chave aleatória de 256 bits por conexão.
O tópico é derivado por SHA-256 do código de pareamento. O convite leva a chave
no fragmento da URL, que não é enviado na requisição HTTP ao servidor do site.
Ao abrir o convite, a aplicação retira o fragmento da barra de endereços.

Quem recebe o convite participa da conexão. O payload de controle contém
somente tipo de mensagem, ID do arquivo, índices faltantes, contagem, hash de
conclusão, identificador de cliente, sequência e horário. Não contém os bytes
do arquivo nem o nome. Mensagens inválidas, antigas ou repetidas são rejeitadas.
Os relógios dos aparelhos devem estar razoavelmente sincronizados (tolerância
de um minuto). Cada conexão suporta um transmissor e um receptor; crie outra
conexão para outro par.

Essa proteção no cliente **não é RLS nem autenticação Supabase**. Ela impede
interpretar ou forjar controles sem o segredo, mas não impede abuso de quota
com a chave pública. O serviço observa tópicos e tráfego, ainda que o payload
esteja criptografado. Para operação pública de maior escala, acrescente Auth,
canais privados e autorização de membros por sessão antes de ampliar o uso.

Em outro projeto, habilite Realtime Broadcast e permita canais públicos para
este cliente. Preencha a URL e a chave pública na seção de configuração. Não
é necessário criar tabelas ou habilitar replicação Postgres para Broadcast.
Uma falha de conexão não interrompe o envio óptico; a lista manual continua útil.
Nenhum recebimento é confirmado apenas pelo ACK do servidor: a conclusão vem
do receptor, depois do hash.

Documentação consultada:
- [Broadcast](https://supabase.com/docs/guides/realtime/broadcast)
- [Autorização de canais](https://supabase.com/docs/guides/realtime/authorization)

## Limites desta versão

- Até 32 MiB, 256/400/600 bytes por bloco, sem compressão.
- Câmera exige HTTPS ou localhost; leitura RGB depende de foco, exposição,
  distância e reprodução de cores. Não há promessa de ganho fixo de velocidade.
- Bibliotecas locais: qrcode-generator 1.4.4, jsQR 1.4.0 e supabase-js 2.91.0.
  Licenças preservadas em `vendor/`.
- O conteúdo óptico não é criptografado. SHA-256 verifica integridade, não
  comprova a identidade de quem está mostrando o QR.
- Estado local ocupa espaço aproximadamente proporcional ao arquivo; a
  persistência pode falhar em navegação privada ou com armazenamento cheio.
- Abas suspensas pelo sistema podem atrasar transmissão, câmera e mensagens.

## Validação

Da raiz do repositório:

```powershell
node --test tests/farol4.test.mjs
$env:FAROL_LIVE='1'
node --test tests/farol4.test.mjs
Remove-Item Env:FAROL_LIVE
npm run build
```

O teste com `FAROL_LIVE=1` usa o projeto real configurado, abre dois clientes
efêmeros, troca pedidos de faltantes e confirma recuperação com SHA-256. O teste
padrão cobre desordem, duplicatas, corrupção, identidade, limites, persistência,
criptografia e rejeição de mensagens.

Para repetir a verificação no navegador, inicie o servidor:

```powershell
node node_modules/astro/astro.js dev --host 127.0.0.1 --port 4322
```

Em outro terminal:

```powershell
New-Item -ItemType Directory -Path output/playwright -Force
node -e "require('fs').writeFileSync('output/playwright/farol4-source.bin',Uint8Array.from({length:3200},(_,i)=>(i*13)%256))"
npx --yes --package @playwright/cli playwright-cli -s=farol4 open http://127.0.0.1:4322/farol4/index.html
npx --yes --package @playwright/cli playwright-cli -s=farol4 run-code --filename tests/farol4-session-browser.js
```

O roteiro de sessão verifica pausa nos dois sentidos, retomada, reconexão, download e restauração imediata. Usa duas páginas e uma câmera sintética para exercitar os QR reais,
o scanner e o canal Supabase real. Em 8 de setembro de 2026, recebeu inicialmente
3/8 blocos, pediu 4–8, reconstruiu, verificou, baixou arquivo idêntico e confirmou
parada automática. Também verificou restauração, modo receptor no celular, zoom digital, pareamento óptico, início automático, respeito à pausa manual e ausência de overflow em 390px.
Isso não substitui um teste físico entre dois aparelhos; esse teste permanece
pendente.


## Acessibilidade e validação em aparelhos

A interface inclui atalho de teclado para a transferência, foco visível e ajuste de layout para largura útil pequena, incluindo ampliação CSS de 200% em 390 px. Os controles deixam de ficar fixos quando essa ampliação reduz demais a área disponível. Esse teste de reflow não certifica zoom de todos os sistemas móveis nem leitor de tela.

O roteiro físico está em `docs/farol4-teste-fisico.md` no repositório. Ainda é necessário executá-lo entre um computador e um celular real, usando a mesma versão numa prévia HTTPS acessível aos dois. `localhost` no celular aponta para o próprio celular. Os testes automatizados usam câmera sintética e Supabase real, sem comprovar foco, exposição ou desempenho óptico de um aparelho físico.


## Teste de leitura antes do envio

No receptor, ligue a câmera, abra **Teste de leitura** e toque em **Medir leitura**. No transmissor, abra **Testar leitura antes de enviar** e inicie **Testar QR por 8 segundos**. O teste usa a velocidade e o tamanho de bloco selecionados nos ajustes e mantém o envio do arquivo pausado.

São quadros RGB de exemplo (`F4|C|…`), com sequência e verificação de corrupção. O receptor conta canais únicos, sem dar crédito às leituras repetidas do mesmo quadro. Ao terminar, informa a proporção lida, uma sugestão conservadora de quadros por segundo e orientação de enquadramento. Ajuste a velocidade manualmente e repita se necessário. Com poucos quadros distintos, não sugere velocidade. Os quadros de teste não alteram os blocos do arquivo e não exigem retorno via Supabase.

A medição é uma amostra das condições atuais; não certifica câmera, foco nem taxa futura. Abertura tardia da medição reduz a proporção observada e pode levar a uma sugestão mais conservadora. O zoom continua disponível nos controles da câmera; não há medição calibrada de luz.

## Diagnóstico da transferência

O status distingue internet ausente segundo o navegador, tentativa/erro de conexão, falta de resposta do outro aparelho, câmera desligada, ausência de QR recente e QR reconhecido sem blocos novos. A observação óptica tem uma margem inicial de 8 segundos; ausência de resposta remota usa 12 segundos. São indícios para orientar a ação, não prova da causa de uma falha. Avisos específicos de configuração ou retomada permanecem na página.


## QR ampliado e retomada seletiva

No desktop, o QR ocupa quase toda a altura e as informações ficam na lateral. A câmera solicita orientação conforme o aparelho e preserva a proporção real. Leituras novas, repetidas e inválidas aparecem no receptor. O progresso é informado mesmo pausado; após receber o relatório, o transmissor envia os faltantes e aguarda o próximo lote em vez de reiniciar o arquivo. Atualize os dois aparelhos.
## Tempo acumulado da recepção

O receptor mostra bytes/MB recebidos, tempo total desde o primeiro bloco, tempo com a câmera ativa em recepção e tempo em pausas/interrupções. O tempo total inclui o intervalo entre fechar e reabrir a página; a recepção ativa exclui pausa, câmera desligada e página oculta. Câmera ligada sem novos blocos ainda conta como tempo de recepção ativa. A contagem é persistida junto ao progresso e congelada ao verificar a conclusão. Arquivos antigos não têm histórico retroativo; a interface informa essa limitação.

## Opção de correção L: 1.156 bytes por QR (21/12/2026)

Em "Bytes por bloco" há a opção "1.156 · teste · correção L". O QR continua com 113 × 113 quadradinhos, mas usa o nível de correção L (recupera 7% do código) em vez do M (15%). Cabem 1.156 bytes de arquivo em vez de 880: +31% por QR.

- Risco: no teste com imagem simulada, L quebrou antes do M quando as cores se misturam (21% de mistura: L leu 4 de 24, M leu 24 de 24). Relatório: `docs/teste-farol4-correcao-L-2026-12-21.md`.
- O receptor não precisa de ajuste: o leitor descobre o nível sozinho. Mas os dois aparelhos precisam estar nesta versão, porque a versão antiga recusa blocos acima de 880 bytes.
- Falta o teste com dois celulares. Se ler igual ao M, vira padrão.

## Arquivos de até 1 GB (21/12/2026)

O limite subiu para 1.000.000.000 bytes. A forma de ler, guardar e conferir é a mesma das seções abaixo. Prints de vídeo e áudio extraído continuam com 200 MB, porque são montados no navegador antes do envio.

- Teste no Chrome (notebook, sem câmera): arquivo de 1 GB em blocos binários de 880 bytes, 1.136.364 blocos gravados no IndexedDB, retomada na metade, no máximo 2 páginas em memória, SHA-256 conferido, arquivo exportado idêntico e 1 byte acima do limite recusado. Hash no transmissor: 45 s. Gravar todos os blocos: 9 min 34 s. Conferência final: 48 s. Espaço usado: 1.002 MB.
- O receptor confere o espaço livre do navegador antes de começar e recusa se faltar (precisa de 1,15 × o tamanho do arquivo). No celular, o espaço que o navegador libera varia por aparelho e sistema.
- Tempo de transmissão: na taxa medida com câmera simulada (29,6 KB/s), 1 GB leva cerca de 9 h 23 min. Com celular real deve ser mais. A transferência pode ser pausada e retomada.
- Os dois aparelhos precisam abrir a versão nova. Uma página antiga recusa arquivos acima do limite dela.

## Arquivos de até 200 MB (18/12/2026)

O limite subiu de 100 MB para 200.000.000 bytes. A forma de ler, guardar e conferir não mudou (ver a seção abaixo). O limite protege o tempo de transferência e o espaço do celular, não a memória.

- Teste no Chrome (notebook, sem câmera): arquivo de 200 MB em blocos binários de 880 bytes, 227.273 blocos gravados no IndexedDB, retomada aos 25%, no máximo 2 páginas em memória, SHA-256 conferido, arquivo exportado idêntico e 1 byte acima do limite recusado. Hash no transmissor: 8,8 s. Gravar todos os blocos: 55,6 s.
- Tempo de transmissão de 150 MB na conta da página: cerca de 1 h 27 min a 12 quadros/s, se o receptor ler todos os QR. Na taxa medida com câmera simulada (29,6 KB/s), cerca de 1 h 25 min. Com celular real deve ser mais.
- Os dois aparelhos precisam abrir a versão nova. Uma página antiga recusa os metadados de arquivo acima de 100 MB.
- Prints de vídeo e áudio extraído seguem o mesmo limite.

## Arquivos de até 100 MB (20/09/2026)

O limite é 100.000.000 bytes. MP4 e outros arquivos são transmitidos sem conversão: o resultado é um único arquivo, idêntico ao original. Não são criados vídeos separados. O transmissor calcula o SHA-256 lendo fatias de até 1 MiB e lê somente os blocos necessários durante a transmissão.

O receptor salva páginas de aproximadamente 1 MiB no IndexedDB, com no máximo duas páginas no cache JavaScript. O mapa de blocos e as páginas alteradas são gravados na mesma transação; a retomada usa apenas o progresso salvo. A divisão indicada na interface agrupa logicamente cada 8 MiB. A conferência final também lê uma página por vez. O download reúne Blobs, sem montar um Uint8Array do arquivo inteiro; o uso de memória e disco do download depende do navegador.

Recepções antigas continuam compatíveis com o armazenamento anterior. Atualize ambos os aparelhos para usar arquivos acima do limite anterior. O navegador precisa ter espaço disponível; limpar os dados do site apaga a retomada. Feche outras abas antigas caso impeçam a atualização do IndexedDB.

Dividir em partes reduz a memória e facilita a recuperação, mas não aumenta a velocidade do canal óptico. A estimativa de tempo deve se basear nos bytes novos recebidos.

SHA-256 incremental: hash-wasm 4.12.0, distribuído localmente em `vendor/sha256.umd.min.js`, origem https://cdn.jsdelivr.net/npm/hash-wasm@4.12.0/dist/sha256.umd.min.js ; licença MIT em `vendor/LICENSE-hash-wasm.txt`.

Validação: `tests/farol4-parts-browser.js` exercita 100 MB e 250.000 blocos no IndexedDB real do Chromium, retomada aos 25%, rejeição de duplicatas/corrupção, hash e Blob final. É um teste de processamento/armazenamento, não uma transmissão óptica física de 100 MB.

## Vídeo para prints no navegador

Em Enviar arquivo, abra **Vídeo → prints em ZIP**, escolha um vídeo, intervalo em segundos ou minutos e JPEG/PNG. **Gerar ZIP e usar no Farol** captura as imagens localmente e seleciona o ZIP para transmissão; também oferece download. Nenhum vídeo é enviado para processamento externo. O navegador precisa conseguir decodificar o formato/codec; MP4 H.264 é uma opção comum.

O limite do ZIP é 100 MB e o máximo é 5.000 capturas por execução. Aumente o intervalo para reduzir o tamanho. Mantenha a aba aberta. Os prints mantêm a resolução do vídeo, mas não incluem áudio nem os quadros entre os instantes escolhidos. JPEG usa qualidade 92%; PNG evita perdas adicionais na captura. O manifesto no ZIP registra os instantes solicitados. O download usa a pasta escolhida/configurada pelo navegador, sem criar uma pasta arbitrária na Área de Trabalho.

### Descartar prints semelhantes

Opção desativada inicialmente. Quando ativada, compara cada captura com a última imagem mantida e sempre preserva a primeira. A comparação usa uma prévia com largura máxima de 960 pixels e diferenças globais e por regiões de 16×16 pixels. Conservadora (padrão), Equilibrada e Descartar mais ajustam a tolerância. É uma aproximação visual: detalhes muito pequenos podem ser descartados. Revise o ZIP para conteúdos importantes.

A interface mostra capturas analisadas, mantidas e descartadas; o manifesto registra o filtro e os instantes mantidos. Testes cobrem cenas repetidas/mudanças de cena no navegador e mudanças localizadas em imagens sintéticas.

### Transmitir somente o áudio

Escolha o vídeo no painel de prints e clique em **Extrair áudio e usar no Farol**. Web Audio e MediaRecorder recodificam o áudio localmente em tempo real, sem enviar o vídeo a servidores. O ZIP contém apenas o áudio e um manifesto; é selecionado automaticamente para transmissão. O formato varia conforme o navegador (M4A, WebM ou Ogg). Mantenha a aba ativa durante toda a duração do vídeo. É possível cancelar. Vídeos sem áudio podem resultar em silêncio; baixe a cópia para conferir antes de transmitir. O limite continua sendo 100 MB.

### Prints compactos e prévia

O padrão Original mantém resolução e formato selecionados (JPEG 92% ou PNG). Compacto cria JPEG 85%, com dimensão maior limitada a 1600 pixels, mantendo proporção e sem ampliar imagens pequenas. Só substitui a captura se ficar menor. É compressão com perdas; para texto pequeno, confira a prévia ou mantenha Original/PNG. A prévia compara somente o primeiro print, com dimensões, tamanhos e economia. O resultado final informa economia das imagens mantidas, separada do descarte de semelhantes. O botão Enviar só o áudio de um vídeo fica visível junto à seleção de arquivo no transmissor.

Atualização: o modo compacto agora permite 800, 1200 ou 1600 px e qualidade JPEG de 50%, 65%, 75% ou 85%. Padrão compacto: 1200 px / 75%. A prévia estima o tamanho total usando somente o primeiro print e o intervalo escolhido, sem descontar semelhantes; não é garantia do tamanho final.
