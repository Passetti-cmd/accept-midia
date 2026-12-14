# Accept Mídia — site institucional

Site one-page da **Accept Mídia Comunicação e Marketing**, empresa de marketing interativo e tecnologia para eventos (São Paulo).

Feito em HTML, CSS e JavaScript puros: sem framework, sem build e sem dependências. Abre direto no navegador e pode ser publicado em qualquer hospedagem estática (GitHub Pages, Netlify, Vercel, Cloudflare Pages).

## Estrutura

```
index.html            página única, com todo o conteúdo no HTML (bom para SEO)
404.html              página de erro
robots.txt            libera indexação e aponta o sitemap
sitemap.xml
site.webmanifest      ícones e cores para instalar como app (PWA básico)
assets/
  css/styles.css      estilos (mobile-first)
  js/main.js          interações
  img/                imagens WebP em 640px e 1200px, ícones e og-image
```

## O que tem

- **Identidade:** laranja `#EE7421`, preto e branco. Fontes Luckiest Guy (títulos) e Exo 2 (texto).
- **Motion:** animações de entrada com *CSS scroll-driven animations* (`animation-timeline: view()`), já Baseline em todos os navegadores principais desde o Firefox 159. Também tem barra de progresso de leitura, grade de pontos interativa no hero (canvas), inclinação 3D na foto, contadores, marquee de clientes, filtro de categorias com *View Transitions API*, modal com `<dialog>` e FAQ com abertura animada.
- **Acessibilidade:** link "pular para o conteúdo", foco visível, alvos de toque de 44px ou mais, `aria-*` no menu, filtros e modal. Toda animação é desligada com `prefers-reduced-motion`.
- **SEO:** title e description, canonical, Open Graph e Twitter Card com imagem 1200×630, JSON-LD (`Organization`, `LocalBusiness` com catálogo de serviços, `WebSite` e `FAQPage`), sitemap e robots.
- **Performance (Core Web Vitals):** imagem do hero com `preload` e `fetchpriority="high"` (LCP), `width`/`height` em todas as imagens (CLS), WebP responsivo com `srcset`, lazy loading e JS leve com `defer` (INP). O canvas pausa quando sai da tela.
- **Mobile:** testado em 360, 390 e 1280px sem rolagem horizontal. Menu em tela cheia, botão flutuante de WhatsApp e safe-area do iPhone.
- **Contato:** o formulário monta a mensagem e abre o WhatsApp (+55 11 98801-0718). Não tem backend, então nenhum dado fica salvo no site.

## Rodar localmente

```bash
python3 -m http.server 8000
# ou
npx serve .
```

## Publicar no GitHub Pages

1. Em **Settings › Pages**, escolha *Deploy from a branch*, branch `main`, pasta `/ (root)`.
2. Para usar domínio próprio, crie um arquivo `CNAME` com `www.acceptmidia.com.br` e aponte o DNS.

> O `canonical`, o `og:url`, o JSON-LD, o `sitemap.xml` e o `robots.txt` usam `https://www.acceptmidia.com.br/`. Se o domínio for outro, troque nesses arquivos. O `404.html` usa caminhos absolutos (`/`), que funcionam com domínio próprio.

## Pendências de conteúdo

- Confirmar as redes sociais. O portfólio só mostra "/acceptmidia", e o site supõe Instagram e YouTube.
- Trocar as fotos por originais em alta resolução, porque as atuais foram extraídas do PDF do portfólio.
- Confirmar o ano da Rio+20 (2012) e o tempo de mercado ("15 anos" vem do portfólio).
