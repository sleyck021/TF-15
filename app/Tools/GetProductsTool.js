// app/Tools/GetProductsTool.js

import { z } from "zod";
import ProductModel from "../Models/ProductModel.js";
import ProductImageModel from "../Models/ProductImageModel.js";

export function getProducts(server) {
    server.registerTool(
        "getProducts",

        {
            description:
                "Retorna a lista de produtos cadastrados no sistema com suas informações detalhadas, incluindo imagens associadas. Permite filtrar, paginar e ordenar os resultados.",
            inputSchema: z.object({
                limit: z
                    .number()
                    .int()
                    .positive()
                    .max(100)
                    .default(10)
                    .describe("Quantidade máxima de produtos a retornar (máximo 100)")
                    .optional(),
                offset: z
                    .number()
                    .int()
                    .min(0)
                    .default(0)
                    .describe("Número de produtos a pular para paginação")
                    .optional(),
                orderBy: z
                    .enum(["id", "name", "price_times_thousand", "created_at"])
                    .default("id")
                    .describe("Campo para ordenação dos produtos")
                    .optional(),
                orderDirection: z
                    .enum(["asc", "desc"])
                    .default("asc")
                    .describe("Direção da ordenação (ascendente ou descendente)")
                    .optional(),
                includeImages: z
                    .boolean()
                    .default(true)
                    .describe("Se deve incluir as imagens dos produtos")
                    .optional(),
            }),
        },

        async (args, ctx) => {
            const {
                limit = 10,
                offset = 0,
                orderBy = "id",
                orderDirection = "asc",
                includeImages = true,
            } = args;

            try {
                // Configuração de include para trazer as imagens relacionadas
                const includeOptions = includeImages
                    ? [
                          {
                              model: ProductImageModel,
                              as: "images",
                              attributes: [
                                  "id",
                                  "relative_path",
                                  "display_order",
                              ],
                              required: false,
                          },
                      ]
                    : [];

                // Busca os produtos com contagem total
                const { rows, count } = await ProductModel.findAndCountAll({
                    limit: limit,
                    offset: offset,
                    order: [[orderBy, orderDirection.toUpperCase()]],
                    include: includeOptions,
                });

                // Formata os produtos para retorno
                const products = rows.map((product) => {
                    const productData = {
                        id: product.id,
                        name: product.name,
                        price_times_thousand: product.price_times_thousand,
                        price: (product.price_times_thousand / 1000).toFixed(2),
                        created_at: product.created_at,
                        updated_at: product.updated_at,
                    };

                    if (includeImages && product.images) {
                        productData.images = product.images
                            .sort((a, b) => a.display_order - b.display_order)
                            .map((img) => ({
                                id: img.id,
                                relative_path: img.relative_path,
                                display_order: img.display_order,
                            }));
                    }

                    return productData;
                });

                // Calcula informações de paginação
                const totalPages = Math.max(1, Math.ceil(count / limit));
                const currentPage = Math.floor(offset / limit) + 1;
                const hasMore = offset + limit < count;
                const nextOffset = hasMore ? offset + limit : null;

                const result = {
                    success: true,
                    data: {
                        products: products,
                        pagination: {
                            total: count,
                            limit: limit,
                            offset: offset,
                            currentPage: currentPage,
                            totalPages: totalPages,
                            hasMore: hasMore,
                            nextOffset: nextOffset,
                        },
                    },
                };

                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify(result, null, 2),
                        },
                    ],
                };
            } catch (error) {
                console.error("[GetProductsTool] Erro ao buscar produtos:", error);

                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify(
                                {
                                    success: false,
                                    error: "Erro ao buscar produtos do banco de dados",
                                    message: error.message,
                                },
                                null,
                                2
                            ),
                        },
                    ],
                    isError: true,
                };
            }
        }
    );
}
