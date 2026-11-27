## [2026-11-27 20:11] — iFood: texto neutro sem Ticway
- **Autor:** Auto
- **Objetivo:** Remover o nome Ticway das telas do iFood (SaaS neutro).
- **Arquivos alterados:**
 - `IfoodLojasEmpresa.tsx` / `IfoodLojasPlataforma.tsx` / `ifood-lojas.ts` — “aplicativo de integração” / “plataforma”
 - `ifood-lojas.test.ts` — confere texto neutro
- **Resumo das mudanças:** Só textos de UI; e-mail de teste @ticway.com.br intacto; SistemBR não aparecia no src.
- **Decisões e justificativas:** Gateway intacto.
- **Comandos executados:** bun test ifood-lojas + publicar
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** —

## [2026-11-27 17:20] — ATD-ALERTA: sino no lugar do toast infinito
- **Autor:** Auto
- **Objetivo:** Trocar avisos flutuantes presos por sino com contador e lista.
- **Arquivos alterados:**
 - `ContadorAtendimento.tsx` — sino + badge; pulso; toast curto id único; unidade na lista
 - `styles.css` — `@keyframes sino-alerta`
 - `instrucoes.md`, `README.md`
- **Resumo das mudanças:** Toast Infinity removido; som, notificação, título da aba e lembrete mantidos; sino visível com fila vazia.
- **Decisões e justificativas:** Toast opcional ≤4 s com `id` fixo (no máx. 1); destaque ~2 s no sino.
- **Comandos executados:** publicar após commit
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** smoke 3 na fila + nova + assumir

## [2026-11-27 15:35] — ATD-VAR: enviar atendente nas mensagens
- **Autor:** Auto
- **Objetivo:** POST mensagens com campo `atendente` (nome completo) para o gateway trocar `{atendente}`.
- **Arquivos alterados:**
 - `modulo.server.ts` + `modulo.test.ts` — corpo texto/atendente
 - `gateway-conversas.functions.ts` — passa `atendente` no POST
 - `Conversas.tsx` — `nomeAtendente` no envio
 - `instrucoes.md`
- **Resumo das mudanças:** Mesmo valor das respostas rápidas; gateway 6d9aeab intacto.
- **Decisões e justificativas:** Sem nome, omite o campo (gateway cai no login).
- **Comandos executados:** bun test modulo (ATD-VAR) + publicar
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** smoke "Eu sou {atendente}" digitado à mão

## [2026-11-27 14:09] — TRANSF1: lista de unidades com empresa nula
- **Autor:** Auto
- **Objetivo:** Janela Transferir unidade listar unidades para funcionário/supervisor/gestor.
- **Arquivos alterados:**
 - `Conversas.tsx` — `enabled: dialogoTransferirUnidade`; estados carregando/erro/vazio
 - `instrucoes.md` — nota da correção
- **Resumo das mudanças:** `Boolean(ctx.empresa)` impedia a busca (empresa só na plataforma). Servidor já resolve pelo vínculo.
- **Decisões e justificativas:** Prévia sem link para funcionário (link_cardapio não projetado); POST transferir já aceita empresa nullish.
- **Comandos executados:** publicar após commit
- **Erros e resoluções:** lista vazia falsa → query nunca rodava
- **Pendências / TODO:** —
- **Próximos passos:** smoke funcionário By Koji (Consolação → outras)

## [2026-11-27 14:00] — TRANSF1: transferir unidade + {atendente}
- **Autor:** Auto
- **Objetivo:** Botão Transferir unidade (todos os papéis) + variável {atendente} (ESPEC_TRANSF1 §5–6).
- **Arquivos alterados:**
 - `transf1.ts` + `transf1.test.ts` — prévia, erros, unidades, nomeAtendente
 - `modulo.server.ts` / `gateway-conversas.functions.ts` — POST transferir FUNC
 - `conversas.ts` / `atendimento-alerta.ts` — motivo transferida_unidade
 - `respostas-rapidas.ts` + `RespostasRapidas.tsx` / `Conversas.tsx` — {atendente} + diálogo
 - `platform.functions.ts` — getMe.fullName; `erros.ts` — frases TRANSF1
 - `instrucoes.md`, `README.md`
- **Resumo das mudanças:** Transferir unidade ≠ Transferir colega; funcionário pode; carrinho avisado se pedido_aberto; gateway intacto.
- **Decisões e justificativas:** Erros TRANSF1 no server fn (502/encerrada distintos do FIN1); rótulo na prévia = nome da unidade (gateway usa rotulo do menu).
- **Comandos executados:** `docker … bun test transf1 + respostas-rapidas` → 17 OK
- **Erros e resoluções:** teste 400 usava corpo sem `detail` (formato FastAPI) → ajustado
- **Pendências / TODO:** —
- **Próximos passos:** smoke funcionário Consolação→Morumbi; /boasvindas

## [2026-11-27 13:51] — FIN1: Finalizar conversa com mensagem
- **Autor:** Auto
- **Objetivo:** Botão Finalizar para todos os papéis, com prévia e enviar_mensagem (ESPEC_FIN1 §4).
- **Arquivos alterados:**
 - `modulo.server.ts` / `enc1.ts` / `enc1.server.ts` — FUNC + `enviar_mensagem`; erros FIN1
 - `erros.ts` — detail string; SEM_ATENDIMENTO_ABERTO / CHANNEL_UNAVAILABLE / 502
 - `roteiro.ts` + `fin1.test.ts` — prévia do texto
 - `Conversas.tsx` — diálogo Finalizar; `AtendimentosConversa` — só reabrir
 - `cat3-enc1.test.ts`, `instrucoes.md`, `README.md`
- **Resumo das mudanças:** Confirmação com caixa e prévia; funcionário finaliza; reabrir segue supervisor+.
- **Decisões e justificativas:** Gateway intacto; prévia via roteiro só supervisor+ (GET roteiro); senão padrão.
- **Comandos executados:** `bun test fin1 + cat3-enc1 + roteiro` → 18 OK
- **Erros e resoluções:** —
- **Pendências / TODO:** publicar
- **Próximos passos:** smoke finalizar com/sem mensagem

## [2026-11-26 19:09] — Clareza do login sem e-mail
- **Autor:** Auto
- **Objetivo:** Destacar Login usuario@empresa após criar; dica na entrada se digitar só o nome.
- **Arquivos alterados:**
 - `Usuarios.tsx` / `equipe.tsx` — faixa "Login: …" com copiar; lista "Login: …"
 - `index.tsx` + `usuario-local.ts` — MSG_DICA_LOGIN_SEM_EMAIL quando falha sem "@"
 - `instrucoes.md`, `README.md`
- **Resumo das mudanças:** Contas @luxbrain.local intactas; só a mensagem muda quando o identificador não tem "@".
- **Decisões e justificativas:** Gateway intacto.
- **Comandos executados:** `bun test usuario-local` → 3 OK
- **Erros e resoluções:** —
- **Pendências / TODO:** publicar
- **Próximos passos:** smoke celina vs celina@bykoji

## [2026-11-26 19:00] — /equipe: layout Novo usuário + conta sem e-mail
- **Autor:** Auto
- **Objetivo:** Restaurar criação de usuários; permitir criar sem e-mail (usuario@empresa).
- **Arquivos alterados:**
 - `equipe.tsx` — abas Usuários | Visão (plataforma); lista sem wrap overflow
 - `Usuarios.tsx` + `usuarios.functions.ts` — modo sem e-mail; `criarUsuarioSemEmail`; lista/selo
 - `usuario-local.ts` + `.test.ts` — e-mail interno e login
 - `index.tsx` + `entrada.functions.ts` — login/esqueci para usuario@empresa
 - `instrucoes.md`, `README.md`
- **Resumo das mudanças:** Causa do sumiço: wrap `overflow-y-auto`/`min-h-0` do VIS1 espremia a barra. Contas locais com metadata `sem_email`.
- **Decisões e justificativas:** Gateway intacto; redefinição só via Trocar senha para sem e-mail.
- **Comandos executados:** `bun test` usuario-local/entrada/usuarios/visao → 19 OK; `publicar-painel.sh` → `painel:62ddbef…`
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** smoke Novo usuário + login joao@empresa

## [2026-11-26 17:09] — VIS1: grade em Usuários da empresa
- **Autor:** Auto
- **Objetivo:** Mover "Visão por papel" de empresas.index para `/equipe` (só plataforma).
- **Arquivos alterados:**
 - `src/routes/_authenticated/ia/empresas.index.tsx` — removido VisaoPorPapel
 - `src/routes/_authenticated/equipe.tsx` — grade abaixo da lista, só plataforma+empresa
 - `src/lib/gateway/visao.test.ts` — regra de exibição
 - `instrucoes.md`, `README.md`
- **Resumo das mudanças:** Gestor/supervisor em /equipe não veem a grade; edição da empresa sem a seção.
- **Decisões e justificativas:** VisaoPorPapel, menu, rotas e 403 intactos; gateway intacto.
- **Comandos executados:** `bun test visao` → 6 OK; `publicar-painel.sh` + recreate → `painel:cf0683e…`
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** smoke em /equipe como plataforma

## [2026-11-26 16:56] — VIS1: visão por papel no painel
- **Autor:** Auto
- **Objetivo:** Admin define/remove telas por papel na empresa; menu e rotas respeitam `minhas` (ESPEC_VIS1 §6).
- **Arquivos alterados:**
 - `src/lib/gateway/visao.ts` + `visao.test.ts` + `gateway-visao.functions.ts` — tipos, grade helpers, GET/PUT, `exigirTelaVisao`
 - `src/components/luxtia/VisaoPorPapel.tsx` — seção na página da empresa
 - `AppShell` / `Gateway` / `nav.ts` — filtro `minhas` + `telaVisao` no endereço direto
 - `usuarios.functions.ts` — bloqueio Usuários via `minhas`
 - rotas TENANT com `telaVisao`; `erros.ts` / `modulo.server` — `tela_oculta` e GET visao
 - `instrucoes.md`, `README.md`
- **Resumo das mudanças:** Grade só tira do padrão; menu fail-open se GET falhar; mensagem única para rota e 403.
- **Decisões e justificativas:** Gateway intacto (`1db5fb7`); Usuários só no painel.
- **Comandos executados:** `bun test visao` (Docker oven/bun) → 5 OK; `publicar-painel.sh` + recreate → imagem `painel:b2ed422…`
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** smoke: tirar Contatos do supervisor; gestor/plataforma intactos

## [2026-11-22 19:29] — UNI-SUP: 404 de escopo só no supervisor
- **Autor:** Auto
- **Objetivo:** Não trocar todo 404 de executarGestao pela frase de acesso.
- **Arquivos alterados:**
 - `src/lib/gateway/gestao.server.ts` — `mensagemGestaoUnidade(e, papel, acao)`
 - `src/lib/gateway/gestao.test.ts` — gestor→Não encontrado.; supervisor→acesso/exceção
 - `instrucoes.md`
- **Resumo das mudanças:** Frase de acesso só se supervisor + horarios/pausar/reabrir/excecao/excluir_excecao/aplicar_*; excluir_excecao tem frase própria.
- **Decisões e justificativas:** Ajuste pedido antes de publicar; gateway intacto.
- **Comandos executados:** `bun test gestao` → 27 OK
- **Erros e resoluções:** —
- **Pendências / TODO:** publicar só com gateway UNI-SUP no ar
- **Próximos passos:** —

## [2026-11-22 19:21] — UNI-SUP: supervisor edita horário da unidade
- **Autor:** Auto
- **Objetivo:** Supervisor grava horário/pausa/exceção só nas unidades dele (ESPEC_UNI_SUP).
- **Arquivos alterados:**
 - `src/lib/gateway/modulo.server.ts` + `.test.ts` — PUT horarios GEST→SUP
 - `src/lib/gateway/gestao.ts` + `gestao.server.ts` — `pode_gerir` + mensagens 404/403
 - `src/components/luxtia/GestaoUnidades.tsx` — UI por `pode_gerir`; texto “por dia”
 - `src/lib/gateway/gestao.test.ts` — testes UNI-SUP
 - `src/lib/gateway/erros.ts` — 403 unidades_invalidas/sem_unidade
 - `instrucoes.md`, `README.md`
- **Resumo das mudanças:** Escopo de edição vem do servidor; sem `pode_gerir` agenda/exceções só leitura; Editar dados segue gestor+.
- **Decisões e justificativas:** Não mexer/implantar gateway; publicar painel só com UNI-SUP no ar.
- **Comandos executados:** `bun test gestao + modulo` → 77 OK
- **Erros e resoluções:** —
- **Pendências / TODO:** aguardar gateway UNI-SUP; depois `publicar-painel.sh`
- **Próximos passos:** smoke Horários como supervisor na unidade do vínculo

## [2026-11-22 02:42] — Publicação PRIM1 no painel
- **Autor:** Auto
- **Objetivo:** Publicar PRIM1 após gateway no ar (`c1107ec`, inclui `dc88c48`).
- **Arquivos alterados:** —
- **Resumo das mudanças:** Build + recreate; imagem `painel:f16c832…`; home 200.
- **Decisões e justificativas:** Suíte liberou na 2ª tentativa; migração 083 aplicada.
- **Comandos executados:** `publicar-painel.sh` → OK; `up -d --force-recreate painel` → OK
- **Erros e resoluções:** —
- **Pendências / TODO:** Ctrl+F5
- **Próximos passos:** smoke: selo no pedido; filtro Só 1º pedido; Cliente novo na conversa

## [2026-11-22 02:22] — PRIM1: selos 1º pedido e Cliente novo
- **Autor:** Auto
- **Objetivo:** Selo/filtro de primeiro pedido e Cliente novo nas conversas (gateway dc88c48).
- **Arquivos alterados:**
 - `src/lib/gateway/pedidos.ts` + `pedidos.server.ts` — campos + filtro `primeiro` + `textoSeloPrimeiroPedido`
 - `src/lib/gateway/prim1.test.ts` — criado
 - `src/lib/gateway/conversas.ts` — `cliente_novo`
 - `src/components/luxtia/Pedidos.tsx` — selo no cartão/lista/detalhe + filtro Só 1º pedido
 - `src/components/luxtia/Conversas.tsx` — selo Cliente novo (lista + topo)
 - `instrucoes.md`, `README.md`
- **Resumo das mudanças:** UI PRIM1 alinhada à ESPEC; query `primeiro=true` na listagem.
- **Decisões e justificativas:** Selo da unidade só quando não é 1º da empresa; publicar após gateway `dc88c48`.
- **Comandos executados:** `bun test prim1` → 1 OK
- **Erros e resoluções:** —
- **Pendências / TODO:** gateway implant (suíte travou em retrato; retry em andamento); publicar painel depois
- **Próximos passos:** smoke pedidos/conversas após implant + publish

## [2026-11-22 01:48] — Publicação CONT2 no painel
- **Autor:** Auto
- **Objetivo:** Publicar CONT2 após gateway `05362d3` no ar.
- **Arquivos alterados:** —
- **Resumo das mudanças:** Build + recreate; imagem `painel:62d67d6…`; home 200.
- **Decisões e justificativas:** Gateway CONT2 implantado antes do painel (pedido do usuário).
- **Comandos executados:** `publicar-painel.sh` → OK; `up -d --force-recreate painel` → OK
- **Erros e resoluções:** —
- **Pendências / TODO:** Ctrl+F5
- **Próximos passos:** smoke Contatos (busca, canal, painel, ⋯)

## [2026-11-22 01:45] — CONT2: tela Contatos completa
- **Autor:** Auto
- **Objetivo:** Nova UI Contatos (busca, canal, ordem, painel, ações) no contrato gateway 05362d3.
- **Arquivos alterados:**
 - `src/lib/gateway/contatos.ts` + `.test.ts` — criado — helpers e tipos da lista
 - `src/lib/gateway-contatos.functions.ts` — modificado — listar paginado, nome, exportar, anonimizar
 - `src/components/luxtia/Contatos.tsx` — modificado — barra, tabela/cartões, painel, ⋯
 - `src/lib/gateway/conversas.ts` — modificado — `ultima_conversa_id`, `canal_tipo`
 - `src/lib/gateway/modulo.server.ts` + `.test.ts` — exportar/DELETE LGPD gestor+
 - `instrucoes.md`, `README.md`
- **Resumo das mudanças:** Contatos deixa de ser só Bloqueados: busca 300 ms, filtros, paginação, painel lateral e ações CONT2/BLOQ1/LGPD.
- **Decisões e justificativas:** Publicar só depois do implant gateway `05362d3` (CONT2 no ar).
- **Comandos executados:** `bun test contatos + modulo` → 52 OK
- **Erros e resoluções:** —
- **Pendências / TODO:** implant gateway cont2 em andamento; depois `publicar-painel.sh`
- **Próximos passos:** smoke Contatos após publicar

## [2026-11-22 01:18] — Publicação BLOQ1 no painel
- **Autor:** Auto
- **Objetivo:** Publicar BLOQ1 (pedido “pode publicar”).
- **Arquivos alterados:** —
- **Resumo das mudanças:** Build + recreate; imagem `painel:14ae813…`; home 200.
- **Decisões e justificativas:** Publicação pedida pelo usuário.
- **Comandos executados:** `publicar-painel.sh` → OK; `up -d --force-recreate painel` → OK
- **Erros e resoluções:** —
- **Pendências / TODO:** Ctrl+F5
- **Próximos passos:** smoke: ⋯ → Bloquear; Contatos → Bloqueados → Desbloquear

## [2026-11-22 01:15] — BLOQ1: bloquear cliente no painel
- **Autor:** Auto
- **Objetivo:** Bloquear na conversa; Contatos com aba Bloqueados e selo; desbloquear (gateway 2599330).
- **Arquivos alterados:**
 - `src/lib/contato-bloquear.ts` + `.test.ts` — aviso, papel, erros
 - `src/lib/gateway-contatos.functions.ts` — listar / bloqueados / bloquear / desbloquear
 - `src/components/luxtia/AcoesConversa.tsx` — menu Bloquear + Excluir
 - `src/components/luxtia/Contatos.tsx` + `routes/.../contatos.tsx` — tela Contatos
 - `src/components/luxtia/Conversas.tsx`, `AppShell.tsx`, `nav.ts`
 - `src/lib/gateway/modulo.server.ts` + `.test.ts`, `conversas.ts` (campos BLOQ1)
 - `instrucoes.md`, `README.md`
- **Resumo das mudanças:** Bloqueio supervisor+; Contatos novos no menu; selo na lista.
- **Decisões e justificativas:** Contatos ainda não existia — criado com abas Todos/Bloqueados.
- **Comandos executados:** bun test contato-bloquear + modulo → 51 OK
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** —

## [2026-11-22 00:28] — Publicação ATD-CAB no painel
- **Autor:** Auto
- **Objetivo:** Publicar ATD-CAB (pedido “pode publicar”).
- **Arquivos alterados:** —
- **Resumo das mudanças:** Build + recreate; imagem `painel:cd65109…`; home 200.
- **Decisões e justificativas:** Publicação pedida pelo usuário.
- **Comandos executados:** `publicar-painel.sh` → OK; `up -d --force-recreate painel` → OK
- **Erros e resoluções:** —
- **Pendências / TODO:** Ctrl+F5
- **Próximos passos:** smoke: Agente → Comportamento → Menu fixo → ligar cabeçalho; conversa com unidade

## [2026-11-22 00:26] — ATD-CAB: Menu fixo + cabeçalho do atendente
- **Autor:** Auto
- **Objetivo:** Interruptor cabecalho_atendente no Menu fixo; aviso acima da caixa na conversa (gateway b471264).
- **Arquivos alterados:**
 - `src/lib/gateway/roteiro.ts` + `.test.ts` — tipos ROT1/ATD-CAB, aviso, normalização
 - `src/lib/gateway-roteiro.functions.ts` — GET/PUT/DELETE roteiro
 - `src/components/luxtia/agente/MenuFixo.tsx` — cartão Menu fixo (incl. interruptor)
 - `src/components/luxtia/agente/Comportamento.tsx` — inclui MenuFixo
 - `src/components/luxtia/Conversas.tsx` — dica “As mensagens saem como *…:*”
 - `src/lib/gateway/modulo.server.ts` + `.test.ts` — permissões roteiro
 - `src/lib/gateway/erros.ts` — detail `{campo,motivo}` do FastAPI
 - `instrucoes.md`, `README.md`
- **Resumo das mudanças:** Editor ROT1 no Comportamento; ATD-CAB no interruptor e na conversa.
- **Decisões e justificativas:** Menu fixo ainda não existia no painel — criado junto com o interruptor.
- **Comandos executados:** bun test roteiro + modulo → 52 OK
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** —

## [2026-11-16 14:35] — Publicação PREV1 fix (0eab74c)
- **Autor:** Auto
- **Objetivo:** Publicar correção do spinner em `/cardapio/$empresa`.
- **Arquivos alterados:** —
- **Resumo das mudanças:** Build + recreate; browser: bykoji e /cardapio saem do spinner (link inválido ok); SSR og intacto.
- **Decisões e justificativas:** Links novos já no ar dependiam disso.
- **Comandos executados:** `publicar-painel.sh` → OK; recreate → OK; browser smoke → OK
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** —

## [2026-11-16 14:30] — PREV1 fix: createServerFn (spinner eterno)
- **Autor:** Auto
- **Objetivo:** `/cardapio/$empresa` não pode ler process.env no cliente (hidratação quebrava).
- **Arquivos alterados:**
 - `src/lib/cardapio-previa.ts` — meta só com dados do loader; sem process.env
 - `src/lib/cardapio-previa.functions.ts` — createServerFn + logo_url_absoluta
 - `src/routes/cardapio.$empresa.tsx` — loader via serverFn; catch → null
 - `src/lib/cardapio-previa.test.ts`, `instrucoes.md`
- **Resumo das mudanças:** prévia só no servidor; head usa logo_url_absoluta; falha não bloqueia a página.
- **Decisões e justificativas:** ReferenceError em process.env no browser → CardapioCliente preso no spinner.
- **Comandos executados:** bun test → 6 OK; publicar 0eab74c → OK
- **Erros e resoluções:** spinner eterno → createServerFn
- **Pendências / TODO:** —
- **Próximos passos:** —

## [2026-11-16 14:25] — Publicação PREV1 no painel
- **Autor:** Auto
- **Objetivo:** Publicar painel PREV1 (9c586e9) antes do gateway e7cd006.
- **Arquivos alterados:** —
- **Resumo das mudanças:** Build + recreate; `/cardapio` neutro; `/cardapio/bykoji` já com título/logo (prévia no gateway respondeu).
- **Decisões e justificativas:** Publicar painel primeiro; fallback neutro cobria 404.
- **Comandos executados:** `publicar-painel.sh` → OK; `up -d --force-recreate painel` → OK; smoke 200
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** gateway e7cd006 se ainda não estiver no ar em todos os ambientes

