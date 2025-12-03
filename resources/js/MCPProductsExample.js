// Exemplo de uso da GetProductsTool no frontend

/**
 * Classe utilitária para comunicação com o servidor MCP
 */
class MCPClient {
    constructor(baseUrl = 'http://localhost:7777') {
        this.baseUrl = baseUrl;
        this.requestId = 0;
    }

    /**
     * Invoca uma tool MCP
     * @param {string} toolName - Nome da tool a ser invocada
     * @param {object} args - Argumentos para a tool
     * @returns {Promise<object>} Resultado da tool
     */
    async callTool(toolName, args = {}) {
        this.requestId++;

        const payload = {
            jsonrpc: '2.0',
            id: this.requestId,
            method: 'tools/call',
            params: {
                name: toolName,
                arguments: args
            }
        };

        try {
            const response = await fetch(this.baseUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();

            if (result.error) {
                throw new Error(result.error.message || 'Erro ao chamar tool MCP');
            }

            return result;
        } catch (error) {
            console.error('Erro na comunicação com MCP:', error);
            throw error;
        }
    }

    /**
     * Busca produtos usando a GetProductsTool
     * @param {object} options - Opções de busca
     * @returns {Promise<object>} Lista de produtos
     */
    async getProducts(options = {}) {
        const {
            limit = 10,
            offset = 0,
            orderBy = 'id',
            orderDirection = 'asc',
            includeImages = true
        } = options;

        return await this.callTool('getProducts', {
            limit,
            offset,
            orderBy,
            orderDirection,
            includeImages
        });
    }
}

// ==================== EXEMPLOS DE USO ====================

/**
 * Exemplo 1: Buscar os primeiros 10 produtos
 */
async function exemplo1_buscarProdutos() {
    const client = new MCPClient();
    
    try {
        const response = await client.getProducts();
        const result = JSON.parse(response.result.content[0].text);
        
        console.log('Produtos encontrados:', result.data.products.length);
        console.log('Total de produtos:', result.data.pagination.total);
        
        result.data.products.forEach(product => {
            console.log(`- ${product.name}: R$ ${product.price}`);
        });
    } catch (error) {
        console.error('Erro ao buscar produtos:', error);
    }
}

/**
 * Exemplo 2: Buscar produtos com paginação
 */
async function exemplo2_paginacao() {
    const client = new MCPClient();
    
    try {
        // Busca página 2 (offset = 10)
        const response = await client.getProducts({
            limit: 10,
            offset: 10
        });
        
        const result = JSON.parse(response.result.content[0].text);
        
        console.log(`Página ${result.data.pagination.currentPage} de ${result.data.pagination.totalPages}`);
        console.log('Produtos:', result.data.products);
        
        if (result.data.pagination.hasMore) {
            console.log(`Próximo offset: ${result.data.pagination.nextOffset}`);
        }
    } catch (error) {
        console.error('Erro:', error);
    }
}

/**
 * Exemplo 3: Buscar produtos ordenados por nome
 */
async function exemplo3_ordenacao() {
    const client = new MCPClient();
    
    try {
        const response = await client.getProducts({
            limit: 20,
            orderBy: 'name',
            orderDirection: 'asc'
        });
        
        const result = JSON.parse(response.result.content[0].text);
        
        console.log('Produtos ordenados por nome:');
        result.data.products.forEach(product => {
            console.log(`- ${product.name}`);
        });
    } catch (error) {
        console.error('Erro:', error);
    }
}

/**
 * Exemplo 4: Buscar produtos sem imagens
 */
async function exemplo4_semImagens() {
    const client = new MCPClient();
    
    try {
        const response = await client.getProducts({
            limit: 10,
            includeImages: false
        });
        
        const result = JSON.parse(response.result.content[0].text);
        
        console.log('Produtos sem imagens:');
        result.data.products.forEach(product => {
            console.log(`- ${product.name}: R$ ${product.price}`);
            console.log('  Imagens:', product.images || 'Não incluídas');
        });
    } catch (error) {
        console.error('Erro:', error);
    }
}

/**
 * Exemplo 5: Renderizar produtos em uma página HTML
 */
async function exemplo5_renderizarNaPagina() {
    const client = new MCPClient();
    
    try {
        const response = await client.getProducts({
            limit: 12,
            orderBy: 'name',
            orderDirection: 'asc',
            includeImages: true
        });
        
        const result = JSON.parse(response.result.content[0].text);
        
        if (!result.success) {
            throw new Error(result.error);
        }
        
        const container = document.getElementById('products-container');
        container.innerHTML = '';
        
        result.data.products.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            
            const imageUrl = product.images && product.images.length > 0 
                ? product.images[0].relative_path 
                : '/img/placeholder.jpg';
            
            productCard.innerHTML = `
                <img src="${imageUrl}" alt="${product.name}" />
                <h3>${product.name}</h3>
                <p class="price">R$ ${product.price}</p>
                <button onclick="adicionarAoCarrinho(${product.id})">
                    Adicionar ao Carrinho
                </button>
            `;
            
            container.appendChild(productCard);
        });
        
