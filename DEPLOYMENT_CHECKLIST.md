# Checklist de Deployment - Casa do Ludo

## Pré-Deployment

- [ ] Código testado localmente
- [ ] Build realizado com sucesso (`npm run build`)
- [ ] Sem erros no console
- [ ] Variáveis de ambiente configuradas
- [ ] Arquivos de configuração presentes:
  - [ ] `netlify.toml` (se Netlify)
  - [ ] `vercel.json` (se Vercel)
  - [ ] `public/_redirects` (se Netlify)
  - [ ] `public/robots.txt`
  - [ ] `public/sitemap.xml`

## Configuração do Domínio

- [ ] Registrador de domínio selecionado
- [ ] casadoludo.com.br registrado e ativo
- [ ] DNS records configurados conforme plataforma:
  - [ ] CNAME ou A records apontam para servidor/plataforma
  - [ ] Propagação DNS verificada (nslookup/dig)
  - [ ] TTL reduzido (temporariamente, para testes rápidos)

## Plataforma de Hosting

### Se Netlify:
- [ ] Repositório conectado ao Netlify
- [ ] Branch principal selecionado
- [ ] `netlify.toml` detectado automaticamente
- [ ] Build command: `npm run build`
- [ ] Publish directory: `dist`
- [ ] Environment variables configuradas (se necessário)
- [ ] Domínio customizado conectado
- [ ] SSL automático ativado

### Se Vercel:
- [ ] Projeto criado no Vercel
- [ ] GitHub/GitLab/Bitbucket conectado
- [ ] Build settings corretos:
  - [ ] Framework: Other
  - [ ] Build Command: `npm run build`
  - [ ] Output Directory: `dist`
- [ ] `vercel.json` detectado
- [ ] Domínio customizado configurado
- [ ] SSL automático (Let's Encrypt)

### Se outro hosting:
- [ ] Servidor configurado
- [ ] Node.js/npm instalados
- [ ] `npm run build` executado com sucesso
- [ ] Pasta `dist` servindo corretamente
- [ ] SPA routing configurado (index.html para 404s)
- [ ] HTTPS/SSL configurado
- [ ] Certificado válido para casadoludo.com.br

## Supabase

- [ ] Projeto Supabase criado/existente
- [ ] casadoludo.com.br adicionado em Settings → API → Allowed Origins
- [ ] VITE_SUPABASE_URL confirmado
- [ ] VITE_SUPABASE_ANON_KEY confirmado
- [ ] Banco de dados com tabelas necessárias:
  - [ ] restaurantes
  - [ ] jogos_globais
  - [ ] jogos_por_restaurante
  - [ ] registros_usuarios
  - [ ] pedidos
  - [ ] chamadas
- [ ] RLS (Row Level Security) ativado nas tabelas
- [ ] Migrations aplicadas

## Redirects e Compatibilidade

- [ ] Redirect de casadoludo.com → casadoludo.com.br (301)
- [ ] SPA routing funciona (acessar /admin, /restaurante/*, etc)
- [ ] Todas as rotas retornam conteúdo (sem 404 em rotas dinâmicas)
- [ ] Paths relativos funcionam corretamente

## Testes Pós-Deployment

### URL e HTTPS
- [ ] https://casadoludo.com.br carrega
- [ ] HTTPS funciona sem warnings
- [ ] http://casadoludo.com.br redireciona para HTTPS
- [ ] casadoludo.com redireciona para casadoludo.com.br

### Funcionalidade Básica
- [ ] Página inicial carrega
- [ ] Logo/imagens carregam
- [ ] CSS aplicado corretamente
- [ ] Responsivo em mobile/tablet/desktop

### Autenticação
- [ ] Login funciona
- [ ] Registro funciona
- [ ] Logout funciona
- [ ] Sessão persiste ao recarregar
- [ ] Reset de senha funciona

### Catálogo
- [ ] Restaurantes listam
- [ ] Jogos aparecem
- [ ] Filtros funcionam
- [ ] Botão "Pedir" funciona
- [ ] Modal de mesa abre
- [ ] Pedido é criado no BD

### Admin
- [ ] Admin login funciona
- [ ] Dashboard carrega
- [ ] Todas as abas funcionam
- [ ] Dados carregam em tempo real
- [ ] CRUD operações funcionam

### SEO
- [ ] robots.txt está acessível: `curl https://casadoludo.com.br/robots.txt`
- [ ] sitemap.xml está acessível: `curl https://casadoludo.com.br/sitemap.xml`
- [ ] Canonical tag está correto no HTML
- [ ] Meta tags presentes
- [ ] Open Graph tags presentes

### Console do Navegador
- [ ] Sem erros vermelhos
- [ ] Sem warnings críticos
- [ ] Requisições ao Supabase bem-sucedidas
- [ ] Sem problemas de CORS

### Performance
- [ ] Página inicial carrega em <2s
- [ ] Sem bloqueio de recursos
- [ ] Gzip habilitado
- [ ] CSS/JS minificados

## Monitoramento Inicial (24-48h)

- [ ] Acompanhar logs de erro (se disponível)
- [ ] Testar em diferentes navegadores
- [ ] Testar em diferentes dispositivos (iOS, Android, Windows, Mac)
- [ ] Verificar comportamento com baixa conexão
- [ ] Testar modo offline (Progressive Web App, se aplicável)

## Documentação

- [ ] `DEPLOY.md` atualizado com instruções específicas
- [ ] `DNS_SETUP.md` fornecido ao cliente/DevOps
- [ ] Credenciais Supabase seguras (nunca em Git)
- [ ] URLs de admin documentadas

## Pós-Deployment

- [ ] Notificar stakeholders de sucesso
- [ ] Configurar alertas de erro (se plataforma permitir)
- [ ] Agendaremo nitoring do domínio antigo
- [ ] Planejar descontinuação de casadoludo.com
- [ ] Backup de dados importante
- [ ] Documentar processo para futuras manutenções

## Contacts and Support

- [ ] Suporte técnico Netlify/Vercel/Hosting disponível
- [ ] Contato Supabase para issues de banco de dados
- [ ] Registrador de domínio contactável
- [ ] Número de emergência definido

---

## Notas

```
Data de Deploy: _______________
Pessoa responsável: _______________
Status: [ ] Em Progresso [ ] Completo [ ] Com Problemas
Problemas encontrados:
___________________________________________
___________________________________________

Próximas ações:
___________________________________________
___________________________________________
```