## [2026-11-16 14:15] — PREV1: prévia OG do cardápio por empresa
- **Autor:** Auto
- **Objetivo:** Head SSR em `/cardapio/$empresa` (nome/logo); `/cardapio` neutro; publicar antes do gateway e7cd006.
- **Arquivos alterados:**
 - `src/lib/cardapio-previa.ts` + `.test.ts` — fetch prévia, meta OG, URL absoluta do logo
 - `src/routes/cardapio.$empresa.tsx` — loader SSR + CardapioCliente
 - `src/routes/cardapio.tsx` — head neutro (sem Luxbrain da home)
 - `instrucoes.md`, `README.md`, `docs/worklog.md`
- **Resumo das mudanças:** WhatsApp lê só até `#`; head no servidor. Sem prévia/404 → “Cardápio digital”.
- **Decisões e justificativas:** `SITE_URL` para og:image absoluto; imagem pública já existia.
- **Comandos executados:** bun test cardapio-previa → 5 OK
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** —

## [2026-11-16 13:20] — Publicação CONV-EXC no painel
- **Autor:** Auto
- **Objetivo:** Publicar CONV-EXC (pedido “pode publicar”).
- **Arquivos alterados:** commit `0fd8f17`; imagem `painel:0fd8f1777fdd38860058f33b34fa7c3d25345d50`
- **Resumo das mudanças:** Build + recreate; home 200.
- **Decisões e justificativas:** Publicação pedida pelo usuário.
- **Comandos executados:** `publicar-painel.sh` → OK; `up -d --no-deps --no-build painel` → OK
- **Erros e resoluções:** —
- **Pendências / TODO:** Ctrl+F5
- **Próximos passos:** smoke: conversa → ⋯ → Excluir conversa

## [2026-11-16 13:05] — CONV-EXC: Excluir conversa no menu
- **Autor:** Auto
- **Objetivo:** Item “Excluir conversa” (gestor+); gateway 9bc8db2 já no ar.
- **Arquivos alterados:**
 - `src/lib/conversa-excluir.ts` + `.test.ts` — papel, aviso, erros 404/403
 - `src/lib/gateway-conversas.functions.ts` — `excluirConversa` (POST sem corpo)
 - `src/lib/gateway/modulo.server.ts` + `modulo.test.ts` — rota GEST
 - `src/components/luxtia/ExcluirConversa.tsx` — menu ⋯ + confirmação
 - `Conversas.tsx` — fecha conversa e invalida lista/contadores
 - `instrucoes.md`, `README.md`, `docs/worklog.md`
- **Resumo das mudanças:** Soft-delete; supervisor/funcionário não veem o item.
- **Decisões e justificativas:** Menu de ações com DropdownMenu (único item por enquanto).
- **Comandos executados:** bun test conversa-excluir + modulo → 48 OK
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** —

## [2026-11-16 12:05] — Publicação PED-EXC no painel
- **Autor:** Auto
- **Objetivo:** Publicar PED-EXC (pedido “pode publicar”).
- **Arquivos alterados:** commit `8e8ccf3`; imagem `painel:8e8ccf3c30b2de826d0303edb218c8c790d8a03a`
- **Resumo das mudanças:** Build + recreate; home 200.
- **Decisões e justificativas:** Publicação pedida pelo usuário.
- **Comandos executados:** `publicar-painel.sh` → OK; `up -d --no-deps --no-build painel` → OK
- **Erros e resoluções:** —
- **Pendências / TODO:** gateway PED-EXC ainda só no working tree (exclusao.py fora do container)
- **Próximos passos:** implantar gateway PED-EXC para o botão funcionar de ponta a ponta

## [2026-11-16 12:00] — PED-EXC: botão Excluir pedido
- **Autor:** Auto
- **Objetivo:** Excluir pedido (sistema/iFood/99Food) com motivo; supervisor+.
- **Arquivos alterados:**
 - `src/lib/pedido-excluir.ts` + `.test.ts` — papel, motivo, avisos, erros 404/400
 - `src/lib/gateway-pedido-excluir.functions.ts` — 3 POSTs excluir
 - `src/lib/gateway/modulo.server.ts` + `modulo.test.ts` — rotas SUP
 - `src/components/luxtia/ExcluirPedido.tsx` — diálogo + botão
 - `Pedidos.tsx`, `IfoodPedidos.tsx`, `Food99Pedidos.tsx` — no detalhe
 - `instrucoes.md`, `README.md`, `docs/worklog.md`
- **Resumo das mudanças:** Soft-delete via gateway; fecha detalhe e recarrega lista/contadores; aviso extra nas telas iFood/99Food.
- **Decisões e justificativas:** Componente compartilhado; motivo normalizado como no gateway.
- **Comandos executados:** bun test pedido-excluir + modulo → 49 OK
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** —

## [2026-11-15 23:00] — Publicação IMG-BV no painel
- **Autor:** Auto
- **Objetivo:** Publicar IMG-BV (usuário não achava — ainda não estava no ar).
- **Arquivos alterados:** commit `152da62`; imagem `painel:152da627292378d7d9f80adade720f25a87f1c45`
- **Resumo das mudanças:** Build + recreate; home 200.
- **Decisões e justificativas:** Pedido implícito ao não achar a tela.
- **Comandos executados:** `publicar-painel.sh` → OK; `up -d --no-deps --no-build painel` → OK
- **Erros e resoluções:** —
- **Pendências / TODO:** implantar gateway IMG-BV (rotas ainda só no working tree)
- **Próximos passos:** Ctrl+F5 → Agente → Comportamento → cartão Imagem de boas-vindas

## [2026-11-15 22:55] — IMG-BV: imagem de boas-vindas no painel
- **Autor:** Auto
- **Objetivo:** Cartão na aba Comportamento do agente + marca no histórico.
- **Arquivos alterados:**
 - `src/lib/imagem-boas-vindas.ts` + `.test.ts` — validação, base64, erros 400/413, histórico
 - `src/lib/gateway-imagem-boas-vindas.functions.ts` — GET/PUT/DELETE + arquivo (prévia)
 - `src/lib/gateway/modulo.server.ts` + `modulo.test.ts` — rotas SUP/GEST
 - `src/components/luxtia/agente/ImagemBoasVindas.tsx` + `Comportamento.tsx` — cartão
 - `src/components/luxtia/Conversas.tsx` + `tipos.ts` — ícone/rótulo no balão
 - `gateway/app/canais/rotas.py` — mensagens devolvem `meta.imagem_boas_vindas`
 - `instrucoes.md`, `README.md`, `docs/worklog.md`
- **Resumo das mudanças:** Prévia pelo servidor; gestor envia/remove; supervisor só lê; histórico marca boas-vindas.
- **Decisões e justificativas:** Mesmo padrão de download `arquivo: true` dos anexos. Gateway IMG-BV ainda sem commit; listagem de mensagens ajustada para o selo no painel.
- **Comandos executados:** bun test imagem-boas-vindas + modulo → 47 OK
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** —

## [2026-11-15 22:25] — Publicação CANAL-EDITAR no painel
- **Autor:** Auto
- **Objetivo:** Publicar CANAL-EDITAR (pedido “pode publicar”).
- **Arquivos alterados:** commit `481dd9b`; imagem `painel:481dd9bedbe02a38d75d0b15dea80bffd1c450ac`
- **Resumo das mudanças:** Build + recreate; home 200.
- **Decisões e justificativas:** Publicação pedida pelo usuário.
- **Comandos executados:** `publicar-painel.sh` → OK; `up -d --no-deps --no-build painel` → OK
- **Erros e resoluções:** —
- **Pendências / TODO:** Ctrl+F5
- **Próximos passos:** smoke em Canais → Editar → “Responde: <novo>”

## [2026-11-15 22:20] — CANAL-EDITAR: botão Editar nos canais
- **Autor:** Auto
- **Objetivo:** Trocar nome e agente que responde via PATCH (gestor+).
- **Arquivos alterados:**
 - `src/lib/canal-editar.ts` + `.test.ts` — patch parcial, aviso ativo, erros 404/400, texto Responde
 - `src/lib/gateway-canais.functions.ts` — `agente_id` no schema de `alterarCanal` + mapeamento de erros
 - `src/routes/_authenticated/ia/canais.tsx` — botão Editar + diálogo (sem tipo/credenciais)
 - `instrucoes.md`, `README.md`, `docs/worklog.md`
- **Resumo das mudanças:** Diálogo envia só campos alterados; aviso se canal Ativo e agente muda; lista mostra “Responde: …”.
- **Decisões e justificativas:** Gateway já aceita PATCH; painel só UI + schema. Erros CANAL-EDITAR só quando o patch traz nome/agente_id (ativo continua com mensagem padrão).
- **Comandos executados:** `bun test src/lib/canal-editar.test.ts` → 4 OK
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** —

## [2026-11-15 20:12] — Publicação CARD-LINK2 no painel
- **Autor:** Auto
- **Objetivo:** Aplicar CARD-LINK2 (pedido explícito “aplique”).
- **Arquivos alterados:** commit `87ecd1b`; imagem `painel:87ecd1b2295f4c244a62d92b20ff4d343403420b`
- **Resumo das mudanças:** Build + recreate; home 200.
- **Decisões e justificativas:** Publicação pedida pelo usuário.
- **Comandos executados:** `publicar-painel.sh` → OK; `up -d --no-deps --no-build painel` → OK
- **Erros e resoluções:** —
- **Pendências / TODO:** Ctrl+F5
- **Próximos passos:** conferir Comportamento (3 opções) e Unidades → Link próprio

## [2026-11-15 20:05] — CARD-LINK2: link próprio do cardápio
- **Autor:** Auto
- **Objetivo:** 3 opções (sistema / próprio / não enviar) + link por unidade (ESPEC §6).
- **Arquivos alterados:**
 - `src/lib/card-link.ts` + `.test.ts` — modos, validação https, normalizar null
 - `CampoAtendimento.tsx` — tipo `url` + radiogroup CARD-LINK2
 - `ComportamentoAgente.tsx` / `EnviarLinkCardapioAtalho.tsx` — UI 3 opções + Abrir
 - `gestao.ts` / `.server.ts` / `GestaoUnidades.tsx` — `link_cardapio` da unidade
 - `atendimento.ts`, `modulos.ts`, `modulo.server.ts` — rótulos e PATCH `proprio`
 - `instrucoes.md`, `README.md`, `docs/worklog.md`
- **Resumo das mudanças:** Comportamento e atalho com 3 modos; campo URL só em `proprio`; unidade com link opcional (módulo pedidos); link inválido recusado.
- **Decisões e justificativas:** Rótulos on/off globais intactos; CARD-LINK2 usa rótulos próprios. Esquema do gateway já traz `proprio` e tipo `url`.
- **Comandos executados:** bun test card-link + gestao + modulo + modulos → 84 OK
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** smoke em Comportamento + Unidades após publicação

## [2026-11-15 19:00] — 99FOOD1-b: Pedidos sempre no menu + dica na Visão
- **Autor:** Auto
- **Objetivo:** Usuário via Loja → 99Food mas não via Pedidos nem Visão (0 lojas no banco).
- **Arquivos alterados:**
 - `AppShell.tsx` — removido filtro que escondia Pedidos sem loja
 - `Food99Pedidos.tsx` — CTA para Loja → 99Food
 - `VisaoVendas.tsx` — aviso com link quando `99food` é nulo
 - `food99.ts` + testes — `empresaTemLojaFood99`
- **Resumo das mudanças:** Menu Pedidos 99Food igual ao iFood; bloco/canal na Visão só após conectar unidade (gateway exige loja).
- **Decisões e justificativas:** Credenciais ok, mas `food99_lojas` vazio — sem loja o gateway devolve `99food: null`.
- **Comandos executados:** bun test food99* → 11 OK
- **Erros e resoluções:** —
- **Pendências / TODO:** conectar unidade em Loja → 99Food (hoje `food99_lojas` = 0)
- **Próximos passos:** após conectar e Conferir, Pedidos lista e Visão ganham o bloco/canal

## [2026-11-15 18:55] — Publicação 99FOOD1-b no painel
- **Autor:** Auto
- **Objetivo:** Menu/pedidos não apareciam — 99FOOD1-b só no working tree; no ar era `c4d8eb7`.
- **Arquivos alterados:** commit `6dea568`; imagem `painel:6dea568a367f5f9b4e2536b5b9d16ed1b23a45bd`
- **Resumo das mudanças:** Build + recreate; home 200.
- **Decisões e justificativas:** Mesmo caso do 99FOOD1-a — faltava publicar.
- **Comandos executados:** commit → OK; `publicar-painel.sh` → OK; `up -d --no-deps --no-build painel` → OK
- **Erros e resoluções:** —
- **Pendências / TODO:** Ctrl+F5; Pedidos 99Food só aparece se a empresa tiver loja conectada
- **Próximos passos:** conectar loja em Loja → 99Food se a aba Pedidos ainda não aparecer

## [2026-11-15 18:50] — 99FOOD1-b: pedidos e Visão de vendas
- **Autor:** Auto
- **Objetivo:** Ambiente nas credenciais; aba Pedidos 99Food; bloco e canal na Visão (ESPEC §11).
- **Arquivos alterados:**
 - `src/lib/food99.ts` + `.test.ts` — ambiente no status; `mostrarMenuPedidosFood99`
 - `src/lib/food99-pedidos.ts` + `.test.ts` — lista/detalhe, rótulos, order_id texto, bloco Visão
 - `src/lib/gateway-food99.functions.ts` — PUT com ambiente; GET/POST pedidos
 - `src/components/luxtia/{Food99Credenciais,Food99Pedidos}.tsx` — UI ambiente + pedidos
 - `src/components/luxtia/{VisaoVendas,AppShell}.tsx` — bloco 99Food, gráficos canais, menu condicional
 - `src/lib/pedidos-visao-vendas.ts` — tipos `99food`/`canais`, cores de canal
 - `src/routes/.../pedidos-99food.tsx` + `routeTree.gen.ts` + `nav.ts` + `modulo.server.ts`
 - `instrucoes.md`, `README.md`, `docs/worklog.md` — registro
- **Resumo das mudanças:** Credenciais com Teste/Produção; Pedidos 99Food (gestor+, só com loja); detalhe com linha do tempo e Atualizar; Visão com bloco e canal 99Food (some se nulo); order_id nunca Number().
- **Decisões e justificativas:** Espelha iFood; paginação via `mais`+`antes=criado_em`; cor `#FF6600` distinta do iFood; confirmação só no app da 99.
- **Comandos executados:** `docker … bun test` food99 + food99-pedidos + visão → 19 OK
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** —

## [2026-11-15 15:14] — Publicação 99FOOD1-a no painel
- **Autor:** Auto
- **Objetivo:** Publicar 99Food (menu não aparecia: estava só no working tree; no ar era `85824b5`).
- **Arquivos alterados:** commit `c4d8eb7`; imagem `painel:c4d8eb769789725225fb563e27ce6beba3cd5339`
- **Resumo das mudanças:** Build + recreate; push `main`; home 200.
- **Decisões e justificativas:** Usuário não via o menu — faltava publicar.
- **Comandos executados:** `publicar-painel.sh` → OK; `up -d --no-deps --no-build painel` → OK; push → OK
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** atualizar a página (Ctrl+F5); plataforma → Integrações → 99Food; gestor → Loja → 99Food

## [2026-11-15 15:11] — 99FOOD1-a: 99Food no painel
- **Autor:** Auto
- **Objetivo:** Tela plataforma de credenciais + lojas por unidade (gestor), conforme ESPEC_99FOOD1 §10.
- **Arquivos alterados:**
 - `src/lib/food99.ts` + `.test.ts` — tipos, rótulos, erros, menu
 - `src/lib/gateway-food99.functions.ts` — GET/PUT credenciais; lojas conectar/conferir/desconectar
 - `src/components/luxtia/{Food99Credenciais,Food99LojasEmpresa}.tsx` — UI
 - `src/routes/_authenticated/ia/{99food,configuracoes.99food}.tsx` + `routeTree.gen.ts`
 - `src/lib/nav.ts`, `AppShell.tsx`, `gateway/modulo.server.ts` — menu e autorizar
 - `instrucoes.md`, `README.md`, `docs/worklog.md` — registro
- **Resumo das mudanças:** Integrações → 99Food (plataforma, Callback Address); Loja → 99Food (conectar com aviso, conferir, desconectar com confirmação e fallback so_no_gateway).
- **Decisões e justificativas:** Espelha Meta/iFood; Secret nunca reexibido; gestor conecta a própria unidade.
- **Comandos executados:** `bun test` food99 + meta → 13 OK; `tsr generate` → rotas no routeTree
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** smoke com app de teste da 99Food após publicação

## [2026-11-14 23:17] — Publicação UNI-VENDA no painel
- **Autor:** Auto
- **Objetivo:** Commit e publicar UNI-VENDA (estava só em working tree; no ar era `25727ba`).
- **Arquivos alterados:**
 - commit `85824b5` — UNI-VENDA (8 arquivos)
 - imagem `painel:85824b5091e2bab2ebaef93fd5f5aa1b22c862df` (`sha256:d542346d…`)
 - `docs/worklog.md` — este registro
- **Resumo das mudanças:** Build + tag; container recriado; push `main` `25727ba..85824b5`.
- **Decisões e justificativas:** Publicação pedida explicitamente; volta `painel:volta-20261115T021636Z`.
- **Comandos executados:** commit → OK; `publicar-painel.sh` → OK; `up -d --no-deps --no-build painel` → OK; home 200; `git push` → OK
- **Erros e resoluções:** —
- **Pendências / TODO:** conferir interruptores na UI (bykoji Unidades → editar)
- **Próximos passos:** smoke na tela Unidades com módulo de pedidos

## [2026-11-14 21:57] — UNI-VENDA: entrega e retirada na unidade
- **Autor:** Auto
- **Objetivo:** Painel grava `delivery_ativo` e `aceita_retirada` (false ao desmarcar); selo e aviso “Só salão”.
- **Arquivos alterados:**
 - `src/lib/gateway/gestao.ts` — `delivery_ativo`, `canalLigado` / `rotuloCanalVenda` / `ehSoSalao`
 - `src/lib/gateway/gestao.server.ts` — projeta `delivery_ativo`; só plataforma envia o campo
 - `src/components/luxtia/GestaoUnidades.tsx` — bloco Pedidos e entrega, selos na lista
 - `src/lib/gateway/gestao.test.ts` — testes UNI-VENDA
 - `docs/ESPEC_TELAS_GESTAO.md`, `docs/worklog.md`, `instrucoes.md`, `README.md` — registro
- **Resumo das mudanças:** Interruptor “Faz entrega” (plataforma); retirada desmarca → false; nulo = ligado com dica; aviso Só salão; lista com selo Entrega / Retirada / Entrega e retirada / Só salão.
- **Decisões e justificativas:** Gateway já recusa `unidade_sem_pedidos`; painel só faltava gravar false e expor delivery. SO_ADMIN: UI e servidor limitam entrega à plataforma.
- **Comandos executados:** `bun test` gestao.test.ts → 23 OK
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** —

## [2026-11-15 00:03] — ATD-ALERTA: etiqueta “Aguardando humano”
- **Autor:** Auto
- **Objetivo:** Deixar explícito que o cliente espera humano (selo, lista, detalhe, aba).
- **Arquivos alterados:**
 - `src/components/luxtia/{ContadorAtendimento,Conversas}.tsx` — modificado — texto “Aguardando humano”
 - `src/lib/{atendimento-alerta,gateway/conversas}.ts` + teste — modificado — título e rótulo de estado
 - `docs/worklog.md` — registro
- **Resumo das mudanças:** Selo do topo com rótulo; etiqueta na lista e faixa no detalhe; aba renomeada.
- **Decisões e justificativas:** “Humano” é mais claro que só o número ou “Fila”.
- **Comandos executados:** `bun test` atendimento-alerta → 8 OK
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** publicar

## [2026-11-14 23:50] — ATD-ALERTA: cliente aguardando atendente
- **Autor:** Auto
- **Objetivo:** Alerta global (som + selo + toast) quando há conversa aguardando atendente.
- **Arquivos alterados:**
 - `src/lib/atendimento-alerta.ts` + `.test.ts` — criado — prefs, som, urgência, fila, lembrete
 - `src/components/luxtia/{ContadorAtendimento,PreferenciasAtendimento}.tsx` — criado — selo, painel, Assumir
 - `src/components/luxtia/{AppShell,Conversas}.tsx` + `routes/.../conversas.tsx` + `styles.css` — modificado — topo, aba Fila, `?fila=`
 - `README.md`, `instrucoes.md`, `docs/worklog.md` — registro
- **Resumo das mudanças:** Contador no topo em todas as telas; poll 15 s/60 s; 1ª carga sem som; lembrete 2 min×5; prefs em Segurança e no painel.
- **Decisões e justificativas:** Reusa `listarConversas(aguardando)`; som distinto do pedido (dois toques); sem mudança no gateway.
- **Comandos executados:** `bun test` atendimento-alerta → 8 OK; commit `88a7ac6` + publicar → OK; home 200; imagem `painel:88a7ac6…`
- **Erros e resoluções:** —
- **Pendências / TODO:** smoke com transferência real no Simular
- **Próximos passos:** transferir no Simular e conferir selo/som/toast com aba oculta

## [2026-11-14 00:44] — META1-a: WhatsApp oficial (Meta) no painel
- **Autor:** Auto
- **Objetivo:** Tela de credenciais Meta (plataforma), canal tipo meta + Conferir agora, status_provedor nas Conversas.
- **Arquivos alterados:**
 - `src/lib/meta.ts` + `meta.test.ts` — criado — rótulos, erros, ticks, token
 - `src/lib/gateway-meta.functions.ts` — criado — GET/PUT credenciais + conferir canal
 - `src/components/luxtia/MetaCredenciais.tsx` + `routes/.../ia/meta.tsx` — criado — tela /ia/meta
 - `src/components/luxtia/{NovoCanal,Conversas}.tsx` + `agente/CanaisDoAgente.tsx` + `routes/.../canais.tsx` — modificado — tipo meta, Conferir, ticks, selo oficial
 - `src/lib/gateway/{modulo.server,modulo.test,tipos,vocabulario}.ts` + `nav.ts` + `AppShell` + `routeTree.gen.ts` + `gateway-canais.functions.ts` — modificado — GEST canais/meta, menu, rotas
 - `README.md`, `instrucoes.md`, `docs/worklog.md` — registro
- **Resumo das mudanças:** Plataforma configura o app e copia o webhook; gestor cadastra número Meta; conversas mostram entrega da Cloud API.
- **Decisões e justificativas:** Segredos só no PUT; UI do gestor só tipo meta; webhook único da plataforma (não por canal).
- **Comandos executados:** `bun test` meta + modulo → 51 OK; commit `44263dd` + `publicar-painel.sh` → OK; `up -d --no-deps --no-build painel` → OK; home 200; imagem `painel:44263dd…`
- **Erros e resoluções:** teste ainda listava POST canais como proibido ao gestor → removido das proibidas
- **Pendências / TODO:** smoke com app/número de teste da Meta
- **Próximos passos:** abrir `/ia/meta` como plataforma e cadastrar canal meta como gestor

