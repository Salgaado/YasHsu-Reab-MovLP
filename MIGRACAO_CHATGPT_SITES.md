# Migração para o ChatGPT Sites

A versão desta branch parte da landing page em `index.html` na `main` do repositório `Salgaado/YasHsu-Reab-MovLP`. O Vite gera o site estático em `dist/`, o diretório declarado em `.openai/hosting.json`.

## Desenvolvimento e prévia

```sh
npm ci
npm run build
npm run preview
```

Edite `index.html`, `style.css`, `main.js` e `public/` e gere o artefato novamente a cada versão. O projeto não usa servidor de aplicação para servir a landing page. O formulário monta uma mensagem e abre o WhatsApp no navegador.

## Antes da publicação

- Confirme o número comercial a usar no WhatsApp. A configuração atual usa um número de exemplo.
- Confirme o endereço público antes de revisar o canonical, o compartilhamento social e o sitemap. O endereço da clínica presente no código foi preservado.
- A prévia desta migração cobre a landing page da `main`. Os rascunhos locais de `/links/` continuam no checkout de origem.
