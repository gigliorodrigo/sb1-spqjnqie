# Migração de Domínio - casadoludo.com → casadoludo.com.br

## Resumo Executivo

O site Casa do Ludo foi configurado para funcionar no novo domínio **casadoludo.com.br**, mantendo compatibilidade total com o domínio antigo através de redirecionamentos HTTP 301.

## O que foi feito

### 1. Atualizações de Configuração
✅ **index.html** - URL canônica atualizada para casadoludo.com.br
✅ **robots.txt** - Sitemap apontando para novo domínio
✅ **sitemap.xml** - URLs atualizadas para casadoludo.com.br
✅ **netlify.toml** - Configuração de deploy para Netlify
✅ **vercel.json** - Configuração de deploy para Vercel
✅ **public/_redirects** - Redirecionamentos automáticos

### 2. Suporte a Múltiplas Plataformas
- ✅ **Netlify** - Deploy automático com CI/CD
- ✅ **Vercel** - Deploy otimizado com edge functions
- ✅ **Outro Hosting** (Nginx, Apache, etc) - Instruções fornecidas

### 3. Redirecionamentos Automáticos
- ✅ **HTTP 301** de casadoludo.com → casadoludo.com.br
- ✅ **SPA Routing** - Todas as rotas dinâmicas funcionam (/admin, /restaurante/*, etc)
- ✅ **Compatibilidade com www** - Ambos www e non-www são suportados

### 4. Documentação Completa
- 📄 **DEPLOY.md** - Instruções de deployment por plataforma
- 📄 **DNS_SETUP.md** - Guia passo-a-passo de configuração DNS
- 📄 **DEPLOYMENT_CHECKLIST.md** - Checklist completo de verificação

## Próximas Ações

### 1. Registrar o Domínio (se ainda não fez)
```
Domínio: casadoludo.com.br
Registrador: GoDaddy, NameCheap, Registro.br, ou similar
```

### 2. Escolher Plataforma de Deploy

**Opção A: Netlify (Recomendado)**
```
1. Conectar repositório GitHub/GitLab
2. Netlify detecta netlify.toml automaticamente
3. Deploy automático a cada push
4. SSL gratuito em ~24h
```

**Opção B: Vercel**
```
1. Importar projeto em vercel.com
2. Configuração automática detectada
3. Deploy otimizado
4. Integração GitHub nativa
```

**Opção C: Outro Hosting**
```
1. Seguir instruções em DEPLOY.md seção "Outro Host"
2. Configurar SPA routing
3. Gerar certificado SSL
```

### 3. Configurar DNS
Seguir instruções em `DNS_SETUP.md` conforme plataforma escolhida:
- Adicionar registros A/CNAME
- Aguardar propagação (até 48h)
- Verificar com nslookup/dig

### 4. Configurar Supabase
```
1. Ir para Supabase Console
2. Settings → API → Allowed Origins
3. Adicionar: casadoludo.com.br
4. Salvar
```

### 5. Deploy e Testes
Usar `DEPLOYMENT_CHECKLIST.md` para verificar:
- [ ] HTTPS funcionando
- [ ] Redirecionamentos funcionando
- [ ] App funcionando completamente
- [ ] SEO configurado (robots.txt, sitemap.xml)
- [ ] Admin painel acessível
- [ ] Supabase respondendo

## Arquivos Modificados

```
/index.html                                    (URL canônica atualizada)
/public/robots.txt                             (Sitemap URL atualizada)
/public/sitemap.xml                            (URLs para novo domínio)
/netlify.toml                                  (NOVO - Configuração Netlify)
/vercel.json                                   (NOVO - Configuração Vercel)
/public/_redirects                             (NOVO - Redirects Netlify)
/DEPLOY.md                                     (NOVO - Guia deployment)
/DNS_SETUP.md                                  (NOVO - Guia DNS)
/DEPLOYMENT_CHECKLIST.md                       (NOVO - Checklist verificação)
/DOMAIN_MIGRATION.md                           (NOVO - Este arquivo)
```

## Timeline Estimada

| Ação | Tempo |
|------|-------|
| Registrar domínio | 1-2 dias |
| Configurar DNS | 5 min - 48h (propagação) |
| Deploy em Netlify/Vercel | 5 minutos |
| SSL automático (Let's Encrypt) | ~24h |
| Propagação global DNS | até 48h |
| **Total** | **1-3 dias** |

## Suporte e Troubleshooting

Problemas comuns e soluções em:
- `DEPLOY.md` - Seção "Troubleshooting"
- `DNS_SETUP.md` - Seção "Troubleshooting"

Ferramentas úteis:
- https://mxtoolbox.com/ - Checker DNS
- https://www.whatsmydns.net/ - Propagação DNS
- https://ssllabs.com/ssltest/ - Teste SSL

## Segurança

⚠️ **Aviso importante:**
- Variáveis de ambiente estão configuradas em netlify.toml e vercel.json
- NUNCA commitar arquivos com secrets em produção
- Use secrets manager da plataforma (Netlify Env, Vercel Secrets, etc)

## Rollback Plan

Se algo der errado:

1. **DNS:** Volta para domínio antigo (5min)
2. **Build:** Rollback automático em Netlify/Vercel (1 click)
3. **Código:** Reverter commit (git revert)

## Monitoramento Pós-Deploy

Após deploy, monitorar por 24-48h:
- ✅ Erros no console do navegador
- ✅ Status das requisições (Network tab)
- ✅ Performance (Lighthouse)
- ✅ Funcionalidade completa (todos os fluxos)

## Contato Suporte

- **Netlify:** support@netlify.com
- **Vercel:** support@vercel.com
- **Supabase:** support@supabase.io
- **Registro.br:** www.registro.br (para domínios .br)

---

**Status:** ✅ Pronto para deploy
**Última atualização:** 2026-01-22
**Próximo passo:** Registrar domínio e escolher plataforma de hosting
