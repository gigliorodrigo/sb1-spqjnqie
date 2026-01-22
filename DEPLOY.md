# Instruções de Deployment - Casa do Ludo

## Domínio
- **Novo domínio:** casadoludo.com.br
- **Domínio antigo:** casadoludo.com (redirecionado automaticamente)

## Configurações Atualizadas

### 1. Arquivos de Configuração
- `index.html` - URL canônica atualizada para casadoludo.com.br
- `public/robots.txt` - Sitemap URL atualizada
- `public/sitemap.xml` - URLs atualizadas para o novo domínio
- `netlify.toml` - Configuração de build e redirects para Netlify
- `vercel.json` - Configuração para Vercel
- `public/_redirects` - Redirects em Netlify

### 2. Variáveis de Ambiente

As seguintes variáveis estão configuradas nos arquivos de deployment:

```
VITE_SUPABASE_URL=https://ufnaqahagttnsgzihvfv.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVmbmFxYWhhZ3R0bnNnemlodmZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkwMzIzMDAsImV4cCI6MjA4NDYwODMwMH0.Iq88PDeItx7DdunfkuZiSe66E1OEg-hRZ5v8K8DYYMw
```

## Deployment Options

### Option 1: Netlify (Recomendado)

1. Conecte o repositório ao Netlify
2. Configure o branch principal como `main` (ou o branch que use)
3. Netlify vai detectar `netlify.toml` automaticamente
4. O build será executado com: `npm run build`
5. A pasta de deployment será: `dist`
6. Os redirects serão aplicados automaticamente

**Recursos:**
- Redirecionamento automático de casadoludo.com → casadoludo.com.br (HTTP 301)
- SPA routing configurado (rotas dinamicamente servem index.html)
- CORS habilitado automaticamente

### Option 2: Vercel

1. Importar projeto no Vercel
2. Selecionar "Other" como framework
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Vercel vai detectar `vercel.json` automaticamente

**Benefícios:**
- Edge functions disponíveis
- Analytics automático
- Performance otimizado

### Option 3: Outro Host (Nginx, Apache, etc)

Se usar outro host, certifique-se de:

1. **SPA Routing:** Configure para servir `index.html` para todas as rotas que não existem
2. **Redirects:** Configure HTTP 301 de casadoludo.com → casadoludo.com.br
3. **CORS:** Permitir requisições do Supabase
4. **SSL:** Certificado HTTPS obrigatório

#### Exemplo Nginx:

```nginx
server {
    listen 80;
    server_name casadoludo.com.br;
    root /var/www/casadoludo/dist;

    # Redirect old domain
    server {
        listen 80;
        server_name casadoludo.com;
        return 301 https://casadoludo.com.br$request_uri;
    }

    # SPA routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # HTTPS redirect
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name casadoludo.com.br;
    root /var/www/casadoludo/dist;

    ssl_certificate /etc/ssl/certs/casadoludo.crt;
    ssl_certificate_key /etc/ssl/private/casadoludo.key;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## Verificações Pós-Deploy

1. **DNS:**
   - Verificar se casadoludo.com.br aponta para o servidor correto
   - Verificar CNAME/A records

2. **SSL/TLS:**
   - Certificado válido para casadoludo.com.br
   - Sem warnings de certificado

3. **Redirects:**
   - Acessar casadoludo.com deve redirecionar para casadoludo.com.br (301)

4. **Funcionalidade:**
   - Testar login/registro
   - Testar requisições ao Supabase
   - Testar rotas (admin, restaurante específico, etc)

5. **SEO:**
   - Verificar robots.txt: `curl https://casadoludo.com.br/robots.txt`
   - Verificar sitemap.xml: `curl https://casadoludo.com.br/sitemap.xml`
   - Verificar canonical tag no HTML

## CORS e Supabase

O Supabase deve permitir requisições de casadoludo.com.br:

1. Ir para Settings → API no console Supabase
2. Adicionar casadoludo.com.br aos allowed origins
3. Verificar VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY

## Monitoramento

- Monitorar erros via browser console
- Verificar Network tab para requisições falhadas
- Revisar logs do servidor/platform de deployment
- Testar em diferentes navegadores e dispositivos