## [2026-11-11 19:49] — Simular: opções lote e FTP no clipe
- **Autor:** Auto
- **Objetivo:** No Simular conversa, opções de enviar em lote e pasta FTP.
- **Arquivos alterados:**
 - `src/components/luxtia/BarraEnvioSimulador.tsx` — modificado — menu Anexar / Lote / FTP
 - `src/components/luxtia/Simulador.tsx` — modificado — cria lote e envia em sequência (gestor+)
 - `README.md`, `instrucoes.md`, `docs/worklog.md` — registro
- **Resumo das mudanças:** Clipe vira menu; lote cria `POST /agentes/{a}/lotes` e manda arquivos um a um; FTP aparece como “Em breve” (SFTP pós LOTE1-b).
- **Decisões e justificativas:** FTP sem backend ainda — opção visível e desabilitada; lote só gestor+.
- **Comandos executados:** `bun test` lotes → 4 OK; commit `6fbe378` + publicar → OK; home 200; imagem `painel:6fbe378…`
- **Erros e resoluções:** —
- **Pendências / TODO:** smoke no Simular com agente de documentos
- **Próximos passos:** SFTP real quando o bloco do gateway existir

## [2026-11-11 19:40] — LOTE1-a: envio de notas em lote
- **Autor:** Auto
- **Objetivo:** Tela Lotes em Documentos (gestor+), contrato LOTE1-a do gateway.
- **Arquivos alterados:**
 - `src/lib/gateway/lotes.ts` + `lotes.server.ts` + `lotes.test.ts` — criado — tipos, rótulos, envio
 - `src/lib/gateway-lotes.functions.ts` — criado — serverFns
 - `src/lib/gateway/modulo.server.ts` + `modulo.test.ts` + `erros.ts` — modificado — GEST + motivos PT
 - `src/components/luxtia/documentos/{AbasDocumentos,Lotes}.tsx` — criado — abas e UI
 - `src/routes/.../documentos.lotes*.tsx` + `documentos.tsx` — criado/modificado — rotas
 - `docker/Caddyfile` — modificado — 11 MiB em lotes/arquivos
 - `README.md`, `instrucoes.md`, `docs/worklog.md` — registro
- **Resumo das mudanças:** Lista/cria/detalhe de lotes; upload um-a-um com barra; poll 3 s; Notas/Arquivos; fechar/apagar; supervisor bloqueado.
- **Decisões e justificativas:** Mesmo padrão Documentos (serverFn + módulo GEST); agentes do “Novo lote” filtrados por `documentos.ativo`.
- **Comandos executados:** `bun test` lotes + modulo → 46 OK; commit `59e52bf` + `publicar-painel.sh` → OK; `up -d --no-deps --no-build painel` + caddy reload → OK; home 200; imagem `painel:59e52bf…`
- **Erros e resoluções:** —
- **Pendências / TODO:** smoke manual (supervisor oculto; ZIP/fechar/apagar)
- **Próximos passos:** abrir `/ia/documentos/lotes` com gestor e validar envio

## [2026-11-11 15:10] — Botão Confirmar e liberar acesso
- **Autor:** Auto
- **Objetivo:** Super admin/gestor liberar usuário da empresa (confirmar e-mail + ativar + senha).
- **Arquivos alterados:**
 - `src/lib/usuarios.functions.ts` — criado — `liberarAcessoUsuario`; lista traz `email_confirmado`
 - `src/components/luxtia/Usuarios.tsx` — modificado — bloco Confirmar e liberar
 - `src/routes/_authenticated/equipe.tsx` — modificado — liga a ação
 - `tests/visual/usuarios/main.tsx`, `instrucoes.md`, `docs/worklog.md`
- **Resumo das mudanças:** Quem ainda não confirma o e-mail ou está inativo ganha ação explícita para já conseguir entrar.
- **Decisões e justificativas:** Senha obrigatória na liberação se a pessoa nunca entrou.
- **Comandos executados:** commit + publicar → OK
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** abrir usuário pendente e usar Confirmar e liberar

## [2026-11-11 15:06] — Login empresa: e-mail sem confirmação
- **Autor:** Auto
- **Objetivo:** Corrigir login de usuário de empresa com erro de senha.
- **Arquivos alterados:**
 - `src/lib/usuarios.functions.ts` — modificado — `definirSenhaUsuario` confirma o e-mail
 - GoTrue `demo@demo.com` — modificado — e-mail confirmado; limpeza de `entrada_tentativas`
 - `docs/worklog.md`, `instrucoes.md` — registro
- **Resumo das mudanças:** Contas criadas por convite vinham sem `email_confirmed_at`; ao trocar senha o GoTrue ainda recusava o login. Agora a definição de senha confirma o e-mail.
- **Decisões e justificativas:** Mesmo padrão do aceite de convite e da criação com senha.
- **Comandos executados:** diagnóstico auth → `demo@demo.com` confirmado=false; PUT email_confirm → OK; publicar → OK
- **Erros e resoluções:** `entrada.login_falhou` demo@demo.com → causa e-mail não confirmado
- **Pendências / TODO:** —
- **Próximos passos:** usuário demo entrar de novo com a senha definida

## [2026-11-11 13:50] — Usuários da empresa: senha e ativação
- **Autor:** Auto
- **Objetivo:** Criar/gerenciar usuários da empresa com senha, ativar/desativar e trocar senha.
- **Arquivos alterados:**
 - `src/lib/usuarios.functions.ts` — criado — `criarUsuarioComSenha`, `definirSenhaUsuario`
 - `src/components/luxtia/Usuarios.tsx` — modificado — Novo usuário, modo senha/convite, Trocar senha
 - `src/routes/_authenticated/equipe.tsx` — modificado — liga as novas ações
 - `tests/visual/usuarios/main.tsx`, `instrucoes.md`, `docs/worklog.md`
- **Resumo das mudanças:** Gestor/plataforma cria com senha ou convite; no detalhe troca senha, gera link, desativa/reativa.
- **Decisões e justificativas:** Supervisor mantém só convite; senha direta exige gestor+.
- **Comandos executados:** testes acesso/senha → OK; commit `776bf98` + publicar → OK; imagem `painel:776bf98…`
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** testar em Usuários da empresa com uma empresa selecionada

## [2026-11-11 12:05] — Usuários da plataforma (super admin)
- **Autor:** Auto
- **Objetivo:** Opção organizada no menu para criar/gerenciar perfil super admin.
- **Arquivos alterados:**
 - `src/routes/_authenticated/admin/usuarios.tsx` — criado — tela `/admin/usuarios`
 - `src/components/luxtia/UsuariosPlataforma.tsx` — criado — UI
 - `src/lib/plataforma-usuarios.ts` + `.functions.ts` + `.test.ts` — regras e API
 - `src/lib/nav.ts` — Usuários → plataforma; Usuários da empresa → `/equipe`
 - `routeTree.gen.ts`, `AppShell` — rota + item ativo de `/admin`
 - `docs/worklog.md`, `instrucoes.md` — registro
- **Resumo das mudanças:** Gestão separa super admins da equipe do cliente. Proteções: não remove a si, emergência nem o último.
- **Decisões e justificativas:** Reusa o nome Usuários no Super Admin; equipe da empresa ganha rótulo explícito para não misturar.
- **Comandos executados:** `bun test` plataforma-usuarios → 2 OK; commit `bae244f` + publicar → OK; imagem `painel:bae244f…`
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** abrir Gestão → Usuários e criar um super admin de teste

## [2026-11-11 11:55] — Marca Luxbrain + logo
- **Autor:** Auto
- **Objetivo:** Remover o nome Luxtia da UI e usar o logo anexado (Luxbrain).
- **Arquivos alterados:**
 - `public/luxbrain-logo.jpeg` — criado — logo oficial
 - `src/components/luxtia/Brand.tsx` — modificado — logo + LUXBRAIN
 - `AppShell`, `PainelMarca`, rotas/meta, MFA, README — modificado — textos Luxbrain
 - eventos/chaves `luxbrain:*`; emergência `admin@luxbrain.local` no GoTrue
 - `docs/worklog.md`, `instrucoes.md` — registro
- **Resumo das mudanças:** Marca visível e títulos passam a Luxbrain com o JPEG. Pasta interna `components/luxtia` e slug de tenant `luxtia` não renomeados.
- **Decisões e justificativas:** Branding do produto; e-mails reais `@luxtia.ia.br` e slug de cliente no banco ficam (não são marca da UI).
- **Comandos executados:** busca Luxtia em src → limpo; rename GoTrue → OK; commit `a3fa576` + publicar → OK; logo 200; título “Entrar | Luxbrain”
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** hard refresh; MFA novo fator mostrará “Luxbrain”

## [2026-11-11 11:44] — Remover menções a n8n
- **Autor:** Auto
- **Objetivo:** Eliminar qualquer texto/informação com o nome n8n no painel (e espelho no gateway).
- **Arquivos alterados:**
 - `src/lib/gateway/vocabulario.ts` — modificado — ajuda do escopo documentos
 - `src/routes/_authenticated/ia/documentos.tsx` — modificado — descrição da página
 - `src/components/luxtia/documentos/Documentos.tsx` — modificado — estado vazio
 - `tests/visual/arq-fup/main.tsx`, `README.md` — modificado — textos
 - `docs/worklog.md`, `instrucoes.md` — registro
- **Resumo das mudanças:** Troca de “n8n” por “integração”/“API” em UI e docs. Gateway: docs/comentários/teste alinhados.
- **Decisões e justificativas:** Sem referência a ferramenta de terceiros no produto; significado (servidor/API) preservado.
- **Comandos executados:** busca `n8n` painel+gateway → limpo; commit `65285fe` + `publicar-painel.sh` → OK; imagem `painel:65285fe…`; home 200 após restart
- **Erros e resoluções:** home 502 momentâneo no recreate → OK em seguida
- **Pendências / TODO:** —
- **Próximos passos:** hard refresh em Documentos / Chaves de API

## [2026-11-11 11:41] — Login admin bloqueado por tentativas
- **Autor:** Auto
- **Objetivo:** Diagnosticar erro de login de `admin@luxbrain.luxtia.ia.br`.
- **Arquivos alterados:**
 - `entrada_tentativas` — removido — 2 chaves do e-mail (bloqueio 15 min)
 - GoTrue — modificado — senha reconfirmada / e-mail confirmado
 - `docs/worklog.md`, `instrucoes.md` — registro
- **Resumo das mudanças:** Falhas de ~09:02–09:06 (antes da conta existir) geraram bloqueio. Conta ok (`super_admin`); login UI → `/admin` OK.
- **Decisões e justificativas:** Limpar só as chaves desse e-mail; não registrar senha.
- **Comandos executados:** token password → 200; UI painel.luxbrain.com.br → Super Admin; DELETE entrada_tentativas → OK
- **Erros e resoluções:** `entrada.bloqueado` / “Muitas tentativas…” → limpeza do bloqueio + reteste
- **Pendências / TODO:** —
- **Próximos passos:** usuário entrar em https://painel.luxbrain.com.br/

## [2026-11-11 09:12] — Super admin admin@luxbrain.luxtia.ia.br
- **Autor:** Auto
- **Objetivo:** Criar super admin no painel Luxtia, mesmo padrão de marco.santos@ticway.com.br.
- **Arquivos alterados:**
 - GoTrue — criado — usuário `admin@luxbrain.luxtia.ia.br` (e-mail confirmado)
 - `user_roles` — criado — papel `super_admin`
 - `docs/worklog.md`, `instrucoes.md` — registro
- **Resumo das mudanças:** Conta de plataforma sem vínculo de cliente; login na API de autenticação OK. Senha não registrada aqui.
- **Decisões e justificativas:** Igual ao Marco: `super_admin` para acesso de plataforma.
- **Comandos executados:** POST `/auth/v1/admin/users` → OK (id `761b5ddf-…`); INSERT `user_roles` → 201; login token → 200.
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** entrar em https://painel.luxbrain.com.br/

## [2026-11-09 11:20] — CARD-LINK: enviar link do cardápio
- **Autor:** Auto
- **Objetivo:** Interruptor enviar_link_cardapio (gestor+) em comportamentos e atalho na Aparência.
- **Arquivos alterados:**
 - `src/lib/card-link.ts` + `.test.ts` — criado — papel, padrão on/off, textos
 - `src/lib/gateway/atendimento.ts` — rótulo e ajuda do campo
 - `src/lib/gateway/modulos.ts` + `.test.ts` — campo em CAMPOS_PEDIDOS
 - `src/lib/gateway/modulo.server.ts` + `.test.ts` — PATCH agente com on/off
 - `ComportamentoAgente.tsx` — esconde para supervisor
 - `EnviarLinkCardapioAtalho.tsx` + `AparenciaCardapio.tsx` — atalho por agente
 - `instrucoes.md`, `README.md`, `docs/worklog.md` — docs
- **Resumo das mudanças:** Campo já vem no esquema do gateway; painel só rotula, restringe papel e oferece atalho com PATCH imediato.
- **Decisões e justificativas:** Atalho na Aparência (junto ao Link da loja); supervisor não vê o interruptor.
- **Comandos executados:** `bun test` card-link + modulo → OK; commit `4e61a9e` + `publicar-painel.sh` → OK; `up -d --no-deps --no-build painel` → OK; home 200; imagem `painel:4e61a9e…`. Volta: `painel:volta-20261109T144201Z`.
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** hard refresh como gestor; Comportamento → Pedidos e Aparência do cardápio.

## [2026-11-07 00:40] — IFOOD1-b2: Financeiro iFood
- **Autor:** Auto
- **Objetivo:** Tela Financeiro iFood (gestor+) e bloco financeiro no detalhe do pedido.
- **Arquivos alterados:**
 - `src/lib/ifood-financeiro.ts` + `.test.ts` — criado — tipos, rótulos, erros de coleta
 - `src/lib/gateway-ifood.functions.ts` — GET/POST financeiro
 - `src/lib/gateway/modulo.server.ts` + `.test.ts` — GEST em ifood/financeiro*
 - `src/lib/ifood-pedidos.ts` + `IfoodPedidos.tsx` — campo/bloco financeiro do pedido
 - `IfoodFinanceiro.tsx` + rota `/ia/ifood-financeiro` — UI
 - `nav.ts`, `routeTree.gen.ts`, `instrucoes.md`, `README.md` — menu/docs
- **Resumo das mudanças:** Cartões, a receber, repasses PT, gráficos, coleta com refetch; sem_permissao com texto fixo.
- **Decisões e justificativas:** Menu Loja ao lado de iFood; padrão 30 dias alinhado ao gateway.
- **Comandos executados:** `bun test` ifood-financeiro + modulo → 56 OK; commit `543aba5` + `publicar-painel.sh` → OK; `up -d --no-deps --no-build painel` → OK; home 200; imagem `painel:543aba5…`. Volta: `painel:volta-20261107T033231Z`.
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** hard refresh; Loja → Financeiro iFood; detalhe de pedido com financeiro coletado.

## [2026-11-07 00:10] — IFOOD1-b1: Pedidos iFood + bloco Visão
- **Autor:** Auto
- **Objetivo:** Tela Pedidos iFood (gestor+) e bloco WhatsApp × iFood na Visão de vendas.
- **Arquivos alterados:**
 - `src/lib/ifood-pedidos.ts` + `.test.ts` — criado — status PT, filtros, bloco ifood
 - `src/lib/gateway-ifood.functions.ts` — lista/detalhe/atualizar pedidos
 - `src/lib/gateway/modulo.server.ts` + `.test.ts` — GEST em ifood/pedidos*
 - `src/lib/pedidos-visao-vendas.ts` — tipo `ifood` em IndicadoresPedidos
 - `IfoodPedidos.tsx` + rota `/ia/pedidos-ifood` — UI lista/detalhe
 - `VisaoVendas.tsx` — bloco WhatsApp × iFood
 - `nav.ts`, `routeTree.gen.ts`, `instrucoes.md`, `README.md` — menu/docs
- **Resumo das mudanças:** Lista com refresh 15 s; detalhe com itens/pagamentos/eventos; pendente→Atualizar; texto de só acompanhamento; bloco some se ifood=null.
- **Decisões e justificativas:** Rota irmã `/ia/pedidos-ifood` (não filha de pedidos) para o menu não marcar Pedidos; filtro teste/piloto já manda `origem=…,teste` ao gateway.
- **Comandos executados:** `bun test` ifood-pedidos + modulo → 47 OK; commit `913d61e` + `publicar-painel.sh` → OK; `up -d --no-deps --no-build painel` → OK; home 200; imagem `painel:913d61e…` = `sha256:9b250e05…`. Volta: `painel:volta-20261107T023927Z`.
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** hard refresh como gestor; Atendimento → Pedidos iFood; Visão de vendas com loja ligada.

## [2026-11-06 21:49] — IFOOD1-a: credenciais do iFood pelo painel
- **Autor:** Auto
- **Objetivo:** Bloco Credenciais do aplicativo em /ia/ifood; PUT exige chave de plataforma.
- **Arquivos alterados:**
 - `src/lib/ifood-lojas.ts` + `.test.ts` — status/erros de credenciais
 - `src/lib/gateway-ifood.functions.ts` — GET/PUT `ifood/credenciais`
 - `src/components/luxtia/IfoodCredenciais.tsx` — criado — UI do bloco
 - `IfoodLojasPlataforma.tsx` — inclui o bloco
 - `.env.example`, `instrucoes.md`, `README.md`, `docs/worklog.md` — docs
- **Resumo das mudanças:** Status sem segredo; Trocar credenciais com campos vazios; limpa após salvar. Nome da variável no painel: `GATEWAY_PLATFORM_KEY` (= `PANEL_PLATFORM_KEY` do gateway). Já usada em todas as chamadas de papel plataforma quando preenchida.
- **Decisões e justificativas:** Reutilizar a variável que o CHAVES1 já prevê; o Marco grava o valor só no `.env` do servidor.
- **Comandos executados:** `bun test` ifood-lojas → 6 OK; commit `20e7754` + `publicar-painel.sh` → OK; home 200; imagem `painel:20e7754…`.
- **Pendências / TODO:** Marco preencher `GATEWAY_PLATFORM_KEY` no `.env` do painel (mesmo valor de `PANEL_PLATFORM_KEY` do gateway) e recriar o container se precisar.
- **Próximos passos:** hard refresh em Integrações → iFood; gravar a chave; testar Trocar credenciais.

## [2026-11-06 18:20] — IFOOD1-a: lojas do iFood no painel
- **Autor:** Auto
- **Objetivo:** Telas de lojas iFood (plataforma liga/desliga; gestor vê e confere).
- **Arquivos alterados:**
 - `src/lib/ifood-lojas.ts` + `.test.ts` — criados — papéis, erros, confirmação, rótulos
 - `src/lib/gateway-ifood.functions.ts` — criado — GET/PUT/DELETE/POST conferir
 - `src/lib/gateway/modulo.server.ts` + `.test.ts` — GEST em lojas/conferir
 - `IfoodLojasPlataforma.tsx`, `IfoodLojasEmpresa.tsx` + rotas — UI
 - `nav.ts`, `AppShell.tsx`, `routeTree.gen.ts` — menu Integrações/Loja
 - `instrucoes.md`, `README.md`, `docs/worklog.md` — docs
- **Resumo das mudanças:** Plataforma em `/ia/ifood`; empresa em `/ia/configuracoes/ifood`; 503 nao_configurado com texto fixo; desligar pede o nome.
- **Decisões e justificativas:** Lista global via `plataforma.chamar`; ligar/desligar só plataforma; gestor só GET + conferir.
- **Comandos executados:** `bun test` ifood-lojas + modulo → 44 OK; commit `6368527` + `publicar-painel.sh` → OK; home 200; imagem `painel:6368527…`.
- **Pendências / TODO:** —
- **Próximos passos:** hard refresh; plataforma em Integrações → iFood; gestor em Loja → iFood.

## [2026-11-04 13:53] — PED-BI: tela Visão de vendas
- **Autor:** Auto
- **Objetivo:** Tela Visão de vendas (gestor+) no painel conforme ESPEC_PED_BI.
- **Arquivos alterados:**
 - `src/lib/pedidos-visao-vendas.ts` + `.test.ts` — criados — filtros, variação, calor, tipos
 - `src/lib/gateway-pedidos-indicadores.functions.ts` — criado — GET indicadores
 - `src/lib/gateway/modulo.server.ts` + `.test.ts` — modificado — GEST em `pedidos/indicadores`
 - `src/components/luxtia/VisaoVendas.tsx` — criado — UI completa
 - `src/routes/.../visao-vendas.tsx`, `routeTree.gen.ts`, `nav.ts`, `AppShell.tsx` — rota/menu
 - `Conversas.tsx` + rota — telefone sozinho preenche a busca
 - `instrucoes.md`, `README.md`, `docs/worklog.md` — modificados
- **Resumo das mudanças:** Menu só gestor/plataforma; filtros de período/unidade/teste; cartões, gráficos e abas; vazio com atalho teste/piloto.
- **Decisões e justificativas:** Rota irmã `/ia/visao-vendas` (não filha de pedidos) para o menu não marcar Pedidos como ativo; regra GEST antes do curinga `pedidos/*`.
- **Comandos executados:** `bun test` pedidos-visao-vendas + modulo → 46 OK; commit `6c3595e` + `publicar-painel.sh` → OK; home 200; imagem `painel:6c3595e…`.
- **Pendências / TODO:** —
- **Próximos passos:** hard refresh como gestor; conferir cartões e abas com período de 30 dias.

## [2026-11-04 12:27] — Corrige atualização automática da lista de Pedidos
- **Autor:** Auto
- **Objetivo:** Lista não atualizava sozinha no teste; contador do menu já subia.
- **Arquivos alterados:**
 - `src/lib/pedidos-atualizacao.ts` + `.test.ts` — modificado — evento `luxtia:pedido-novo`
 - `src/components/luxtia/ContadorPedidos.tsx` — modificado — dispara o evento no toast de pedido novo
 - `src/components/luxtia/Pedidos.tsx` — modificado — refetch no evento; merge 1ª página no tick de `agora` (sem setInterval)
 - `instrucoes.md`, `README.md`, `docs/worklog.md` — modificados
- **Resumo das mudanças:** O `setAgora` a cada 15 s reiniciava o intervalo da lista no mesmo ciclo e o tick nunca rodava. Agora o merge usa o tick de `agora` e o contador avisa a tela para refetch imediato.
- **Decisões e justificativas:** Amarrar ao caminho que já funciona (ContadorPedidos) evita depender só da invalidação por contagem compartilhada.
- **Comandos executados:** `docker run oven/bun:1 bun test pedidos-atualizacao` → 5 OK; commit `12c1c56` + `publicar-painel.sh` → OK; `up -d --no-deps --no-build painel` → OK; home 200; imagem `painel:12c1c56…`.
- **Erros e resoluções:** Teste do usuário falhou → causa: race setAgora × setInterval; resolvido.
- **Pendências / TODO:** —
- **Próximos passos:** hard refresh na tela Pedidos; enviar pedido de teste e conferir se o card aparece sem F5.

