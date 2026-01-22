# Quick Start - Deploy para casadoludo.com.br

## Se tiver pressa, faça isto:

### 1. Registrar o Domínio (5 min)
```
Ir em: https://registro.br (para domínios .br)
Procurar: casadoludo.com.br
Registrar: ~R$ 40/ano
```

### 2. Escolher Netlify (Recomendado)
```
1. Ir em https://netlify.com
2. Sign up/Login
3. Click "Add new site" → "Import an existing project"
4. Conectar GitHub/GitLab
5. Selecionar branch principal
6. Netlify vai detectar netlify.toml automaticamente
7. Deploy automático vai começar
8. Aguardar ~2 minutos
```

### 3. Apontar Domínio para Netlify
```
1. No Netlify, ir em "Domain settings"
2. Click "Add custom domain"
3. Digitar: casadoludo.com.br
4. Seguir instruções (adicionar CNAME no registrador)
5. Aguardar DNS propagar (até 48h)
```

### 4. Pronto!
```
HTTPS automático em ~24h
Site ao vivo em: https://casadoludo.com.br
Admin em: https://casadoludo.com.br/admin
```

---

## Se preferir Vercel:

### 1-2. Registrar domínio (igual acima)

### 3. Deploy em Vercel
```
1. Ir em https://vercel.com
2. Click "New Project"
3. Import do GitHub/GitLab
4. Selecionar repo
5. Vercel detecta vercel.json automaticamente
6. Click "Deploy"
7. Aguardar ~1 minuto
```

### 4. Conectar Domínio
```
1. Em "Settings" → "Domains"
2. Adicionar: casadoludo.com.br
3. Seguir instruções de DNS
4. Pronto!
```

---

## Se usar outro hosting:

Seguir instruções completas em `DEPLOY.md` seção "Outro Host (Nginx, Apache, etc)"

---

## Troubleshooting Rápido

### DNS não está resolvendo?
```
# Testar
nslookup casadoludo.com.br
dig casadoludo.com.br

# Limpar cache
ipconfig /flushdns (Windows)
sudo dscacheutil -flushcache (Mac)
```

### HTTPS não funciona?
- Aguardar 24h (Let's Encrypt geração)
- Verificar: https://ssllabs.com/ssltest/

### Página branca?
- Verificar console do navegador (F12)
- Verificar Network tab para erros

### Supabase retorna erro?
1. Ir em Supabase Console
2. Settings → API → Allowed Origins
3. Adicionar casadoludo.com.br
4. Salvar

---

## Checklist Rápido Pós-Deploy

- [ ] https://casadoludo.com.br carrega
- [ ] HTTPS sem warnings
- [ ] Login funciona
- [ ] Pedidos funcionam
- [ ] Admin painel funciona
- [ ] Sem erros no console (F12)

---

**Tempo estimado total: 1-2 dias (incluindo propagação DNS)**

Para guia completo, ver: `DEPLOY.md`
