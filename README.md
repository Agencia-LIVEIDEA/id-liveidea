# ID LIVEIDEA

Identidade visual e design system da **LIVEIDEA** — *Ideias que ganham vida*.

Este repositório guarda a versão em arquivos do design system publicado no claude.ai
([LIVEIDEA — Design System](https://claude.ai/artifact/3oPtjN6mypsBwXnpAKwTrk)), extraído da
apresentação comercial 2027. Vale para tudo o que a agência assina em nome próprio:
apresentação institucional, apresentações de projeto, site, documentos e redes.

## Comece por aqui

- [`design-system/README.md`](design-system/README.md): o brand book — princípios, tom, cor,
  tipografia, layout, fotografia, logo, iconografia, movimento e componentes.
- [`design-system/tokens.json`](design-system/tokens.json): todos os tokens (cor nos temas Claro e
  Grafite, tipografia, espaçamento, raios), cada um com nota de uso.
- [`design-system/CHANGELOG.md`](design-system/CHANGELOG.md): histórico de versões.

## Estrutura

```
.claude-plugin/            loja id-liveidea (marketplace.json) e o plugin (plugin.json)
.claude/skills/id-liveidea/ skill que aplica o design system
design-system/
├── README.md              brand book
├── CHANGELOG.md           histórico de versões (semver)
├── design-system.json     índice: título, namespace, grupos de assets e ordem
├── tokens.json            tokens de cor, tipo, espaçamento e raio
├── assets/
│   ├── Logos/             4 SVGs (laranja, névoa, grafite, símbolo i)
│   ├── Icones/            29 SVGs (26 do conjunto + seta, seta diagonal, aspas do deck)
│   ├── Fotografia/        20 fotos reais de eventos da agência
│   └── Capas/             8 key visuals de eventos (portfólio)
├── components/            21 componentes React 18 (window.LiveIdea) + Capa, Aplicações de foto
│                          e Proposta criativa (páginas de referência)
│   ├── <Componente>/README.md     diretrizes de uso
│   ├── <Componente>/preview.html  prévia renderizada no design system
│   ├── bundle.js · bundle.css     código dos componentes
│   └── index.d.ts                 tipos (documentação das props)
└── fonts/                 18 arquivos .woff2 (Acumin Pro ExtraCondensed, PP Editorial New,
                           Aeonik, Space Grotesk)
```

## Observações

- **Fontes licenciadas.** Acumin Pro ExtraCondensed, PP Editorial New e Aeonik são licenciadas pela
  agência; a Space Grotesk tem licença aberta. Este repositório é privado por isso: não torne
  público nem publique as fontes num site sem confirmar a licença web de cada família.
- **Referências `/_blob/<id>` nas prévias.** Os `preview.html` apontam para os assets pelo id de
  upload do design system no claude.ai. O mapa id → arquivo está em `design-system.json`
  (`assetGroups.<Grupo>.files.<arquivo>.blob`). As prévias rodam dentro do design system, que
  injeta tokens, fontes, React e o bundle; fora dele, use os arquivos de `assets/` diretamente.
- **Fonte da verdade.** Edições feitas no design system do claude.ai não chegam aqui sozinhas:
  depois de mudar lá, sincronize este repositório (e vice-versa).
- **Peças de eventos de clientes não usam este sistema**: cada evento segue o design system do
  próprio cliente.

## Skill: aplicar o design system com o Claude

A skill [`id-liveidea`](.claude/skills/id-liveidea/SKILL.md) aplica este sistema
em apresentações (.pptx), documentos (.docx, PDF) e artefatos HTML (artifacts, páginas, peças de redes).
Ela não guarda cores, fontes nem regras: a cada uso, baixa a **última versão da `main`** deste
repositório, confere a versão (`tokens.json` × `CHANGELOG.md`), monta um kit e informa a versão aplicada.

- **Claude Code neste repositório:** a skill já está em `.claude/skills/` e carrega sozinha.
- **Como plugin (loja `id-liveidea`), no claude.ai ou no Claude Code.** Este repositório também é uma loja de
  plugins (`.claude-plugin/marketplace.json`), com o plugin `id-liveidea`, que é o próprio repositório. Ele substitui
  o upload do ZIP: a cada merge na `main`, a loja sincroniza e o plugin se atualiza sozinho.
  - claude.ai: em **Adicionar marketplace**, informe `Agencia-LIVEIDEA/id-liveidea` e deixe **Sincronizar
    automaticamente** ligado.
  - Claude Code: `claude plugin marketplace add Agencia-LIVEIDEA/id-liveidea` e
    `claude plugin install id-liveidea@id-liveidea`.
  - O plugin leva o `design-system/` da `main` (com as fontes licenciadas): ele faz o papel da cópia do ZIP como
    reserva de fontes e último caso. A conferência da versão continua igual (conector GitHub ou git).
  - O `plugin.json` não tem `version` de propósito: a versão do plugin é o commit, então todo merge vira atualização.
  - A loja `live-agentes` também oferece o plugin `id-liveidea`, apontando para este mesmo repositório (`claude plugin install id-liveidea@live-agentes`). É a mesma skill: instale por uma loja só, para não ter a skill repetida.
- **claude.ai (Configurações > Capacidades > Skills):** rode `bash scripts/package-skill.sh` e envie
  `dist/id-liveidea.zip`. Lá, o acesso ao repositório privado vem do conector GitHub (veja abaixo); sem
  ele, a skill pede o ZIP da `main` e não aplica a marca de memória.
- **Conector GitHub (recomendado no claude.ai).** É o que permite à skill ler a `main` do repositório
  privado. Cada pessoa faz uma vez:
  1. Abra https://claude.ai/customize/connectors, conecte o **GitHub** com a conta que tem acesso à
     organização **Agencia-LIVEIDEA** e autorize.
  2. Se o GitHub pedir, libere a organização e o repositório **id-liveidea**. Se o acesso não aparecer,
     instale o app do Claude no repositório em https://github.com/apps/claude/installations/select_target
     (só o dono da organização no GitHub consegue; se não for você, peça a ele).
  3. Se o GitHub não aparecer na lista de conectores, o administrador da conta da agência no Claude
     precisa habilitar o conector para a organização.
  4. Abra uma conversa nova (conectores são carregados no início da conversa) e confira que o GitHub
     está ativado nela.
  5. Teste: peça a capa padrão de uma apresentação. A primeira resposta deve trazer a versão com o
     commit (ex.: "v1.2.0, main @ ce5a99f").

  O mesmo guia está na skill (`references/conectar-github.md`): ela o mostra quando não consegue ler o
  repositório.
- **Cópia do design system no ZIP.** O empacotador copia o `design-system/` da `main` (fontes, fotos,
  logos, regras) para `snapshot/` dentro do ZIP, com `snapshot/VERSION` (versão, data e commit). Ela
  serve de reserva para as fontes quando o conector traz só texto e, **em último caso**, para seguir
  sem acesso ao repositório: a skill só usa a cópia com o "sim" do usuário, depois de dizer a versão e a
  data dela, e registra isso na entrega. A ordem é: conector GitHub → ZIP da `main` enviado na conversa
  → cópia do pacote.
  **Conferir sempre, baixar só quando mudou.** O empacotador grava em `snapshot/DS_COMMIT` o último commit que
  mexeu em `design-system/`. A cada uso no claude.ai, a skill pede ao conector só esse commit na `main`: se for o
  mesmo, usa a cópia do pacote sem ler nada (`sync_ds.sh --snapshot-verified <sha>`); se não, lê da `main` e avisa
  para reenviar o ZIP da release. Mudança só em scripts ou docs não invalida a cópia. A cópia fica fora do git (`.gitignore`): no Claude Code, a skill lê a `main` direto.
  **O ZIP leva fontes licenciadas: uso interno, não compartilhe fora da LIVEIDEA.** Reempacote e reenvie a
  cada versão nova do design system, para a cópia não ficar velha. Se o upload recusar o tamanho
  (~8 MB), gere sem fotos: `bash scripts/package-skill.sh --sem-fotos`.

| Arquivo | Função |
|---|---|
| `scripts/sync_ds.sh` | baixa a `main` para um cache, valida a versão e monta o kit |
| `scripts/build_kit.py` | gera `tokens.css`, `@font-face` (arquivos ou base64), `office.json` (pt, hex, nomes de fonte do Office) |
| `scripts/liveidea_pptx.py` | helper python-pptx: capa padrão, capa do projeto, Ghost em PNG, Chrome, Stat, Eyebrow, foto com véu, fechamento |
| `scripts/liveidea_docx.py` | helper python-docx: fundo névoa, títulos em duas vozes, números, tabelas com fio `rule` |
| `scripts/render.js` | Playwright: Ghost e logos em PNG, prévia de páginas HTML e peças de redes |
| `references/` | regras por formato e checklist de conformidade |

Mudança de MINOR/PATCH no design system não exige mudar a skill. Se uma versão alterar capa, Ghost,
Chrome ou grid, revise os modelos de `liveidea_pptx.py` e suba `TEMPLATES_FROM` no mesmo PR: o helper
avisa quando o kit é mais novo que os modelos.

## Atualização automática da skill

A skill acompanha o design system em três camadas:

| Quando | O quê | Onde |
|---|---|---|
| Dias 1 e 16 de cada mês, 7h17 (Brasília) | Tarefa agendada do Claude compara o design system do claude.ai com `design-system/`. Se mudou, traz a mudança, revisa a skill e abre um PR. Se nada mudou, termina em silêncio. | [`scripts/rotina-quinzenal.md`](scripts/rotina-quinzenal.md) |
| Todo PR e push | GitHub Actions roda `scripts/check_skill.py`: o PR fica vermelho se o design system subir de MINOR/MAJOR sem a skill ser revisada, ou ganhar componente que a skill não conhece. | [`.github/workflows/skill.yml`](.github/workflows/skill.yml) |
| Merge na `main` | O Actions empacota a skill com a cópia da versão nova. Versão nova ganha tag `vX.Y.Z` e release com o ZIP para reenviar no claude.ai. | Releases do repositório |

- **Versão revisada.** `.claude/skills/id-liveidea/skill.json` registra para qual versão do design system a
  skill foi revisada (`design_system_revisado`) e quais componentes ela conhece. Ao revisar a skill, atualize
  esse arquivo no mesmo PR.
- **Ferramentas.** `scripts/ds_compare.py` compara (e, com `--apply`, aplica) o que está publicado no claude.ai
  com `design-system/`, inclusive fotos, logos e ícones pelo sha256 do asset store. `scripts/check_skill.py`
  confere versões, componentes e monta o kit para testar os helpers de PowerPoint e Word.
- **O que continua manual.** Fazer o merge do PR da rotina (revisão humana, de propósito: o conteúdo do
  artifact pode ter sido publicado por outras pessoas) e reenviar o ZIP da release no claude.ai. No Claude
  Code a skill já lê a `main` a cada uso, então o merge basta.
- **Rodar à mão.** Numa sessão do Claude Code neste repositório: "rode a rotina quinzenal do design system".

## Versionamento

Versão atual: **1.3.0** (ver [`design-system/CHANGELOG.md`](design-system/CHANGELOG.md)).

- **Semver.** MAJOR quando quem usa precisa mudar o próprio trabalho (token renomeado ou removido, prop removida, componente retirado); MINOR para regra ou componente novo e mudança visual de componente existente; PATCH para correção de texto, exemplo ou prévia.
- **Toda mudança passa por pull request** numa branch própria. O PR atualiza o `CHANGELOG.md`, a linha de versão no topo do `design-system/README.md`, o `meta.release` do `tokens.json` e o `lastChange` do `design-system.json`.
- **Sincronização no mesmo ciclo.** O design system do claude.ai é atualizado junto com o PR, a partir da versão publicada (ler antes de publicar), e a nota do `lastChange` começa pela versão (`v1.2.0 · …`).
- **Tag depois do merge.** Com o PR na `main`, crie a tag `vX.Y.Z` no commit do merge (`git tag v1.2.0 <commit> && git push origin v1.2.0`) e, se quiser, uma release no GitHub com o trecho do CHANGELOG.

