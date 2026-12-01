# Pesquisa: projetos de transmissão de dados por som (consulta em 01/12/2026)

Pedido do Eduardo: achar vários projetos que transmitem dados por som, no GitHub, para comparar com o Farol 4 (que transmite por luz).

## Método

- Busca: `gh search repos` com os termos `sstv`, `sstv android`, `ggwave`, `data over sound`, `acoustic modem`, `audio data transfer`, `audio modem qr`, `sound transfer file`. Ordenado por estrelas.
- Conferência: README de cada projeto relevante (`gh api repos/<dono>/<repo>/readme`), data do último push e licença.
- Os números de velocidade são **do autor de cada projeto**. Não medi nenhum deles.

## Projetos relevantes (transmissão de dados)

| Projeto | Estrelas | Licença | Último push | Linguagem | Velocidade (declarada) | Notas |
|---|---|---|---|---|---|---|
| [ggerganov/ggwave](https://github.com/ggerganov/ggwave) | 7.955 | MIT | 2026-04-16 | C++ | 8 a 16 bytes/s | Biblioteca mais conhecida. Tem demos no navegador (WebAssembly). Usa FSK com Reed-Solomon. Para mensagens curtas |
| [dweekly/cyrinx](https://github.com/dweekly/cyrinx) | 17 | Apache-2.0 | 2026-12-01 | Python/C | 36,6 kbps; 65,9 kbps em teste mais recente | Ruído-tolerante com OFDM. Tem whitepaper e registro de medições. Notebook para celular. Os números são do autor, em teste próprio |
| [quiet/QuietModemKit](https://github.com/quiet/QuietModemKit) | 459 | BSD-3-Clause | 2021-05-19 | Objective-C | ~7 kbps (som audível); ~64 kbps (cabo de 3,5 mm) | Framework iOS da biblioteca Quiet. Sem atualização há mais de 4 anos |
| [jamesonrader/data-over-sound](https://github.com/jamesonrader/data-over-sound) | 784 | "other" (verificar) | 2025-02-26 | Objective-C | Não declarada | Ultrassom. O autor diz que funciona em ambientes com muita gente, a até 3 metros, mas não há número de taxa |
| [fhstp/SoniTalk](https://github.com/fhstp/SoniTalk) | 62 | "other" (verificar) | 2020-02-21 | Java | Não declarada | Protocolo aberto de comunicação acústica, com foco em privacidade. Só Android |
| [raytheonbbn/hammer](https://github.com/raytheonbbn/hammer) | 200 | GPL-3.0 | 2021-05-04 | Java | Não declarada | Modem acústico para o ATAK (aplicativo militar). Funciona pelo rádio de voz. Licença forte: não copiar código |
| [melbinjp/audio_data_transfer](https://github.com/melbinjp/audio_data_transfer) | 2 | ISC | 2026-08-01 | TypeScript | Lenta, não declarada | **Mais parecido com o Farol:** roda no navegador, em duas abas ou dois aparelhos. Usa FSK de 4 tons. Tem demo ao vivo |
| [geckoanton/Oscillera](https://github.com/geckoanton/Oscillera) | 132 | Sem licença | 2022-09-21 | — | 10 bytes/s (só o ID do arquivo) | Web, com servidor temporário. Sem licença, então não dá para reaproveitar código |
| [olgamiller/SSTVEncoder2](https://github.com/olgamiller/SSTVEncoder2) | 255 | Apache-2.0 | 2026-08-25 | Java | Imagem, não arquivo | Gera SSTV (imagem por som), o mesmo tipo do reel |
| [xdsopl/robot36](https://github.com/xdsopl/robot36) | 525 | 0BSD | 2026-10-03 | Java | Imagem, não arquivo | Decodificador SSTV do app Robot 36 que aparece no reel. Licença livre |

## Fora do escopo (encontrado, mas não é transmissão de dados por som)

- **Modems acústicos submarinos:** `EvoLogics/sdmsh`, `xialing95/Open_Modem`, `dswinters/acoustic-beacons`. Usam água, não ar.
- **Rádio geral:** `jgromes/RadioLib`, `dividebysandwich/sdroxide`. Não são sobre som.
- **Páginas de spam:** `dawndatapanel/anydesk--*`, que usam "sound-transfer" só como palavra-chave.
- **Dados em áudio para esteganografia:** `CleraNoronha/secure_audio_data_transfer`, de 2026, não tem estrelas. Não avaliado em detalhe.

## Comparação com o Farol 4 (cuidado com o número)

| Sistema | Canal | Taxa | Fonte da taxa |
|---|---|---|---|
| Farol 4, formato binário, bloco 880 | Luz (QR) | ~29,6 KB/s, ~237 kbps | Medição minha, câmera simulada, notebook (ver `docs/teste-binario-2026-11-18.md`) |
| Farol 4, formato texto, bloco 600 | Luz (QR) | ~16,7 KB/s, ~134 kbps | Mesma medição |
| Cyrinx, versão mais recente | Som (áudio) | 65,9 kbps | Autor, notebook para celular |
| Quiet, som audível | Som (áudio) | ~7 kbps | Autor (documentação) |
| ggwave | Som (áudio) | 8 a 16 bytes/s (~0,06 a 0,13 kbps) | Autor (README) |

**Leitura honesta:**
- Os números de som são declarados pelos autores. Não os reproduzi.
- O número do Farol vem de câmera simulada, com QR de 113 módulos. Em celular real, ele deve cair.
- Pelos números declarados, o som com OFDM (Cyrinx) fica perto da ordem de grandeza da luz. Mas o Farol tem vantagem de taxa em bancada. O som tem vantagem de funcionar sem câmera.
- Para comparar de verdade, falta um teste no mesmo aparelho, na mesma distância e com o mesmo arquivo.

## Plano de acompanhamento

- [ ] Testar `ggwave` e `melbinjp/audio_data_transfer` no navegador do notebook, com o mesmo arquivo de 200 KB usado no Farol
- [ ] Ler o whitepaper do Cyrinx e reproduzir o teste de 36,6 kbps, se o código estiver disponível
- [ ] Confirmar a licença de `jamesonrader/data-over-sound` e de `SoniTalk` (aparecem como "other")
- [ ] Decidir se o som entra no backlog do Farol como canal de reserva, para quem não consegue usar a câmera

## Fontes

Todos os links estão nas tabelas acima. Consulta feita com `gh` em 01/12/2026. Os dados de estrelas, licença e último push são os da data da consulta e podem mudar.