        // Renderizar controles de paginação
        renderizarPaginacao(result.data.pagination);
        
    } catch (error) {
        console.error('Erro ao renderizar produtos:', error);
        alert('Erro ao carregar produtos. Tente novamente.');
    }
}

/**
 * Função auxiliar para renderizar controles de paginação
 */
function renderizarPaginacao(pagination) {
    const paginationContainer = document.getElementById('pagination');
    paginationContainer.innerHTML = '';
    
    const info = document.createElement('div');
    info.className = 'pagination-info';
    info.textContent = `Página ${pagination.currentPage} de ${pagination.totalPages}`;
    paginationContainer.appendChild(info);
    
    const controls = document.createElement('div');
    controls.className = 'pagination-controls';
    
    // Botão anterior
    if (pagination.currentPage > 1) {
        const prevButton = document.createElement('button');
        prevButton.textContent = 'Anterior';
        prevButton.onclick = () => carregarPagina(pagination.offset - pagination.limit);
        controls.appendChild(prevButton);
    }
    
    // Botão próximo
    if (pagination.hasMore) {
        const nextButton = document.createElement('button');
        nextButton.textContent = 'Próximo';
        nextButton.onclick = () => carregarPagina(pagination.nextOffset);
        controls.appendChild(nextButton);
    }
    
    paginationContainer.appendChild(controls);
}

/**
 * Função para carregar uma página específica
 */
async function carregarPagina(offset) {
    const client = new MCPClient();
    
    try {
        const response = await client.getProducts({
            limit: 12,
            offset: offset,
            orderBy: 'name',
            orderDirection: 'asc'
        });
        
        const result = JSON.parse(response.result.content[0].text);
        
        if (result.success) {
            exemplo5_renderizarNaPagina();
        }
    } catch (error) {
        console.error('Erro ao carregar página:', error);
    }
}

/**
 * Exemplo 6: Buscar produtos mais recentes
 */
async function exemplo6_produtosMaisRecentes() {
    const client = new MCPClient();
    
    try {
        const response = await client.getProducts({
            limit: 5,
            orderBy: 'created_at',
            orderDirection: 'desc'
        });
        
        const result = JSON.parse(response.result.content[0].text);
        
        console.log('Produtos mais recentes:');
        result.data.products.forEach(product => {
            const dataFormatada = new Date(product.created_at).toLocaleDateString('pt-BR');
            console.log(`- ${product.name} (cadastrado em ${dataFormatada})`);
        });
    } catch (error) {
        console.error('Erro:', error);
    }
}

// ==================== INICIALIZAÇÃO ====================

// Exportar para uso em módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        MCPClient,
        exemplo1_buscarProdutos,
        exemplo2_paginacao,
        exemplo3_ordenacao,
        exemplo4_semImagens,
        exemplo5_renderizarNaPagina,
        exemplo6_produtosMaisRecentes
    };
}
