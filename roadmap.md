# Nova fase: treinos personalizados
- [x] Atualizar página inicial, barra de anúncios e navegação para treinos individuais e grupos até 5 atletas.
- [x] Uniformizar “Uma sessão”, modalidades e textos globais sem alterar preços ou regras.
- [x] Preservar Footcamps concluídos numa área de edições anteriores e rever CTAs/SEO em todas as páginas.
- [x] Verificar marcações e apresentação em 390/750/1024/1280/1440px, sem alterar dados nem publicar; 52 testes passaram, navegação e simulador confirmados no navegador, sem erros ou overflow.

# Integração dos Treinos Individuais
- [x] Guardar uma única vez e abrir WhatsApp com o resumo completo, mantendo uma ligação de retoma sem duplicar pedidos.
- [x] Completar pesquisa, filtros, consulta/edição, estados, pagamentos, observações e exportação no Admin separado dos Footcamps.
- [x] Testar o processo real em computador e telemóvel: um único pedido após duplo clique, WhatsApp preenchido, edição/estado/pagamento/Excel confirmados; 51 testes passaram e todos os dados de teste foram removidos.

# Ajustes ao questionário de Treinos Individuais
- [x] Atualizar posições, objetivos físicos, modalidades e nomes dos packs sem alterar preços nem dados antigos.
- [x] Verificar gravação, apresentação no Admin, exportação e comportamento em computador e telemóvel; pedido real de teste confirmado e removido, dez testes passaram.

# Correção dos filtros de exportação
- [x] Selecionar Outono por defeito, filtrar a leitura pelo identificador da edição, sinalizar legados e corrigir nomes dos ficheiros.
- [x] Downloads reais verificados: 22 Outono, 91 Verão (legados sem edição), 113 todas; dez colunas e nomes coincidem, sem gravações, acesso reservado, oito testes passaram.

# Simplificação da exportação Excel
- [x] Exportar uma folha Atletas com dez colunas, ordem alfabética e escolha de edição.
- [x] Verificados downloads desktop/mobile e 113 inscrições reais (91 verão, 22 outono), dez campos coincidentes, acesso só autenticado, sem gravações; 36 testes passaram e LibreOffice abriu o XLSX. Microsoft Excel não disponível para teste direto.

# Exportação Excel para Admin
- [x] Adicionar exportação completa, exclusiva a administradores, com quatro folhas e todos os registos reais.
- [x] Testar conteúdo, formatação, ausência de duplicados e abertura do ficheiro em desktop/mobile sem alterar dados: 35 testes, 97 IDs coincidentes, 204 fórmulas sem erros e impressão digital da base preservada.

# Autumn Footcamp
- [x] Corrigir consistência financeira, seguro, kit e período no Admin; 30 testes passaram (80/72/90/81€), leitura real autenticada e alterações simuladas em desktop/mobile. Os 95 registos mantêm a mesma impressão digital; não publicado.
- Limitação desta revisão Admin: gravações testadas com respostas simuladas para preservar todos os registos reais. Não existe geração de documentos/exportações no projeto para verificar; os relatórios visíveis usam os valores guardados.
- [x] Adapt public autumn information and open registration using existing pages.
- [x] Adapt existing form, pricing, insurance and WhatsApp summary.
- [x] Separate editions in Admin and preserve historic values.
- [x] Verify calculations, registration and Admin on desktop/mobile; eight unit tests passed, three real submissions read back and test-only records removed, legacy 91-record fingerprint unchanged.
- Existing document/export/email generation was not found in this project; no replacement system was added.

# Correções e simplificações Outono 2026
- [x] Formulário: escolha exclusiva "já participou" vs "primeira vez (+10€ seguro)"; checkbox de seguro removida; atleta anterior fica sinalizado para validação no Admin.
- [x] Kit: textos de elegibilidade removidos; texto único "oferecido a quem se inscreve pela primeira vez"; sem T-shirt casual.
- [x] Seguro: textos novos e consistentes; resumo mostra "Seguro anual: 10€" ou "0€ — Já incluído".
- [x] Matemática verificada (90/80/72/82) no formulário, WhatsApp e base de dados; testes unitários passam.
- [x] Balneários com água quente garantidos; "Acompanhamento técnico especializado" removido.
- [x] Testes: cenários no navegador, inscrição real (90€ na BD, registo de teste removido), 91 legados intactos, mobile sem overflow.

# Revisão final do formulário
- [x] Simplificar kit e horário; exigir tamanhos apenas para novos atletas e preservar valores ocultos.
- [x] Cobrar seguro provisoriamente até confirmação de cobertura válida no Admin; proteção aplicada apenas a novas inserções/atualizações, sem reescrever históricos.
- [x] Confirmar validações, consentimentos independentes e valores; 21 testes passaram. Reabrir WhatsApp não volta a inserir o pedido.
- [x] Verificar formulário em 1280/394px e Admin autenticado com leitura simulada do pedido; sem erros ou overflow. Não publicado.
- Limitação: envio/receção efetivos no WhatsApp e criação/leitura reais de nova inscrição não testados nesta revisão para não alterar os dados existentes; testes de envio usaram respostas simuladas. Uma re-submissão independente ainda pode criar outro pedido (não foi imposta unicidade por atleta).