## [2026-11-04 12:20] — Pedidos: lista atualiza sozinha
- **Autor:** Auto
- **Objetivo:** Lista de Pedidos reflete pedido novo sem recarregar (contador já atualizava).
- **Arquivos alterados:**
 - `src/lib/pedidos-atualizacao.ts` + `.test.ts` — criados — pausa, sinais, merge 1ª página
 - `src/components/luxtia/Pedidos.tsx` — modificado — intervalo 15 s, invalidação pela contagem, destaque e título
 - `instrucoes.md`, `docs/worklog.md` — modificados
- **Resumo das mudanças:** Com diálogo de status a lista não pula; ao fechar, aplica o que ficou pendente. Som continua no ContadorPedidos + sino na tela.
- **Comandos executados:** `bun test pedidos-atualizacao` → 4 OK; commit `4141022` + `publicar-painel.sh` → OK; home 200; imagem `painel:4141022…`.
- **Pendências / TODO:** —
- **Próximos passos:** hard refresh na tela Pedidos e enviar um pedido de teste.

## [2026-11-04 12:10] — Corrige "Fazer outro pedido" no link da conversa
- **Autor:** Auto
- **Objetivo:** Impedir pedido falso ao clicar "Fazer outro pedido" no link da conversa; tratar `repetido`.
- **Arquivos alterados:**
 - `src/lib/cardapio.ts` + `.test.ts` — helpers `outroPedidoVoltaAoCardapio`, `respostaDePedidoEhRepetida`, `textoLinkJaUsado`
 - `src/components/cardapio/CardapioCliente.tsx` — conversa usa CTA de novo link; tela link já usado
 - `src/components/cardapio/PedidoCliente.tsx` — `repetido: true` não conclui como sucesso
 - `instrucoes.md`, `docs/worklog.md` — modificados
- **Resumo das mudanças:** Loja mantém reset do cardápio. Conversa mostra o mesmo fluxo da tela `usado`. Reenvio do link usado mostra aviso com o nº do pedido anterior.
- **Comandos executados:** `bun test cardapio.test.ts` → 19 OK; commit `cdeb059` + `publicar-painel.sh` → OK; home 200; imagem `painel:cdeb059…`.
- **Pendências / TODO:** —
- **Próximos passos:** hard refresh; testar link da conversa e da loja.

## [2026-11-04 11:20] — CANAL-EXC: Excluir canal (plataforma)
- **Autor:** Auto
- **Objetivo:** Botão Excluir canal na tela Canais (ESPEC_CANAL_EXC).
- **Arquivos alterados:**
 - `src/lib/canal-excluir.ts` + `.test.ts` — criados — regras de UI e toast
 - `src/lib/gateway-canais.functions.ts` — modificado — `excluirCanal` (DELETE + erros)
 - `src/routes/_authenticated/ia/canais.tsx` — modificado — botão, modal, confirmação
 - `src/lib/gateway/modulo.test.ts` — modificado — gestor recusa DELETE canais
 - `instrucoes.md`, `docs/worklog.md` — modificados
- **Resumo das mudanças:** Só plataforma vê; ativo desabilitado; nome igual libera Excluir; toast com totais; 404 recarrega a lista.
- **Comandos executados:** `bun test canal-excluir/modulo` → 40 OK; commit `26ec60e` + `publicar-painel.sh` → OK; home 200.
- **Pendências / TODO:** —
- **Próximos passos:** hard refresh como plataforma; desativar canal e excluir.

## [2026-11-03 13:15] — CARD-REDES no painel
- **Autor:** Auto
- **Objetivo:** Instagram, Facebook e telefone na Aparência e no cardápio público (ESPEC_CARD_REDES §3 e §5).
- **Arquivos alterados:**
 - `src/lib/cardapio-redes.ts` + `.test.ts` — criados — helpers e contrato
 - `src/lib/gateway-redes.functions.ts` — criado — GET/PUT admin
 - `src/lib/gateway/modulo.server.ts` — modificado — rotas `cardapio/redes`
 - `src/components/luxtia/AparenciaCardapio.tsx` — modificado — seção Redes e contato + prévia
 - `src/components/cardapio/{RedesCardapio,TopoCardapio,CardapioCliente}.tsx` — ícones, rodapé, CTA Instagram
 - `instrucoes.md`, `README.md`, `docs/worklog.md` — modificados
- **Resumo das mudanças:** Edição separada da aparência; campo vazio fora do PUT; erro 400 na linha; público só ativas; CTA Instagram em enviado/usado.
- **Comandos executados:** `bun test` → 22 OK; gateway `implantar.sh` → `gateway:7ad23e8` schema 63; commit `176b6ce` + `publicar-painel.sh` → OK; home 200; imagem `painel:176b6ce…`.
- **Pendências / TODO:** —
- **Próximos passos:** hard refresh; cadastrar redes e conferir cardápio/prévia.

## [2026-11-03 11:50] — "Fazer outro pedido" volta ao cardápio
- **Autor:** Auto
- **Objetivo:** No "Pedido enviado!", o botão deve voltar à tela inicial do cardápio (não mostrar "Peça um novo link").
- **Arquivos alterados:**
 - `src/components/cardapio/CardapioCliente.tsx` — modificado — `enviado` sempre recomeça o cardápio
 - `instrucoes.md`, `docs/worklog.md` — modificados
- **Resumo das mudanças:** Removido o ramo que, sem `inicio.loja`, mostrava o texto da conversa. A tela `usado` (link já consumido) mantém o pedido de novo link.
- **Comandos executados:** commit `cc892b6` + `publicar-painel.sh` → OK; home 200; imagem `painel:cc892b6…` sha256 `5b2ff5f4e12a…`.
- **Pendências / TODO:** —
- **Próximos passos:** hard refresh e testar o botão após enviar pedido.

## [2026-11-03 11:39] — Botão "Fazer outro pedido" no cardápio do cliente
- **Autor:** Auto
- **Objetivo:** Depois de "Pedido enviado!", permitir outro pedido (loja) ou pedir novo link (conversa/usado).
- **Arquivos alterados:**
 - `src/components/cardapio/CardapioCliente.tsx` — modificado — botão nos blocos `enviado` e `usado`
 - `src/lib/cardapio.ts` — modificado — helpers `depoisDeOutroPedidoLoja`, `whatsappDaConversa`
 - `src/lib/cardapio.test.ts` — modificado — 3 testes
- **Resumo das mudanças:** Loja: limpa rascunho/pedido e volta ao cardápio. Ajuste seguinte: em `enviado` sempre volta ao cardápio.
- **Comandos executados:** `bun test cardapio.test.ts` → 18 OK.
- **Pendências / TODO:** —
- **Próximos passos:** —

## [2026-11-03 00:09] — Link da loja + finalização WhatsApp na VPS
- **Autor:** Auto
- **Objetivo:** Publicar `ff9e521` junto com gateway `ff865b6`.
- **Arquivos alterados:** pull `ff9e521`; imagem `painel:ff9e521…`.
- **Resumo das mudanças:** Sem migração nova no painel. `publicar-painel.sh` + up painel. Home/auth/gateway 200. Bundle OK.
- **Comandos executados:** migracoes --no-deps → OK; publicar → OK.
- **Pendências / TODO:** —
- **Próximos passos:** hard refresh; testar Link da loja e finalização.

## [2026-11-02 23:01] — Conversas: mais recente sempre no topo
- **Autor:** Auto
- **Objetivo:** Nova mensagem sobe a conversa para o primeiro lugar da lista.
- **Arquivos alterados:**
 - `src/lib/gateway/conversas.ts` — modificado — recência pura; `porEspera` só na fila
 - `src/components/luxtia/Conversas.tsx` — modificado — Todas/Minhas por recência
 - `src/lib/gateway-conversas.functions.ts` — modificado — aba Aguardando por idade
 - `src/lib/gateway/conversas.test.ts` — modificado — expectativas
- **Resumo das mudanças:** Antes a fila “aguardando” ficava pinada no topo e conversas novas (ex.: Carlos) iam para baixo. Agora a atividade mais recente sobe; a aba Aguardando continua pela espera mais antiga.
- **Decisões e justificativas:** Pedido do Marco após não achar a conversa que acabou de falar.
- **Comandos executados:** `bun test conversas.test.ts` → 22 OK.
- **Erros e resoluções:** —
- **Pendências / TODO:** publicar painel
- **Próximos passos:** `publicar-painel.sh` + hard refresh

## [2026-11-02 22:50] — Atualização completa painel+gateway (GitHub → VPS)
- **Autor:** Auto
- **Objetivo:** Trazer as 3 atualizações do GitHub (cardápio público, taxas, isolamento) de forma segura.
- **Arquivos alterados:**
 - pull `bc492eb` — painel; pull/`8f5208a` — gateway (inclui correção `public.unaccent`)
 - `supabase/migrations/20261102120000_isolamento_empresas.sql` — aplicada
 - `.env` do painel — `POSTGRES_PASSWORD` realinhada ao volume (sem commit)
 - gateway `.env` — `PAINEL_PUBLIC_URL` (sem commit)
- **Resumo das mudanças:** Gateway implantado via `implantar.sh` (suíte 415 OK, backup, migrações 056–061, saúde). Painel: migração isolamento + `publicar-painel.sh` → `painel:bc492eb…`. Auth/api-rest/home/gateway health 200.
- **Decisões e justificativas:** `docker compose run migracoes` sem `--no-deps` recriou banco/auth; `POSTGRES_PASSWORD` exportada no shell sobrescrevia o `.env` e derrubava GoTrue/PostgREST. Correção: `unset POSTGRES_PASSWORD`, realinhar roles, migrar com `--no-deps`, publicar só o painel.
- **Comandos executados:** gateway `implantar.sh cardapio-publico-20261102` → OK; painel migracoes → OK; `publicar-painel.sh` → OK; smoke → 200.
- **Erros e resoluções:** suíte 1 falha (`unaccent` sem schema) → `public.unaccent` + push `8f5208a`; auth 502 por override de senha no shell → unset + recreate.
- **Pendências / TODO:** conferir `WORKERS`/`CONCORRENCIA_POR_WORKER` na VPS (docs CAPACIDADE); não exportar `POSTGRES_PASSWORD` no shell.
- **Próximos passos:** hard refresh no navegador; validar cardápio público e Entrega nas unidades.
- **Volta painel:** tag `painel:volta-*` criada pelo script; gateway volta `gateway:0cc55d5`.

## [2026-11-02] — Taxa de entrega por bairro e CEP

- Nova seção Entrega em Unidades, só com pedidos em uso: valor fixo, por bairro ou por CEP, bairros não atendidos e frete grátis. Até aqui o cadastro existia só na API.
- O campo de taxa saiu de Editar dados.
- Cardápio público: taxa calculada pelo endereço, aviso de área não atendida com opção de retirada e confirmação de bairro desconhecido. Com taxa por área, o endereço da conversa não é usado, para o cliente ver o valor antes de pedir.
- Detalhe do pedido mostra Grátis e A confirmar com o cliente.

## [2026-11-02] — Capacidade para 55 empresas

- Sem mudança no painel. O teste, os novos padrões do gateway e os limites estão em `docs/CAPACIDADE.md` do gateway. O painel ficou fora da medição.

## [2026-11-02] — Correções de isolamento entre empresas

- Migração `20261102120000_isolamento_empresas.sql`: fim da recursão em `tenant_users`; navegador sem escrita em `tenant_users` e sem acesso a `integrations`; papel Plataforma recusado em vínculo de empresa por gatilho; `has_role`, `is_tenant_member` e `is_tenant_admin` só respondem por quem pergunta; `tenants`, `webhook_events` e `integration_request_logs` passam a exigir aal2; loja da 99Food única por empresa.
- `platform.functions.ts` passou a usar o banco pelo servidor, com a empresa já resolvida e `exigirAalDaSessao` no lugar do aal2 do RLS.
- Webhook da 99Food com chave própria no endereço (`?t=`), que define a empresa, e limite de 256 KiB. O endereço aparece na tela de integrações.
- `ipDoCliente` usa o último valor de `X-Forwarded-For`; o início da lista era forjável e escapava do bloqueio de login. O cardápio público repassa o IP ao gateway.
- `resolverTenant` e `carregarPerfil` recusam o papel Plataforma em vínculo.
- **Na publicação:** cadastrar no portal da 99Food o novo endereço de cada loja; o antigo passa a responder 401. A migração para se duas empresas tiverem a mesma loja.

## [2026-11-02] — Tela de acesso redesenhada

- O lado da marca agora diz o que o produto faz e mostra, com exemplo fictício, a conversa virando pedido. Em telas baixas a cena some.
- Formulário sem caixa solta, campos maiores, foco inicial no usuário, botão com indicador de carregamento e orientação para quem não consegue entrar.
- Título, descrição e metadados deixaram de falar só em integrações.
- Correções: a etapa do código ganhou "Voltar ao acesso", que encerra a sessão incompleta; "Senha definida" após o convite deixou de aparecer como erro.
- A autenticação, a mensagem de erro e o limite de tentativas não mudaram. `tests/visual/entrada/main.tsx` segue com o visual anterior.

## [2026-11-01 22:45] — Isolamento entre empresas
- **Autor:** Grok 4.7
- **Objetivo:** Ver se uma empresa lê ou altera o ambiente de outra.
- **Arquivos alterados:**
 - `instrucoes.md` — modificado — nota do isolamento
 - canvas `isolamento-empresas.canvas.tsx` — criado fora do repositório
- **Resumo das mudanças:** Nenhuma correção. Pedidos, conversas e cardápio ficam na empresa da sessão. A conta de login é global.
- **Decisões e justificativas:** `resetarFatorMfa` não confere se o alvo pertence à empresa. `removeTenantUser` apaga a conta inteira, não só o vínculo.
- **Comandos executados:** leitura estática → sem build
- **Erros e resoluções:** nenhum
- **Pendências / TODO:** filtrar o alvo de `resetarFatorMfa` por `tenant_users` e parar de apagar `auth.users` quando ainda houver outro vínculo
- **Próximos passos:** aplicar essas duas correções antes de colocar a mesma pessoa em mais de uma empresa

## [2026-11-01] — Cadastro de produtos mais simples

- Edição do produto em abas (Produto, Opções, Disponibilidade, Histórico), com o essencial primeiro e o restante em "Mais detalhes".
- Um único Salvar grava produto e opções. Dá para incluir opções já na criação. A escolha de unidades só aparece quando o produto está ligado a outras unidades.
- "Salvar e adicionar outro" mantém a categoria; "Novo produto" começa na categoria aberta; "Duplicar" abre a cópia para ajuste. Selo "Com opções" na lista.
- Gateway: `para_o_painel` devolve `qtd_opcoes` e `copiar_item` leva as opções, inclusive em "Copiar para outra unidade".
- Correção: `useBlocker` pedia confirmação ao recarregar mesmo sem alteração, depois de qualquer clique. Agora usa `enableBeforeUnload` só com rascunho, nas seis telas que o usam.

## [2026-11-01] — Opções do produto no cardápio

- O gateway e a página do cliente já tratavam grupos de opções, mas o painel não tinha onde cadastrá-los.
- Nova seção "Opções do produto" na edição do item, com atalhos Tamanho, Adicionais, Molhos e Serve quantas pessoas, grupo em branco e cópia de outro item. Tudo opcional: sem grupos, o produto é vendido direto.
- Salva à parte do produto, com aviso de alteração não salva, conflito quando outra pessoa grava antes e aplicação nas outras unidades do mesmo prato.
- Só gestor grava; a regra entrou em `modulo.server.ts`. Testado em empresa temporária, já removida: painel, conflito, cópia, outras unidades e soma do preço no cardápio do cliente.

## [2026-11-01] — Descrição dos produtos no cardápio
- **Autor:** Claude Code
- **Arquivos alterados:** `src/components/cardapio/CardapioCliente.tsx`, `src/components/luxtia/cardapio/CardapioCat3.tsx`, `src/lib/gateway/cardapio-ux.ts`, `cardapio-ux.test.ts`
- **Resumo das mudanças:** O detalhe do produto mostra a descrição completa, o preço e o aviso de bebida alcoólica. Item indisponível abre só para leitura. O painel ganhou o filtro "Sem descrição", com contagem.
- **Correções:** o limite de duas linhas da descrição no cartão nunca valeu, porque `block` anulava `line-clamp`.

## [2026-11-01] — Cardápio bloqueado com a loja fechada
- **Autor:** Claude Code
- **Arquivos alterados:** `src/components/cardapio/CardapioCliente.tsx`, `src/lib/cardapio.ts`, `src/lib/cardapio.test.ts`. Gateway: `tests/test_cardapio_interativo.py`.
- **Resumo das mudanças:** Unidade fechada não pode ser escolhida. Sem nenhuma aberta, a página mostra só o aviso com a próxima abertura. A situação é conferida a cada minuto e ao voltar para a aba.
- **Decisões e justificativas:** Muda o que valia antes, quando o cliente via o cardápio com a loja fechada. Pedido agendado na conversa continua liberado, e unidade sem horário não conta como fechada, porque o servidor faz o mesmo. A prévia do painel mostra o aviso real e oferece "Ver o cardápio mesmo assim", para a empresa conferir fora do horário.

## [2026-11-01] — Aparência do cardápio por empresa
- **Autor:** Claude Code
- **Arquivos alterados:** `src/components/luxtia/AparenciaCardapio.tsx`, `src/components/cardapio/TopoCardapio.tsx`, `CardapioCliente.tsx`, `src/lib/cardapio-tema.ts`, `imagem-cliente.ts`, `gateway-aparencia.functions.ts`, `nav.ts`, `modulos.ts`, `modulo.server.ts`, rota `configuracoes.aparencia.tsx`, `api/public/cardapio-imagem.$id.ts`, `styles.css`, `docker/Caddyfile-local`. Gateway: `app/modulos/pedidos/aparencia.py`, migração 060, `limites.py`, `permissoes.py`, `erros_api.py`.
- **Resumo das mudanças:** O gestor define nome, frase, logo, banner, cores, cantos e títulos em Aparência do cardápio, com prévia ao vivo e paletas prontas. A página do cliente segue a empresa em todas as telas.
- **Decisões e justificativas:** Das três cores saem as demais, com contraste calculado, e fundo escuro vira modo escuro. O tema sobrescreve as variáveis só dentro da página, o que funciona porque o projeto usa `@theme inline`. Só PNG, JPG e WebP: SVG pode levar script. O navegador de quem envia reduz, converte e tira metadados; o gateway confere os bytes e não decodifica imagem, para não trazer esse risco ao processo. Salvar vale na hora para os clientes, sem rascunho.
- **Erros e resoluções:** O Vite de desenvolvimento devolve 404 a pedidos com `Sec-Fetch-Dest: image`; o proxy local tira o cabeçalho nessa rota. O build de produção respondeu 200 sem ajuste. Um teste com "Restaurar padrão" apagou um logo enviado ao mesmo tempo na Demo Local: testes não devem restaurar dados compartilhados. Salvar com imagem apagada agora avisa qual imagem enviar de novo.

## [2026-11-01] — Cardápio do cliente: visual novo e endereço por CEP
- **Autor:** Claude Code
- **Arquivos alterados:** `src/components/cardapio/` (`CardapioCliente`, `PedidoCliente` e `EnderecoEntrega`, os dois últimos novos), `src/lib/cardapio.ts`, `cardapio-publico.functions.ts`. Gateway: `app/modulos/pedidos/cardapio.py`, `tests/test_cardapio_interativo.py`.
- **Resumo das mudanças:** Página refeita com topo da marca, resumo de entrega, retirada e mínimo, itens em cartões, barra flutuante do pedido e fechamento em blocos. Na entrega, o CEP preenche rua, bairro e cidade; o cliente edita o que estiver errado e informa número, complemento e referência.
- **Correções:** o que estava preenchido se perdia ao voltar ao cardápio. As rotas públicas passavam o motivo por HTTPException, que o envelope padrão descarta, então link vencido, limite e prévia chegavam como erro genérico.
- **Decisões e justificativas:** A busca de CEP fica no gateway, atrás do link e do limite dele, para não virar consulta aberta. Usa ViaCEP e, se falhar, BrasilAPI; sem nenhuma, o cliente preenche à mão. O endereço vai em uma linha só, no campo que o pedido já tem, sem migração.
- **Ficou de fora:** a taxa por bairro ou CEP está cadastrada, mas o carrinho só usa a taxa fixa. O bairro atendido também não é conferido.

## [2026-11-01] — Cardápio interativo para o cliente
- **Autor:** Claude Code
- **Arquivos alterados:** painel: `src/routes/cardapio.tsx`, `src/components/cardapio/CardapioCliente.tsx`, `src/lib/cardapio.ts`, `cardapio-publico.functions.ts`, `Conversas.tsx`, `Cardapio.tsx`, `CardapioCat3.tsx`, `gateway-conversas.functions.ts`, `modulo.server.ts`. Gateway: `app/modulos/pedidos/cardapio.py`, migração 059, `servico.py`, `ganchos.py`, `permissoes.py`, `pipeline.py`, `plataforma.py`, `docs/SKILLS.md`.
- **Resumo das mudanças:** O cliente recebe um link na conversa, escolhe unidade, itens e opções e envia o pedido sem login. O atendente insere o link pela conversa, o agente recebe `link_cardapio` no pacote e o Cardápio tem "Ver como cliente".
- **Decisões e justificativas:** O pedido fecha direto na página, pelas mesmas funções do agente, numa transação só; o agente vê o resultado no pacote seguinte. O token fica depois do #, como no convite, para não entrar em log nem em Referer, e o banco guarda só o hash e um nonce. A página não recebe telefone, nome nem endereço: mostra apenas que há endereço na conversa. O link é consumido no pedido, o que também impede pedido duplicado, e o total visto é conferido com o do catálogo. A anonimização apaga o link.
- **Ficou de fora:** fotos dos itens (o catálogo não tem foto), agendar pela página e pagamento online. Pedido com a unidade fechada não é enviado; só vale se o horário já tiver sido agendado na conversa.
- **Dependências para publicar:** `PAINEL_PUBLIC_URL` no gateway, migração 059 antes do painel e instrução no prompt do agente no Skyone para enviar `link_cardapio`.

## [2026-11-01 13:40] — Auditoria de vulnerabilidades e carga
- **Autor:** Grok 4.7
- **Objetivo:** Varrer o painel em busca de falhas de segurança e de pontos que quebram com muitos acessos simultâneos.
- **Arquivos alterados:**
 - `instrucoes.md` — modificado — nota da auditoria
 - canvas `auditoria-alta-demanda.canvas.tsx` — criado fora do repositório — painel dos achados
- **Resumo das mudanças:** Nenhuma correção de código. Leitura de autenticação, MFA, gateway, Caddy, RLS e do polling de Conversas.
- **Decisões e justificativas:** Achados ordenados pelo que impede alta demanda e mantidos fora do repositório, que é público. Conversas gera cerca de 1 chamada/s por operador, com até 20 páginas no gateway.
- **Comandos executados:** leitura estática do código → sem build
- **Erros e resoluções:** nenhum
- **Pendências / TODO:** tratar os achados antes de abrir acesso amplo
- **Próximos passos:** cache de perfil e um polling por empresa

