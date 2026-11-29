# Biblioteca de Módulos LOZE — v0.1.0

MVP em branch isolada. Fonte canônica lozebr/loze-adm; vendor/SOURCE.json registra o SHA e cada blob. Copiados somente cores e presets, sem modificações. Atualizar com SHA autorizado, revisar diff e rodar testes. Não editar vendor diretamente.

Catálogo 20 oficiais e 6 candidatos; demos locais Registry e IAM. Não são piloto integrado, Auth real, persistência ou homologação. Rollback: reverter PR/commit do consumidor; nenhum dado criado. Hub #74 segue gate para Supabase e pilotos.

Projeto ChatGPT proposto pela Direção: um chat por Core, chat central Fábrica para inventário e gates. Registrar decisões e pins no Registro Vivo; chats não substituem GitHub. Organização do projeto/chats pela interface do usuário.


### Entrada de demonstração isolada
No PR auxiliar #9, o build Netlify gera `/biblioteca-preview/index.html` com o mesmo componente LibraryPage, sem importar App, ThemeProvider, Supabase, sessão ou dados operacionais. Não altera login do SagB. A página de demo não é protegida por login e deve conter somente catálogo e fixtures sintéticos. noindex não é controle de acesso. O build de produção e demais previews removem a saída isolada. Não armazenar dados pessoais ou credenciais; não incluir recursos operacionais nesta entrada.

### Redesign v0.2.0
UI compartilhada pela área nativa e Preview isolado. Status Implementado (verde), Documentado (âmbar) e Planejado/somente catalogado (cinza); homologação é gate distinto. Laboratórios continuam fixtures em memória com os cores originais. Indicadores e filtros derivados do snapshot. Sem novo backend, pacote ou dependência de rede. Validar visual em desktop/mobile antes do aceite.

### Central LOZE Monetização — demo v0.1
Composição navegável, não novo Core oficial. Catálogo dinâmico e perfis de comércio, serviços, SaaS, híbrido inspirado na Domusys e personalizado. Cálculos puros em services/monetization.ts, entradas em centavos, periodicidade normalizada, MRR exclusivo da recorrência; projeção de receita não é faturamento/caixa real. Sem backend, dados pessoais, localStorage ou gateway. Troca de perfil reseta demo. Matriz e limites são ilustração sem enforcement. Ver docs/monetization-integration.md. Nenhuma migration criada ou executada. QG/Hub antes de operacionalização.
