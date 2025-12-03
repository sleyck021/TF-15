# 🧪 Guia de Teste - GetProductsTool

Este guia fornece instruções passo a passo para testar a nova tool MCP `getProducts`.

## 📋 Pré-requisitos

- ✅ Docker e Docker Compose instalados
- ✅ Projeto clonado e configurado (`.env` criado)
- ✅ Migrations executadas
- ✅ Seeds executadas (para ter produtos no banco)

## 🚀 Passo 1: Iniciar os Serviços

### Opção A: Com Docker Compose (Recomendado)

```bash
# Docker Compose tradicional
docker-compose up --build

# OU Docker Compose moderno
docker compose up --build
```

O servidor MCP será iniciado automaticamente na porta 7777.

### Opção B: Localmente (Sem Docker)

```bash
# Certifique-se de que o PostgreSQL está rodando
node _mcp.js
```

## 🧪 Passo 2: Verificar se o Servidor MCP está Rodando

### Teste de Health Check

Abra o navegador ou use curl:

```bash
curl http://localhost:7777/health
```

**Resposta esperada:**

```json
{
  "ok": true,
  "mcp": "devweb-mcp-http"
}
```

## 🔍 Passo 3: Testar a Tool via Requisição HTTP

### Usando curl (Windows PowerShell)

```powershell
$body = @{
    jsonrpc = "2.0"
    id = 1
    method = "tools/call"
    params = @{
        name = "getProducts"
        arguments = @{
            limit = 10
            offset = 0
            orderBy = "name"
            orderDirection = "asc"
            includeImages = $true
        }
    }
} | ConvertTo-Json -Depth 5

Invoke-RestMethod -Uri "http://localhost:7777" -Method POST -Body $body -ContentType "application/json"
```

### Usando curl (Linux/Mac)

```bash
curl -X POST http://localhost:7777 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/call",
    "params": {
      "name": "getProducts",
      "arguments": {
        "limit": 10,
        "offset": 0,
        "orderBy": "name",
        "orderDirection": "asc",
        "includeImages": true
      }
    }
  }'
```

### Usando Insomnia ou Postman

1. **Método:** POST
2. **URL:** `http://localhost:7777`
3. **Headers:** `Content-Type: application/json`
4. **Body (JSON):**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "getProducts",
    "arguments": {
      "limit": 10,
      "offset": 0,
      "orderBy": "name",
      "orderDirection": "asc",
      "includeImages": true
    }
  }
}
```

## 🎨 Passo 4: Testar via Interface HTML

1. Abra o arquivo `resources/demo-products-tool.html` em seu navegador
2. A página irá automaticamente carregar os produtos
3. Teste os filtros disponíveis:
   - Produtos por página
   - Ordenação
   - Incluir/não incluir imagens
4. Navegue pelas páginas usando os botões de paginação

## ✅ Validações Esperadas

### ✔️ Resposta de Sucesso

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "{\"success\":true,\"data\":{\"products\":[...],\"pagination\":{...}}}"
      }
    ]
  }
}
```

### ❌ Resposta de Erro (quando não há produtos)

```json
{
  "success": true,
  "data": {
    "products": [],
    "pagination": {
      "total": 0,
      "limit": 10,
      "offset": 0,
      "currentPage": 1,
      "totalPages": 1,
      "hasMore": false,
      "nextOffset": null
    }
  }
}
```

## 🧩 Cenários de Teste

### Teste 1: Buscar Primeiros 10 Produtos

```json
{
  "name": "getProducts",
  "arguments": {
    "limit": 10,
    "offset": 0
  }
}
```

### Teste 2: Paginação (Segunda Página)

```json
{
  "name": "getProducts",
  "arguments": {
    "limit": 10,
    "offset": 10
  }
}
```

### Teste 3: Ordenar por Preço (Descendente)

```json
{
  "name": "getProducts",
  "arguments": {
    "orderBy": "price_times_thousand",
    "orderDirection": "desc"
  }
}
```

### Teste 4: Sem Imagens

```json
{
  "name": "getProducts",
  "arguments": {
    "includeImages": false
  }
}
```

### Teste 5: Produtos Mais Recentes

```json
{
  "name": "getProducts",
  "arguments": {
    "limit": 5,
    "orderBy": "created_at",
    "orderDirection": "desc"
  }
}
```

## 🐛 Troubleshooting

### Problema: "Connection refused" ao acessar localhost:7777

**Solução:**
- Verifique se o container MCP está rodando: `docker ps | grep mcp`
- Verifique os logs: `docker logs nodemcp-container`
- Se rodando localmente, verifique se `node _mcp.js` está executando

### Problema: "No products found"

**Solução:**
- Execute as seeds: `node command seed`
- Verifique o banco de dados: conexão PostgreSQL na porta 6789

### Problema: "Tool not found"

**Solução:**
- Verifique se `GetProductsTool.js` está em `app/Tools/`
- Reinicie o servidor MCP
- Verifique os logs do MCP para erros de registro

### Problema: Erro ao carregar imagens

**Solução:**
- As imagens dos produtos devem estar em `storage/images/`
- Verifique os caminhos relativos no banco de dados
- A demo HTML usa placeholders se a imagem não existir

## 📊 Verificando Logs

### Docker Compose

```bash
# Logs do servidor MCP
docker logs nodemcp-container -f

# Logs de todos os containers
docker-compose logs -f
```

### Execução Local

Os logs aparecerão diretamente no terminal onde `node _mcp.js` está executando.

## 🎯 Checklist de Sucesso

- [ ] Servidor MCP responde no health check
- [ ] Requisição básica retorna produtos
- [ ] Paginação funciona corretamente
- [ ] Ordenação por diferentes campos funciona
- [ ] Imagens são retornadas quando solicitadas
- [ ] Interface HTML carrega e exibe produtos
- [ ] Navegação entre páginas funciona
- [ ] Filtros da interface funcionam corretamente

## 📚 Próximos Passos

Após validar que a tool está funcionando:

1. Integre com seu frontend React/Vue existente
2. Adicione filtros por nome ou categoria
3. Implemente busca de texto
4. Adicione cache para melhorar performance
5. Crie testes automatizados

## 💡 Dicas

- Use o Insomnia/Postman para salvar suas requisições de teste
- Monitore os logs para entender o fluxo de execução
- A demo HTML é um bom exemplo de integração frontend
- Consulte `docs/04-getProductsToolDoc.md` para mais detalhes técnicos