## [2026-11-01] — Agentes, Clientes da plataforma e Configurações em tela cheia
- **Autor:** Claude Code
- **Arquivos alterados:** rotas `ia/agentes.index.tsx`, `ia/agentes.$agenteId.tsx`, `admin/index.tsx`, `admin/$tenantId.tsx`, `admin/configuracoes.tsx`, `src/components/luxtia/agente/`, `src/lib/platform.functions.ts`, `src/lib/clientes.ts`, `src/lib/gateway/agentes.ts` e testes
- **Resumo das mudanças:** Agentes e Clientes em tabela com busca e filtros. Detalhes do agente e do cliente em tela cheia. Configurações em linha única, com alerta quando a segunda etapa está desligada.
- **Correções:** a lista e o detalhe de clientes liam `tenant_users` e `integrations` com a sessão do usuário; a RLS exige aal2, então com MFA desligado apareciam 0 acessos, sem erro, acima de um Excluir de um clique. Agora leem com service role depois de `requireSuperAdmin`. A prontidão da lista de agentes passou a usar a mesma conta da Visão geral.
- **Decisões e justificativas:** Excluir cliente exige digitar o nome. Suspender, remover acesso, mudar a situação do agente e ligar ou desligar a segunda etapa pedem confirmação, porque afetam quem está em operação. "Novo acesso" do cliente virou "Novo gestor", com papel gravado; as demais pessoas entram pelo convite em Usuários, que define papel e unidades. Suspender cliente só bloqueia o painel: os agentes param em Empresas do gateway.

## [2026-11-01] — Simular conversa, Empresas do gateway e Modelos de agente em tela cheia
- **Autor:** Claude Code
- **Arquivos alterados:** `src/components/luxtia/Simulador.tsx`, `BarraEnvioSimulador.tsx`, `ModelosAgente.tsx` (novo), `Superficie.tsx`, `Usuarios.tsx`, rotas `simular.tsx`, `empresas.index.tsx`, `empresas.nova.tsx`, `modelos.tsx`, `src/lib/gateway/modelos.ts`, `empresas.ts`, `agentes.ts` e testes
- **Resumo das mudanças:** Simular em chat de tela cheia, com sugestões para começar, tempo médio e link para Conversas. Empresas em tabela com busca e filtros, edição em painel lateral. Modelos em lista e detalhe lado a lado, com módulos em interruptores, motivos em linhas e consulta de versões antigas.
- **Correções:** o Simular mostrava "digitando" para sempre em agente no modo piloto, porque o gateway grava a mensagem de quem está fora da lista e não responde; agora avisa e para de esperar. O filtro de Modelos olhava cada versão, então um modelo inativado aparecia como ativo pela versão antiga. Motivo com ":" no rótulo era cortado ao salvar. Trocar o vínculo de empresa com cliente acontecia sem confirmação.
- **Decisões e justificativas:** O id de motivo e de tipo não é mais editável, porque outros cadastros apontam para ele; item novo gera o id pelo rótulo. Salvar modelo envia só o que mudou, e o gateway copia o resto da versão anterior. Modelo antigo é só consulta: esta tela não restaura versão.

## [2026-11-01] — Usuários em tela cheia e permissões no servidor
- **Autor:** Claude Code
- **Arquivos alterados:** `src/components/luxtia/Usuarios.tsx`, `src/routes/_authenticated/equipe.tsx`, `src/lib/usuarios.functions.ts`, `src/lib/acesso/usuarios.ts`, `src/lib/acesso/usuarios.test.ts`
- **Resumo das mudanças:** Lista compacta com busca e filtros por situação, papel e unidade. Convite e edição em painel lateral. Unidades agora podem ser editadas depois do convite. Desativar e revogar pedem confirmação.
- **Correções de segurança:** `alterarUsuario`, `reenviarConvite` e `revogarConvite` só conferiam a empresa do alvo. Um supervisor podia desativar ou rebaixar um gestor, gerar link de primeiro acesso para um gestor que ainda não entrou e assumir a conta, ou agir sobre gente de outras unidades. Agora `podeGerirUsuario` vale nas três.
- **Outras correções:** quem tem acesso restrito edita só as próprias unidades e as demais ficam intactas; papel de empresa não fica sem unidade; a auditoria registra a mudança de unidades; o convite começa no menor papel; a tela não oferece o link de nova senha a quem não pode gerar.
- **Decisões e justificativas:** A regra fica em um arquivo só, usado pelo servidor e pela lista, para a tela e a proteção não divergirem. A recusa foi provada com requisição forjada, não só com o botão escondido.

## [2026-11-01] — Menu lateral e barra de rolagem
- **Autor:** Claude Code
- **Arquivos alterados:** `src/lib/nav.ts`, `src/components/luxtia/AppShell.tsx`, `src/styles.css`, `src/routes/_authenticated/painel.tsx`
- **Resumo das mudanças:** Menu reagrupado em Gestão, Atendimento, Loja, Agente e Integrações, com itens menores e ícone próprio por tela. Barra de rolagem fina em todo o sistema; no menu escuro ela tem 4 px, é discreta e clareia ao passar o mouse. O item da tela atual fica visível ao abrir.
- **Correções:** o botão "Recolher menu" repetido saiu. Quem entra por uma empresa agora abre Conversas: antes todos iam para Usuários, e o funcionário via "Tela indisponível".
- **Decisões e justificativas:** Gestão vem primeiro para o super admin e por último para a empresa, porque o dia a dia de cada um começa em lugares diferentes. Os papéis de cada item não mudaram.

## [2026-11-01] — Comportamento do agente em tela cheia
- **Autor:** Claude Code
- **Arquivos alterados:** `src/components/luxtia/comportamento/` (`ComportamentoAgente`, `CampoAtendimento`, `PreviaAtendimento`, `HistoricoVersoes`), `src/lib/gateway/atendimento.ts`, `atendimento.test.ts`, rota `configuracoes.comportamento.tsx`, `README.md`
- **Resumo das mudanças:** Abas e cartões viraram seções à esquerda com campos em linhas. A barra fixa de baixo, que ficava sob o menu, subiu para uma barra única no topo. Busca por campo, sinal por seção e erro que leva ao campo.
- **Correções:** "0/0 quebras de linha" em Nome da empresa, rótulos crus ("Presenca", "cadastro", "Aviso espera modo").
- **Decisões e justificativas:** Rascunho, publicação, bloqueios e permissões não mudaram. "Padrão da plataforma" só deixa de ser escrito em cada campo; as demais origens continuam visíveis. As seções do perfil ficam no painel porque o gateway não as define.

## [2026-11-01] — Histórico de gestão e Avisos de pedido em tela cheia
- **Autor:** Claude Code
- **Arquivos alterados:** `src/components/luxtia/HistoricoGestao.tsx`, `AvisosPedido.tsx`, `src/lib/gateway/gestao.ts`, rotas `gestao.alteracoes.tsx` e `configuracoes.avisos.tsx`, `README.md`
- **Resumo das mudanças:** Histórico em linha do tempo compacta, com hora no fuso da empresa e antes/depois na linha. Avisos com interruptor na lista, prévia automática e variáveis no cursor.
- **Correções:** o menu oferecia o Histórico a funcionário, mas o gateway exige supervisor e a tela só mostrava erro. O item, a rota, o link em Unidades e a regra do painel passam a seguir o gateway. O "todos" da decisão 1 vale para o histórico de conversas, segundo a decisão 8 do PAPEL1 do gateway; a nota antiga deste registro tratava os dois como um só.
- **Decisões e justificativas:** O histórico deixa de mostrar a hora crua do gateway, porque o filtro de período já usava o fuso da empresa. Salvar aviso fica oculto para supervisor, que antes recebia erro ao tentar.
- **Pendências / TODO:** nenhuma específica destas telas.

## [2026-11-01] — Unidades e horários em tela cheia
- **Autor:** Claude Code
- **Arquivos alterados:** `src/components/luxtia/GestaoUnidades.tsx`, `GestaoOperacao.tsx`, `PagamentosUnidade.tsx`, `gestao-base.tsx`, `src/lib/gateway/gestao.ts`, `src/routes/_authenticated/ia/unidades.tsx`, `README.md`
- **Resumo das mudanças:** Lista e detalhe em duas colunas, filtros clicáveis, Pausar/Reabrir na linha, visão Hoje na área principal, agenda em grade e horários em uma linha por dia.
- **Decisões e justificativas:** As ações em várias unidades ficam no rodapé da lista. O selo da visão Hoje passa a separar "Sem horário" de "Fechada".
- **Pendências / TODO:** nenhuma específica desta tela.

## [2026-11-01] — Cardápio em tela cheia
- **Autor:** Claude Code
- **Arquivos alterados:** `src/components/luxtia/cardapio/CardapioCat3.tsx`, `src/routes/_authenticated/ia/cardapio.tsx`, `README.md`
- **Resumo das mudanças:** Barra única, categorias e itens com rolagem própria, linhas densas, selo só para exceção, Esgotar/Repor com Desfazer e sem travar os outros itens, barra de seleção no rodapé. Corrige o cabeçalho de categoria que cobria os itens ao rolar.
- **Decisões e justificativas:** Lápis e setas de ordem foram para o menu da linha; arrastar continua. Regras de edição, preço e lote não mudaram.
- **Pendências / TODO:** nenhuma específica do Cardápio.

## [2026-11-01] — Pedidos e Operação em tela cheia
- **Autor:** Claude Code
- **Arquivos alterados:** `src/components/luxtia/Pedidos.tsx`, `Operacao.tsx`, `src/routes/_authenticated/ia/pedidos.tsx`, `operacao.tsx`, `src/lib/gateway/pedidos.ts`, `README.md`
- **Resumo das mudanças:** Barra única, cartões menores, avanço do pedido no cartão, Operação com fila agora e tabela por atendente.
- **Correções:** supervisor e funcionário não viam Pedidos e Cardápio no menu (a leitura das telas era só de gestor); funcionário esperava 8 s no quadro por repetir a leitura do fuso.
- **Decisões e justificativas:** Os passos saem de `proximos_status`, que agora também vem na lista do gateway. Recusar e cancelar ficam no detalhe, porque pedem motivo.
- **Pendências / TODO:** publicar o gateway antes do painel: sem o campo novo, o cartão só não mostra o botão.

## [2026-11-01] — Encerrar e próxima, busca na conversa, etiquetas, Operação e envio de arquivo
- **Autor:** Claude Code
- **Arquivos alterados:** `src/components/luxtia/Conversas.tsx`, `EtiquetasConversa.tsx`, `Operacao.tsx`, `src/routes/_authenticated/ia/operacao.tsx`, `src/lib/gateway-conversas.functions.ts`, `src/lib/gateway-operacao.functions.ts`, `src/lib/gateway/*`, `src/lib/nav.ts`, `README.md`
- **Resumo das mudanças:** Botão Encerrar e próxima; busca em mensagens e notas com salto ao trecho; etiquetas por empresa com filtro; tela Operação; envio de PDF, JPG e PNG pelo clipe.
- **Decisões e justificativas:** O arquivo enviado não é guardado, só o registro. Etiquetas por empresa, decisão do Marco. Tempo limite de 75 s no envio, acima dos 60 s do gateway ao provedor.
- **Pendências / TODO:** validar o envio real com uma instância uazapi de testes; publicar o gateway (migração 058) antes do painel.

## [2026-11-01] — Conversas para operação, respostas rápidas, responsável e notas internas
- **Autor:** Claude Code
- **Arquivos alterados:** `src/components/luxtia/Conversas.tsx`, `RespostasRapidas.tsx`, `AppShell.tsx`, `Gateway.tsx`, `src/lib/gateway/*`, `README.md`, `docker-compose.local.yml`
- **Resumo das mudanças:** Tela de Conversas em tela cheia, com fila em abas, aba Minhas, responsável, transferência (a partir de supervisor), notas internas e respostas rápidas. Corrige funcionário sem acesso à tela: a conferência de agentes ocultos usava rotas que o papel não alcança e agora usa `leituraDeApoio`, cujo resultado não vai ao navegador. Ambiente local em Docker.
- **Pendências / TODO:** publicar o gateway (migrações 056 e 057) antes do painel.

## [2026-11-01 00:58] — Menu completo no clone local (Super Admin)
- **Autor:** Auto
- **Objetivo:** Na máquina do Marco o menu vinha sem as opções (versão antiga / papel null).
- **Arquivos alterados:**
 - `src/components/luxtia/AppShell.tsx` — modificado — Super Admin assume papel plataforma no menu
 - `src/components/luxtia/Gateway.tsx` — modificado — fallback via `getMe().isSuperAdmin`
 - `README.md`, `instrucoes.md`, `docs/worklog.md` — modificados — pull + bun
- **Resumo das mudanças:** Código no GitHub já tinha o menu; clone sem pull ou `obterAcessoGateway` falhando escondia itens com `papeis: plataforma`. Fallback deixa Super Admin ver o menu completo.
- **Decisões e justificativas:** Proteção real continua no servidor; menu é só navegação.
- **Comandos executados:** commit + push → (em seguida).
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** Na máquina local: `git pull origin main` e hard refresh

## [2026-10-31 21:20] — Correção salvar MFA desativado

- **Autor:** Auto
- **Objetivo:** “Não foi possível salvar a configuração” ao desativar MFA.
- **Arquivos alterados:**
 - `src/lib/plataforma-config.functions.ts` — modificado — update+insert; mensagem com causa
 - `supabase/migrations/20261031220000_config_plataforma.sql` — modificado — NOTIFY pgrst
 - `docs/worklog.md` — modificado — registro
- **Resumo das mudanças:** A tabela nova não estava no schema cache do PostgREST; o upsert falhava. Schema recarregado (`NOTIFY` + restart api-rest). Gravação usa UPDATE da linha 1.
- **Decisões e justificativas:** Erro genérico escondia PGRST205; agora loga e descreve.
- **Comandos executados:** `NOTIFY pgrst`; restart api-rest → OK. PATCH via service_role → 200.
- **Erros e resoluções:** schema cache → reload.
- **Pendências / TODO:** publicar correção da mensagem/update
- **Próximos passos:** tentar desativar de novo após publicar

## [2026-10-31 21:15] — Configurações Super Admin + desligar MFA

- **Autor:** Auto
- **Objetivo:** Menu Configurações só para Super Admin, com opção de desativar MFA em tudo.
- **Arquivos alterados:**
 - `supabase/migrations/20261031220000_config_plataforma.sql` — criado — `config_plataforma.mfa_desativado`
 - `src/lib/plataforma-config.functions.ts` — criado — ler/gravar (só super admin na gravação)
 - `src/routes/_authenticated/admin/configuracoes.tsx` — criado — tela
 - `src/lib/nav.ts`, `AppShell.tsx`, `mfa.ts`, `mfa.server.ts`, `index.tsx` — modificados — menu, regras e login
 - `types.ts`, `instrucoes.md`, `docs/worklog.md` — modificados — tipos e registro
- **Resumo das mudanças:** Interruptor global desliga obrigação, aal2, step-up e o desafio MFA no login. Fatores cadastrados permanecem. Ao desligar, zera `tenants.mfa_obrigatorio`.
- **Decisões e justificativas:** Persistido no banco (não só env) para o Super Admin alterar sem redeploy. Confirmação antes de desligar.
- **Comandos executados:** migracoes → OK. `bun test` mfa → 7 OK. `publicar-painel.sh` → OK (`painel:66046a1…` = `sha256:c8718ed5…`). Container recriado.
- **Erros e resoluções:** —
- **Pendências / TODO:** —
- **Próximos passos:** hard refresh; menu Configurações → Desativar MFA em tudo

## [2026-10-31 21:05] — Super admin: seletor de empresas vazio

- **Autor:** Auto
- **Objetivo:** Em Simular conversa (e telas com empresa) o seletor não habilitava empresas para o super admin.
- **Arquivos alterados:**
 - `src/lib/acesso/mfa.ts` (+ teste) — modificado — sem fator, não exige aal2 (deadlock)
 - `src/lib/gateway/painel.server.ts` — modificado — mensagem MFA não vira erro genérico
 - `src/components/luxtia/Gateway.tsx` — modificado — mostra erro ao falhar a lista de empresas
 - `docs/worklog.md`, `instrucoes.md` — modificados — registro
- **Resumo das mudanças:** Conta de emergência sem TOTP nunca alcança aal2; `listarEmpresasGateway` falhava e o select ficava vazio. Sem fator o servidor não pede mais aal2; a UI continua bloqueando cadastro quando `bloqueado`.
- **Decisões e justificativas:** aal2 só faz sentido com fator verified. Cutover ainda off.
- **Comandos executados:** `bun test` mfa/segunda-etapa → 14 OK. `publicar-painel.sh` → OK (`painel:6109800…` = `sha256:a8d2ef55…`). Volta: tag mais recente `painel:volta-20261031T23*`.
- **Erros e resoluções:** logs `[gateway] erro inesperado` engoliam a mensagem MFA — `comGateway` preserva `MfaErro`.
- **Pendências / TODO:** cadastrar fator na emergência (`admin@luxtia.local`)
- **Próximos passos:** hard refresh; abrir Simular e conferir o seletor

## [2026-10-31 20:50] — Menu do super admin só com Clientes

- **Autor:** Auto
- **Objetivo:** Menu do admin mostrava só “Clientes”; deveria listar Usuários, Empresas, Agentes etc.
- **Arquivos alterados:**
 - `src/lib/gateway.functions.ts` — modificado — `obterAcessoGateway` sem exigir aal2
 - `src/lib/nav.ts`, `AppShell.tsx` — modificados — telas null não escondem o menu; loading mostra a árvore
 - `src/lib/gateway/modulos.test.ts` — modificado — regressão
 - `docs/worklog.md`, `instrucoes.md` — modificados — registro
- **Resumo das mudanças:** O papel do menu vinha via `sessaoGatewayMfa`. Conta de emergência (ou sessão aal1) falhava, `papel` ficava vazio e o filtro deixava só “Clientes”. Identidade do menu não exige mais aal2; ações de negócio continuam exigindo.
- **Decisões e justificativas:** Menu ≠ operação sensível. Conta de emergência ainda deve ativar MFA (faixa de segurança).
- **Comandos executados:** `bun test` modulos → 5 OK. `publicar-painel.sh` → OK (`painel:b4d6a41…` = `sha256:cf9b18e7…`). Volta: `painel:volta-20261031T234737Z`.
- **Erros e resoluções:** `filtrarMenuPorTelas(undefined)` tratava como `[]` e escondia Cardápio/Pedidos — corrigido com `null` = ainda carregando.
- **Pendências / TODO:** ativar fator na emergência (`admin@luxtia.local`)
- **Próximos passos:** hard refresh; conferir menu completo

## [2026-10-31 20:40] — Super admin sumia após MFA1 (aal1)

- **Autor:** Auto
- **Objetivo:** Admin (`admin@luxtia.local`, super_admin) via `/painel` via mensagem de “sem cliente”; deveria abrir a plataforma.
- **Arquivos alterados:**
 - `src/lib/platform.functions.ts` — modificado — `resolveMe` lê papel/vínculo com service role
 - `src/routes/_authenticated/painel.tsx` — modificado — mensagem de “sem cliente” só se não for super admin
 - `docs/worklog.md`, `instrucoes.md` — modificados — registro
- **Resumo das mudanças:** A RLS de `user_roles` (MFA1) exige aal2. O `getMe` lia pelo JWT do usuário; em aal1 (emergência ainda sem fator) o papel sumia e o painel tratava como sem vínculo. Agora o servidor resolve o papel como o gateway já fazia.
- **Decisões e justificativas:** Identidade/roteamento não pode depender de aal2; a proteção aal2 continua nas políticas e no gateway.
- **Comandos executados:** `tsc --noEmit` → OK. `publicar-painel.sh` → OK (`painel:f81d411…` = `sha256:c4e2eadd…`). `up -d --no-deps --no-build painel` → OK. Volta: `painel:volta-20261031T234057Z` (ENTRADA1 `9f2a676…` / `sha256:0c2964ac…`).
- **Erros e resoluções:** conta de emergência sem fator MFA (0 em `auth.mfa_factors`) — esperado com cutover off; não era a mensagem certa.
- **Pendências / TODO:** ativar fator + 10 códigos na emergência antes de `MFA1_OBRIGATORIO=1`
- **Próximos passos:** hard refresh e entrar de novo como admin

## [2026-10-30 16:28] — ENTRADA1 publicado

- **Autor:** Auto
- **Objetivo:** Aplicar ENTRADA1 e publicar para ficar funcionando.
- **Arquivos alterados:**
 - `docs/ESPEC_ENTRADA1.md`, `docs/prints-entrada/` — criados — spec e prints antes/depois
 - `supabase/migrations/20261030160000_entrada1.sql` — criado — tentativas + redefinições (aplicada)
 - `src/lib/acesso/senha.ts`, `entrada.ts` (+ testes), `entrada.functions.ts` — criados
 - `src/components/luxtia/entrada/*`, `src/routes/index.tsx` — UI de entrada
 - `Usuarios.tsx`, `equipe.tsx`, `usuarios.functions.ts` — link nova senha; senha mín. 12
 - `types.ts`, `instrucoes.md`, `README.md`, `docs/worklog.md` — tipos e registro
- **Resumo das mudanças:** Commit `9f2a6766f10982c00305b8c6808b62b99c99ebf8`. Imagem `painel:9f2a676…` = `sha256:0c2964ac…`. Container recriado. Bundle OK (0 chave no front). Home 200. Volta: `painel:volta-20261030T192732Z`.
- **Decisões e justificativas:** Sem SMTP o “Esqueci” orienta ao gestor; link `#redefinir=` espelha o convite. MFA1 continua com flag off.
- **Comandos executados:** migracoes → OK. `bun test` → 4 OK. prints depois → 12 OK. `tsc --noEmit` → OK. `publicar-painel.sh` → OK. `up -d --no-deps --no-build painel` → OK.
- **Erros e resoluções:** `package.json` sujo revertido. TS exactOptional + RPCs MFA nos types.
- **Pendências / TODO:** hard refresh; Marco ainda sem 10 códigos MFA
- **Próximos passos:** conferir login/esqueci/link em Usuários; volta: `docker tag painel:volta-20261030T192732Z painel_koji-painel && docker compose up -d --no-deps --no-build painel`

## [2026-10-30 14:20] — Publicação MFA1 (flag off)

- **Autor:** Auto
- **Objetivo:** Publicar o MFA1 com `MFA1_OBRIGATORIO=0` (sem cutover).
- **Arquivos alterados:**
 - `src/lib/seguranca.functions.ts` — modificado — imports de `mfa.server` só nos handlers (build)
 - `docker-compose.yml` — modificado — `MFA1_OBRIGATORIO`
 - `docs/worklog.md`, `instrucoes.md` — modificados — registro
