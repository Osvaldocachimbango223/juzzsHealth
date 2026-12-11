JUZZSHEALTH 2.3 — PROTÓTIPO FRONT-END COM ADMINISTRAÇÃO

NOVIDADE DA VERSÃO 2.4 — MAPA DE NÍVEIS E TESTE RÁPIDO
- Na Visão geral, estudantes e profissionais veem um mapa com 4 níveis (Iniciante, Aprendiz, Praticante, Referência) e um teste rápido.
- Estudante: "Técnica de lavagem das mãos". Profissional: "Precauções padrão e segurança".
- O teste é dinâmico: 5 perguntas sorteadas a cada tentativa (2 fáceis, 2 médias, 1 difícil), com as opções baralhadas, e explicação depois de cada resposta.
- Nível pela percentagem de respostas certas: abaixo de 60% = nível 1; 60% = nível 2; 80% = nível 3; 100% = nível 4. O nível do utilizador é o melhor resultado (as últimas 10 tentativas ficam guardadas).
- As perguntas estão em js/levels.js e são fáceis de editar. O conteúdo é educativo e de demonstração: deve ser revisto por profissionais de saúde antes de qualquer uso oficial.
- Limitação: o resultado é calculado no browser. Na versão com servidor, a correção e o nível devem ser calculados no servidor.

CORREÇÕES DA VERSÃO 2.3
- Sem administrador não existem sessões válidas: sessões antigas terminam e a pessoa volta a login.html para a configuração inicial.
- Gestores antigos suspensos continuam suspensos depois de recarregar a página; ao reativar um gestor ainda não aprovado, fica pendente.
- Várias abas: antes de cada clique ou envio, o painel lê o estado mais recente do armazenamento, por isso uma aba já não apaga o que outra gravou. Se a conta for suspensa ou eliminada, a sessão termina no clique seguinte.
- Privacidade na auditoria: o administrador vê o autor de ações anónimas (responsabilização); os monitores veem "Membro anónimo" e não veem emails nem dados pessoais, salvo com a permissão "consultar utilizadores".
- Monitores só suspendem/reativam/eliminam estudantes e profissionais, nunca a própria conta, outros monitores, entidades gestoras ou administradores. Essas ações são reservadas ao administrador. A regra é aplicada nas funções, não só nos botões.
- Entidade suspensa já não consegue publicar notícias; "Membros registados" conta só estudantes e profissionais.
- Limitação mantida: o localStorage tem uma única sessão por navegador, por isso administrador e monitor não podem estar ligados ao mesmo tempo em abas diferentes. Isto só desaparece com servidor.

NOVIDADES DA VERSÃO 2.2
1. Perfis separados:
   - Administrador: autoridade máxima.
   - Monitor: equipa de monitorização com permissões atribuídas individualmente.
   - Estudante e Profissional de saúde: registo público normal.
   - Entidade gestora: criada exclusivamente pelo administrador.

2. Primeira configuração:
   - Se ainda não existir administrador, a página login.html apresenta o formulário para criar o primeiro administrador.
   - O primeiro administrador escolhe nome, email e palavra-passe (mínimo 10 caracteres).
   - Se já existirem utilizadores antigos com sessão ativa, termina a sessão e volta a login.html.
   - Depois de existir um administrador, o formulário de configuração inicial deixa de aparecer.

3. Administração:
   - Criar membros da equipa de monitorização.
   - Definir permissões individuais: consultar utilizadores, moderar publicações, suspender/reativar utilizadores e eliminar utilizadores.
   - Criar entidades gestoras com credenciais.
   - Aprovar contas de gestor antigas que estejam pendentes.
   - Suspender e reativar contas.
   - Consultar registos de auditoria.

4. Monitorização:
   - Acesso ao separador Monitorização apenas para Administrador e Monitor.
   - O monitor só vê os dados e botões correspondentes às permissões atribuídas.
   - Eliminar utilizadores exige a permissão específica "Pode eliminar utilizadores".
   - Um monitor não pode eliminar a própria conta nem contas de administrador.
   - A remoção de conteúdo e as ações de utilizadores ficam registadas no histórico.

5. Registo público:
   - O formulário público só permite Estudante ou Profissional de saúde.
   - Não é possível escolher Entidade gestora, Monitor ou Administrador no registo público.
   - Entidades gestoras são criadas pelo administrador.

MIGRAÇÃO DOS DADOS
- A aplicação mantém a chave localStorage jh_v2 usada pela versão anterior.
- Os utilizadores, casos, artigos, links e notícias existentes são mantidos.
- Contas de gestor antigas sem criação administrativa ficam pendentes e precisam de aprovação pelo administrador.
- Os dados continuam no navegador onde foram criados. Não existe sincronização entre computadores.

COMO TESTAR
1. Extrai a pasta JuzzsHealth_2_2.
2. Abre a pasta num editor.
3. Executa index.html com Live Server.
4. Se não existir administrador neste navegador, cria a primeira conta administrativa em login.html.
5. No painel, abre Administração.
6. Cria um monitor e atribui-lhe permissões.
7. Termina sessão e entra com as credenciais do monitor.
8. Testa o separador Monitorização.
9. Como administrador, cria uma entidade gestora e testa a respetiva conta.

LIMITAÇÕES IMPORTANTES DE SEGURANÇA
Esta versão continua a ser um protótipo front-end. O localStorage e o JavaScript do browser podem ser alterados pelo próprio utilizador. Portanto:
- As permissões não são invioláveis.
- Um utilizador tecnicamente experiente pode manipular os dados locais.
- A configuração inicial pode ser reclamada por quem abrir primeiro uma instalação sem administrador.
- A eliminação de utilizadores é local e não equivale a uma operação auditada num servidor.
- SHA-256 no browser não substitui bcrypt/Argon2 no servidor.
- Não utilizar dados reais de pacientes nem colocar esta versão diretamente na Internet como sistema de produção.

PRÓXIMA FASE OBRIGATÓRIA PARA PRODUÇÃO
1. Backend Node.js + Express.
2. Base de dados MySQL.
3. Autenticação no servidor com bcrypt ou Argon2 e sessões seguras.
4. Middleware de autorização por função (RBAC) em cada rota/API.
5. Criação do primeiro administrador por processo seguro de instalação, não por formulário público.
6. Registo de auditoria no servidor, com data, utilizador, IP quando legalmente adequado e ação.
7. Eliminação lógica (soft delete), possibilidade de recuperação e política de retenção.
8. Proteção de dados, backups, moderação e política de privacidade.
