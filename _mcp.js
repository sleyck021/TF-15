// _mcp.js
import "./bootstrap/app.js";
import initRelations from "./config/sequelize_relations.js";

import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";

import http from "node:http";
import express from "express";
import { z } from "zod";

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";

// Inicializa as relações do Sequelize
initRelations();

// ====================== MCP SERVER ======================

const server = new McpServer({
    name: "devweb-mcp-http",
    version: "1.0.0",
});

// ---- loader: chama todas as funções exportadas em ./app/Tools ----

async function registerToolsFromDir(dirUrl) {
    const dirPath = fileURLToPath(dirUrl);
    const entries = await fs.readdir(dirPath, { withFileTypes: true });

    const registered = [];

    for (const entry of entries) {
        if (!entry.isFile()) continue;
        if (!entry.name.endsWith(".js") && !entry.name.endsWith(".mjs")) continue;

        const fullUrl = new URL(entry.name, dirUrl);
        const mod = await import(fullUrl.href);

        // cada export que for função vira uma "definição de tool"
        for (const value of Object.values(mod)) {
            if (typeof value !== "function") continue;

            // a função é responsável por fazer server.registerTool(...)
            value(server);
            registered.push(value.name);
        }
    }

    console.log("[MCP] Tools registradas:", registered);
}

// registra as tools
await registerToolsFromDir(new URL("./app/Tools/", import.meta.url));

// transport MCP HTTP
const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
});

// conecta MCP server ao transport
await server.connect(transport);

// ====================== HTTP SERVER ======================

const app = express();
const PORT = Number(process.env.MCP_PORT ?? 7777);

// CORS para permitir requisições do navegador
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

app.use(express.json({ limit: "1mb" }));

// JSON-RPC 2.0 bem mínimo usando Zod
const jsonRpcSchema = z.object({
    jsonrpc: z.literal("2.0"),
    id: z.union([z.string(), z.number(), z.null()]).optional(),
    method: z.string(),
    params: z.any().optional(),
});

const jsonRpcError = (id, code, message) => ({
    jsonrpc: "2.0",
    error: { code, message },
    id: id ?? null,
});

// health
app.get("/health", (_req, res) => {
    res.json({ ok: true, mcp: server.name });
});

// endpoint direto para testar getProducts
app.get("/api/products", async (_req, res) => {
    try {
        const ProductModel = (await import("./app/Models/ProductModel.js")).default;
        const ProductImageModel = (await import("./app/Models/ProductImageModel.js")).default;
        
        const { rows, count } = await ProductModel.findAndCountAll({
            limit: 10,
            offset: 0,
            order: [["name", "ASC"]],
            include: [
                {
                    model: ProductImageModel,
                    as: "images",
                    attributes: ["id", "relative_path", "display_order"],
                    required: false,
                },
            ],
        });
        
        const products = rows.map((product) => ({
            id: product.id,
            name: product.name,
            price_times_thousand: product.price_times_thousand,
            price: (product.price_times_thousand / 1000).toFixed(2),
            created_at: product.created_at,
            updated_at: product.updated_at,
            images: product.images ? product.images.map(img => ({
                id: img.id,
                relative_path: img.relative_path,
                display_order: img.display_order,
            })) : []
        }));
        
        res.json({
            success: true,
            data: {
                products,
                pagination: {
                    total: count,
                    limit: 10,
                    offset: 0,
                    currentPage: 1,
                    totalPages: Math.ceil(count / 10),
                    hasMore: count > 10,
                }
            }
        });
    } catch (error) {
        console.error("[API] Erro ao buscar produtos:", error);
        res.status(500).json({
            success: false,
            error: "Erro ao buscar produtos",
            message: error.message
        });
    }
});

// endpoint para enviar mensagem no chat via ChatGPT
app.post("/api/chat/message", async (req, res) => {
    try {
        const { name = "ChatGPT", text } = req.body;
        
        if (!text) {
            return res.status(400).json({
                success: false,
                error: "Texto da mensagem é obrigatório"
            });
        }
        
        const FirstJob = (await import("./app/Jobs/FirstJob.js")).default;
        
        await FirstJob.dispatchSocket({
            type: "message",
            name,
            text,
        });
        
        res.json({
            success: true,
            message: `Mensagem enviada para o chat como "${name}"`,
            data: { name, text }
        });
    } catch (error) {
        console.error("[API] Erro ao enviar mensagem:", error);
        res.status(500).json({
            success: false,
            error: "Erro ao enviar mensagem",
            message: error.message
        });
    }
});

// endpoint MCP principal
app.post("/", async (req, res) => {
    const parsed = jsonRpcSchema.safeParse(req.body ?? {});

    if (!parsed.success) {
        return res
            .status(400)
            .json(jsonRpcError(null, -32700, "Invalid JSON-RPC request"));
    }

    const payload = parsed.data;

    try {
        // Delega pro transport MCP
        await transport.handleRequest(req, res, payload);
    } catch (err) {
        console.error("[MCP] Erro ao tratar request MCP:", err);
        if (res.headersSent) return;

        res
            .status(500)
            .json(jsonRpcError(payload.id, -32603, "Internal server error"));
    }
});

// 404 em JSON
app.use((_req, res) => {
    res.status(404).json(jsonRpcError(null, -32601, "Not found"));
});

// Sobe HTTP
const serverHttp = http.createServer(app);

serverHttp.listen(PORT, () => {
    console.log(`[MCP] MCP HTTP em http://127.0.0.1:${PORT}`);
});
