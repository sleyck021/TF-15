# GetProductsTool - Tool MCP para Consulta de Produtos

## Descrição

Tool MCP desenvolvida para acessar e retornar os produtos cadastrados no sistema, seguindo o padrão arquitetural estabelecido no projeto.

## Localização

`app/Tools/GetProductsTool.js`

## Funcionalidades

A tool `getProducts` permite:

- ✅ Buscar produtos cadastrados no banco de dados
- ✅ Incluir imagens associadas aos produtos
- ✅ Paginar resultados
- ✅ Ordenar por diferentes campos
- ✅ Retornar informações formatadas e estruturadas

## Parâmetros

| Parâmetro | Tipo | Padrão | Descrição |
|-----------|------|--------|-----------|
| `limit` | number | 10 | Quantidade máxima de produtos a retornar (máximo 100) |
| `offset` | number | 0 | Número de produtos a pular para paginação |
| `orderBy` | enum | "id" | Campo para ordenação: `id`, `name`, `price_times_thousand`, `created_at` |
| `orderDirection` | enum | "asc" | Direção da ordenação: `asc` ou `desc` |
| `includeImages` | boolean | true | Se deve incluir as imagens dos produtos |

## Exemplo de Retorno

```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": 1,
        "name": "Produto Exemplo",
        "price_times_thousand": 99990,
        "price": "99.99",
        "created_at": "2025-12-01T10:00:00.000Z",
        "updated_at": "2025-12-01T10:00:00.000Z",
        "images": [
          {
            "id": 1,
            "relative_path": "/img/produto-1.jpg",
            "display_order": 0
          }
        ]
      }
    ],
    "pagination": {
      "total": 50,
      "limit": 10,
      "offset": 0,
      "currentPage": 1,
      "totalPages": 5,
      "hasMore": true,
      "nextOffset": 10
    }
  }
}
```

## Uso no Frontend

A tool pode ser invocada através do servidor MCP configurado no projeto. O frontend pode fazer requisições para o endpoint MCP que automaticamente roteará para a tool registrada.

## Exemplo de Chamada

```javascript
// Exemplo de invocação via MCP
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "getProducts",
    "arguments": {
      "limit": 20,
      "offset": 0,
      "orderBy": "name",
      "orderDirection": "asc",
      "includeImages": true
    }
  }
}
```

## Tratamento de Erros

Em caso de erro, a tool retorna:

```json
{
  "success": false,
  "error": "Erro ao buscar produtos do banco de dados",
  "message": "Mensagem de erro detalhada"
}
```

## Integração com o Banco de Dados

A tool utiliza:
- **ProductModel**: Modelo Sequelize para a tabela `products`
- **ProductImageModel**: Modelo Sequelize para a tabela `product_images`
- **Relações**: Configuradas em `config/sequelize_relations.js`

## Características Técnicas

- ✅ Utiliza Zod para validação de schema de entrada
- ✅ Implementa paginação eficiente
- ✅ Suporta ordenação customizável
- ✅ Inclui relações com imagens (opcional)
- ✅ Formatação de preço (divide por 1000 automaticamente)
- ✅ Ordenação de imagens por `display_order`
- ✅ Tratamento de erros robusto

## Arquitetura

```
┌─────────────────┐
│   Frontend      │
│   (Cliente)     │
└────────┬────────┘
         │
         │ HTTP Request (JSON-RPC)
         ↓
┌─────────────────┐
│  MCP Server     │
│  (_mcp.js)      │
└────────┬────────┘
         │
         │ Tool Call
         ↓
┌─────────────────┐
│ GetProductsTool │
│  (Tool MCP)     │
└────────┬────────┘
         │
         │ Sequelize Query
         ↓
┌─────────────────┐
│   PostgreSQL    │
│   (Database)    │
└─────────────────┘
```

## Registro Automático

A tool é automaticamente registrada no servidor MCP através do sistema de auto-loading implementado em `_mcp.js`, que escaneia o diretório `app/Tools/` e registra todas as funções exportadas.

## Autor

Desenvolvido seguindo o padrão arquitetural do projeto unifaat-frontend-project.