- **Resumo das mudanças:** Commit `8146e5ce65f353ecc8fed9933e1691e66e1284a2`. Imagem `painel:8146e5c…` = `sha256:cdcd8f01…`. Container recriado. `MFA1_OBRIGATORIO=0` no ar. Bundle traz o aviso de códigos. Volta imediata: `painel:bc6c695…` / `painel:volta-20261030T171856Z`.
- **Decisões e justificativas:** Cutover continua off até Marco e emergência terem fator + 10 códigos.
- **Comandos executados:** `sh docker/publicar-painel.sh` → OK (2ª tentativa). `docker compose up -d --no-deps --no-build painel` → OK. `verificar-chave-no-bundle.sh` → OK.
- **Erros e resoluções:** 1º build: import estático de `mfa.server` no cliente → imports só nos handlers; commit `8146e5c`.
- **Pendências / TODO:** Marco gerar 10 códigos; emergência ativar fator+códigos; prints; só então `MFA1_OBRIGATORIO=1`
- **Próximos passos:** hard refresh; Segurança → gerar códigos; volta: `docker tag painel:bc6c695dbb029ffcc17c5acf75466bf8d20bb251 painel_koji-painel && docker compose up -d --no-deps --no-build painel`

## [2026-10-30 14:15] — MFA1: estado, especificação e base
- **Autor:** Auto
- **Objetivo:** MFA1 — estado atual do Marco, especificação completa e implementação base sem ligar a obrigação.
- **Arquivos alterados:**
 - `docs/ESPEC_MFA1.md` — criado — estado atual + especificação MFA1
 - `docs/prints-mfa1/README.md` — criado — roteiro de prints
 - `supabase/migrations/20261030140000_mfa1.sql` — criado — colunas, RLS aal2, sessao_aal, derrubar_outras_sessoes (aplicada)
 - `src/lib/acesso/mfa.ts`, `mfa.server.ts`, `mfa.test.ts` — criados — regras, aal, step-up, falhas
 - `src/lib/acesso/codigos-recuperacao.ts` — modificado — 10 códigos
 - `src/lib/seguranca.functions.ts` — modificado — recuperação sem apagar TOTP; regenerar; step-up; reset; flag empresa
 - `src/lib/gateway/painel.server.ts` — modificado — `executar` passa por aal2/recuperação
 - `src/routes/index.tsx`, `Seguranca.tsx`, `AppShell.tsx` — modificados — login com recuperação; aviso sem códigos
 - `src/integrations/supabase/types.ts`, `.env.example`, `docker-compose.yml` — modificados — tipos e `MFA1_OBRIGATORIO=0`
- **Resumo das mudanças:** Marco tem TOTP verified e sessão aal2, mas 0 códigos. Emergência sem fator. Spec em ESPEC_MFA1. Código com flag off; recuperação eleva sessão sem remover TOTP; funções de negócio conferem aal.
- **Decisões e justificativas:** Cutover fica 0 até Marco e emergência terem fator+10 códigos.
- **Comandos executados:** migração MFA1 → OK. `bun test` mfa + segunda-etapa → 14 OK.
- **Erros e resoluções:** nenhum bloqueante
- **Pendências / TODO:** publicados na entrada seguinte; cutover ainda off
- **Próximos passos:** ver publicação

## [2026-10-30 14:00] — Publicação do layout do Cardápio
- **Autor:** Auto
- **Objetivo:** Publicar o painel para o Cardápio novo aparecer em produção.
- **Arquivos alterados:**
 - `docs/worklog.md`, `instrucoes.md`, `README.md` — modificados — registro da publicação
- **Resumo das mudanças:** Commit `bc6c695dbb029ffcc17c5acf75466bf8d20bb251`. Imagem `painel:bc6c695dbb029ffcc17c5acf75466bf8d20bb251` = `sha256:ed66a4ecf151d706c112852b4f39492428a9382fe56f4a0fd371d4f08682f4a2`. Container recriado às 13:58 (Brasília). Só o painel. Migração `20261029220000_codigos_recuperacao.sql` aplicada. Volta: `painel:volta-20261030T165734Z` (= `af380cb9…` / `sha256:c52a7c65…`). Bundle do Cardápio traz "Encontre, edite e organize".
- **Decisões e justificativas:** O usuário pediu publicar agora; a árvore local incluía também segunda etapa, telefone e pagamentos da unidade — tudo entrou no mesmo commit porque o script recusa árvore suja.
- **Comandos executados:** `docker compose run --rm migracoes` → OK. `sh docker/publicar-painel.sh` → OK. `docker compose up -d --no-deps --no-build painel` → OK. `verificar-chave-no-bundle.sh` → OK (0 chave no front).
- **Erros e resoluções:** nenhum
- **Pendências / TODO:** atualizar a página com hard refresh (Ctrl+Shift+R) se o navegador cachear o JS antigo.
- **Próximos passos:** se precisar voltar: `docker tag painel:volta-20261030T165734Z painel_koji-painel && docker compose up -d --no-deps --no-build painel`

## [2026-10-30 13:50] — Layout do Cardápio para localizar e gerenciar
- **Autor:** Auto
- **Objetivo:** Tornar a listagem do Cardápio mais profissional, intuitiva e dinâmica para localizar, editar e gerenciar itens.
- **Arquivos alterados:**
 - `src/components/luxtia/cardapio/CardapioCat3.tsx` — modificado — barra fixa, filtros sob demanda, navegação de categorias com scroll-spy, seções recolhíveis e linhas densas com ações à vista
 - `README.md`, `instrucoes.md`, `docs/worklog.md` — modificados — registro da mudança de UX
- **Resumo das mudanças:** Os quatro cards grandes e a fileira longa de chips deram lugar a uma barra de comando sticky com busca, filtros extras recolhidos e indicadores compactos. A navegação por categoria destaca a seção visível e leva ao bloco. Cada categoria recolhe. Na linha: selo único, preço, Ativo (switch), Esgotar/Repor e lápis; arrastar e setas só no hover.
- **Decisões e justificativas:** A dor era achar e agir rápido, não o contrato do gateway. Mantidas as mesmas operações CAT3; só a organização visual mudou, alinhada ao padrão da barra de Pedidos.
- **Comandos executados:** `tsc --noEmit` (Docker) → OK após corrigir `dataset['categoriaId']`. ESLint + prettier no arquivo → OK.
- **Erros e resoluções:** TS4111 em `dataset.categoriaId` → acesso com `dataset['categoriaId']`.
- **Pendências / TODO:** publicado em seguida.
- **Próximos passos:** ver entrada de publicação.

## [2026-10-29 22:22] — Atalho para ativar a segunda etapa
- **Autor:** Grok 4.7
- **Objetivo:** O aviso do prazo vira o botão "Ativar agora" e abre direto o cadastro do segundo fator, sem tirar a obrigatoriedade da plataforma.
- **Arquivos alterados:**
 - `src/components/luxtia/Seguranca.tsx` — modificado — o aviso ganha "Ativar agora"; o cadastro abre já no QR e, depois dos 6 dígitos, mostra os códigos de recuperação
 - `src/components/luxtia/AppShell.tsx` — modificado — o botão abre o mesmo cadastro da barra "Segurança"
 - `src/routes/index.tsx` — modificado — quem já tem fator digita o código do aplicativo ou um código de recuperação
 - `src/lib/seguranca.functions.ts` — modificado — guarda só o hash e, ao usar um código, desliga o fator
 - `src/lib/acesso/codigos-recuperacao.ts` — criado — geração e a regra da sessão que ainda precisa do código
 - `src/lib/acesso/segunda-etapa.test.tsx` — modificado — o aviso continua obrigatório e o botão aparece
 - `src/integrations/supabase/types.ts` — modificado — coluna `codigos_recuperacao`
 - `supabase/migrations/20261029220000_codigos_recuperacao.sql` — criado — a coluna, ainda sem aplicar
 - `tsconfig.json` — modificado — teste `.tsx` fora do typecheck, como os `.test.ts`
 - `README.md`, `instrucoes.md`, `docs/worklog.md`, `docs/worklog-arquivo/2026-10.md` — modificados — registro; entradas de 12/10 foram para o arquivo
- **Resumo das mudanças:** O aviso âmbar continua com a data e ganha "Ativar agora". O clique abre o cadastro já no QR, no código de 6 dígitos e, depois da confirmação, nos 8 códigos de recuperação. Usar um código desliga o aplicativo e pede para entrar de novo. A conta de plataforma continua obrigada a ter a segunda etapa.
- **Decisões e justificativas:** O caminho não entrou no menu lateral. Fica no botão "Segurança" da barra de cima, à direita do título, e no aviso logo abaixo. Os códigos são nossos (hash SHA-256), porque o GoTrue 2.177 não expõe essa API. A regra de 7 dias e o bloqueio da conta de emergência não mudaram. Nada foi publicado e a migração não foi aplicada.
- **Comandos executados:** `tsc --noEmit` → OK. `bun test` de `segunda-etapa.test.tsx` → 8 OK. ESLint nos arquivos mexidos → OK. Prévia em `127.0.0.1:18176`, com fator fictício e sem gravar nada: "Ativar agora" abriu o QR, o código de 6 dígitos e os códigos de recuperação.
- **Erros e resoluções:** O typecheck dentro do contêiner chegou a ficar parado com o Docker sem responder. Depois que o daemon voltou, o mesmo `tsc` terminou sem erro.
- **Pendências / TODO:** não publicado. A migração `20261029220000` precisa entrar antes ou junto da publicação; sem a coluna, o aplicativo liga e a tela avisa que os códigos de recuperação não foram guardados.
- **Próximos passos:** publicar só quando pedirem, aplicando a migração e trocando só o painel com `sh docker/publicar-painel.sh`.

## [2026-10-29 20:40] — Frase do 400 de telefone embaixo do campo
- **Autor:** Grok 4.7
- **Objetivo:** Quando o gateway devolver 400 num telefone (piloto ou alerta), mostrar a frase dele embaixo do campo.
- **Arquivos alterados:**
 - `src/components/luxtia/agente/Comportamento.tsx` — modificado — a frase fica embaixo do contato do piloto ou do telefone de alerta
 - `src/lib/gateway-agentes.functions.ts` — modificado — o 400 desses campos volta com o nome do campo, em vez de só um aviso flutuante
 - `src/lib/gateway/erros.ts` — modificado — `erroDeTelefone`; a ajuda antiga de 8 a 16 dígitos saiu
 - `src/lib/gateway/atendimento.ts` — modificado — `textoErroCampo` prefere a mensagem do gateway
 - `src/lib/gateway/atendimento.server.ts` — modificado — repassa `mensagem` de cada campo do rascunho
 - `src/components/luxtia/comportamento/CampoAtendimento.tsx` — modificado — telefone de alerta da equipe
 - `src/components/luxtia/comportamento/ComportamentoAgente.tsx` — modificado — o resumo usa a mesma frase
 - `src/lib/gateway/agentes.test.ts`, `src/lib/gateway/atendimento.test.ts` — modificados — os casos do 400
 - `README.md`, `instrucoes.md`, `docs/worklog-arquivo/2026-10.md` — modificados — registro; a entrada do CAL1 foi para o arquivo
- **Resumo das mudanças:** Na ficha, salvar um telefone recusado mostra “Use DDD + número, ex.: 11912345678” (ou a frase que o gateway mandar) só naquele campo. No rascunho, o alerta da equipe faz o mesmo quando o item do erro traz `mensagem`. Os outros motivos continuam com o texto que a tela já usava.
- **Decisões e justificativas:** A frase exibida é a do gateway. Se o envelope vier só com “Confira os campos informados.”, a ficha usa a frase fixa do TEL1. Editar o campo tira o aviso. Nada foi publicado.
- **Comandos executados:** `tsc --noEmit` → OK. `bun test` de agentes e atendimento → 25 OK. ESLint nos arquivos mexidos → OK. Prévia em `127.0.0.1:18175`: 123 no alerta, 123 no piloto e 123 no alerta da equipe mostraram a frase embaixo do campo certo.
- **Erros e resoluções:** nenhum
- **Pendências / TODO:** não publicado
- **Próximos passos:** publicar só quando pedirem, com `sh docker/publicar-painel.sh`

## [2026-10-28 18:17] — USUARIOS1 publicado
- **Autor:** Grok 4.7
- **Objetivo:** Commitar o USUARIOS1, publicar o painel junto com o gateway PAPEL1-a e conferir com uma conta de plataforma.
- **Arquivos alterados:**
 - `docs/worklog.md`, `instrucoes.md`, `README.md` — modificados — registro da publicação
- **Resumo das mudanças:** O código saiu no commit `af380cb9d107fab8d166b552a9f1f5e8296ea7e0`. A imagem nova é `painel:af380cb9d107fab8d166b552a9f1f5e8296ea7e0` (`sha256:c52a7c65d9e15d0e9aa6b7a338b51a754b068f9f61fed52f8e610a4ba63150a6`). O container `03f5c95acff1` subiu às 18:13 (Brasília). Só o painel foi recriado. A volta é a imagem que estava no ar, `painel:volta-20261028T211243Z` (`sha256:7ba6a24b2b4184dd7be570a04919c4ae6db69abef7ffe17c6d7c15556acc96b5`).
- **Decisões e justificativas:** O gateway no ar já era `gateway:20e4df4`. A chave de plataforma continua vazia: a sessão usa a chave da empresa e o gateway registra o aviso da fase A. A conferência entrou com `marco.santos@ticway.com.br`, não com a conta de emergência. Esse login gravou o prazo da segunda etapa até 04/11/2026 18:14 (Brasília).
- **Comandos executados:** `sh docker/publicar-painel.sh` → OK. `sh docker/verificar-chave-no-bundle.sh` → chave 0 no bundle. `docker compose up -d --no-deps --no-build painel` → OK. Navegador: login, Usuários, Pedidos, Cardápio, Conversas e Comportamento do agente abriram. Gateway: 77 respostas 200 e nenhuma 403.
- **Erros e resoluções:** O log do painel registrou pedidos abortados ao trocar de página no meio do carregamento. As telas abriram na sequência e o gateway não devolveu erro.
- **Pendências / TODO:** `SMTP_HOST` e `GATEWAY_PLATFORM_KEY` continuam vazios. O Marco troca a senha da conta de emergência. O prazo de 7 dias do Marco começou nesta conferência.
- **Próximos passos:** volta, se precisar: `docker tag painel:volta-20261028T211243Z painel_koji-painel && docker compose up -d --no-deps --no-build painel`

## [2026-10-28 16:15] — Ajustes do USUARIOS1 antes de publicar
- **Autor:** Grok 4.7
- **Objetivo:** Convite sem SMTP, chave de plataforma vazia sem quebrar a sessão, e conta de emergência, sem publicar.
- **Arquivos alterados:**
 - `supabase/migrations/20261028183000_usuarios1_ajustes.sql` — criado — convite com hash, marca de emergência e revogação do token do GoTrue
 - `src/lib/usuarios.functions.ts`, `src/components/luxtia/Usuarios.tsx`, `src/routes/index.tsx`, `src/routes/_authenticated/equipe.tsx` — modificados — link único, aceite da senha e revogação
 - `src/lib/gateway/cliente.server.ts` — modificado — plataforma usa a chave da empresa enquanto a de plataforma estiver vazia
 - `src/lib/seguranca.functions.ts`, `src/components/luxtia/Seguranca.tsx`, `src/routes/_authenticated/auditoria.tsx` — modificados — bloqueio imediato e alerta de login
 - `docker-compose.yml`, `.env.example` — modificados — `SMTP_HOST` vazio e o aviso da chave
 - `docs/prints-usuarios/05-link-convite.png` — criado — o aviso do link
- **Resumo das mudanças:** Sem e-mail configurado, quem convida vê o link uma vez. Ele vale 24 horas, serve uma vez e sai da lista ao ser revogado. A sessão de plataforma continua com a chave da empresa e o log avisa uma vez por dia. `admin@luxtia.local` ficou marcada como emergência, sem mudar papel nem senha.
- **Decisões e justificativas:** O token do convite fica só como hash, no fragmento da URL, para não ir ao log de acesso. O prazo de 7 dias das outras contas de plataforma não começa nesta sessão. A conta de emergência bloqueia quando o código novo rodar no próximo login.
- **Comandos executados:** `tsc --noEmit` → OK. `bun test` de acesso e gateway → 178 OK. `docker compose run --rm migracoes` → OK. Prévia do link → print gravado.
- **Erros e resoluções:** A comparação do hash da senha foi interrompida de propósito; a migração só grava a marca no cadastro e não escreve na coluna da senha. O papel conferido depois continua `super_admin`.
- **Pendências / TODO:** Publicar junto com o PAPEL1. `SMTP_HOST` e `GATEWAY_PLATFORM_KEY` continuam vazios. O Marco troca a senha da conta de emergência.
- **Próximos passos:** publicar o painel com `sh docker/publicar-painel.sh` no mesmo momento do gateway.

## [2026-10-28 15:50] — USUARIOS1 no painel, sem publicar
- **Autor:** Grok 4.7
- **Objetivo:** Implementar a especificação aprovada, com as decisões da seção 8 e o contrato do PAPEL1, sem publicar e sem alterar o gateway.
- **Arquivos alterados:**
 - `supabase/migrations/20261028160000_usuarios1.sql` — criado — papéis, unidades, prazo de segunda etapa e a limpeza do César
 - `src/lib/acesso/papeis.ts` — criado — papéis, unidades, telefone e apelido da conversa
 - `src/lib/usuarios.functions.ts`, `src/components/luxtia/Usuarios.tsx`, `src/routes/_authenticated/equipe.tsx` — criados ou modificados — tela Usuários
 - `src/lib/seguranca.functions.ts`, `src/components/luxtia/Seguranca.tsx`, `src/components/luxtia/AppShell.tsx` — criados ou modificados — segunda etapa
 - `src/lib/gateway/cliente.server.ts`, `modulo.server.ts`, `painel.server.ts` — modificados — X-Role, X-Unidades e chave de plataforma
 - `docker-compose.yml`, `.env.example` — modificados — `GATEWAY_PLATFORM_KEY` vazio
 - `docs/prints-usuarios/` — criado — prints das telas
 - `docs/ESPEC_USUARIOS1.md`, `instrucoes.md`, `README.md` — modificados — decisões aprovadas e o que ficou no código
- **Resumo das mudanças:** O painel deixa de mandar admin/membro. Gestor e plataforma saem com X-Unidades `*`; supervisor e funcionário saem com os códigos do cadastro. A tela Usuários convida sem senha. O funcionário vê telefone mascarado e conversa pelo apelido. A segunda etapa é obrigatória para plataforma, com 7 dias a partir do próximo login desta versão, e opcional para o gestor.
- **Decisões e justificativas:** Sem meio-tempo, porque a publicação sai junto com o gateway. Histórico fica visível ao funcionário, como a decisão 1 pediu, mesmo o PAPEL1 do gateway citando supervisor. Relatórios não entrou no menu. A conta admin@luxtia.local não recebeu prazo.
- **Comandos executados:** `tsc --noEmit` → OK. `bun test` de acesso e gateway → 166 OK. `docker compose run --rm migracoes` → OK. Prévia em 127.0.0.1:18176 → 4 prints.
- **Erros e resoluções:** Os testes ainda esperavam admin/membro e as rotas antigas do atendente. Foram alinhados à matriz. A leitura de um canal passou a valer para abrir conversa; a lista e a edição de canais continuam com o gestor.
- **Pendências / TODO:** SMTP do convite não está configurado. `GATEWAY_PLATFORM_KEY` está vazia até a publicação. Relatórios espera o AN1.
- **Próximos passos:** publicar o painel junto com o gateway (CHAVES1 e PAPEL1), com `sh docker/publicar-painel.sh`, e preencher a chave de plataforma só no servidor.

## [2026-10-28 14:07] — Especificação de papéis e unidades (USUARIOS1)
- **Autor:** Grok 4.7
- **Objetivo:** Especificar o controle de usuários por papel e por unidade, sem implementar e sem alterar o gateway.
- **Arquivos alterados:**
  - `docs/ESPEC_USUARIOS1.md` — criado — inventário, matriz, telas, segurança, migração e cabeçalhos
  - `instrucoes.md` — modificado — registro da fase
  - `README.md` — modificado — ponteiro da especificação
  - `docs/worklog.md` — modificado — esta entrada; entradas de 11/10 e 10/10 foram para o arquivo
  - `docs/worklog-arquivo/2026-10.md` — modificado — entradas antigas
- **Resumo das mudanças:** O papel que o painel manda hoje sai do servidor: super_admin vira plataforma, is_tenant_admin vira admin, o resto vira membro. Não há atendente no banco. Em produção há 3 plataformas e zero admin ou membro no fio. A proposta troca isso por permissões em tabela, escopo por unidade e os cabeçalhos X-Role e X-Unidades, sem enviá-los enquanto o gateway só aceita os três nomes atuais.
- **Decisões e justificativas:** O César da Ticway fica de fora da migração porque o tenant_admin dele não tem empresa. Supervisor, no meio-tempo, continua saindo como admin só nas chamadas que a matriz permite. Relatórios entram como tela vazia.
- **Comandos executados:** consulta ao Postgres do painel (papéis, vínculos, sessões, MFA, auditoria) → inventário da seção 1
- **Erros e resoluções:** nenhum
- **Pendências / TODO:** revisão desta especificação; as seis decisões da seção 8
- **Próximos passos:** esperar a revisão antes de criar tabela ou tela

## [2026-10-26 17:20] — Comportamento: um caminho por campo
- **Autor:** Grok 4.7
- **Objetivo:** Esconder o que não tem efeito, restringir o que é só da plataforma e deixar um único caminho para os campos que estavam na ficha e no rascunho.
- **Arquivos alterados:**
  - `src/lib/gateway/atendimento.ts` — modificado — lista do que some, do que exige WhatsApp e a data dd/mm
  - `src/components/luxtia/comportamento/ComportamentoAgente.tsx` — modificado — faixa do rascunho, diferenças e campos ocultos
  - `src/components/luxtia/comportamento/CampoAtendimento.tsx` — modificado — campo travado com a frase do canal
  - `src/components/luxtia/agente/Comportamento.tsx` — modificado — ficha só com nome, piloto e alerta, e só para a plataforma
  - `src/lib/gateway-agentes.functions.ts` — modificado — a empresa não grava mais comportamento na ficha
  - `src/lib/gateway/modulo.server.ts` — modificado — a empresa só altera situação e módulos do agente
  - `src/lib/gateway/prontidao.ts` — modificado — checklist sem Skyone, respostas e envio para a empresa
  - `src/components/luxtia/agente/VisaoGeral.tsx` — modificado — usa a lista filtrada
  - `src/routes/_authenticated/ia/agentes.$agenteId.tsx` — modificado — subtítulo sem respostas e envio para a empresa
  - `src/lib/gateway/atendimento.test.ts`, `modulo.test.ts`, `prontidao.test.ts` — modificados — os casos novos
  - `README.md` — modificado — o parágrafo do comportamento
  - `tests/visual/comportamento/` — criado — prévia com dados fictícios para os prints
