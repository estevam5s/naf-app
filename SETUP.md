# 🚀 Guia de Configuração - NAF Digital

## Configuração Inicial

### 1. Instalação de Dependências

```bash
# Instalar as dependências do projeto
bun install

# Ou com npm
npm install
```

### 2. Configuração do Supabase

#### Criar conta no Supabase
1. Acesse https://supabase.com
2. Crie uma nova conta (se não tiver)
3. Crie um novo projeto

#### Executar o Script SQL
1. No painel do Supabase, vá em **SQL Editor**
2. Cole o script SQL fornecido (com todas as tabelas)
3. Execute o script para criar a estrutura do banco

#### Verificar as Credenciais
As credenciais já estão configuradas em `lib/supabase.ts`:
- URL: `https://gaevnrnthqxiwrdypour.supabase.co`
- Anon Key: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

### 3. Criar Usuário Coordenador Inicial

Para acessar o painel do coordenador, você precisa criar um usuário diretamente no banco:

```sql
-- No SQL Editor do Supabase, execute:

-- Importar a função de hash (exemplo com senha '123456')
-- Você pode usar um gerador SHA-256 online ou o código abaixo

INSERT INTO coordinator_users (email, password_hash, is_active)
VALUES (
  'coordenador@naf.com',
  'HASH_SHA256_DA_SENHA', -- Substitua pelo hash SHA-256 da senha
  true
);
```

Para gerar o hash SHA-256 de uma senha:
- Use este site: https://emn178.github.io/online-tools/sha256.html
- Ou use o Node.js:
```javascript
const crypto = require('crypto');
const senha = '123456';
const hash = crypto.createHash('sha256').update(senha).digest('hex');
console.log(hash); // 8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92
```

**Exemplo com senha "123456":**
```sql
INSERT INTO coordinator_users (email, password_hash, is_active)
VALUES (
  'admin@naf.com',
  '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92',
  true
);
```

## Testando o Aplicativo

### Método 1: Expo Go (Recomendado para Desenvolvimento)

```bash
# Iniciar o servidor de desenvolvimento
bun start

# Ou especificamente para web
bun run start-web
```

