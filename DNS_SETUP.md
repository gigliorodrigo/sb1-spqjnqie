# Configuração de DNS - casadoludo.com.br

## Passo 1: Apontar Domínio para Plataforma de Hosting

### Se usar Netlify:

1. Acesse seu painel Netlify
2. Vá para Site settings → Domain management
3. Clique em "Add custom domain"
4. Digite: `casadoludo.com.br`
5. Netlify fornecerá os nameservers a usar

**Alternativamente, use CNAME:**

Registrador de Domínio → DNS Records → Adicione:

```
Type: CNAME
Name: casadoludo.com.br (ou @)
Value: casadoludo-123abc.netlify.app
```

### Se usar Vercel:

1. Acesse Vercel → Project Settings → Domains
2. Adicione `casadoludo.com.br`
3. Vercel fornecerá instruções de DNS

**Registrador → DNS Records:**

```
Type: CNAME
Name: casadoludo.com.br
Value: cname.vercel-dns.com
```

### Se usar outro hosting (ex: DigitalOcean, Linode):

**Registrador de Domínio → DNS Records → Adicione:**

```
Type: A
Name: casadoludo.com.br
Value: [IP do servidor fornecido pelo host]
```

## Passo 2: Configurar Redirecionamento do Domínio Antigo

Se ainda tiver registrado `casadoludo.com`:

**Registrador → DNS Records → Adicione:**

```
Type: CNAME
Name: www
Value: casadoludo.com.br

Type: CNAME
Name: (deixe vazio ou use @)
Value: casadoludo.com.br
```

Ou configure HTTP 301 redirect na raiz do domínio antigo.

## Passo 3: Configurar SSL/TLS

### Netlify/Vercel:
- SSL automático gratuito (Let's Encrypt)
- Ativa-se em ~24h após DNS ser configurado

### Outro Hosting:
- Use Let's Encrypt (grátis): certbot (Nginx/Apache)
- Ou adquira certificado SSL pago
- Configure renovação automática

## Verificação de DNS

### Via Command Line:

```bash
# Verificar propagação DNS
nslookup casadoludo.com.br

# Ou com dig
dig casadoludo.com.br

# Ver todos os records
dig casadoludo.com.br ANY

# Verificar CNAME
dig casadoludo.com.br CNAME
```

### Ferramentas Online:

- https://mxtoolbox.com/
- https://www.whatsmydns.net/
- https://dnschecker.org/

## Timeline Esperado

- **Imediato:** Alterações feitas no registrador
- **5-30 minutos:** Propagação local (seu ISP)
- **2-48 horas:** Propagação global completa
- **~24 horas:** SSL Let's Encrypt emitido (Netlify/Vercel)

## Troubleshooting

### DNS não resolve:

1. Verifique se o domínio está ativo no registrador
2. Confirme que alterou os registros corretos
3. Limpe cache DNS local:
   ```bash
   # Windows
   ipconfig /flushdns

   # Mac/Linux
   sudo dscacheutil -flushcache
   ```
4. Aguarde propagação (pode levar até 48h)

### SSL não funciona:

1. Certifique-se que DNS já se propagou
2. Aguarde certificado ser emitido (Netlify/Vercel levam ~24h)
3. Se usar outro host, gere certificado manualmente
4. Verifique HTTPS em https://ssllabs.com/ssltest/

### Página branca ou erro 404:

1. Verifique arquivo `_redirects` (Netlify) ou `vercel.json`
2. Confirme que build foi executado
3. Teste com curl:
   ```bash
   curl -I https://casadoludo.com.br
   ```

### Supabase retorna erro CORS:

1. Adicione domínio em Supabase → Settings → API
2. Verifique VITE_SUPABASE_ANON_KEY no build

## Próximos Passos

1. Configurar DNS conforme plataforma escolhida
2. Aguardar propagação
3. Testar SSL com https://casadoludo.com.br
4. Verificar funcionamento da aplicação
5. Monitorar por 24-48h
6. Descontinuar domínio antigo se necessário
