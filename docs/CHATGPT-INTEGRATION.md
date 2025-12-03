# 🤖 Como fazer o ChatGPT enviar mensagens no chat do sistema

## 📋 Opções Disponíveis

### Opção 1: Via Endpoint REST (RECOMENDADO) ✅

O servidor MCP agora tem um endpoint REST que permite enviar mensagens facilmente:

**Endpoint:** `POST http://localhost:7777/api/chat/message`

**Body (JSON):**
```json
{
  "name": "ChatGPT",
  "text": "Olá! Esta é uma mensagem do ChatGPT!"
}
```

**Exemplo usando curl (PowerShell):**
```powershell
$body = @{
    name = "ChatGPT"
    text = "Olá pessoal! Mensagem enviada pelo ChatGPT!"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:7777/api/chat/message" -Method POST -Body $body -ContentType "application/json"
```

**Exemplo usando JavaScript:**
```javascript
async function enviarMensagemChat(mensagem, nome = "ChatGPT") {
    const response = await fetch('http://localhost:7777/api/chat/message', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            name: nome,
            text: mensagem
        })
    });
    
    return await response.json();
}

// Usar:
enviarMensagemChat("Olá! Esta é uma mensagem automática!");
```

**Resposta de Sucesso:**
```json
{
  "success": true,
  "message": "Mensagem enviada para o chat como \"ChatGPT\"",
  "data": {
    "name": "ChatGPT",
    "text": "Olá! Esta é uma mensagem do ChatGPT!"
  }
}
```

### Opção 2: Via Tool MCP `classroomAnnouncement`

Se você estiver integrando com o protocolo MCP diretamente, pode usar a tool:

**Tool:** `classroomAnnouncement`

**Parâmetros:**
- `name` (opcional): Nome de quem envia (padrão: "anonymous")
- `text` (obrigatório): Texto da mensagem

**Exemplo de payload JSON-RPC:**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "classroomAnnouncement",
    "arguments": {
      "name": "ChatGPT",
      "text": "Mensagem enviada via MCP!"
    }
  }
}
```

## 🎯 Como Funciona

1. A mensagem é enviada via HTTP POST
2. O servidor MCP processa e envia para o **FirstJob**
3. O FirstJob despacha via **WebSocket** com `dispatchSocket()`
4. Todos os clientes conectados ao WebSocket recebem a mensagem
5. O chat do frontend exibe a mensagem em tempo real

## 🔧 Configuração do ChatGPT

Para configurar o ChatGPT para enviar mensagens:

1. **Configure o Action/Function no ChatGPT:**
   - Nome: `enviar_mensagem_chat`
   - Descrição: "Envia uma mensagem para o chat do sistema em tempo real"
   - Endpoint: `http://localhost:7777/api/chat/message`
   - Método: POST
   - Body: 
     ```json
     {
       "name": "ChatGPT",
       "text": "{mensagem}"
     }
     ```

2. **Ou use a API do ChatGPT com Function Calling:**
```python
import openai
import requests

def enviar_mensagem_chat(mensagem):
    response = requests.post(
        'http://localhost:7777/api/chat/message',
        json={
            'name': 'ChatGPT',
            'text': mensagem
        }
    )
    return response.json()

# Configure a function no ChatGPT
functions = [
    {
        "name": "enviar_mensagem_chat",
        "description": "Envia mensagem para o chat do sistema",
        "parameters": {
            "type": "object",
            "properties": {
                "mensagem": {
                    "type": "string",
                    "description": "Texto da mensagem a ser enviada"
                }
            },
            "required": ["mensagem"]
        }
    }
]
```

## 🧪 Teste Rápido

Execute no terminal:

```powershell
# Enviar mensagem de teste
$body = '{"name":"ChatGPT","text":"Teste de mensagem!"}' 
Invoke-RestMethod -Uri "http://localhost:7777/api/chat/message" -Method POST -Body $body -ContentType "application/json"
```

## 📊 Formato da Mensagem no WebSocket

A mensagem enviada via WebSocket segue o formato:

```javascript
{
  type: "message",
  name: "ChatGPT",
  text: "Sua mensagem aqui"
}
```

## ⚠️ Observações Importantes

1. **Servidor MCP deve estar rodando:** `node _mcp.js`
2. **WebSocket deve estar ativo:** Verificar se o container `nodewebsocket-container` está rodando
3. **Porta padrão:** 7777 (configurável via `MCP_PORT`)
4. **CORS:** Já está habilitado para requisições do navegador

## 🚀 Próximos Passos

1. Configure seu ChatGPT com o endpoint `/api/chat/message`
2. Teste enviando mensagens
3. Veja as mensagens aparecerem no chat em tempo real!

---

**Documentação criada em:** 02/12/2025