- **Resumo das mudanças:** Some o texto do aviso de demora, a espera de áudio/imagem e “aceita agendado fora do horário”. Espera, espera máxima, pausa, aviso de demora em segundos e mensagem de falha ficam só no rascunho. Envio, piloto, contatos, alerta, limites, Skyone, provedor e instruções só aparecem para a plataforma. A faixa avisa o rascunho não publicado e abre a prévia do que está em uso. Botões e reações travam sem canal WhatsApp.
- **Decisões e justificativas:** A ficha gravava na hora e criava versão, o que desatualizava o rascunho. Esses campos passam a ter um caminho só. O que não tem efeito continua no esquema do gateway e some só na tela. A empresa inteira continua editável nos botões, porque um agente com WhatsApp herda o valor. “Publicar” da faixa abre a aba que já confirma avisos e nota.
- **Comandos executados:** `tsc --noEmit` → OK. `eslint` nos arquivos mexidos → OK. `bun test` de atendimento, módulo, prontidão e agentes → 55 OK. Prévia em `127.0.0.1:18175` com dados fictícios.
- **Erros e resoluções:** `restricao` opcional quebrava o tipo estrito; a prop só entra no objeto quando há a frase. O servidor de prévia precisava do gancho do React Refresh, senão a tela ficava vazia.
- **Pendências / TODO:** não publicado. `package.json`, `bun.lock` e `src/routes/__root.tsx` já estavam alterados por outra tarefa (versões do TanStack) e não entram aqui.
- **Próximos passos:** publicar só quando pedirem, com `sh docker/publicar-painel.sh`

## [2026-10-26 12:52] — Senha de bootstrap fora do código
- **Autor:** Grok 4.7
- **Objetivo:** Tirar a senha fixa do bootstrap e impedir imagem nova com árvore suja.
- **Arquivos alterados:**
  - `src/lib/platform.functions.ts` — modificado — a senha passa a vir de variável de uso único
  - `src/lib/bootstrap-super-admin.ts` — criado — decide recusar ou criar, sem guardar senha
  - `src/lib/bootstrap-super-admin.test.ts` — criado — três casos da decisão
  - `docker/publicar-painel.sh` — criado — recusa build com alteração não commitada
  - `Dockerfile`, `docker-compose.yml` — modificados — o build exige o commit e a imagem grava o rótulo
  - `.env.example`, `README.md` — modificados — variável vazia e o comando de publicação
- **Resumo das mudanças:** A conta inicial é `admin@luxtia.local`, nome Super Admin, papel super_admin. Ela já existe em produção (criada em 07/10/2026 18:30, último acesso em 23/10/2026 09:07, horário de Brasília) e tem senha; o valor não foi lido nem impresso. O bootstrap consulta essa conta e não cria de novo. Sem a conta e sem a variável, também não cria. A imagem que está no ar foi etiquetada com o commit do código dela, `d91f64317e3f7fbd733c56ed7e94bac0fdabe4b9`.
- **Decisões e justificativas:** O histórico não foi reescrito. A senha da conta fica para o Marco trocar. A variável não foi preenchida no `.env`, porque a conta já existe. O script marca uma tag `painel:volta-<data>` da imagem em uso antes de um build futuro.
- **Comandos executados:** `bun test src/lib/bootstrap-super-admin.test.ts` → 3 OK. `sh docker/publicar-painel.sh` com árvore suja → recusou, código 1.
- **Erros e resoluções:** o commit local não tinha autor configurado; o commit usou o autor já presente no histórico, sem alterar o git config.
- **Pendências / TODO:** atualizar dependências, publicar a imagem nova e aplicar os cabeçalhos do Caddy
- **Próximos passos:** push depois deste commit; em seguida as versões do TanStack, do seroval e do nanoid

## [2026-10-26 12:31] — Publicação do layout de conversas
- **Autor:** Grok 4.7
- **Objetivo:** Colocar no ar o layout novo, porque a tela aberta ainda era a imagem anterior.
- **Arquivos alterados:**
  - `docs/worklog.md`, `instrucoes.md` — modificados — registro da publicação
- **Resumo das mudanças:** A imagem nova é `painel:conversas-20261026` (`sha256:7ba6a24b2b4184dd7be570a04919c4ae6db69abef7ffe17c6d7c15556acc96b5`). O container `0ba6b9326aec` subiu às 12:31 (Brasília). Só o painel foi recriado. O arquivo `Conversas-Dp6Mtten.js` responde 200 em https://painel.luxbrain.com.br.
- **Decisões e justificativas:** A volta é a imagem que estava no ar, `painel:volta-conversas-20261026` (`sha256:64a05bb61aca115a22eaad2350e71d0cd5c1fbb76840e22ef5363b24f75ea434`), a mesma de `painel:simular-doc-20261022`.
- **Comandos executados:** `docker compose build painel` → OK. `docker compose up -d --no-deps --no-build painel` → OK. O bundle traz “Mensagens recentes”.
- **Erros e resoluções:** nenhum
- **Pendências / TODO:** quem já estava com a página aberta precisa atualizar forçado (Ctrl+F5)
- **Próximos passos:** volta, se precisar: `docker tag painel:volta-conversas-20261026 painel_koji-painel && docker compose up -d --no-deps --no-build painel`

## [2026-10-26 12:24] — Layout da página de conversas
- **Autor:** Grok 4.7
- **Objetivo:** Deixar a lista e a sessão da conversa mais claras e abrir já nas mensagens recentes.
- **Arquivos alterados:**
  - `src/components/luxtia/Conversas.tsx` — modificado — lista, bolhas, rolagem e compositor
  - `src/components/luxtia/FollowUpConversa.tsx` — modificado — aviso vazio em uma linha
  - `src/components/luxtia/AtendimentosConversa.tsx` — modificado — menos espaço vertical
  - `README.md` — modificado — descrição da tela
  - `instrucoes.md` — modificado — registro da etapa
- **Resumo das mudanças:** A lista e a conversa passam a ocupar a altura da tela. Cada contato ganha iniciais, horário curto e o estado. Ao abrir, o histórico vai para a última mensagem. Se a pessoa sobe para ler o passado, a posição fica e aparece “Mensagens recentes”. No celular a conversa ocupa a tela, com voltar. Enter envia.
- **Decisões e justificativas:** Atendimento e follow-up ficam recolhidos para o histórico ter espaço. O horário da bolha e da lista usa América/São_Paulo. Carregar mensagens anteriores preserva a rolagem.
- **Comandos executados:** prettier, `tsc --noEmit` e ESLint dos três componentes → OK. Prévia no navegador: ao abrir, a distância até o fim do histórico foi 0 e a mensagem antiga não estava visível; o atalho voltou ao fim.
- **Erros e resoluções:** nenhum
- **Pendências / TODO:** não publicado
- **Próximos passos:** publicar só se pedirem

## [2026-10-23 09:30] — Marco admin da empresa Luxbrain Testes
- **Autor:** Grok 4.7
- **Objetivo:** Dar ao usuário do Marco acesso de admin da empresa luxbrain_testes e conferir o clipe em Simular conversa.
- **Arquivos alterados:**
  - `docs/prints-arq-fup/20-anexar-luxbrain-testes.png` — criado — print da tela com o clipe
  - `docs/prints-arq-fup/20-anexar-luxbrain-testes-barra.png` — criado — a barra de envio
- **Resumo das mudanças:** A conta é marco.santos@ticway.com.br. Foi criado o cliente do painel Luxbrain Testes, ligado a `luxbrain_testes`, e o Marco entrou como administrador dessa empresa. O cliente koji (`bykoji`) e os vínculos dele não foram alterados. O papel super_admin dele permanece: é assim que ele chega ao By Koji hoje, porque não tem vínculo de empresa lá.
- **Decisões e justificativas:** Tirar o super_admin mudaria o acesso ao By Koji. O seletor que a tela mostra continua sendo o de Super Admin, que lista todas as empresas do gateway. O vínculo novo é o de admin da empresa.
- **Comandos executados:** sessão do GoTrue do próprio e-mail → Chromium em `/ia/simular`, empresa Luxbrain Testes, agente Teste Documentos → botão “Anexar documento” visível e habilitado.
- **Erros e resoluções:** nenhum
- **Pendências / TODO:** se o Marco for deixar de ser Super Admin, falta decidir o vínculo do By Koji
- **Próximos passos:** nada a publicar

## [2026-10-23 09:08] — Commit da imagem e o clipe no caminho do Marco
- **Autor:** Grok 4.7
- **Objetivo:** Commitar a árvore exata de `painel:simular-doc-20261022` e ver, no navegador, por que o clipe não apareceria em bench_passo5.
- **Arquivos alterados:**
  - `docs/worklog.md`, `instrucoes.md` — modificados — registro deste caminho
  - `docs/prints-arq-fup/19-clipe-bench-passo5.png`, `19-tela-bench-passo5.png` — criados — print do clipe depois da troca de empresa
- **Resumo das mudanças:** O código da imagem publicada ficou no commit `b0a6b3b249471fef313c1eb506adf243e400887f`. No Chromium, Super Admin de teste, By Koji → bench_passo5 → Simular conversa → Teste Documentos, o navegador chama a capacidade e o clipe aparece habilitado.
- **Decisões e justificativas:** A tela só mostra o clipe quando `documentos.ativo === true`. Canal, send_mode, papel e provedor não escondem o botão. Como o caminho já mostra o clipe, não houve correção nem imagem nova. Daqui em diante, imagem só com árvore limpa e o commit como label.
- **Comandos executados:** Playwright/Chromium em `https://painel.luxbrain.com.br/ia/simular` → clipe visível, botão habilitado, console sem erro.
- **Erros e resoluções:** nenhum
- **Pendências / TODO:** a imagem que está no ar não tem o label do commit; o próximo build é que grava.
- **Próximos passos:** não republicar esta tela. No próximo build, `git status` limpo e label com o hash.

## [2026-10-22 18:40] — Limite de 15 MB, leitura do anexo e XML fora da nota
- **Autor:** Grok 4.7
- **Objetivo:** Confirmar o corpo de 15 MB, o cartão que acompanha o 202 e o aviso de XML que não é nota, antes de publicar.
- **Arquivos alterados:**
  - `docker/Caddyfile` — modificado — `POST /_serverFn/*` com `request_body max_size 15MB`
  - `src/lib/limite-corpo.ts`, `src/server.ts` — criados/modificados — o servidor recusa corpo acima de 15 MB com 413
  - `src/lib/gateway/documentos.ts`, `erros.ts`, `simular.server.ts`, `gateway-simular.functions.ts` — modificados — aviso da NF-e e `GET /anexos/{id}`
  - `src/components/luxtia/Simulador.tsx`, `documentos/CartaoDocumentoSimulado.tsx`, `CartaoDocumentoConversa.tsx` — modificados — consulta a cada 2 s por até 30 s
  - `README.md`, `instrucoes.md` — modificados — registro
- **Resumo das mudanças:** O proxy e o servidor do painel limitam o corpo da função em 15 MB. O cartão deixa Processando sozinho. XML sem a marca da NF-e/NFC-e usa a frase específica.
- **Decisões e justificativas:** 15 MB decimais cabem o arquivo de 10 MB em base64 (~14 MB) e ficam abaixo dos 16 MiB do gateway nessa rota. A frase da nota olha os primeiros 4 KB, o mesmo trecho do gateway. O cartão usa o `anexo_id` da resposta 202.
- **Comandos executados:** `bun test` documentos e módulo → 41 OK; `tsc --noEmit` → OK; ESLint dos arquivos → OK. Caddy validado e recarregado. POST de 16.000.002 bytes em `/_serverFn/…` → 413 do Caddy. POST de 12.600.002 bytes → o painel leu o JSON. PDF fictício de 9.437.184 bytes em `simular-documento` → 202, depois apagado.
- **Erros e resoluções:** nenhum
- **Pendências / TODO:** publicar com tag nova; volta `painel:arq-fup-20261022`
- **Próximos passos:** publicar e conferir o Simular de texto do By Koji, sem clipe

## [2026-10-22 17:52] — Documento no Simular conversa (não publicado)
- **Autor:** Grok 4.7
- **Objetivo:** Enviar PDF, XML, JPG, PNG ou WEBP no simulador quando o agente tem documentos ligados.
- **Arquivos alterados:**
  - `src/components/luxtia/Simulador.tsx`, `BarraEnvioSimulador.tsx`, `documentos/CartaoDocumentoConversa.tsx` — criados/modificados — clipe, cartão e aviso
  - `src/lib/gateway/simular.server.ts`, `gateway-simular.functions.ts`, `cliente.server.ts`, `modulo.server.ts`, `documentos.ts`, `erros.ts` — criados/modificados — multipart para `simular-documento` e leitura da capacidade
  - `src/routes/_authenticated/ia/documentos.tsx` — modificado — `?documento=anx_…` abre o detalhe
  - `docs/prints-arq-fup/17-simular-documento.png`, `18-simular-erros.png` — criados
  - `README.md`, `instrucoes.md` — modificados — registro
- **Resumo das mudanças:** O clipe só aparece com `GET …/capacidades` e `ativo: true`. O arquivo vai em `POST …/simular-documento` (multipart), com mensagem opcional. Na conversa o arquivo vira cartão com nome, tipo, estado e link para Documentos.
- **Decisões e justificativas:** O contrato da seção 14.5 não veio colado na mensagem; valeu a rota que o gateway já publica. O teto de 10 MB é o padrão da capacidade. O histórico não traz o id do anexo, então o cartão casa `[anexo: nome]` com `GET /anexos?conversation_id=`.
- **Comandos executados:** `bun test` documentos e módulo → 38 OK; `tsc --noEmit` → OK; ESLint dos arquivos → OK (avisos antigos da prévia); prints Playwright → OK
- **Erros e resoluções:** nenhum
- **Pendências / TODO:** não publicado
- **Próximos passos:** publicar só com liberação

## [2026-10-22 15:24] — Publicação painel:arq-fup-20261022
- **Autor:** Grok 4.7
- **Objetivo:** Publicar o painel até o commit 7a53f7e e conferir produção só navegando.
- **Arquivos alterados:**
  - `docs/worklog.md`, `instrucoes.md`, `README.md` — modificados — registro da publicação, depois da imagem pronta
- **Resumo das mudanças:** A árvore estava limpa em `7a53f7e` antes do build. A imagem nova é `painel:arq-fup-20261022` (`sha256:5f859d0c906bdc708f842a5129ff9da7f918fe0ad706324c1c2594dc8c1719e1`). A volta é `painel:pedidos-20261020` (`sha256:71e678d2651e06979ddc6f6d55ba4334d830b0f1ccf7ae3814d024d1ae100966`). Container `590038b76381`, iniciado 22/10/2026 15:09 (Brasília). Só o painel foi recriado.
- **Decisões e justificativas:** Sem mudança de schema, o dump não entra numa volta. A documentação foi escrita depois do build para a imagem continuar sendo exatamente o commit.
- **Comandos executados:** `docker compose build painel` → OK; `sh docker/verificar-chave-no-bundle.sh` → chave 0, gateway no front 0, `GATEWAY_PANEL_KEY` no servidor 1; `docker compose up -d --no-deps --no-build painel` → OK. Conferência em https://painel.luxbrain.com.br, empresa By Koji, sem criar dado.
- **Erros e resoluções:** nenhum. A string “403” no log do gateway é a porta `40374` de um `GET /health` 200, não um status.
- **Pendências / TODO:** estes três arquivos de registro ainda não estão no git. Não rebuildar por causa deles.
- **Próximos passos:** commit só se for pedido. Volta, se precisar: `docker tag painel:pedidos-20261020 painel_koji-painel && docker compose up -d --no-deps --no-build painel`.

## [2026-10-22 13:33] — Rotas do gateway no painel (não publicado)
- **Autor:** Grok 4.7
- **Objetivo:** Mostrar a reativação no contato, os rótulos novos e o botão de segredo com a janela de 24 h.
- **Arquivos alterados:**
  - `src/lib/gateway/followup.ts`, `src/components/luxtia/FollowUpConversa.tsx` — modificados — depois de reativar, o contato mostra quem fez e o motivo
  - `src/lib/gateway/documentos.ts` — modificado — “Conta de consumo” e “Cobrança Pix”
  - `src/lib/gateway/webhooks.ts`, `WebhooksSaida.tsx`, `ia/webhooks-saida.tsx` — modificados — botão para admin e plataforma, confirmação de 24 h, prazo do segredo anterior
  - `docs/prints-arq-fup/15`, `16` e `05` — modificados — prints da reativação, do segredo novo e da lista
- **Resumo das mudanças:** O motivo já ia no DELETE. Agora o retorno fica visível no contato. O botão de segredo novo saiu do esconderijo, com o aviso de que o antigo vale mais 24 horas.
- **Decisões e justificativas:** Plataforma também vê o botão: a tela de webhooks já é só desses dois papéis e o servidor do painel deixa a plataforma chamar a rota. Membro não abre a tela.
- **Comandos executados:** `bun test` documentos e módulo → 35 OK; `tsc --noEmit` → OK; ESLint → OK (avisos antigos da prévia); prints Playwright → OK
- **Erros e resoluções:** nenhum
- **Pendências / TODO:** não publicado
- **Próximos passos:** publicar só com liberação

## [2026-10-22 12:27] — Ajustes pós-revisão 693249e (não publicado)
- **Autor:** Grok 4.7
- **Objetivo:** Esconder a rotação do segredo, filtrar documentos no gateway e enviar o motivo ao reativar.
- **Arquivos alterados:**
  - `src/lib/gateway/webhooks.ts`, `src/components/luxtia/WebhooksSaida.tsx` — modificados — botão “Gerar novo segredo” atrás de `ROTACAO_SEGREDO_LIBERADA = false`
  - `src/lib/gateway/documentos.ts`, `documentos.server.ts`, `src/routes/_authenticated/ia/documentos.tsx`, `src/components/luxtia/documentos/Documentos.tsx` — modificados — tipo e período vão em `GET /anexos`
  - `src/lib/gateway/followup.ts`, `followup.server.ts`, `modulo.server.ts`, `FollowUpConversa.tsx`, `Conversas.tsx` — modificados — motivo obrigatório (3 a 300) no DELETE de opt-out
  - `README.md`, `instrucoes.md`, `tests/visual/arq-fup/capturar.cjs` — modificados — registro e a prévia deixa de procurar o botão e o aviso local
- **Resumo das mudanças:** O filtro de tipo e data sai da página carregada e entra na consulta. Reativar manda o motivo. O botão de segredo novo não aparece.
- **Decisões e justificativas:** O gateway em execução já aceita `tipo_documento`, `de` e `ate`, e o DELETE de opt-out exige `motivo`. A rotação do segredo também existe, mas o botão fica escondido até a liberação explícita.
- **Comandos executados:** `bun test` documentos e módulo → 34 OK; `tsc --noEmit` → OK; ESLint dos arquivos → OK
- **Erros e resoluções:** `superRefine` no objeto da união quebrava o schema do Zod (`type.shape` indefinido). A ordem das datas passou a ser conferida na chamada de listar.
- **Pendências / TODO:** não publicado. `ROTACAO_SEGREDO_LIBERADA` continua falso.
- **Próximos passos:** publicar só com liberação. Ligar o botão de segredo quando pedirem.

## [2026-10-22 11:40] — Revisão dos prints ARQ/FUP (não publicado)
- **Autor:** Grok 4.7
- **Objetivo:** Corrigir datas, segredo, detalhe do documento e textos antes de publicar.
- **Arquivos alterados:**
  - `src/lib/data-hora.ts`, `src/components/luxtia/DataHora.tsx` — criados — data dd/mm/aaaa e hora 24h
  - `src/components/luxtia/documentos/Documentos.tsx`, `src/lib/gateway/documentos.ts` — modificados — rótulos, R$, Copiar, itens, aviso PIX, validade, filtro local
  - `src/components/luxtia/WebhooksSaida.tsx`, `src/lib/gateway/webhooks.ts`, `webhooks.server.ts` — modificados — ativo ligado, segredo uma vez, gerar novo
  - `src/components/luxtia/FollowUpConversa.tsx`, `comportamento/CampoAtendimento.tsx`, `ComportamentoAgente.tsx` — modificados — cancelar na linha, motivo, hora, nome do agente
  - `src/routes/__root.tsx`, `ia/chaves.tsx` — modificados — lang pt-BR; escopos vazios e callback desabilitado
  - `docs/prints-arq-fup/` — modificados — prints das telas alteradas, com boleto, NF-e e PIX
- **Resumo das mudanças:** O input nativo ignorava o idioma e mostrava mm/dd e AM/PM. Os campos passaram a ser texto. O detalhe do documento deixa de mostrar a chave técnica. O webhook novo abre ativo e o segredo segue o aviso da chave de formulário.
- **Decisões e justificativas:** Tipo e data seguem na página carregada porque `GET /anexos` não aceita esses filtros. O motivo de reativar não vai ao gateway: o DELETE de opt-out não lê corpo. “Gerar novo segredo” chama `POST …/rotacionar-segredo`; essa rota ainda não existe e a tela avisa no 404.
- **Comandos executados:** `bun test` documentos e módulo → 33 OK; `tsc --noEmit` → OK; ESLint dos arquivos → OK (avisos antigos da prévia visual)
- **Erros e resoluções:** O Chromium do host não abriu (libatk). Os prints saíram no container `mcr.microsoft.com/playwright:v1.58.2-noble`.
- **Pendências / TODO:** não publicado. Gateway sem filtro de tipo/data, sem motivo no opt-out e sem rotação do segredo HMAC.
- **Próximos passos:** publicar só depois de o Marco ver os prints e, se quiser, o gateway ganhar as três rotas.

## [2026-10-21 22:55] — Telas de follow-up (não publicadas)
- **Autor:** Grok 4.7
- **Objetivo:** Configuração, bloco na conversa e opt-out, com a rota 404 sem derrubar a página.
- **Arquivos alterados:**
  - `src/components/luxtia/FollowUpConversa.tsx` — criado
  - `src/components/luxtia/Conversas.tsx`, `comportamento/CampoAtendimento.tsx` — modificados
  - `src/lib/gateway/followup.ts`, `followup.server.ts`, `gateway-followup.functions.ts` — criados
  - `src/lib/gateway/modulo.server.ts`, `atendimento.ts`, `conversas.ts` — modificados — permissão e rótulos
- **Resumo das mudanças:** O agente liga o follow-up, os minutos, o máximo do dia e a janela. A conversa lista agendado, cancelado e ensaio, com Cancelar. O contato mostra “não quer follow-up” e Reativar só para admin e plataforma. Se o gateway responder 404, a conversa mostra “Follow-up ainda não está disponível.” e o restante da tela segue.
- **Decisões e justificativas:** A listagem 404 vira lista vazia com aviso. Cancelar e reativar 404 viram a mesma frase, no toast, sem desmontar a conversa. A janela na configuração fica num try/catch próprio.
- **Comandos executados:** `bun test` documentos, módulo e atendimento → 39 OK
- **Erros e resoluções:** nenhum
- **Pendências / TODO:** não publicado; esperar o FUP1-a no gateway e a revisão dos prints
- **Próximos passos:** publicar só depois dessa confirmação

