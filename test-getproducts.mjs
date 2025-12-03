// test-getproducts.mjs

const MCP_URL = 'http://localhost:7777';

async function testGetProducts() {
    console.log('🧪 Testando GetProductsTool...\n');
    
    const payload = {
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: {
            name: 'getProducts',
            arguments: {
                limit: 5,
                offset: 0,
                orderBy: 'name',
                orderDirection: 'asc',
                includeImages: true
            }
        }
    };
    
    try {
        console.log('📤 Enviando requisição...');
        const response = await fetch(MCP_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (data.error) {
            console.error('❌ Erro MCP:', data.error);
            return;
        }
        
        console.log('📥 Resposta recebida!\n');
        
        // Parse o resultado da tool
        const toolResult = JSON.parse(data.result.content[0].text);
        
        if (toolResult.success) {
            const products = toolResult.data.products;
            const pagination = toolResult.data.pagination;
            
            console.log('✅ SUCESSO!\n');
            console.log(`📊 Paginação:`);
            console.log(`   Total de produtos: ${pagination.total}`);
            console.log(`   Página atual: ${pagination.currentPage} de ${pagination.totalPages}`);
            console.log(`   Limit: ${pagination.limit}`);
            console.log(`   Offset: ${pagination.offset}`);
            console.log(`   Tem mais: ${pagination.hasMore ? 'Sim' : 'Não'}\n`);
            
            console.log(`🛍️  Produtos encontrados (${products.length}):\n`);
            
            products.forEach((product, index) => {
                console.log(`${index + 1}. ${product.name}`);
                console.log(`   ID: ${product.id}`);
                console.log(`   Preço: R$ ${product.price}`);
                console.log(`   Criado em: ${new Date(product.created_at).toLocaleString('pt-BR')}`);
                if (product.images && product.images.length > 0) {
                    console.log(`   Imagens: ${product.images.length}`);
                    product.images.forEach(img => {
                        console.log(`      - ${img.relative_path} (ordem: ${img.display_order})`);
                    });
                }
                console.log('');
            });
            
        } else {
            console.error('❌ Erro:', toolResult.error);
            console.error('Detalhes:', toolResult.message);
        }
        
    } catch (error) {
        console.error('❌ Erro ao testar:', error.message);
        console.error('\n💡 Certifique-se de que o servidor MCP está rodando: node _mcp.js');
    }
}

// Executa o teste
testGetProducts();