#### No Celular:
1. **iOS**: Instale [Expo Go](https://apps.apple.com/app/expo-go/id982107779)
2. **Android**: Instale [Expo Go](https://play.google.com/store/apps/details?id=host.exp.exponent)
3. Escaneie o QR code exibido no terminal

#### No Navegador:
- Acesse o URL exibido no terminal (geralmente http://localhost:8081)

### Método 2: Emuladores

#### iOS Simulator (apenas macOS)
```bash
bun start -- --ios
```

#### Android Emulator
```bash
bun start -- --android
```

## Fluxo de Teste

### Testando o Painel do Estudante

1. **Acesse a tela inicial**
2. Clique em "Sou Estudante"
3. **Registre um novo estudante:**
   - Nome: João Silva
   - Email: joao@teste.com
   - Senha: 123456
   - Curso: Ciências Contábeis
   - Semestre: 5º Semestre
4. **Após o cadastro, você será redirecionado ao dashboard**
5. **Explore as funcionalidades:**
   - Dashboard com gráficos
   - Atendimentos (vazio inicialmente)
   - Treinamentos
   - Perfil (edite suas informações)

### Testando o Painel do Coordenador

1. **Volte à tela inicial**
2. Clique em "Sou Coordenador"
3. **Faça login com as credenciais criadas:**
   - Email: admin@naf.com
   - Senha: 123456 (ou a senha que você definiu)
4. **No dashboard do coordenador:**
   - Veja estatísticas gerais
   - Gráficos de performance
5. **Gerenciar Estudantes:**
   - Adicione novos estudantes
   - Visualize a lista de estudantes
   - Remova estudantes
6. **Relatórios:**
   - Gere relatórios profissionais
7. **Configurações:**
   - Faça backup do sistema
   - Exporte dados

## Populando o Banco com Dados de Teste

Para testar o sistema com dados, execute estes comandos SQL no Supabase:

### Criar Estudantes
```sql
-- Estudante 1 (senha: 123456)
INSERT INTO students (name, email, password_hash, course, semester, status, university)
VALUES (
  'Maria Santos',
  'maria@teste.com',
  '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92',
  'Ciências Contábeis',
  '6º Semestre',
  'ATIVO',
  'Estácio'
);

-- Estudante 2 (senha: 123456)
INSERT INTO students (name, email, password_hash, course, semester, status, university)
VALUES (
  'Pedro Oliveira',
  'pedro@teste.com',
  '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92',
  'Administração',
  '4º Semestre',
  'ATIVO',
  'Estácio'
);
```

### Criar Treinamentos
```sql
INSERT INTO trainings (title, description, duration_minutes, difficulty, topics, is_mandatory, is_active)
VALUES 
(
  'Introdução à Declaração de Imposto de Renda',
  'Aprenda os conceitos básicos da declaração de IR para pessoas físicas',
  90,
  'BÁSICO',
  ARRAY['Imposto de Renda', 'Declaração', 'Pessoa Física'],
  true,
  true
),
(
  'Emissão de Nota Fiscal Eletrônica',
  'Guia completo sobre como emitir NF-e corretamente',
  60,
  'INTERMEDIÁRIO',
  ARRAY['Nota Fiscal', 'NF-e', 'Emissão'],
  true,
  true
),
(
  'Planejamento Tributário para Pequenas Empresas',
  'Estratégias de planejamento tributário para MEI e Microempresas',
  120,
  'AVANÇADO',
  ARRAY['Tributação', 'Planejamento', 'MEI', 'Microempresa'],
  false,
  true
);
```

### Criar Atendimentos (use o ID do estudante criado)
```sql
-- Primeiro, pegue o ID de um estudante
SELECT id FROM students WHERE email = 'maria@teste.com';

-- Use o ID retornado abaixo
INSERT INTO attendances (
  protocol,
  student_id,
  student_name,
  client_name,
  client_email,
  client_phone,
  client_category,
  service_type,
  scheduled_date,
  scheduled_time,
  status,
  urgency
)
VALUES 
(
  'ATD-' || LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0'),
  'ID_DO_ESTUDANTE', -- Substitua pelo ID
  'Maria Santos',
  'José da Silva',
  'jose@cliente.com',
  '(11) 98765-4321',
  'Pessoa Física',
  'Declaração de Imposto de Renda',
  CURRENT_DATE + 1,
  '14:00:00',
  'AGENDADO',
  'MEDIA'
),
(
  'ATD-' || LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0'),
  'ID_DO_ESTUDANTE', -- Substitua pelo ID
  'Maria Santos',
  'Ana Paula Costa',
  'ana@cliente.com',
  '(11) 91234-5678',
  'Pessoa Física',
  'Consulta sobre MEI',
  CURRENT_DATE - 2,
  '10:00:00',
  'CONCLUIDO',
  'BAIXA'
);
```

## Estrutura de Permissões (RLS)

Se você tiver problemas de acesso ao banco, verifique as políticas RLS no Supabase:

```sql
-- Permitir leitura pública em students (para login)
CREATE POLICY "Enable read access for all users" ON students
FOR SELECT USING (true);

-- Permitir insert em students (para registro)
CREATE POLICY "Enable insert for all users" ON students
FOR INSERT WITH CHECK (true);

-- Permitir update em students (para atualizar perfil)
CREATE POLICY "Enable update for users based on id" ON students
FOR UPDATE USING (true);

-- Repita políticas similares para outras tabelas conforme necessário
```

## Troubleshooting Comum

### 1. Erro ao conectar no Supabase
**Sintoma**: "Error fetching data" ou timeout
**Solução**:
- Verifique se as credenciais em `lib/supabase.ts` estão corretas
- Confirme que seu projeto Supabase está ativo
- Verifique se as políticas RLS permitem acesso

### 2. Login não funciona
**Sintoma**: "Email ou senha incorretos"
**Solução**:
- Verifique se o usuário existe no banco
- Confirme que o hash da senha está correto
- Para estudantes: verifique se o status é 'ATIVO'
- Para coordenadores: verifique se is_active é true

### 3. Gráficos não aparecem
**Sintoma**: Área de gráficos em branco
**Solução**:
```bash
# Limpe o cache
bunx expo start --clear

# Reinstale as dependências
rm -rf node_modules
bun install
```

### 4. App não carrega no celular
**Sintoma**: "Something went wrong" no Expo Go
**Solução**:
- Certifique-se que celular e computador estão na mesma WiFi
- Tente usar tunnel mode: `bun start -- --tunnel`
- Verifique o firewall

## Dicas de Desenvolvimento

### Hot Reload
O Expo tem hot reload automático. Salve qualquer arquivo para ver mudanças instantâneas.

### Debug
Para ver logs no console:
```javascript
console.log('Debug info:', data);
console.error('Error:', error);
```

### Inspecionar no Chrome DevTools
1. No terminal, pressione `j` para abrir o debugger
2. Ou acesse: http://localhost:8081/debugger-ui/

### Testar diferentes dispositivos
```bash
# Pressione no terminal:
# i - abrir iOS Simulator
# a - abrir Android Emulator
# w - abrir no navegador
# r - recarregar app
# j - abrir debugger
```

## Próximos Passos

Após configurar o sistema:

1. ✅ Customize o tema em `constants/theme.ts`
2. ✅ Adicione mais campos às tabelas conforme necessário
3. ✅ Implemente validações adicionais
4. ✅ Configure políticas RLS detalhadas no Supabase
5. ✅ Adicione testes automatizados
6. ✅ Configure CI/CD com GitHub Actions
7. ✅ Prepare para deploy na App Store / Play Store

## Recursos Úteis

- [Documentação do Expo](https://docs.expo.dev/)
- [Documentação do Supabase](https://supabase.com/docs)
- [React Native Docs](https://reactnative.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## Suporte

Se encontrar problemas:
1. Verifique este guia primeiro
2. Consulte os logs no terminal
3. Verifique os logs do Supabase
4. Revise a documentação do Expo

---

✨ Pronto! Seu sistema NAF Digital está configurado e pronto para uso!