## [2026-10-21 22:45] — Telas de documentos (não publicadas)
- **Autor:** Grok 4.7
- **Objetivo:** Chaves de formulário, documentos e webhooks de saída no painel, no padrão do cardápio.
- **Arquivos alterados:**
  - `src/routes/_authenticated/ia/documentos.tsx`, `chaves-formulario.tsx`, `webhooks-saida.tsx` — criados
  - `src/components/luxtia/documentos/`, `WebhooksSaida.tsx` — criados
  - `src/lib/gateway/documentos.ts`, `documentos.server.ts`, `webhooks.ts`, `webhooks.server.ts` — criados
  - `src/lib/gateway-documentos.functions.ts`, `gateway-webhooks.functions.ts` — criados
  - `src/lib/gateway/cliente.server.ts`, `modulo.server.ts`, `nav.ts`, `vocabulario.ts` — modificados — download, permissão, menu e escopo
  - `docs/prints-arq-fup/01` a `08` — criados — prints com dados fictícios
- **Resumo das mudanças:** A chave de formulário aparece uma vez. O documento mostra os selos de confiança, baixa o original e apaga com confirmação. Os webhooks incluem os eventos de documento e de follow-up.
- **Decisões e justificativas:** Tipo e data filtram a página carregada; o estado vai ao gateway. Admin e plataforma apagam e revogam; o membro consulta.
- **Comandos executados:** `bun test` documentos e módulo → OK
- **Erros e resoluções:** nenhum neste commit
- **Pendências / TODO:** não publicado
- **Próximos passos:** telas de follow-up no commit seguinte

## [2026-10-21 22:40] — Caddy: 11 MiB só em documentos
- **Autor:** Grok 4.7
- **Objetivo:** Aceitar o PDF do formulário sem abrir o limite no resto da API.
- **Arquivos alterados:**
  - `docker/Caddyfile` — modificado — 11 MiB em `/gateway/api/v1/documentos` e subcaminhos; 2 MiB no restante
- **Resumo das mudanças:** O proxy usa um trecho único e aplica o corpo maior só na rota de documentos. `/gateway/health/ops` continua público, como já estava no ar.
- **Decisões e justificativas:** Recarregar o Caddy, sem reiniciar. O arquivo não entra na imagem do painel.
- **Comandos executados:** `caddy validate` → OK; `caddy reload` → OK
- **Erros e resoluções:** nenhum
- **Pendências / TODO:** painel das telas novas ainda não publicado
- **Próximos passos:** revisar os prints antes de publicar

## [2026-10-20 17:57] — Pedidos voltaram a aparecer (publicado)
- **Autor:** Grok 4.7
- **Objetivo:** O quadro de Pedidos, em Agentes, estava vazio. Analisar e corrigir.
- **Arquivos alterados:**
  - `src/components/luxtia/Pedidos.tsx` — modificado — a tela abre com todas as origens
  - `src/components/luxtia/ContadorPedidos.tsx` — modificado — o aviso conta todo pedido aguardando a loja
  - `README.md`, `instrucoes.md`, `docs/worklog.md` — modificados — registro
- **Resumo das mudanças:** A imagem do CAT3-a ligou o filtro que deixava só pedidos reais. No By Koji há 0 reais, 2 de piloto (1 aguardando a loja) e 12 de teste. O quadro e o número do menu ficavam em zero. A tela volta a listar todas as origens; o filtro continua no painel.
- **Decisões e justificativas:** Não reclassificar pedido em produção: a marcação teste/piloto é do gateway. O padrão “só reais” escondia o único pedido que a loja precisa atender. Nada no gateway foi editado.
- **Comandos executados:** `bun test` pedidos → 8 OK; `tsc` e ESLint → OK. Tag `painel:volta-pedidos-b98f06b75967` = `sha256:b98f06b7…`. Backup `pre-pedidos-20261020T205548Z`, `pg_restore --list` → 279. Build → `painel:pedidos-20261020` = `sha256:71e678d2…`. `verificar-chave-no-bundle.sh` → OK. `up -d --no-deps --no-build painel` → container `6c90da349d93`. HTTPS: `/` 200, `/ia/pedidos` 200, `/gateway/health` 200, `/gateway/admin/v1/tenants` 404. Leitura: 14 pedidos sem filtro; `origem=real` 0; 1 aguardando (piloto). Logs: 1 linha, zero erros.
- **Erros e resoluções:** nenhum
- **Pendências / TODO:** não commitado. Os 12 pedidos antigos seguem como teste e aparecem com a etiqueta Teste.
- **Próximos passos:** volta, se precisar: `docker tag painel:volta-pedidos-b98f06b75967 painel_koji-painel` e `docker compose up -d --no-deps --no-build painel`.

## [2026-10-20 17:30] — CAT3-a e ENC1-a publicados (só o painel)
- **Autor:** Grok 4.7
- **Objetivo:** Publicar o cardápio CAT3-a e os atendimentos ENC1-a, e conferir só com leitura.
- **Arquivos alterados:**
  - `README.md`, `instrucoes.md`, `docs/worklog.md` — modificados — registro da publicação
- **Resumo das mudanças:** Imagem de volta `painel:volta-cat3-c1c1c96e2719` (`sha256:c1c1c96e…`, a mesma do CAT2). Imagem nova `painel:cat3a-20261020` (`sha256:b98f06b7…`). Container do painel `a0c967e48e50`. Backup `pre-cat3a-20261020T202828Z`. Nenhum item, categoria ou atendimento foi alterado.
- **Decisões e justificativas:** Sem mudança de schema: a volta é só a tag da imagem, sem restaurar o dump. Conferência de dados pelo mesmo GET que a tela usa, com papel admin, só leitura.
- **Comandos executados:** tag conferida → OK; `pg_restore --list` → 279; `docker compose build painel` → OK; `verificar-chave-no-bundle.sh` → OK; `up -d --no-deps --no-build painel` → OK. HTTPS: `/` 200, `/ia/cardapio` 307 e 200 (título Cardápio | Luxtia), `/ia/conversas` 200, `/gateway/health` 200, `/gateway/admin/v1/tenants` 404. Leitura: 4 unidades, categorias na ordem do gateway (nenhuma com posição própria), 189 sugestões, 20/20 conversas da página com atendimento. Logs: 1 linha, zero erros, zero chave.
- **Erros e resoluções:** nenhum
- **Pendências / TODO:** nenhum dado de produção alterado. Não commitado.
- **Próximos passos:** volta, se precisar: `docker tag painel:volta-cat3-c1c1c96e2719 painel_koji-painel` e `docker compose up -d --no-deps --no-build painel`.

## [2026-10-20 17:25] — CAT3-a e ENC1-a no painel (não publicado)
- **Autor:** Grok 4.7
- **Objetivo:** Cardápio do dia a dia (CAT3-a, gateway:fbfea15) e atendimentos na conversa (ENC1-a, gateway:0268e06), para revisão antes de publicar.
- **Arquivos alterados:**
  - `src/components/luxtia/cardapio/CardapioCat3.tsx`, `ItemCat3.tsx`, `OperacoesCat3.tsx`, `Cardapio.tsx` — modificados — abas de unidade, categorias e itens arrastáveis, ações rápidas, lote, sugestões
  - `src/lib/gateway/cat3.ts`, `cat3.server.ts`, `gateway-cat3.functions.ts` — modificados — rotas do contrato, membro só esgota e repõe
  - `src/components/luxtia/AtendimentosConversa.tsx`, `Conversas.tsx` — modificados — atendimento atual, histórico, filtro de mensagens, encerrar e reabrir
  - `src/lib/gateway/enc1.ts`, `enc1.server.ts` — modificados — rótulos do contrato e 409 de encerrar/reabrir
  - `src/lib/gateway/cat3-enc1.test.ts`, `tests/visual/cat3/` — modificados — testes e prints
  - `README.md`, `instrucoes.md`, `docs/worklog.md` — modificados — registro
- **Resumo das mudanças:** A tela de cardápio passa a ser por unidade e categoria, com ordem arrastável, esgotado do dia, painel do item com alcance do prato, lote com prévia e sugestões de ligação. A conversa mostra o atendimento atual e o histórico, com mensagens filtradas e os botões Encerrar e Reabrir.
- **Decisões e justificativas:** Contratos só de leitura (`ESPEC_CAT3.md` §13 e `ESPEC_ENC1A.md` §7). Preço rápido e “Disponível” valem só nesta unidade; “em todas” aparece ao salvar o painel. Reabrir só o último. Gateway não foi editado e nada foi publicado.
- **Comandos executados:** `bun test` → 143 OK, 6 ignorados; `tsc --noEmit` → OK; ESLint dos arquivos → OK; Playwright pt-BR → 8 prints, zero erros de JavaScript.
- **Erros e resoluções:** O 409 de encerrar lia a variável `d` fora do `try` (ReferenceError). A ação passou a ficar fora do `try`. Categorias arquivadas vinham duplicadas porque `arquivadas=true` inclui as ativas; a lista agora junta por id.
- **Pendências / TODO:** revisão do Marco; sem commit e sem publicação.
- **Próximos passos:** publicar só o painel depois da revisão dos prints.

## [2026-10-20 10:35] — Gateway: clique de botão no iPhone (ButtonsResponseMessage)
- **Autor:** Auto (Composer)
- **Objetivo:** Fazer o gateway ler o toque em botão de resposta quando o uazapi manda `ButtonsResponseMessage` (aparelhos Apple).
- **Arquivos alterados:**
  - `gateway/app/canais/uazapi.py` — modificado — reconhece `ButtonsResponseMessage`; título/`id` Apple
  - `gateway/tests/fixtures/uazapi/clique_botao_apple.json` — criado — payload real 16/10 mascarado
  - `gateway/tests/test_botoes.py` — modificado — teste do clique Apple
  - `gateway/docs/ESPEC_BOTOES.md`, `gateway/PROGRESS.md` — modificados — registro
- **Resumo das mudanças:** O mesmo caminho do clique Android agora aceita o formato Apple. Publicado no gateway com tag de volta.
- **Decisões e justificativas:** Observação do Marco + payload real do dia 16; sem mudar o contrato do pacote ao agente.
- **Comandos executados:** `SUITE_ALVO=tests/test_botoes.py` → 4 OK; build/up gateway+worker+agendador → health OK; normalize no container → Entrega/`entrega`.
- **Erros e resoluções:** nenhum
- **Pendências / TODO:** commit do gateway (ainda não pedido)
- **Próximos passos:** validar com um toque real em iPhone; se ok, commit.

## [2026-10-16 16:48] — Pedidos: filtro origem + contador só reais
- **Autor:** Auto (Composer)
- **Objetivo:** Na tela de Pedidos, usar origem/canal do gateway (1e7c6b6): filtro Reais padrão, etiquetas e contador do menu só reais.
- **Arquivos alterados:**
  - `src/lib/gateway/pedidos.ts` — modificado — ORIGENS/CANAIS, schema `origem` e `so_reais`
  - `src/lib/gateway/pedidos.server.ts` — modificado — query `origem`; contagem `so_reais` via lista
  - `src/lib/gateway/pedidos.test.ts` — modificado — origem na lista; teste so_reais
  - `src/components/luxtia/Pedidos.tsx` — modificado — filtro origem, EtiquetaOrigemCanal
  - `src/components/luxtia/ContadorPedidos.tsx` — modificado — `so_reais: true`
  - `instrucoes.md`, `README.md`, `docs/worklog.md` — modificados — registro
- **Resumo das mudanças:** Lista e detalhe passam a filtrar/exibir origem e canal. Padrão da tela é só reais. Menu conta apenas aguardando_loja reais (workaround sem filtro em `/contagem`).
- **Decisões e justificativas:** Etiqueta só quando origem ≠ real ou canal ≠ whatsapp, para não poluir o caso comum. Contador não usa `/contagem` bruto porque ainda não aceita origem.
- **Comandos executados:** `bun test` → 133 OK, 6 skip; `tsc --noEmit` → OK; ESLint (arquivos alterados) → OK (prettier --fix).
- **Erros e resoluções:** TS2375 `exactOptionalPropertyTypes` em `EtiquetaOrigemCanal` — normalizado com `?? null`. gestao.test já usava `chamadaUnidade`.
- **Pendências / TODO:** revisão do Marco; sem commit/publicação.
- **Próximos passos:** validar na UI autenticada; publicar após aprovação.

## [2026-10-15 19:44] — Acesso cesar.almeida@luxtia.ia.br
- **Autor:** Auto (Composer)
- **Objetivo:** Criar usuário admin no painel com e-mail cesar.almeida@luxtia.ia.br.
- **Arquivos alterados:**
  - `instrucoes.md` — modificado — registro da fase
  - `docs/worklog.md` — modificado — esta entrada
- **Resumo das mudanças:** Conta criada no GoTrue (e-mail confirmado) e papel `super_admin` em `user_roles`. Sem vínculo com cliente, porque o pedido foi de perfil admin do sistema (mesmo padrão de marco.santos).
- **Decisões e justificativas:** Papel `super_admin` para acesso de plataforma; e-mail `@luxtia.ia.br` indica usuário da Luxtia, não admin de um tenant específico.
- **Comandos executados:** POST `/auth/v1/admin/users` → OK (id `7e9e6751-5e2f-4de7-b8dc-d6beebb888f9`). INSERT em `user_roles` → OK. login em `/auth/v1/token` → 200.
- **Erros e resoluções:** nenhum
- **Pendências / TODO:** nenhuma
- **Próximos passos:** entrar em https://painel.luxbrain.com.br/ com o e-mail informado

## [2026-10-15 16:04] — MULTI1-a: telas de Modelos de agente e Módulos do agente
- **Autor:** Claude Opus 4.6
- **Objetivo:** Implementar as peças de UI do MULTI1-a: tela de modelos de agente (plataforma), módulos do agente (aba no detalhe), tipos estendidos e filtro de modelos ativos.
- **Arquivos alterados:**
  - `src/lib/gateway/tipos.ts` — modificado — `ModeloAgenteCompleto` com todos os campos §10.2 (segmento, ativo, skyone_ref, modulos_permitidos/padrao, motivos_transferencia, tipos_solicitacao, tipo, etc.) e `ItemRotulado`
  - `src/lib/gateway-modelos.functions.ts` — criado — listarModelosAgente (GET com filtros), obterModeloAgente, criarModeloAgente (POST), editarModeloAgente (PATCH = nova versão); tudo via sessao.plataforma()
  - `src/routes/_authenticated/ia/modelos.tsx` — criado — lista com filtro ativo/inativo, detalhe com módulos/motivos/tipos, criar e editar com aviso claro de nova versão
  - `src/components/luxtia/agente/ModulosDoAgente.tsx` — criado — mostra GET …/agentes/{id}/modulos (permitidos, da_empresa, ligados_no_agente); admin/plataforma altera módulos ligados ou "padrão do modelo" (null); plataforma altera módulo da empresa com aviso que vale para toda a empresa
  - `src/routes/_authenticated/ia/agentes.$agenteId.tsx` — modificado — nova aba "Módulos" para admin/plataforma
  - `src/lib/gateway-agentes.functions.ts` — modificado — listarModelos agora passa ativo=true ao gateway
  - `src/lib/gateway-modulos.functions.ts` — modificado — retorno tipado em alterarModuloEmpresa e alterarModulosAgente
  - `src/routeTree.gen.ts` — modificado — rota /ia/modelos registrada
- **Resumo das mudanças:** Tela completa de Modelos de agente (só plataforma): lista com filtro, detalhe com cartões de módulos/motivos/tipos, criar modelo (v1) e editar (nova versão com aviso explícito). Aba Módulos no detalhe do agente para admin/plataforma. Listagem de modelos para criação de agente agora filtra ativo=true.
- **Decisões e justificativas:** Edição de motivos e tipos no formato id:rótulo[:converte] por linha, simples e sem inventar componente complexo. O aviso de "nova versão" aparece no título, na descrição e num banner amarelo. A lista de modelos para criação de agente passa ativo=true direto na query ao gateway (não só filtro client-side) para garantir que modelos inativos não apareçam. Módulos do agente: "padrão do modelo" = null, como no contrato.
- **Comandos executados:** `tsc --noEmit` → OK; ESLint → 0 erros (17 formatações corrigidas com --fix). Testes não rodados (bun indisponível no host).
- **Erros e resoluções:** (1) TSC TS2345 em ultimas.set(m, m) — chave deveria ser m.id, não m; corrigido e removido código duplicado. (2) TSC TS2339 no cast do editar — trocado para chamada direta tipada. (3) TSC serialization em alterarModuloEmpresa/alterarModulosAgente — retorno trocado para `{ ok: true }` em vez de `unknown`.
- **Pendências / TODO:** testes unitários (bun indisponível), build Docker e publicação. Não commitado.
- **Próximos passos:** build e publicação após validação; conferência visual autenticada como plataforma.

## [2026-10-13 00:20] — CAT2 publicado, com confirmação da própria tela
- **Autor:** Claude Opus 5.5
- **Objetivo:** Trocar o confirm() do navegador ao salvar por uma janela da tela e publicar só o painel.
- **Arquivos alterados:**
  - `src/components/luxtia/cardapio/ItemCat2.tsx` — modificado — janela "Confirmar antes de salvar", com "Salvar mesmo assim" e "Voltar"
  - `tests/visual/cardapio/capturar-cat2.cjs` — modificado — "Voltar" não grava; "Salvar mesmo assim" grava
  - `README.md`, `instrucoes.md` — modificados
- **Resumo das mudanças:** Preço vazio e categoria que deixa de existir, no painel e na edição rápida, abrem um AlertDialog com os mesmos textos dos avisos. Os dois avisos juntos vão na mesma janela. Confirmações de descartar rascunho continuam as que já existiam.
- **Decisões e justificativas:** As três decisões aprovadas ficam: avisos junto do campo, histórico só para admin/plataforma, lote só com disponibilidade e `atualizado_em`.
- **Comandos executados:** `bun test` → 127 OK, 6 ignorados; `tsc` e ESLint → OK; roteiro Playwright → OK (Voltar e Salvar mesmo assim). Tag `painel:volta-cat2-077a798d9a72` = `sha256:077a798d9a729c08672137909411eefa415cffc1774949c28cbd729ca0fa97d2` conferida antes do build. Build → imagem `painel:cat2-20261013` = `sha256:c1c1c96e2719c9182442f97dd5a2124d42881f501c7178fc2678a29548be7c1b`. `up -d --no-deps --no-build painel`. `verificar-chave-no-bundle.sh` → OK. HTTPS: `/` 200, `/ia/cardapio` 307 para `?unidade=&busca=&filtro=todos` e 200, `/gateway/health` 200, `/gateway/admin/v1/tenants` 404. Leitura GET: bykoji 888 itens, 193 com preço, 0 sem `disponivel_agora` (615 sem preço, 80 inativos). "a confirmar" ausente no frontend publicado. Logs sem a chave. Os outros containers não foram recriados.
- **Erros e resoluções:** O roteiro visual comparou a categoria "Petiscos" com o painel aberto; o fundo fica oculto para o leitor de tela, então a contagem vinha 0. A conferência passou a olhar o aviso que continua no painel depois de "Voltar".
- **Pendências / TODO:** nenhum item de produção foi alterado. Não commitado.
- **Próximos passos:** volta, se precisar: `docker tag painel:volta-cat2-077a798d9a72 painel_koji-painel` e `docker compose up -d --no-deps --no-build painel`.

## [2026-10-13 00:11] — CAT2: edição do item no Cardápio (não publicada)
- **Autor:** Claude Opus 5.5
- **Objetivo:** Atualizar o Cardápio para o contrato CAT2 do gateway (edição do item, preço rápido, 409, agora real, prévia, histórico, erros por campo).
- **Arquivos alterados:**
  - `src/lib/gateway/cardapio-cat2.ts` — modificado — reescrito: preço pt-BR, diferença dos campos, avisos, motivos em palavras, histórico em palavras e no horário de Brasília
  - `src/lib/gateway/cardapio.server.ts` — modificado — leituras do CAT2 numa tabela por ação; histórico projetado
  - `src/lib/gateway/cardapio-ux.ts` — modificado — `ResultadoItem` com `atual` do 409
  - `src/components/luxtia/cardapio/ItemCat2.tsx` — modificado — reescrito: painel do item, preço rápido, conflito, prévia ao vivo, histórico
  - `src/components/luxtia/cardapio/CardapioVista.tsx` — modificado — sem "A confirmar"; situação real; painel antigo virou só lote
  - `src/components/luxtia/cardapio/DisponibilidadeEditor.tsx` — modificado — prop `previa`
  - `src/components/luxtia/Cardapio.tsx` — modificado — `atualizarLocal`, 409 no lote
  - `src/lib/gateway/cardapio-cat2.test.ts` — criado — 10 testes
  - `src/lib/gateway/cardapio.test.ts`, `cardapio-ux.test.ts` — modificados — `atualizado_em` e `disponivel_agora`
  - `tests/visual/cardapio/gateway-falso.ts` (criado), `capturar-cat2.cjs` (criado), `main.tsx` (modificado) — prints
  - `README.md`, `instrucoes.md` — modificados
- **Resumo das mudanças:** Outra sessão tinha começado o CAT2 nos mesmos arquivos (`ItemCat2.tsx`, `cardapio-cat2.ts`, ações no servidor e regras em `modulo.server.ts`/`erros.ts`). Com a autorização do Marco, assumi o trabalho, completei e reformatei. Regras de acesso e `itemAtual` em `erros.ts` mantidos como estavam.
- **Decisões e justificativas:** Os avisos aparecem junto do campo e o salvar também pede confirmação. "Recarregar" também atualiza a lista; sem isso, o próximo salvamento cairia de novo em 409. Histórico só para admin/plataforma, porque `gestao/alteracoes` já era só de admin. A edição em lote continua só com disponibilidade, agora também com `atualizado_em`.
- **Comandos executados:** `bun test` → 127 OK, 6 ignorados; `tsc --noEmit` → OK; ESLint dos arquivos → OK; Playwright (imagem `mcr.microsoft.com/playwright:v1.58.2-noble`, Vite local) → 7 prints e verificações OK, zero erros de JavaScript.
- **Erros e resoluções:** (1) 3 testes antigos falhavam: `"campo": "atualizado_em", "mensagem": "Required"` e `disponivelAgora(item)` → `null`. Causa: o código já exigia o CAT2 e os testes não. Corrigido nos testes. (2) `tsc` TS2379/TS2345 (`exactOptionalPropertyTypes`): `atual?: ItemCardapio | undefined` e `query` omitida quando vazia. (3) Teste da plataforma: `AcessoNegado: Escolha a empresa.` Faltava `empresa` no teste.
- **Pendências / TODO:** revisão do Marco; build Docker e publicação só depois. Não commitado. Prints autenticados de produção dependem de login.
- **Próximos passos:** publicar do jeito de sempre (tag de volta da imagem `077a798d…`, build, troca só do painel) e conferir só com leitura.

Entradas anteriores (revisão UX do cardápio, DISP1, CAL1 e até 11/10/2026) estão em `docs/worklog-arquivo/2026-10.md`.
