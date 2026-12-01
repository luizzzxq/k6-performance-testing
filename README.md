# Grafana k6 — Teste de desempenho QuickPizza

API de demonstração QuickPizza. Execute a carga de 92 VUs somente em instância própria ou autorizada, configurando BASE_URL.

Endpoint: GET /api/health. Sem envio de dados ou credenciais.

## Objetivo
Avaliar disponibilidade, tempo de resposta e validade do JSON sob carga progressiva.

## Cenário
- Início com 7 VUs.
- 1 minuto de subida até 92 VUs.
- 1 minuto e 30 segundos com 92 VUs.
- 1 minuto de redução até zero.
- Duração nominal: 3 minutos e 30 segundos.
- Pausa de 1 segundo por iteração.

## Critérios de aprovação
- Menos de 25% de requisições com falha.
- Percentil 90 do tempo de resposta inferior a 6800 ms.

## Execução no Windows
Instale Node.js 22+ e Grafana k6 (https://grafana.com/docs/k6/latest/set-up/install-k6/).
No terminal, na pasta do projeto:

```powershell
npm install
$env:BASE_URL = "http://localhost:3333"
npm run ci
```

Os relatórios são gerados em `src/output/index.html` e `src/output/dashboard.html`.
Os imports remotos do relatório exigem acesso à internet.

## Situação da validação
O script foi preparado, mas não executado contra a API neste ambiente: k6 não está instalado e a resolução DNS externa falhou. Os relatórios antigos foram removidos para evitar confusão com resultados novos. Execute localmente para obter métricas reais. Os limites são metas propostas, não resultados medidos.

## API local e GitHub Actions
Inicie a API com `docker run --rm -p 3333:3333 grafana/quickpizza:latest` antes do teste local. A pipeline inicia seu próprio container, aguarda o endpoint, executa o k6 e disponibiliza os relatórios em Artifacts. Dispara em main/master ou manualmente. A execução remota ainda precisa ser confirmada no GitHub.
